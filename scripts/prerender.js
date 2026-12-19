import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer, loadEnv } from 'vite'
import { blogs } from '../src/data/blogs.js'
import { plants } from '../src/data/plants.js'

const projectDirectory = process.cwd()
const outputDirectory = path.join(projectDirectory, 'dist')
const env = loadEnv('production', projectDirectory, 'VITE_')
const siteOrigin = process.env.VITE_SITE_URL || env.VITE_SITE_URL || ''
const routes = [
  '/',
  '/about',
  '/plants',
  '/gardening',
  '/gallery',
  '/faqs',
  '/blog',
  '/contact',
  ...plants.map(plant => `/plants/${plant.id}`),
  ...blogs.map(blog => `/blog/${blog.slug}`),
]
const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

function updateMeta(html, attribute, key, content) {
  const selector = new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`, 'i')
  if (!content) return html.replace(selector, '')
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`
  return selector.test(html)
    ? html.replace(selector, tag)
    : html.replace('</head>', `  ${tag}\n  </head>`)
}

function addRouteMetadata(html, page) {
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(page.title)}</title>`)
  html = updateMeta(html, 'name', 'description', page.description)
  html = updateMeta(html, 'name', 'robots', page.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large')
  html = updateMeta(html, 'name', 'google-site-verification', page.verification)
  html = updateMeta(html, 'property', 'og:type', page.article ? 'article' : 'website')
  html = updateMeta(html, 'property', 'og:title', page.title)
  html = updateMeta(html, 'property', 'og:description', page.description)
  html = updateMeta(html, 'property', 'og:url', page.canonicalUrl)
  html = updateMeta(html, 'property', 'og:image', page.imageUrl)
  html = updateMeta(html, 'name', 'twitter:title', page.title)
  html = updateMeta(html, 'name', 'twitter:description', page.description)
  html = updateMeta(html, 'name', 'twitter:image', page.imageUrl)
  if (page.canonicalUrl) {
    html = html.replace('</head>', `  <link rel="canonical" href="${escapeHtml(page.canonicalUrl)}" />\n  </head>`)
  }
  const structuredData = JSON.stringify(page.structuredData).replace(/</g, '\\u003c')
  html = html.replace('</head>', `  <script type="application/ld+json" data-route-seo="true">${structuredData}</script>\n  </head>`)
  return html
}

const vite = await createServer({
  configFile: path.join(projectDirectory, 'vite.config.js'),
  mode: 'production',
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const [{ default: PrerenderRoot }, { getSeoHeadData }] = await Promise.all([
    vite.ssrLoadModule('/src/PrerenderRoot.jsx'),
    vite.ssrLoadModule('/src/services/seo.js'),
  ])
  const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8')

  for (const route of routes) {
    const appHtml = renderToString(createElement(PrerenderRoot, { location: route }))
    const page = getSeoHeadData(route, siteOrigin)
    const rootMarkup = `<div id="root" data-prerendered-path="${escapeHtml(route)}">${appHtml}</div>`
    const html = addRouteMetadata(template.replace('<div id="root"></div>', rootMarkup), page)
    const routeDirectory = route === '/' ? outputDirectory : path.join(outputDirectory, ...route.split('/').filter(Boolean))
    await mkdir(routeDirectory, { recursive: true })
    await writeFile(path.join(routeDirectory, 'index.html'), html, 'utf8')
  }

  console.log(`Pre-rendered ${routes.length} SEO routes with route-specific content and metadata.`)
} finally {
  await vite.close()
}
