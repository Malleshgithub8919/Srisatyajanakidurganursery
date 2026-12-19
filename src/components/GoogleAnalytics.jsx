import { useEffect } from 'react'
import { useLocation } from 'react-router'

export default function GoogleAnalytics() {
  const { pathname, search } = useLocation()
  const measurementId = import.meta.env.VITE_GA4_MEASUREMENT_ID

  useEffect(() => {
    if (!/^G-[A-Z0-9]+$/i.test(measurementId || '')) return

    window.dataLayer = window.dataLayer || []
    window.gtag = window.gtag || function gtag() {
      window.dataLayer.push(arguments)
    }

    if (!document.querySelector(`script[data-ga4-id="${measurementId}"]`)) {
      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
      script.dataset.ga4Id = measurementId
      document.head.appendChild(script)
      window.gtag('js', new Date())
      window.gtag('config', measurementId, { send_page_view: false })
    }

    window.gtag('event', 'page_view', {
      page_path: `${pathname}${search}`,
      page_location: window.location.href,
      page_title: document.title,
    })
  }, [measurementId, pathname, search])

  return null
}
