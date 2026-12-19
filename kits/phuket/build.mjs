import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { resolve, dirname, join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const root = dirname(fileURLToPath(import.meta.url))
const [kind, output] = process.argv.slice(2)
if (!output || !['web', 'offline'].includes(kind) || (kind === 'offline' && extname(output) !== '.html')) {
  throw Error('Usage: node build.mjs web <folder> | node build.mjs offline <file.html>')
}
const offline = kind === 'offline'
const target = offline ? resolve(output) : resolve(output, 'index.html')
const folder = dirname(target)
mkdirSync(folder, {recursive: true})
const source = name => readFileSync(join(root, 'src', name), 'utf8')
const surfaces = ['aerial_grass_rock','aerial_asphalt_01','coast_sand_01','rocky_terrain_02','worn_cracked_plaster','clay_roof_tiles_02','worn_corrugated_iron','wood_planks_dirt'].flatMap(n => [n+'_Diffuse.jpg', n+'_nor_gl.jpg'])
const images = ['color.jpg','field.png','city.png','satellite.jpg']
const binaries = ['lanes.bin','setbacks.bin','elev.bin','beaches.bin','relief.bin','carving.bin']
const mime = {'.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.bin':'application/octet-stream'}
const links = {}
for (const name of ['three.js', ...images, ...surfaces, ...binaries]) {
  const input = join(root, 'data', name)
  const data = readFileSync(input)
  if (offline) {
    links[name] = 'data:' + mime[extname(name)] + ';base64,' + data.toString('base64')
  } else {
    const hash = createHash('sha256').update(data).digest('hex').slice(0,12)
    copyFileSync(input, join(folder, name))
    links[name] = './' + name + '?v=' + hash
  }
}
const tags = {resources: JSON.stringify(links), scans: JSON.stringify(surfaces), maps: JSON.stringify(images), bins: JSON.stringify(binaries)}
const expand = text => text.replace(/@(resources|maps|scans|bins|[\w-]+\.(?:js|json|css|in))\b/g, (_, key) => {
  if (key in tags) return tags[key]
  if (key.endsWith('.json')) return JSON.stringify(JSON.parse(source(key))).replaceAll('<','\\u003c')
  return expand(source(key))
})
const license = readFileSync(join(root, 'three-LICENSE.txt'), 'utf8')
const page = expand(source('page.in')).replace('</dialog>', () => '<details><summary>Three.js MIT License</summary>'+license+'</details></dialog>')
writeFileSync(target, page, {flag:offline?'wx':'w'})
console.log(target)
