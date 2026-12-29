import { asset } from '../lib/asset';

type PictureProps = {
  /** File stem in public/assets/media, e.g. "ev-stage". */
  name: string;
  /** Widths available as `${name}-${width}.webp`. */
  widths: number[];
  fallback: string;
  sizes: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
};

/** Responsive WebP with a JPG/PNG fallback; lazy by default. */
export function Picture({
  name,
  widths,
  fallback,
  sizes,
  alt,
  width,
  height,
  className,
}: PictureProps) {
  const srcSet = widths
    .map((w) => `${asset(`assets/media/${name}-${w}.webp`)} ${w}w`)
    .join(', ');

  return (
    <picture>
      <source type="image/webp" srcSet={srcSet} sizes={sizes} />
      <img
        className={className}
        src={asset(`assets/media/${fallback}`)}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}
