import React from 'react';

export type HdImageBase = string;

export const HD_WIDTHS = [960, 1600, 2560] as const;

/** Full-screen `object-cover` scenes are 16:9, so tall phones need more than 100vw of picture. */
export const FULL_BLEED_SIZES = 'max(100vw, 178vh)';

export function hdSrcSet(base: HdImageBase, ext: 'avif' | 'webp', has4k = false): string {
  const widths = has4k && ext === 'avif' ? [...HD_WIDTHS, 3840] : HD_WIDTHS;
  return widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
}

export function hdFallback(base: HdImageBase): string {
  return `${base}-1600.jpg`;
}

interface HdPictureProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  base: HdImageBase;
  alt: string;
  priority?: boolean;
  /** Also offer the 3840px AVIF for large and high-density screens. */
  has4k?: boolean;
  imgRef?: React.Ref<HTMLImageElement>;
}

/**
 * Responsive AVIF -> WebP -> JPEG picture element for photorealistic HD stills.
 */
export const HdPicture: React.FC<HdPictureProps> = ({
  base,
  alt,
  priority = false,
  has4k = false,
  sizes = '100vw',
  imgRef,
  ...imgProps
}) => (
  <picture>
    <source type="image/avif" srcSet={hdSrcSet(base, 'avif', has4k)} sizes={sizes} />
    <source type="image/webp" srcSet={hdSrcSet(base, 'webp')} sizes={sizes} />
    <img
      ref={imgRef}
      src={hdFallback(base)}
      alt={alt}
      width={2560}
      height={1440}
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? { fetchPriority: 'high' as const } : {})}
      {...imgProps}
    />
  </picture>
);

export const HD = {
  forkRed: '/media/hd/fork-red-canyon',
  forkBlue: '/media/hd/fork-blue-evergreen',
  heroLake: '/media/hd/hero-lake',
  lakeFirst: '/media/hd/lake-first',
  lakeLines: '/media/hd/lake-lines',
  riverRed: '/media/hd/river-red',
  riverBlue: '/media/hd/river-blue',
} as const;
