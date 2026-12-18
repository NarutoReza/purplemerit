export const PASSWORD_SYMBOLS = '!@#$%^&*()_+-=[]{}|;:\'",.< >/?~`'

export function isValidPassword(password: string): boolean {
  if (password.length < 8) return false
  if (!/[a-zA-Z]/.test(password)) return false
  if (!/[0-9]/.test(password)) return false
  if (!PASSWORD_SYMBOLS.split('').some(s => password.includes(s))) return false
  return true
}
