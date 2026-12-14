/** Build a width-descriptor srcset for a WebP source with generated 480/768px variants. */
export function responsiveImageSrcSet(src: string, sourceWidth: number): string {
  if (!src.endsWith('.webp') || !Number.isInteger(sourceWidth) || sourceWidth <= 768) {
    throw new Error(`Invalid responsive image source: ${src}`);
  }

  const stem = src.slice(0, -'.webp'.length);
  return `${stem}-480.webp 480w, ${stem}-768.webp 768w, ${src} ${sourceWidth}w`;
}
