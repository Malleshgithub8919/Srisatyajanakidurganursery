import { readdir, mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const publicDirectory = path.resolve('public')
const outputDirectory = path.join(publicDirectory, 'optimized')
const supportedExtensions = new Set(['.png', '.jpg', '.jpeg'])

async function findImages(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const images = []

  for (const entry of entries) {
    if (entry.name === 'optimized') continue
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) images.push(...await findImages(entryPath))
    else if (supportedExtensions.has(path.extname(entry.name).toLowerCase())) images.push(entryPath)
  }

  return images
}

await mkdir(outputDirectory, { recursive: true })
const images = await findImages(publicDirectory)

for (const imagePath of images) {
  const relativePath = path.relative(publicDirectory, imagePath)
  const outputPath = path.join(outputDirectory, relativePath).replace(/\.(png|jpe?g)$/i, '.webp')
  const outputInfo = await stat(outputPath).catch(() => null)
  const sourceInfo = await stat(imagePath)
  if (outputInfo && outputInfo.mtimeMs >= sourceInfo.mtimeMs) continue

  await mkdir(path.dirname(outputPath), { recursive: true })
  await sharp(imagePath)
    .rotate()
    .webp({ quality: 80, effort: 5 })
    .toFile(outputPath)
}

console.log(`Optimized ${images.length} source images to WebP.`)
