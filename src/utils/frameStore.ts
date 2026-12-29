import { DISTINCT_FRAMES } from '../data/distinctFrames';
import { buildFrameUrl, buildScrubFrameUrl, findNearestLoadedFrameIndex } from './scrollMath';

/**
 * Two-tier frame source for the scroll-scrubbed river and lake scenes.
 *
 * - While the page is moving it plays light 1600px AVIF frames.
 * - Once the page rests, the section asks for the original 2560px frame (`loadSharp`).
 * - Every downloaded frame stays drawable as an <img>. The browser decodes on demand and trims its
 *   own decoded-image cache, so a fast scroll never outruns us and freezes on an old frame.
 *   (An earlier version kept a hand-managed window of ImageBitmaps; decoding fell behind on phones.)
 */

export interface FrameProfile {
  /** Use every nth distinct frame. */
  stride: number;
  /** Frames decoded ahead of time on each side of the current position. */
  radius: number;
  /** Every nth slot downloads first so a fast scroll always has something close to show. */
  anchorEvery: number;
}

export const DESKTOP_PROFILE: FrameProfile = { stride: 1, radius: 8, anchorEvery: 8 };
export const PHONE_PROFILE: FrameProfile = { stride: 2, radius: 12, anchorEvery: 8 };
export const DATA_SAVER_PROFILE: FrameProfile = { stride: 6, radius: 12, anchorEvery: 24 };

const FETCH_CONCURRENCY = 8;
/** Scenes this short are light enough to play every frame on phones too. */
const SHORT_SCENE = 160;

export function pickFrameProfile(
  viewportWidth: number,
  saveData: boolean,
  sceneLength = Number.POSITIVE_INFINITY
): FrameProfile {
  if (saveData) return DATA_SAVER_PROFILE;
  return viewportWidth < 768 && sceneLength > SHORT_SCENE ? PHONE_PROFILE : DESKTOP_PROFILE;
}

/** Playable slots for a stride. The last frame is always included so a scene can finish. */
export function listSlots(length: number, stride: number): number[] {
  const slots: number[] = [];
  for (let i = 0; i < length; i += stride) slots.push(i);
  if (length > 0 && slots[slots.length - 1] !== length - 1) slots.push(length - 1);
  return slots;
}

function isAnchor(position: number, count: number, profile: FrameProfile): boolean {
  const every = Math.max(1, Math.round(profile.anchorEvery / profile.stride));
  return position % every === 0 || position === count - 1;
}

/** Download order: evenly spaced anchors first, then whatever is closest to the reader. */
export function pickNextSlot(
  slots: readonly number[],
  isDone: (slot: number) => boolean,
  focus: number,
  profile: FrameProfile
): number | null {
  let best: number | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    if (isDone(slot)) continue;
    if (isAnchor(i, slots.length, profile)) return slot;
    const distance = Math.abs(slot - focus);
    if (distance < bestDistance) {
      best = slot;
      bestDistance = distance;
    }
  }
  return best;
}

export class FrameStore {
  readonly length: number;
  private readonly indices: readonly number[] | null;
  private readonly frames = new Map<number, HTMLImageElement>();
  private readonly fetching = new Set<number>();
  private readonly failed = new Set<number>();
  private readonly warmed = new Set<number>();
  private readonly listeners = new Set<() => void>();
  private profile: FrameProfile = DESKTOP_PROFILE;
  private slots: number[] = [];
  private focus = 0;
  private started = false;
  private useOriginals = false;
  private sharp: { slot: number; image: HTMLImageElement } | null = null;

  constructor(
    private readonly folder: string,
    frameCount: number
  ) {
    this.indices = DISTINCT_FRAMES[folder] ?? null;
    this.length = this.indices?.length ?? frameCount;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  start(viewportWidth: number, saveData: boolean): void {
    if (this.started) return;
    this.started = true;
    this.profile = pickFrameProfile(viewportWidth, saveData, this.length);
    this.slots = listSlots(this.length, this.profile.stride);
    this.pumpFetch();
  }

  setFocus(position: number): void {
    const next = Math.round(position);
    if (next === this.focus) return;
    const direction = Math.sign(next - this.focus);
    this.focus = next;
    this.warmAhead(direction);
  }

  /** The playable frames on either side of a fractional position, and how far between them it is. */
  between(position: number): {
    low?: HTMLImageElement;
    high?: HTMLImageElement;
    mix: number;
    key: number;
  } {
    const step = this.profile.stride;
    const low = Math.min(Math.floor(position / step) * step, this.length - 1);
    const high = Math.min(low + step, this.length - 1);
    const mix = high === low ? 0 : (position - low) / (high - low);
    return { low: this.frames.get(low), high: this.frames.get(high), mix, key: low };
  }

  nearest(position: number): { image: HTMLImageElement; slot: number } | null {
    const slot = findNearestLoadedFrameIndex(position, (i) => this.frames.has(i), this.length);
    const image = this.frames.get(slot);
    return image ? { image, slot } : null;
  }

  /** Loads the original full-quality frame for a resting position. */
  async loadSharp(position: number, signal: AbortSignal): Promise<HTMLImageElement | null> {
    const slot = Math.min(this.length - 1, Math.max(0, Math.round(position)));
    if (this.sharp?.slot === slot) return this.sharp.image;
    try {
      const image = await loadImage(buildFrameUrl(this.folder, this.sourceIndex(slot)), signal);
      if (signal.aborted) return null;
      this.sharp = { slot, image };
      return image;
    } catch {
      return null;
    }
  }

  private sourceIndex(slot: number): number {
    return this.indices ? this.indices[slot] : slot;
  }

  /** Decode upcoming frames off the main thread, once per pass, so drawing them is instant. */
  private warmAhead(direction: number): void {
    const { stride, radius } = this.profile;
    this.warmed.forEach((slot) => {
      if (Math.abs(slot - this.focus) > radius * 2) this.warmed.delete(slot);
    });
    const base = Math.floor(this.focus / stride) * stride;
    for (let offset = 0; offset <= radius; offset += stride) {
      const slot = base + offset * (direction || 1);
      const image = this.frames.get(slot);
      if (!image || this.warmed.has(slot)) continue;
      this.warmed.add(slot);
      image.decode().catch(() => this.warmed.delete(slot));
    }
  }

  private pumpFetch(): void {
    while (this.fetching.size < FETCH_CONCURRENCY) {
      const slot = pickNextSlot(
        this.slots,
        (s) => this.frames.has(s) || this.fetching.has(s) || this.failed.has(s),
        this.focus,
        this.profile
      );
      if (slot === null) return;
      this.fetching.add(slot);
      void this.fetchSlot(slot);
    }
  }

  private async fetchSlot(slot: number): Promise<void> {
    const index = this.sourceIndex(slot);
    const originals = this.useOriginals;
    const url = originals ? buildFrameUrl(this.folder, index) : buildScrubFrameUrl(this.folder, index);
    try {
      const image = await loadImage(url);
      this.frames.set(slot, image);
      this.listeners.forEach((listener) => listener());
    } catch {
      if (originals) {
        this.failed.add(slot);
      } else {
        // This browser cannot read AVIF: play the scene from the original WebP frames instead.
        this.useOriginals = true;
      }
    }
    this.fetching.delete(slot);
    this.pumpFetch();
  }
}

async function loadImage(url: string, signal?: AbortSignal): Promise<HTMLImageElement> {
  const image = new Image();
  image.decoding = 'async';
  signal?.addEventListener('abort', () => image.removeAttribute('src'), { once: true });
  image.src = url;
  await image.decode();
  return image;
}

const stores = new Map<string, FrameStore>();

/** Sections that show the same scene share one store, so nothing downloads twice. */
export function getFrameStore(folder: string, frameCount: number): FrameStore {
  let store = stores.get(folder);
  if (!store) {
    store = new FrameStore(folder, frameCount);
    stores.set(folder, store);
  }
  return store;
}
