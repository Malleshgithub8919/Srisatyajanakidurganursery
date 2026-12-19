import { access, mkdir, readdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { loadEnv } from 'vite'
import { blogs } from '../src/data/blogs.js'
import { plants } from '../src/data/plants.js'

const projectDirectory = process.cwd()
const outputDirectory = path.join(projectDirectory, 'dist')
const env = loadEnv('production', projectDirectory, 'VITE_')
const configuredSiteUrl = process.env.VITE_SITE_URL || env.VITE_SITE_URL || ''
let siteUrl = ''

if (configuredSiteUrl) {
  const parsedUrl = new URL(configuredSiteUrl)
  if (parsedUrl.protocol !== 'https:' || parsedUrl.pathname !== '/' || parsedUrl.search || parsedUrl.hash) {
    throw new Error('VITE_SITE_URL must be the HTTPS origin only, for example https://www.your-real-domain.com')
  }
  siteUrl = parsedUrl.origin
}

const publicPaths = [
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

const escapeXml = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
const sitemapBody = siteUrl
  ? publicPaths.map(route => `  <url><loc>${escapeXml(`${siteUrl}${route}`)}</loc></url>`).join('\n')
  : '  <!-- Set VITE_SITE_URL to the verified production origin to populate this sitemap. -->'
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapBody}\n</urlset>\n`
const robots = `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`

async function removeOriginalImages(directory = outputDirectory) {
  const entries = await readdir(directory, { withFileTypes: true })
  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      if (entry.name !== 'optimized') await removeOriginalImages(entryPath)
      continue
    }

    if (!/\.(png|jpe?g)$/i.test(entry.name)) continue
    const relativePath = path.relative(outputDirectory, entryPath)
    const optimizedPath = path.join(outputDirectory, 'optimized', relativePath).replace(/\.(png|jpe?g)$/i, '.webp')
    try {
      await access(optimizedPath)
      await unlink(entryPath)
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
}

await mkdir(outputDirectory, { recursive: true })
await removeOriginalImages()
await Promise.all([
  writeFile(path.join(outputDirectory, 'sitemap.xml'), sitemap, 'utf8'),
  writeFile(path.join(outputDirectory, 'robots.txt'), robots, 'utf8'),
])

console.log(siteUrl
  ? `Generated sitemap.xml with ${publicPaths.length} URLs for ${siteUrl}.`
  : 'Generated an empty sitemap.xml; configure VITE_SITE_URL to publish absolute URLs.')
