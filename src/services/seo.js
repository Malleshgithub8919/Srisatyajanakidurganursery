import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { blogs } from '../data/blogs'
import { plants } from '../data/plants'
import { business } from '../config/business'
import { webpImageSrc } from './images'

const defaultDescription = 'Explore flowering, fruit, indoor and ornamental plants at Sri Satyajanaki Durga Nursery Gardens in Kadiam, Andhra Pradesh.'
const siteOrigin = import.meta.env.VITE_SITE_URL?.replace(/\/+$/, '')
const socialImage = '/banners/nursery-brand-banner.png'

const staticPages = {
  '/': {
    title: 'Sri Satyajanaki Durga Nursery Gardens | Kadiam',
    description: 'Visit Sri Satyajanaki Durga Nursery Gardens in Kadiam for flowering, fruit, indoor and ornamental plants, plus gardening inspiration.',
  },
  '/about': {
    title: 'About Our Nursery in Kadiam | Sri Satyajanaki Durga',
    description: 'Learn about Sri Satyajanaki Durga Nursery Gardens, our plant collection and our work helping people create greener spaces in Kadiam.',
  },
  '/plants': {
    title: 'Plants Nursery in Kadiam | Plants & Topiary Collection',
    description: 'Browse flowering, fruit, indoor, ornamental and other plants at our Kadiam nursery. Contact us to confirm varieties and availability.',
  },
  '/gardening': {
    title: 'Gardening & Landscaping Ideas | Kadiam Nursery',
    description: 'Explore plant-care guides, gardening ideas and landscaping inspiration from Sri Satyajanaki Durga Nursery Gardens in Kadiam.',
  },
  '/gallery': {
    title: 'Nursery Gallery | Sri Satyajanaki Durga Gardens',
    description: 'View photographs of plants, topiary, nursery growing areas and garden displays at Sri Satyajanaki Durga Nursery Gardens.',
  },
  '/faqs': {
    title: 'Nursery FAQs | Plants, Orders & Gardening',
    description: 'Find answers about plant availability, orders, nursery visits, delivery and gardening at Sri Satyajanaki Durga Nursery Gardens.',
  },
  '/blog': {
    title: 'Gardening Tips & Plant Care | Sri Satyajanaki Durga',
    description: 'Read practical plant-care and gardening articles from Sri Satyajanaki Durga Nursery Gardens in Kadiam, Andhra Pradesh.',
  },
  '/contact': {
    title: 'Contact Nursery in Kadiam | Sri Satyajanaki Durga',
    description: 'Contact or get directions to Sri Satyajanaki Durga Nursery Gardens in Kadiam, Andhra Pradesh, for plant and gardening enquiries.',
  },
}

function getPage(pathname) {
  if (staticPages[pathname]) return { ...staticPages[pathname] }

  const plantMatch = pathname.match(/^\/plants\/([^/]+)$/)
  if (plantMatch) {
    const plant = plants.find(item => item.id === plantMatch[1])
    return plant
      ? {
          title: `${plant.name} | Plants Nursery in Kadiam`,
          description: `${plant.description} Ask Sri Satyajanaki Durga Nursery Gardens in Kadiam about current availability and care.`,
          image: plant.image,
        }
      : { title: `Plant Not Found | ${business.name}`, description: defaultDescription, noindex: true }
  }

  const blogMatch = pathname.match(/^\/blog\/([^/]+)$/)
  if (blogMatch) {
    const blog = blogs.find(item => item.slug === blogMatch[1])
    return blog
      ? {
          title: `${blog.title} | Gardening Blog`,
          description: blog.description,
          image: blog.image,
          article: blog,
        }
      : { title: `Article Not Found | ${business.name}`, description: defaultDescription, noindex: true }
  }

  return { title: `Page Not Found | ${business.name}`, description: defaultDescription, noindex: true }
}

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!content) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function absoluteUrl(path, origin) {
  return origin ? new URL(path, `${origin.replace(/\/+$/, '')}/`).href : ''
}

function getBreadcrumbs(pathname, page) {
  const parts = pathname.split('/').filter(Boolean)
  const crumbs = [{ name: 'Home', path: '/' }]

  if (parts[0] === 'plants') {
    crumbs.push({ name: 'Plants', path: '/plants' })
    if (parts[1]) crumbs.push({ name: page.title.split(' | ')[0], path: pathname })
  } else if (parts[0] === 'blog') {
    crumbs.push({ name: 'Gardening Blog', path: '/blog' })
    if (parts[1]) crumbs.push({ name: page.title.split(' | ')[0], path: pathname })
  } else if (parts.length) {
    const labels = {
      about: 'About Us',
      gardening: 'Gardening',
      gallery: 'Gallery',
      faqs: 'FAQs',
      contact: 'Contact Us',
    }
    if (labels[parts[0]]) crumbs.push({ name: labels[parts[0]], path: pathname })
  }

  return crumbs
}

function getStructuredData(pathname, page, canonicalUrl, origin) {
  const homepageUrl = absoluteUrl('/', origin)
  const businessId = homepageUrl ? `${homepageUrl}#nursery` : undefined
  const businessData = {
    '@type': 'GardenStore',
    name: business.name,
    description: defaultDescription,
    telephone: business.phoneNumbers.map(phone => phone.display),
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Dosalamma Colony Road, near Sir Arthur Cotton Nursery Association, Kadiyapulanka',
      addressLocality: 'Kadiam',
      addressRegion: 'Andhra Pradesh',
      postalCode: '533126',
      addressCountry: 'IN',
    },
    hasMap: business.directionsUrl,
    areaServed: 'Kadiam, Andhra Pradesh',
    ...(businessId ? { '@id': businessId, url: homepageUrl, image: absoluteUrl(webpImageSrc(socialImage), origin) } : {}),
  }
  const graph = [businessData]
  const crumbs = getBreadcrumbs(pathname, page)

  if (origin && crumbs.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path, origin),
      })),
    })
  }

  if (page.article) {
    graph.push({
      '@type': 'BlogPosting',
      headline: page.article.title,
      description: page.article.description,
      ...(origin ? { image: absoluteUrl(webpImageSrc(page.article.image), origin) } : {}),
      datePublished: page.article.publishedAt,
      author: { '@type': 'Organization', name: page.article.author },
      publisher: businessId ? { '@id': businessId } : { '@type': 'Organization', name: business.name },
      ...(canonicalUrl ? { mainEntityOfPage: canonicalUrl } : {}),
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}

export function getSeoHeadData(pathname, origin = siteOrigin) {
  const route = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/'
  const page = getPage(route)
  const canonicalUrl = page.noindex ? '' : absoluteUrl(route, origin)
  const imagePath = webpImageSrc(page.image || socialImage)
  return {
    ...page,
    canonicalUrl,
    imageUrl: absoluteUrl(imagePath, origin) || imagePath,
    verification: import.meta.env.VITE_GOOGLE_SITE_VERIFICATION || 'plYto_kjPk6FPcokR2X0zOjfDGYMzlCgglxavgTk97o',
    structuredData: getStructuredData(route, page, canonicalUrl, origin),
  }
}

export function RouteSEO() {
  const { pathname } = useLocation()

  useEffect(() => {
    const page = getSeoHeadData(pathname, window.location.origin)
    const { canonicalUrl, imageUrl, verification } = page

    document.title = page.title
    setMeta('name', 'description', page.description)
    setMeta('name', 'robots', page.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large')
    setMeta('name', 'google-site-verification', verification)
    setMeta('property', 'og:type', page.article ? 'article' : 'website')
    setMeta('property', 'og:site_name', business.name)
    setMeta('property', 'og:title', page.title)
    setMeta('property', 'og:description', page.description)
    setMeta('property', 'og:url', canonicalUrl)
    setMeta('property', 'og:image', imageUrl)
    setMeta('property', 'og:locale', 'en_IN')
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', page.title)
    setMeta('name', 'twitter:description', page.description)
    setMeta('name', 'twitter:image', imageUrl)

    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical && canonicalUrl) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    if (canonicalUrl) canonical?.setAttribute('href', canonicalUrl)
    else canonical?.remove()

    const structuredData = document.createElement('script')
    structuredData.type = 'application/ld+json'
    structuredData.dataset.routeSeo = 'true'
    structuredData.textContent = JSON.stringify(page.structuredData)
      .replace(/</g, '\\u003c')
    document.head.querySelectorAll('script[data-route-seo]').forEach(script => script.remove())
    document.head.appendChild(structuredData)
  }, [pathname])

  return null
}
