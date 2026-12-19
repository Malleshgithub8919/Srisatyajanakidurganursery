export function webpImageSrc(src) {
  if (typeof src !== 'string' || !src.startsWith('/') || src.startsWith('//')) return src
  const imagePath = src.split(/[?#]/, 1)[0]
  if (!/\.(png|jpe?g)$/i.test(imagePath)) return src
  return `/optimized${imagePath.replace(/\.(png|jpe?g)$/i, '.webp')}`
}
