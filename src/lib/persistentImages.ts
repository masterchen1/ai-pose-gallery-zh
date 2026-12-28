import type { RecipeState } from '@/types/gallery'
import { referenceImageUrl } from './recipeImages'

async function fetchImageDataUrl(src: string): Promise<string | null> {
  try {
    const response = await fetch(src)
    if (!response.ok) return null
    const blob = await response.blob()
    if (!blob.type.startsWith('image/')) return null
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('图片读取失败'))
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

export async function durableImage(url: string): Promise<string> {
  if (url.startsWith('data:image/')) return url
  // 1) Direct fetch works when the image host sends CORS headers.
  const direct = await fetchImageDataUrl(referenceImageUrl(url))
  if (direct) return direct
  // 2) Fallback through same-origin /api/proxy for cross-origin image URLs without CORS.
  if (/^https?:\/\//i.test(url) && typeof window !== 'undefined') {
    try {
      const headers = new Headers({ 'x-target-url': url })
      const proxied = await fetch('/api/proxy', { method: 'GET', headers })
      if (proxied.ok) {
        const blob = await proxied.blob()
        if (blob.type.startsWith('image/')) {
          return await new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(String(reader.result))
            reader.onerror = () => reject(new Error('图片读取失败'))
            reader.readAsDataURL(blob)
          })
        }
      }
    } catch {}
  }
  // 3) Never fail a completed generation solely because the URL cannot be re-downloaded.
  return url
}
export async function durableRecipe(recipe: RecipeState) {
  const next = structuredClone(recipe)
  for (const item of [next.character, next.portrait, next.costume, next.pose]) {
    if (item?.source === 'upload') {
      item.原图 = await durableImage(item.原图)
      item.缩略图 = item.原图
      if ('预览图' in item) item.预览图 = item.原图
    }
  }
  for (const image of [...(next.extraImages || []), ...Object.values(next.workflowImages || {})]) image.url = await durableImage(image.url)
  return next
}
