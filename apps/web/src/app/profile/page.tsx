'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { api } from '@/lib/api'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { apiErrorMessage } from '@/lib/utils'

export default function ProfilePage() {
  const router = useRouter()
  const { isAuthenticated, hasHydrated, user, setUser } = useAuthStore()

  const [name, setName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [savingPw, setSavingPw] = useState(false)

  useEffect(() => {
    if (!hasHydrated) return
    if (!isAuthenticated) { router.push('/auth/login'); return }
    // Load fresh profile (store may be stale after edits elsewhere).
    api.me.profile().then((r) => {
      setUser(r.data.data)
      setName(r.data.data.name ?? '')
      setAvatarUrl(r.data.data.avatarUrl ?? '')
    })
  }, [hasHydrated, isAuthenticated, router, setUser])

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    setProfileMsg(null)
    try {
      const res = await api.me.updateProfile({ name: name.trim() || null, avatarUrl: avatarUrl.trim() || null })
      setUser(res.data.data)
      setProfileMsg({ ok: true, text: 'Профиль сохранён' })
    } catch (err) {
      setProfileMsg({ ok: false, text: apiErrorMessage(err, 'Не удалось сохранить') })
    } finally {
      setSavingProfile(false)
    }
  }

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingPw(true)
    setPwMsg(null)
    try {
      await api.me.changePassword(currentPassword, newPassword)
      setPwMsg({ ok: true, text: 'Пароль изменён' })
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      setPwMsg({ ok: false, text: apiErrorMessage(err, 'Не удалось изменить пароль') })
    } finally {
      setSavingPw(false)
    }
  }

  if (!hasHydrated || !user) {
    return <div className="flex items-center justify-center h-64 text-text-muted">Загрузка...</div>
  }

  const initials = (user.name || user.email).slice(0, 2).toUpperCase()
  const inputClass =
    'w-full bg-bg-page border border-border rounded-btn px-3 py-2 text-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent'

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="flex items-center gap-4 mb-8">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="" className="w-16 h-16 rounded-full object-cover border border-border" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-accent/15 text-accent flex items-center justify-center text-xl font-semibold">
            {initials}
          </div>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-text-primary">{user.name || 'Профиль'}</h1>
            <Badge variant={user.role === 'FREE' ? 'default' : 'premium'}>{user.role}</Badge>
          </div>
          <p className="text-text-muted text-sm">{user.email}</p>
        </div>
      </div>

      {/* Profile form */}
      <Card className="mb-6 py-6">
        <h2 className="text-base font-medium text-text-primary mb-4">Личные данные</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <label className="block text-xs text-text-hint mb-1.5">Имя</label>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ваше имя" maxLength={60} />
          </div>
          <div>
            <label className="block text-xs text-text-hint mb-1.5">Ссылка на аватар</label>
            <input className={inputClass} value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" variant="primary" size="sm" disabled={savingProfile}>
              {savingProfile ? 'Сохранение…' : 'Сохранить'}
            </Button>
            {profileMsg && (
              <span className={`text-sm ${profileMsg.ok ? 'text-emerald-400' : 'text-red-400'}`}>{profileMsg.text}</span>
            )}
          </div>
        </form>
      </Card>

      {/* Password form */}
      <Card className="py-6">
        <h2 className="text-base font-medium text-text-primary mb-4">Смена пароля</h2>
        <form onSubmit={savePassword} className="space-y-4">
          <div>
            <label className="block text-xs text-text-hint mb-1.5">Текущий пароль</label>
            <input type="password" className={inputClass} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs text-text-hint mb-1.5">Новый пароль</label>
            <input type="password" className={inputClass} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required />
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" variant="outline" size="sm" disabled={savingPw}>
              {savingPw ? 'Сохранение…' : 'Изменить пароль'}
            </Button>
            {pwMsg && <span className={`text-sm ${pwMsg.ok ? 'text-emerald-400' : 'text-red-400'}`}>{pwMsg.text}</span>}
          </div>
        </form>
      </Card>
    </div>
  )
}
