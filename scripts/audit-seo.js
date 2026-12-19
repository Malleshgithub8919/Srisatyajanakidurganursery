import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { loadEnv } from 'vite'
import { blogs } from '../src/data/blogs.js'
import { plants } from '../src/data/plants.js'

const projectDirectory = process.cwd()
const outputDirectory = path.join(projectDirectory, 'dist')
const env = loadEnv('production', projectDirectory, 'VITE_')
const siteUrl = process.env.VITE_SITE_URL || env.VITE_SITE_URL || ''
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
const validPaths = new Set([...routes, '/order', '/reviews'])
const titles = new Map()
const descriptions = new Map()
const errors = []
const routeOutputPath = route => route === '/'
  ? path.join(outputDirectory, 'index.html')
  : path.join(outputDirectory, ...route.split('/').filter(Boolean), 'index.html')

for (const route of routes) {
  const filePath = routeOutputPath(route)
  let html
  try {
    html = await readFile(filePath, 'utf8')
  } catch {
    errors.push(`${route}: prerendered HTML is missing`)
    continue
  }

  const title = html.match(/<title>(.*?)<\/title>/i)?.[1]?.trim()
  const description = html.match(/<meta name="description" content="([^"]*)"[^>]*>/i)?.[1]?.trim()
  if (!title) errors.push(`${route}: title is missing`)
  else if (titles.has(title)) errors.push(`${route}: title duplicates ${titles.get(title)}`)
  else titles.set(title, route)
  if (!description) errors.push(`${route}: meta description is missing`)
  else if (descriptions.has(description)) errors.push(`${route}: description duplicates ${descriptions.get(description)}`)
  else descriptions.set(description, route)
  if ((html.match(/<h1(?:\s|>)/gi) || []).length !== 1) errors.push(`${route}: expected exactly one rendered h1`)
  if (siteUrl && !html.includes(`rel="canonical" href="${siteUrl}${route}"`)) errors.push(`${route}: canonical URL is missing or incorrect`)

  for (const match of html.matchAll(/<a\b[^>]*\shref="(\/[^"]*)"/gi)) {
    const linkedPath = match[1].split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/'
    if (!validPaths.has(linkedPath)) errors.push(`${route}: internal link points to unknown route ${linkedPath}`)
  }

  for (const imageTag of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = imageTag[0]
    if (!/\salt="/i.test(tag)) errors.push(`${route}: an image is missing alt text`)
    const imageSrc = tag.match(/\ssrc="(\/optimized\/[^"]+\.webp)"/i)?.[1]
    if (!imageSrc) errors.push(`${route}: an image is not served as WebP`)
    else {
      try {
        await access(path.join(outputDirectory, imageSrc.slice(1)))
      } catch {
        errors.push(`${route}: image asset is missing: ${imageSrc}`)
      }
    }
  }
}

for (const file of ['robots.txt', 'sitemap.xml']) {
  try {
    await access(path.join(outputDirectory, file))
  } catch {
    errors.push(`${file}: generated file is missing`)
  }
}

const sitemap = await readFile(path.join(outputDirectory, 'sitemap.xml'), 'utf8').catch(() => '')
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
if (siteUrl && sitemapUrls.length !== routes.length) errors.push(`sitemap.xml: expected ${routes.length} URLs, found ${sitemapUrls.length}`)
if (!siteUrl && sitemapUrls.length) errors.push('sitemap.xml: URLs should not be emitted before the real site origin is configured')

if (errors.length) {
  console.error(`SEO audit failed:\n- ${errors.join('\n- ')}`)
  process.exitCode = 1
} else {
  console.log(`SEO audit passed for ${routes.length} prerendered routes, unique titles/descriptions, image alts, WebP output, robots.txt and sitemap.xml${siteUrl ? ' with canonicals' : ' (configure VITE_SITE_URL for canonicals and sitemap URLs)'}.`)
}
