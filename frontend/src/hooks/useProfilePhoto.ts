import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../integrations/supabase/AuthContext'
import { peopleService } from '../integrations/supabase/services/people'
import { profileImagesService } from '../integrations/supabase/services/profileImages'

type ProfilePhotoEvent = CustomEvent<{ personId: string; url: string }>
function announcePhoto(personId: string, url: string) {
  window.dispatchEvent(new CustomEvent('recall:profile-photo-updated', { detail: { personId, url } }))
}

export function useProfilePhoto(personId: string) {
  const auth = useAuth()
  const [photoUrl, setPhotoUrl] = useState('')
  const [photoLoading, setPhotoLoading] = useState(false)
  const [photoError, setPhotoError] = useState('')

  useEffect(() => {
    let cancelled = false
    const onPhotoChange = (event: Event) => {
      const detail = (event as ProfilePhotoEvent).detail
      if (detail.personId === personId) { setPhotoUrl(detail.url); setPhotoError('') }
    }
    window.addEventListener('recall:profile-photo-updated', onPhotoChange)
    setPhotoUrl('')
    setPhotoError('')
    if (!auth.configured || !personId) { setPhotoLoading(false); return () => { cancelled = true; window.removeEventListener('recall:profile-photo-updated', onPhotoChange) } }
    setPhotoLoading(true)
    void peopleService.list().then(async (people) => {
      const path = people.find((person) => person.id === personId)?.profile_image_path
      if (!path) return
      const url = await profileImagesService.signedUrl(path)
      if (!cancelled) setPhotoUrl(url)
    }).catch((error: unknown) => { if (!cancelled) { setPhotoUrl(''); setPhotoError(error instanceof Error ? error.message : 'Profile photo could not be loaded.') } }).finally(() => { if (!cancelled) setPhotoLoading(false) })
    return () => { cancelled = true; window.removeEventListener('recall:profile-photo-updated', onPhotoChange) }
  }, [auth.configured, personId])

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
      if (!auth.configured) throw new Error('Connect Supabase before saving a profile picture.')
      const path = await profileImagesService.upload(personId, file)
      const url = await profileImagesService.signedUrl(path)
      setPhotoUrl(url)
      setPhotoError('')
      announcePhoto(personId, url)
      toast.success('Profile picture updated securely.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'This picture could not be saved.')
    }
  }, [auth.configured, personId])

  const removePhoto = useCallback(() => {
    try {
      if (!auth.configured) throw new Error('Connect Supabase before managing profile pictures.')
      void peopleService.list().then(async (people) => {
        const path = people.find((person) => person.id === personId)?.profile_image_path
        if (path) await profileImagesService.remove(personId, path)
        setPhotoUrl('')
        announcePhoto(personId, '')
        toast.success('Profile picture removed.')
      }).catch(() => toast.error('The profile picture could not be removed.'))
    } catch {
      toast.error('The profile picture could not be removed.')
    }
  }, [auth.configured, personId])

  return { photoUrl, photoLoading, photoError, saveFile, removePhoto }
}
