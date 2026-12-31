const IMAGEKIT_ENDPOINT = (
  process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ?? ""
).replace(/\/+$/, "");

export interface ImageKitTransformOptions {
  /** Target width in pixels (resized at the ImageKit edge CDN) */
  width?: number;
  /** Output quality (1-100). Defaults to 82. */
  quality?: number;
  /** Output format. Defaults to "webp" for fast delivery. */
  format?: "webp" | "avif" | "auto" | "png" | "jpg";
  /** Optional crop mode (e.g. "at_max" prevents upscaling). */
  crop?: "at_max" | "maintain_ratio" | "force";
}

/**
 * Builds an optimized ImageKit CDN URL from a Media Library path.
 * Example: buildImageKitUrl("/nextbikers/hero/slide-01/01-bike-specs-comparison-bg.png", { width: 1920, quality: 82 })
 */
export function buildImageKitUrl(
  assetPath: string,
  options: ImageKitTransformOptions = {}
): string {
  const { width, quality = 82, format = "webp", crop } = options;
  const normalizedPath = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;

  if (!IMAGEKIT_ENDPOINT) {
    return normalizedPath;
  }

  const transforms: string[] = [`f-${format}`, `q-${quality}`];
  if (width) transforms.push(`w-${width}`);
  if (crop) transforms.push(`c-${crop}`);

  return `${IMAGEKIT_ENDPOINT}${normalizedPath}?tr=${transforms.join(",")}`;
}
