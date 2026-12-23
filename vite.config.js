import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

const VIRTUAL_ID = 'virtual:page-assets'
const RESOLVED_ID = '\0' + VIRTUAL_ID
const IMAGE_RE = /\.(jpe?g|png|webp|gif|avif)$/i
const FOLDERS = ['1', '2', '3', '4', '5']

function scanPageAssets(rootDir) {
  const publicAssetsDir = path.resolve(rootDir, 'public', 'assets')
  const pages = {}

  for (const folder of FOLDERS) {
    const dir = path.join(publicAssetsDir, folder)
    if (!fs.existsSync(dir)) {
      pages[folder] = []
      continue
    }
    const files = fs
      .readdirSync(dir)
      .filter((name) => !name.startsWith('.') && IMAGE_RE.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
      .map((name) => ({
        filename: name,
        path: `/assets/${folder}/${name}`,
        relativePath: `assets/${folder}/${name}`,
      }))
    pages[folder] = files
  }

  const carExists = fs.existsSync(path.join(publicAssetsDir, 'f1-car.png'))

  return {
    pages,
    carPath: '/assets/f1-car.png',
    carRelativePath: 'assets/f1-car.png',
    carExists,
  }
}

function pageAssetsPlugin() {
  let rootDir = process.cwd()

  return {
    name: 'birthday-gp-page-assets',
    configResolved(config) {
      rootDir = config.root
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
    },
    load(id) {
      if (id !== RESOLVED_ID) return
      const manifest = scanPageAssets(rootDir)
      return `export default ${JSON.stringify(manifest, null, 2)};`
    },
    configureServer(server) {
      const assetsDir = path.resolve(rootDir, 'public', 'assets')
      if (fs.existsSync(assetsDir)) {
        server.watcher.add(assetsDir)
      }
      const reload = (filePath) => {
        if (!filePath.startsWith(assetsDir)) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', reload)
      server.watcher.on('unlink', reload)
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwind(), pageAssetsPlugin()],
})
