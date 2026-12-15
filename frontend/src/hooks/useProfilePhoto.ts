import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

const storageKey = 'recall-demo-profile-photos'
const changeEvent = 'recall-demo-profile-photo-changed'
type PhotoMap = Record<string, string>

function readPhotos(): PhotoMap {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value as PhotoMap : {}
  } catch {
    return {}
  }
}

function updatePhoto(personId: string, photoUrl: string | null) {
  const photos = readPhotos()
  if (photoUrl) photos[personId] = photoUrl
  else delete photos[personId]
  localStorage.setItem(storageKey, JSON.stringify(photos))
  window.dispatchEvent(new CustomEvent(changeEvent, { detail: { personId, photoUrl } }))
}

function resizePhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('This picture could not be opened.'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('This picture format could not be used.'))
      image.onload = () => {
        const maxDimension = 640
        const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const context = canvas.getContext('2d')
        if (!context) return reject(new Error('This picture could not be prepared.'))
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export function useProfilePhoto(personId: string) {
  const [photoUrl, setPhotoUrl] = useState(() => readPhotos()[personId] ?? '')

  useEffect(() => {
    const syncPhoto = (event: Event) => {
      const detail = (event as CustomEvent<{ personId: string; photoUrl: string | null }>).detail
      if (detail?.personId === personId) setPhotoUrl(detail.photoUrl ?? '')
    }
    const syncAcrossWindows = (event: StorageEvent) => {
      if (event.key === storageKey) setPhotoUrl(readPhotos()[personId] ?? '')
    }
    window.addEventListener(changeEvent, syncPhoto)
    window.addEventListener('storage', syncAcrossWindows)
    return () => {
      window.removeEventListener(changeEvent, syncPhoto)
      window.removeEventListener('storage', syncAcrossWindows)
    }
  }, [personId])

  const saveFile = useCallback(async (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Choose a JPG, PNG, or WebP picture.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error('Choose a picture smaller than 8 MB.')
      return
    }
    try {
      const resized = await resizePhoto(file)
      updatePhoto(personId, resized)
      toast.success('Profile picture updated on this device.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'This picture could not be saved.')
    }
  }, [personId])

  const removePhoto = useCallback(() => {
    try {
      updatePhoto(personId, null)
      toast.success('Profile picture removed.')
    } catch {
      toast.error('The profile picture could not be removed.')
    }
  }, [personId])

  return { photoUrl, saveFile, removePhoto }
}
