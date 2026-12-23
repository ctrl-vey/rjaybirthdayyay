import pageAssetsManifest from 'virtual:page-assets'
import SITE_CONFIG from '../config/content'

/**
 * Resolve a public asset path cleanly in both Vite dev (/) and static builds (./).
 */
export function resolvePublicAsset(path) {
  if (!path) return ''
  if (/^(https?:|data:|blob:)/.test(path)) return path
  const base = import.meta.env.BASE_URL || '/'
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  const cleanPath = path.replace(/^\/+/, '')
  return `${cleanBase}${cleanPath}`
}

/**
 * Returns the F1 car image URL from public/assets/f1-car.png (/assets/f1-car.png).
 */
export function getCarImageUrl() {
  return resolvePublicAsset(SITE_CONFIG.carImage || pageAssetsManifest.carPath || '/assets/f1-car.png')
}

/**
 * Automatically returns all photos detected inside public/assets/{folder}/
 * enriched with their editable titles, captions, and messages from SITE_CONFIG.
 * Never mixes photos across numbered folders.
 */
export function getPagePhotos(folderNumber) {
  const key = String(folderNumber)
  const detected = pageAssetsManifest.pages?.[key] || []
  const pageConfig = SITE_CONFIG[`page${key}`]?.photos || { byFilename: {}, items: [] }

  return detected.map((file, index) => {
    const byName = pageConfig.byFilename?.[file.filename]
    const byIndex = pageConfig.items?.[index]
    const meta = byName || byIndex || {}

    return {
      id: `${key}-${file.filename}`,
      index,
      folder: key,
      filename: file.filename,
      src: resolvePublicAsset(file.path),
      title: meta.title || `Memory ${String(index + 1).padStart(2, '0')}`,
      caption: meta.caption || `Keepsake #${index + 1}`,
      message: meta.message || 'A special little moment saved for today.',
    }
  })
}

export { pageAssetsManifest }
