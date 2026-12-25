import React from 'react';

export type HdImageBase = string;

export const HD_WIDTHS = [960, 1600, 2560] as const;

export function hdSrcSet(base: HdImageBase, ext: 'avif' | 'webp'): string {
  return HD_WIDTHS.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');
}

export function hdFallback(base: HdImageBase): string {
  return `${base}-1600.jpg`;
}

interface HdPictureProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  base: HdImageBase;
  alt: string;
  priority?: boolean;
  imgRef?: React.Ref<HTMLImageElement>;
}

/**
 * Responsive AVIF -> WebP -> JPEG picture element for photorealistic HD stills.
 */
export const HdPicture: React.FC<HdPictureProps> = ({
  base,
  alt,
  priority = false,
  sizes = '100vw',
  imgRef,
  ...imgProps
}) => (
  <picture>
    <source type="image/avif" srcSet={hdSrcSet(base, 'avif')} sizes={sizes} />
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
} as const;
