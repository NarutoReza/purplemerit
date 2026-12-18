import type { User } from '../types/index.ts'
import defaultUsers from '../data/users.json'

const IS_DEV = import.meta.env.DEV

export async function loadUsers(): Promise<User[]> {
  if (IS_DEV) {
    const res = await fetch('/api/users')
    return res.json()
  }
  const stored = localStorage.getItem('puple_merit_users')
  if (stored) return JSON.parse(stored)
  return defaultUsers as User[]
}

export async function saveUsers(users: User[]): Promise<void> {
  if (IS_DEV) {
    await fetch('/api/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(users),
    })
    return
  }
  localStorage.setItem('puple_merit_users', JSON.stringify(users))
}

export async function uploadAvatar(dataUrl: string, userId: string): Promise<string> {
  if (IS_DEV) {
    const res = await fetch('/api/upload-avatar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl, userId }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Upload failed')
    return data.url
  }
  // In production, store avatar as data URL directly
  return dataUrl
}
