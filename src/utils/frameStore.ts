import { DISTINCT_FRAMES } from '../data/distinctFrames';
import { buildFrameUrl, buildScrubFrameUrl, findNearestLoadedFrameIndex } from './scrollMath';

/**
 * Two-tier frame source for the scroll-scrubbed river and lake scenes.
 *
 * - While the page is moving it plays light 1600px AVIF frames.
 * - Once the page rests, the section asks for the original 2560px frame (`loadSharp`).
 * - Downloaded frames stay compressed; only a small window around the current position is
 *   decoded, so memory stays bounded on phones instead of growing with every frame.
 */

export interface FrameProfile {
  /** Use every nth distinct frame. */
  stride: number;
  /** Slots kept decoded on each side of the current position. */
  radius: number;
  /** Every nth slot stays decoded so a fast scroll always has something close to show. */
  anchorEvery: number;
}

export const DESKTOP_PROFILE: FrameProfile = { stride: 1, radius: 10, anchorEvery: 16 };
export const PHONE_PROFILE: FrameProfile = { stride: 2, radius: 10, anchorEvery: 24 };
export const DATA_SAVER_PROFILE: FrameProfile = { stride: 6, radius: 18, anchorEvery: 48 };

const FETCH_CONCURRENCY = 8;
const DECODE_CONCURRENCY = 3;

export function pickFrameProfile(viewportWidth: number, saveData: boolean): FrameProfile {
  if (saveData) return DATA_SAVER_PROFILE;
  return viewportWidth < 768 ? PHONE_PROFILE : DESKTOP_PROFILE;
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

/** Slots that should be decoded for the current position, nearest first. */
export function listWantedSlots(
  slots: readonly number[],
  focus: number,
  profile: FrameProfile
): number[] {
  return slots
    .filter(
      (slot, i) => Math.abs(slot - focus) <= profile.radius || isAnchor(i, slots.length, profile)
    )
    .sort((a, b) => Math.abs(a - focus) - Math.abs(b - focus));
}

export class FrameStore {
  readonly length: number;
  private readonly indices: readonly number[] | null;
  private readonly blobs = new Map<number, Blob>();
  private readonly bitmaps = new Map<number, ImageBitmap>();
  private readonly fetching = new Set<number>();
  private readonly decoding = new Set<number>();
  private readonly failed = new Set<number>();
  private readonly listeners = new Set<() => void>();
  private readonly activeOwners = new Set<symbol>();
  private profile: FrameProfile = DESKTOP_PROFILE;
  private slots: number[] = [];
  private focus = 0;
  private started = false;
  private useOriginals = false;
  private sharp: { slot: number; bitmap: ImageBitmap } | null = null;

  constructor(
    private readonly folder: string,
    frameCount: number
  ) {
    this.indices = DISTINCT_FRAMES[folder] ?? null;
    this.length = this.indices?.length ?? frameCount;
    this.slots = listSlots(this.length, 1);
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  start(profile: FrameProfile): void {
    if (this.started) return;
    this.started = true;
    this.profile = profile;
    this.slots = listSlots(this.length, profile.stride);
    this.pumpFetch();
  }

  /** Only on-screen scenes keep decoded frames. */
  setActive(owner: symbol, active: boolean): void {
    if (active) this.activeOwners.add(owner);
    else this.activeOwners.delete(owner);
    if (this.activeOwners.size === 0) {
      this.bitmaps.forEach((bitmap) => bitmap.close());
      this.bitmaps.clear();
      this.dropSharp();
    } else {
      this.pumpDecode();
    }
  }

  setFocus(position: number): void {
    const next = Math.round(position);
    if (next === this.focus) return;
    this.focus = next;
    this.pumpDecode();
  }

  /** The playable frames on either side of a fractional position, and how far between them it is. */
  between(position: number): { low?: ImageBitmap; high?: ImageBitmap; mix: number; key: number } {
    const step = this.profile.stride;
    const low = Math.min(Math.floor(position / step) * step, this.length - 1);
    const high = Math.min(low + step, this.length - 1);
    const mix = high === low ? 0 : (position - low) / (high - low);
    return { low: this.bitmaps.get(low), high: this.bitmaps.get(high), mix, key: low };
  }

  nearest(position: number): { bitmap: ImageBitmap; slot: number } | null {
    const slot = findNearestLoadedFrameIndex(position, (i) => this.bitmaps.has(i), this.length);
    const bitmap = this.bitmaps.get(slot);
    return bitmap ? { bitmap, slot } : null;
  }

  /** Loads the original full-quality frame for a resting position. */
  async loadSharp(position: number, signal: AbortSignal): Promise<ImageBitmap | null> {
    const slot = Math.min(this.length - 1, Math.max(0, Math.round(position)));
    if (this.sharp?.slot === slot) return this.sharp.bitmap;
    try {
      const response = await fetch(buildFrameUrl(this.folder, this.sourceIndex(slot)), { signal });
      if (!response.ok) return null;
      const bitmap = await createImageBitmap(await response.blob());
      if (signal.aborted) {
        bitmap.close();
        return null;
      }
      this.dropSharp();
      this.sharp = { slot, bitmap };
      return bitmap;
    } catch {
      return null;
    }
  }

  private dropSharp(): void {
    this.sharp?.bitmap.close();
    this.sharp = null;
  }

  private sourceIndex(slot: number): number {
    return this.indices ? this.indices[slot] : slot;
  }

  private pumpFetch(): void {
    while (this.fetching.size < FETCH_CONCURRENCY) {
      const slot = pickNextSlot(
        this.slots,
        (s) => this.blobs.has(s) || this.fetching.has(s) || this.failed.has(s),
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
      const response = await fetch(url);
      const isImage = response.headers.get('content-type')?.startsWith('image/');
      if (!response.ok || !isImage) throw new Error(`Frame unavailable: ${url}`);
      const blob = await response.blob();
      // Ignore light frames that land after a switch to the originals.
      if (originals === this.useOriginals) this.blobs.set(slot, blob);
    } catch {
      this.failed.add(slot);
    }
    this.fetching.delete(slot);
    this.pumpDecode();
    this.pumpFetch();
  }

  private pumpDecode(): void {
    if (this.activeOwners.size === 0) return;
    const wanted = listWantedSlots(this.slots, this.focus, this.profile);
    const keep = new Set(wanted);
    this.bitmaps.forEach((bitmap, slot) => {
      if (keep.has(slot)) return;
      bitmap.close();
      this.bitmaps.delete(slot);
    });
    for (const slot of wanted) {
      if (this.decoding.size >= DECODE_CONCURRENCY) return;
      const blob = this.blobs.get(slot);
      if (!blob || this.bitmaps.has(slot) || this.decoding.has(slot)) continue;
      this.decoding.add(slot);
      void this.decodeSlot(slot, blob);
    }
  }

  private async decodeSlot(slot: number, blob: Blob): Promise<void> {
    const originals = this.useOriginals;
    try {
      const bitmap = await createImageBitmap(blob);
      if (this.activeOwners.size === 0) bitmap.close();
      else this.bitmaps.set(slot, bitmap);
      this.decoding.delete(slot);
      this.listeners.forEach((listener) => listener());
    } catch {
      this.decoding.delete(slot);
      if (originals) {
        this.blobs.delete(slot);
        this.failed.add(slot);
      } else if (!this.useOriginals) {
        // This browser cannot read AVIF: replay the scene from the original WebP frames.
        this.useOriginals = true;
        this.blobs.clear();
        this.failed.clear();
      }
      this.pumpFetch();
    }
    this.pumpDecode();
  }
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
