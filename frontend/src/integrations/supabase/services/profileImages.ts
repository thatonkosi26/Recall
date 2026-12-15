import { supabase } from '../client'

const bucket = 'person-profile-images'
const acceptedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxBytes = 8 * 1024 * 1024

function client() { if (!supabase) throw new Error('Supabase is not configured.'); return supabase }
function validate(file: File) { if (!acceptedTypes.has(file.type)) throw new Error('Choose a JPG, PNG, or WebP image.'); if (file.size > maxBytes) throw new Error('Choose an image smaller than 8 MB.') }

export const profileImagesService = {
  async upload(personId: string, file: File) {
    validate(file)
    const db = client()
    const { data: { user }, error: authError } = await db.auth.getUser()
    if (authError) throw authError
    if (!user) throw new Error('Sign in to upload a profile image.')
    const { data: existingPerson, error: personError } = await db.from('people').select('profile_image_path').eq('id', personId).single()
    if (personError) throw personError
    const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]
    const path = `${user.id}/${personId}/${crypto.randomUUID()}.${extension}`
    const { error } = await db.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false })
    if (error) throw error
    const { error: updateError } = await db.from('people').update({ profile_image_path: path }).eq('id', personId)
    if (updateError) { await db.storage.from(bucket).remove([path]); throw updateError }
    if (existingPerson.profile_image_path) await db.storage.from(bucket).remove([existingPerson.profile_image_path])
    return path
  },
  async signedUrl(path: string) { const { data, error } = await client().storage.from(bucket).createSignedUrl(path, 60 * 60); if (error) throw error; return data.signedUrl },
  async remove(personId: string, path: string) { const db = client(); const { error: updateError } = await db.from('people').update({ profile_image_path: null }).eq('id', personId); if (updateError) throw updateError; const { error } = await db.storage.from(bucket).remove([path]); if (error) throw error },
}
