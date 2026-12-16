import { useEffect, useState, type FormEvent } from 'react'
import type { Profile } from '../../types/api'
import api from '../services/api'
import { badge, btn, inputCls, labelCls } from '../ui'

const fields = [
  ['location', 'Current location', 'Padang, Indonesia', 100],
  ['email', 'Public email', 'hello@example.com', 254],
  ['github', 'GitHub username', 'rillToMe', 39],
  ['tiktok', 'TikTok username', 'goodvibes_music28', 24],
  ['instagram', 'Instagram username', 'rill_lyrics', 30],
] as const

export default function ProfileManager() {
  const [profile, setProfile] = useState<Profile>()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.getProfile().then(({ data }) => {
      if (!data) throw new Error()
      setProfile(data)
    }).catch(() => setError('Could not load your profile. Refresh to try again.'))
  }, [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile || saving) return
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      const { data } = await api.updateProfile({
        ...profile, location: profile.location.trim(), email: profile.email.trim(),
        github: profile.github.trim().replace(/^@/, ''), tiktok: profile.tiktok.trim().replace(/^@/, ''),
        instagram: profile.instagram.trim().replace(/^@/, ''),
      })
      if (!data) throw new Error('Could not confirm the update. Refresh to check your profile.')
      setProfile(data)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile.')
    } finally {
      setSaving(false)
    }
  }

  if (!profile) return <p role="status">{error || 'Loading profile…'}</p>

  return <form onSubmit={save} onChange={() => { setSaved(false); setError('') }}>
    <div className="admin-panel-head">
      <div>
        <h2 className="admin-page-title">Public profile</h2>
        <p className="admin-page-sub">These details appear on your portfolio.</p>
      </div>
    </div>
    <fieldset disabled={saving} className="admin-card admin-card-pad space-y-5 min-w-0 max-w-3xl">
      <label className="flex flex-wrap items-center gap-3 cursor-pointer">
        <input type="checkbox" checked={profile.available} className="size-5"
          onChange={e => setProfile({ ...profile, available: e.target.checked })} />
        Available for work
        <span className={profile.available ? badge.green : badge.red}>{profile.available ? 'Available' : 'Not available'}</span>
      </label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map(([key, label, example, maxLength]) => <label key={key} className="min-w-0">
          <span className={labelCls}>{label}</span>
          <input className={inputCls} type={key === 'email' ? 'email' : 'text'} name={key} required
            maxLength={maxLength} placeholder={example} value={profile[key]}
            onChange={e => setProfile({ ...profile, [key]: e.target.value })} />
        </label>)}
      </div>
      <p className="admin-hint">Enter usernames, not links. GitHub also sets the account shown in recent activity.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btn.primary}>{saving ? 'Saving…' : 'Save profile'}</button>
        <span role="status" className="admin-page-sub">{saved && 'Profile saved. Allow about a minute for the site to update.'}</span>
        {error && <p role="alert" style={{ color: 'var(--a-red)' }}>{error}</p>}
      </div>
    </fieldset>
  </form>
}
