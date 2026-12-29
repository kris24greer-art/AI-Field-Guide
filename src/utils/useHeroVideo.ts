import { useEffect, useState } from 'react';

const ORIGINAL_4K = '/media/hero-lake-loop-video.mp4?v=9';

const SOURCES = {
  large: { av1: '/media/hd/hero-lake-2160-av1.mp4', h264: ORIGINAL_4K, width: 3840, height: 2160 },
  small: {
    av1: '/media/hd/hero-lake-1440-av1.mp4',
    h264: '/media/hd/hero-lake-1080.mp4',
    width: 2560,
    height: 1440,
  },
} as const;

async function hasEfficientAv1(width: number, height: number): Promise<boolean> {
  if (!navigator.mediaCapabilities?.decodingInfo) return false;
  try {
    const info = await navigator.mediaCapabilities.decodingInfo({
      type: 'file',
      video: {
        contentType: 'video/mp4; codecs="av01.0.12M.10"',
        width,
        height,
        bitrate: 10_000_000,
        framerate: 30,
      },
    });
    // Software decoding would trade a smaller download for a hot, stuttering device.
    return info.supported && info.powerEfficient;
  } catch {
    return false;
  }
}

/** Picks the lake loop that suits this screen and decoder. Undefined until the choice is made. */
export function useHeroVideo(): string | undefined {
  const [src, setSrc] = useState<string | undefined>();

  useEffect(() => {
    let cancelled = false;
    const set = window.innerWidth < 768 ? SOURCES.small : SOURCES.large;
    void hasEfficientAv1(set.width, set.height).then((av1) => {
      if (!cancelled) setSrc(av1 ? set.av1 : set.h264);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return src;
}
