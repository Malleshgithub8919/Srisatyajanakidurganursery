import { webpImageSrc } from '../services/images'

export default function OptimizedImage({ src, alt, loading = 'lazy', fetchPriority, ...props }) {
  return <img
    {...props}
    src={webpImageSrc(src)}
    alt={alt}
    loading={loading}
    decoding="async"
    fetchpriority={fetchPriority}
  />
}
