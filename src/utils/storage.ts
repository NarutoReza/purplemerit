import type { User } from '../types/index.ts'

export async function loadUsers(): Promise<User[]> {
  const res = await fetch('/api/users')
  return res.json()
}

export async function saveUsers(users: User[]): Promise<void> {
  await fetch('/api/users', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(users),
  })
}

export async function uploadAvatar(dataUrl: string, userId: string): Promise<string> {
  const res = await fetch('/api/upload-avatar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataUrl, userId }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Upload failed')
  return data.url
}
