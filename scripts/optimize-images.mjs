import { stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'

const projectRoot = resolve(import.meta.dirname, '..')

const images = [
  ['assets/source-images/home/home_01.png', 'docs/.vuepress/public/imgs/home/home_01.webp', 1200],
  ['assets/source-images/home/home_02.png', 'docs/.vuepress/public/imgs/home/home_02.webp', 1200],
  ['assets/source-images/about/about_00.png', 'docs/.vuepress/public/imgs/about/about_00.webp', 1200],
  ['assets/source-images/about/about_01.png', 'docs/.vuepress/public/imgs/about/about_01.webp', 1200],
  ['assets/source-images/about/about_05.jpeg', 'docs/.vuepress/public/imgs/about/about_05.webp', 1600],
  ['assets/source-images/about/about_06.jpeg', 'docs/.vuepress/public/imgs/about/about_06.webp', 1600],
  ['assets/source-images/about/fale02.jpg', 'docs/.vuepress/public/imgs/about/fale02.webp', 1600],
  [
    'assets/source-images/researchers/kelly.png',
    'docs/.vuepress/public/imgs/researchers/kelly.webp',
    700,
  ],
  [
    'assets/source-images/researchers/larissa_alves.png',
    'docs/.vuepress/public/imgs/researchers/larissa_alves.webp',
    700,
  ],
]

let totalBefore = 0
let totalAfter = 0

for (const [sourcePath, outputPath, width] of images) {
  const source = resolve(projectRoot, sourcePath)
  const output = resolve(projectRoot, outputPath)

  await sharp(source)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 86, effort: 6, smartSubsample: true })
    .toFile(output)

  const [before, after] = await Promise.all([stat(source), stat(output)])
  totalBefore += before.size
  totalAfter += after.size

  console.log(`${sourcePath} -> ${outputPath}: ${formatSize(before.size)} -> ${formatSize(after.size)}`)
}

const reduction = Math.round((1 - totalAfter / totalBefore) * 100)
console.log(`Total utilizado: ${formatSize(totalBefore)} -> ${formatSize(totalAfter)} (-${reduction}%)`)

function formatSize(bytes) {
  return `${(bytes / 1024).toFixed(0)} KB`
}
