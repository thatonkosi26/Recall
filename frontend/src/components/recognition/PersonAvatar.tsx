import { useRef } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { useProfilePhoto } from '../../hooks/useProfilePhoto'
import type { Person } from '../../types'

export function PersonAvatar({ person, size = 'large' }: { person: Person; size?: 'small' | 'large' }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { photoUrl, saveFile, removePhoto } = useProfilePhoto(person.id)

  return (
    <div className={`avatar-editor avatar-editor-${size}`}>
      <div className={`person-avatar avatar-${size}`} role="img" aria-label={photoUrl ? `${person.name}'s profile picture` : `${person.name}'s initials`}>
        {photoUrl ? <img src={photoUrl} alt="" /> : <span>{person.initials}</span>}
      </div>
      <button className="avatar-edit-button" type="button" aria-label={`Change ${person.name}'s profile picture`} title="Change profile picture" onClick={() => inputRef.current?.click()}><ImagePlus size={size === 'small' ? 13 : 15} /></button>
      {photoUrl && <button className="avatar-remove-button" type="button" aria-label={`Remove ${person.name}'s profile picture`} title="Remove profile picture" onClick={removePhoto}><Trash2 size={12} /></button>}
      <input ref={inputRef} className="avatar-file-input" type="file" accept="image/jpeg,image/png,image/webp" aria-label={`Choose a new picture for ${person.name}`} onChange={(event) => {
        const file = event.currentTarget.files?.[0]
        if (file) void saveFile(file)
        event.currentTarget.value = ''
      }} />
    </div>
  )
}
