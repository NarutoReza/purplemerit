import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.tsx'
import type { User } from '../types/index.ts'
import googleLogo from '../assets/images/google-logo.svg'
import appleLogo from '../assets/images/apple-logo.svg'
import deviceMobileIcon from '../assets/images/DeviceMobile.svg'
import envelopeIcon from '../assets/images/Envelope.svg'
import arrowLeftIcon from '../assets/images/ArrowLeft.svg'
import userProfileIcon from '../assets/images/user-complete-profile.svg'
import zoomIcon from '../assets/images/profile-photo-zoom.svg'
import { isValidPassword } from '../utils/validation.ts'
import { uploadAvatar } from '../utils/storage.ts'
import './AuthModal.css'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

type Step = 'email' | 'mobile' | 'otp' | 'password' | 'forgot-password' | 'reset-password' | 'register' | 'profile' | 'crop' | 'upload-failed'

export default function AuthModal() {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [username, setUsername] = useState('')
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', ''])
  const [resendTimer, setResendTimer] = useState(30)
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [imgNatural, setImgNatural] = useState({ w: 0, h: 0 })

  // Pending user during onboarding — NOT in auth context yet
  const [pendingUser, setPendingUser] = useState<User | null>(null)
  const [avatarError, setAvatarError] = useState('')
  const [passwordError, setPasswordError] = useState(false)
  const [emailError, setEmailError] = useState(false)
  const [otpError, setOtpError] = useState(false)
  const [usernameError, setUsernameError] = useState(false)
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([])

  const fileInputRef = useRef<HTMLInputElement>(null)
  const cropContainerRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const dragStart = useRef({ x: 0, y: 0 })
  const offsetStart = useRef({ x: 0, y: 0 })

  const { closeModal, login, loginByPhone, saveUser, setLoggedInUser, emailExists, phoneExists, findByEmail, findByPhone, users } = useAuth()

  const emailValid = isValidEmail(email)
  const phoneValid = /^\d{10}$/.test(phone.replace(/\s/g, ''))
  const passwordValid = isValidPassword(password)
  const profileValid = firstName.trim() !== '' && lastName.trim() !== '' && username.trim() !== '' && avatarUrl !== null

  // Route existing user based on onboarding progress
  function routeAfterLogin(user: User) {
    if (!user.profileComplete) {
      // Existing user with incomplete profile — treat as pending
      setPendingUser(user)
      setStep('profile')
      return
    }
    if (!user.siteCustomized) {
      closeModal()
      navigate('/website-preview')
      return
    }
    closeModal()
    navigate('/dashboard')
  }

  // ─── EMAIL SUBMIT ───
  function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!emailValid) {
      setEmailError(true)
      return
    }

    if (emailExists(email)) {
      setStep('password')
    } else {
      setStep('register')
    }
  }

  // ─── PASSWORD SUBMIT (existing email user) ───
  function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const loginErr = login(email, password)
    if (loginErr) { setError(loginErr); setPasswordError(true); return }
    const user = findByEmail(email)
    if (user) routeAfterLogin(user)
  }

  // ─── MOBILE SUBMIT ───
  function handleMobileSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!phoneValid) return
    setOtp(['', '', '', '', '', ''])
    setResendTimer(30)
    setError('')
    setStep('otp')
  }

  // ─── REGISTER SUBMIT (new user, create password) ───
  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!passwordValid) {
      setPasswordError(true)
      return
    }

    // Create user and save to users.json, but do NOT set in auth context
    const newUser: User = {
      id: crypto.randomUUID(),
      name: email.split('@')[0],
      email,
      password,
    }
    await saveUser(newUser)
    setPendingUser(newUser)
    setStep('profile')
  }

  // ─── OTP VERIFY ───
  async function handleOtpVerify(e: React.FormEvent) {
    e.preventDefault()
    if (!otpValid) return
    if (new Set(otp).size === 1) {
      setOtpError(true)
      setError('Invalid verification code. Please try again.')
      return
    }
    setOtpError(false)
    const normalizedPhone = '+91' + phone.replace(/\s/g, '')

    if (phoneExists(normalizedPhone)) {
      // Existing mobile user → login and route based on progress
      const loginErr = loginByPhone(normalizedPhone)
      if (loginErr) { setError(loginErr); return }
      const user = findByPhone(normalizedPhone)
      if (user) routeAfterLogin(user)
    } else {
      // New mobile user → create user, save to file, go to profile
      const fakeEmail = `${normalizedPhone}@phone.local`
      const newUser: User = {
        id: crypto.randomUUID(),
        name: normalizedPhone,
        email: fakeEmail,
        password: crypto.randomUUID(),
        phone: normalizedPhone,
      }
      await saveUser(newUser)
      setPendingUser(newUser)
      setStep('profile')
    }
  }

  function generateUsernameSuggestions(base: string): string[] {
    const suggestions: string[] = []
    if (firstName && lastName) {
      suggestions.push(`${base}.${lastName.trim().toLowerCase()}`)
    }
    if (lastName) {
      suggestions.push(`${base}_${lastName.trim().charAt(0).toLowerCase()}`)
    }
    suggestions.push(`its${base}`)
    return suggestions.filter(s => !users.some(u => u.username === s)).slice(0, 3)
  }

  // ─── PROFILE SUBMIT ───
  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!profileValid || !pendingUser) return

    const taken = users.some(u => u.id !== pendingUser.id && u.username === username.trim())
    if (taken) {
      setUsernameError(true)
      setUsernameSuggestions(generateUsernameSuggestions(username.trim()))
      return
    }

    const completed: User = {
      ...pendingUser,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim(),
      name: `${firstName.trim()} ${lastName.trim()}`,
      avatar: avatarUrl || undefined,
      profileComplete: true,
    }

    // Save updated user to file
    await saveUser(completed)
    // NOW commit to auth context — user is authenticated
    setLoggedInUser(completed)
    closeModal()
    navigate('/website-preview')
  }

  function handleBack() {
    setStep('email')
    setPassword('')
    setShowPassword(false)
    setError('')
    setPasswordError(false)
    setEmailError(false)
    setOtpError(false)
  }

  function handleAvatarClick() {
    fileInputRef.current?.click()
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setAvatarError('Unsupported format. Please use a PNG or JPG file.')
      e.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('This file is too large. Please use a PNG or JPG under 5MB.')
      e.target.value = ''
      return
    }
    setAvatarError('')
    const reader = new FileReader()
    reader.onload = () => {
      setCropImageSrc(reader.result as string)
      setZoom(1)
      setOffset({ x: 0, y: 0 })
      setStep('crop')
    }
    reader.onerror = () => {
      setStep('upload-failed')
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  function handleImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget
    setImgNatural({ w: img.naturalWidth, h: img.naturalHeight })
  }

  function getDisplayDimensions() {
    if (!cropContainerRef.current || imgNatural.w === 0) return null
    const containerSize = cropContainerRef.current.offsetWidth
    const baseScale = containerSize / Math.min(imgNatural.w, imgNatural.h)
    const scale = baseScale * zoom
    const displayW = imgNatural.w * scale
    const displayH = imgNatural.h * scale
    return { containerSize, displayW, displayH }
  }

  function clampOffset(ox: number, oy: number) {
    const dims = getDisplayDimensions()
    if (!dims) return { x: ox, y: oy }
    const { containerSize, displayW, displayH } = dims
    const maxX = (displayW - containerSize) / 2
    const maxY = (displayH - containerSize) / 2
    return {
      x: Math.max(-maxX, Math.min(maxX, ox)),
      y: Math.max(-maxY, Math.min(maxY, oy)),
    }
  }

  function getImageStyle() {
    const dims = getDisplayDimensions()
    if (!dims) return {}
    const { containerSize, displayW, displayH } = dims
    const clamped = clampOffset(offset.x, offset.y)
    return {
      width: `${displayW}px`,
      height: `${displayH}px`,
      left: `${containerSize / 2 - displayW / 2 + clamped.x}px`,
      top: `${containerSize / 2 - displayH / 2 + clamped.y}px`,
    }
  }

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true
    dragStart.current = { x: e.clientX, y: e.clientY }
    offsetStart.current = { ...offset }
  }, [offset])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current) return
    const rawX = offsetStart.current.x + (e.clientX - dragStart.current.x)
    const rawY = offsetStart.current.y + (e.clientY - dragStart.current.y)
    setOffset(clampOffset(rawX, rawY))
  }, [])

  const handleMouseUp = useCallback(() => {
    isDragging.current = false
  }, [])

  useEffect(() => {
    if (step === 'crop') {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [step, handleMouseMove, handleMouseUp])

  useEffect(() => {
    if (step === 'otp' && resendTimer > 0) {
      const interval = setInterval(() => setResendTimer(t => t - 1), 1000)
      return () => clearInterval(interval)
    }
  }, [step, resendTimer])

  function handleOtpChange(index: number, value: string) {
    if (value && !/^\d$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    const newOtp = [...otp]
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || ''
    }
    setOtp(newOtp)
    const focusIndex = Math.min(pasted.length, 5)
    otpRefs.current[focusIndex]?.focus()
  }

  function handleResend() {
    setResendTimer(30)
    setOtp(['', '', '', '', '', ''])
    otpRefs.current[0]?.focus()
  }

  const otpValid = otp.every(d => d !== '')

  function formatPhoneDisplay(p: string): string {
    const digits = p.replace(/\s/g, '')
    if (digits.length <= 5) return digits
    return `${digits.slice(0, 5)} ${digits.slice(5)}`
  }

  function handleSaveCrop() {
    if (!cropImageSrc || !cropContainerRef.current || !pendingUser) return
    const containerSize = cropContainerRef.current.offsetWidth
    const baseScale = containerSize / Math.min(imgNatural.w, imgNatural.h)
    const scale = baseScale * zoom
    const displayW = imgNatural.w * scale
    const displayH = imgNatural.h * scale
    const clamped = clampOffset(offset.x, offset.y)
    const imgLeft = containerSize / 2 - displayW / 2 + clamped.x
    const imgTop = containerSize / 2 - displayH / 2 + clamped.y

    const circleR = containerSize / 2
    const circleCX = containerSize / 2
    const circleCY = containerSize / 2

    const srcX = (circleCX - circleR - imgLeft) / scale
    const srcY = (circleCY - circleR - imgTop) / scale
    const srcSize = (circleR * 2) / scale

    const canvas = document.createElement('canvas')
    canvas.width = 300
    canvas.height = 300
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = async () => {
      ctx.beginPath()
      ctx.arc(150, 150, 150, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(img, srcX, srcY, srcSize, srcSize, 0, 0, 300, 300)
      const dataUrl = canvas.toDataURL('image/png')
      try {
        const url = await uploadAvatar(dataUrl, pendingUser.id)
        setAvatarUrl(url)
        setStep('profile')
      } catch {
        setStep('upload-failed')
      }
    }
    img.src = cropImageSrc
  }

  function handleCancelCrop() {
    setCropImageSrc(null)
    setStep('profile')
  }

  const fileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept=".png,.jpg,.jpeg"
      onChange={handleFileSelect}
      style={{ display: 'none' }}
    />
  )

  // ─── UPLOAD FAILED STEP ───
  if (step === 'upload-failed') {
    return (
      <div className="modal-overlay">
        <div className="upload-failed-modal" onClick={e => e.stopPropagation()}>
          <h2 className="upload-failed-title">Upload failed</h2>
          <p className="upload-failed-subtitle">Check your connection and try again.</p>

          <div className="upload-failed-box">
            <div className="upload-failed-icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#353241" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <span className="upload-failed-box-text">Upload failed</span>
          </div>

          <div className="upload-failed-actions">
            <button type="button" className="upload-failed-cancel-btn" onClick={() => setStep('profile')}>
              Cancel
            </button>
            <button type="button" className="upload-failed-retry-btn" onClick={() => { setStep('profile'); setTimeout(() => fileInputRef.current?.click(), 100) }}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ─── CROP STEP ───
  if (step === 'crop') {
    return (
      <div className="modal-overlay">
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <h2 className="crop-title">Crop your photo</h2>
          <p className="crop-subtitle">For best results, use a PNG or JPG image at least 300 × 300px.</p>

          <div className="crop-container" ref={cropContainerRef}>
            {cropImageSrc && (
              <img
                src={cropImageSrc}
                alt="Crop preview"
                className="crop-image"
                style={getImageStyle()}
                onLoad={handleImageLoad}
                onMouseDown={handleMouseDown}
                draggable={false}
              />
            )}
            <div className="crop-circle-overlay" />
          </div>

          <div className="crop-zoom-row">
            <img src={zoomIcon} alt="Zoom out" className="crop-zoom-out-icon" />
            <div className="crop-slider-wrapper">
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={zoom}
                onChange={e => {
                  const newZoom = parseFloat(e.target.value)
                  setZoom(newZoom)
                  setOffset(prev => {
                    if (!cropContainerRef.current || imgNatural.w === 0) return prev
                    const containerSize = cropContainerRef.current.offsetWidth
                    const baseScale = containerSize / Math.min(imgNatural.w, imgNatural.h)
                    const scale = baseScale * newZoom
                    const displayW = imgNatural.w * scale
                    const displayH = imgNatural.h * scale
                    const maxX = (displayW - containerSize) / 2
                    const maxY = (displayH - containerSize) / 2
                    return {
                      x: Math.max(-maxX, Math.min(maxX, prev.x)),
                      y: Math.max(-maxY, Math.min(maxY, prev.y)),
                    }
                  })
                }}
                className="crop-slider"
              />
            </div>
            <img src={zoomIcon} alt="Zoom in" className="crop-zoom-in-icon" />
          </div>

          <div className="crop-actions">
            <button type="button" className="crop-cancel-btn" onClick={handleCancelCrop}>
              Cancel
            </button>
            <button type="button" className="crop-save-btn" onClick={handleSaveCrop}>
              Save Photo
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ─── PROFILE STEP ───
  if (step === 'profile') {
    return (
      <div className="modal-overlay">
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          {fileInput}
          <h2 className="profile-title">Complete your profile</h2>
          <p className="profile-subtitle">This is how fans will see you.</p>

          <div className={`profile-avatar ${avatarError ? 'profile-avatar-error' : ''}`} onClick={handleAvatarClick}>
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="profile-avatar-preview" />
            ) : (
              <img src={userProfileIcon} alt="Profile" className="profile-avatar-icon" />
            )}
            <span className="profile-avatar-badge">+</span>
          </div>

          {avatarError && (
            <p className="profile-avatar-error-text">
              <span className="profile-avatar-warning-icon">⚠</span> {avatarError}
            </p>
          )}

          {avatarUrl && (
            <button type="button" className="profile-replace-photo" onClick={handleAvatarClick}>
              Replace Photo
            </button>
          )}

          <form className="profile-form" onSubmit={handleProfileSubmit}>
            <div className="profile-name-row">
              <div className="profile-field">
                <label className="profile-label">First Name</label>
                <input
                  type="text"
                  placeholder="First name"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  className="auth-input"
                />
              </div>
              <div className="profile-field">
                <label className="profile-label">Last Name</label>
                <input
                  type="text"
                  placeholder="Last name"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  className="auth-input"
                />
              </div>
            </div>

            <div className="profile-field">
              <label className="profile-label">Username</label>
              <input
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={e => { setUsername(e.target.value); setUsernameError(false); setUsernameSuggestions([]) }}
                className={`auth-input ${usernameError ? 'auth-input-error' : ''}`}
              />
              {usernameError && (
                <>
                  <p className="profile-username-error-text">
                    <span className="profile-avatar-warning-icon">⚠</span> This username is already taken.
                  </p>
                  {usernameSuggestions.length > 0 && (
                    <div className="profile-username-suggestions">
                      <span className="profile-username-try">Try:</span>
                      {usernameSuggestions.map(s => (
                        <button
                          key={s}
                          type="button"
                          className="profile-username-chip"
                          onClick={() => { setUsername(s); setUsernameError(false); setUsernameSuggestions([]) }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
              <p className="profile-username-hint">creators.app/{username || 'username'}</p>
            </div>

            <button
              type="submit"
              className={`auth-btn-continue ${profileValid ? 'auth-btn-enabled' : ''}`}
              disabled={!profileValid}
            >
              Continue
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ─── REGISTER STEP ───
  if (step === 'register') {
    return (
      <div className="modal-overlay" onClick={closeModal}>
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <button type="button" className="auth-back-btn" onClick={handleBack}>
            <img src={arrowLeftIcon} alt="Back" className="auth-back-icon" />
          </button>

          <div className="auth-email-display">
            <span className="auth-email-text">{email}</span>
            <button type="button" className="auth-edit-btn" onClick={handleBack}>
              Edit
            </button>
          </div>

          <div className="auth-register-header">
            <h2 className="auth-register-title">Create a password</h2>
            <p className="auth-register-subtitle">You're creating a new Creators.app account.</p>
          </div>

          <form className="auth-register-form" onSubmit={handleRegisterSubmit}>
            <div className="auth-register-field-group">
              <div className="auth-password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setPasswordError(false) }}
                  className={`auth-password-input ${passwordError ? 'auth-password-input-error' : ''}`}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6C6C77" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6C6C77" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <p className="auth-password-hint">Use 8+ characters with a mix of letters, numbers & symbols.</p>
            </div>

            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className={`auth-btn-continue ${passwordValid ? 'auth-btn-enabled' : ''}`}
              disabled={!passwordValid}
            >
              Create Account
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ─── RESET PASSWORD STEP ───
  if (step === 'reset-password') {
    return (
      <div className="modal-overlay">
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <button type="button" className="auth-back-btn" onClick={() => setStep('password')}>
            <img src={arrowLeftIcon} alt="Back" className="auth-back-icon" />
          </button>

          <div className="auth-email-display">
            <span className="auth-email-text">{email}</span>
            <button type="button" className="auth-edit-btn" onClick={handleBack}>
              Edit
            </button>
          </div>

          <div className="auth-forgot-content">
            <h2 className="auth-forgot-title">Reset your password</h2>
            <p className="auth-forgot-subtitle">We'll send a reset link to the email above.</p>

            <button
              type="button"
              className="auth-btn-continue auth-btn-enabled"
              onClick={() => setStep('forgot-password')}
            >
              Send Reset Link
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ─── FORGOT PASSWORD STEP ───
  if (step === 'forgot-password') {
    return (
      <div className="modal-overlay">
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <button type="button" className="auth-back-btn" onClick={() => setStep('password')}>
            <img src={arrowLeftIcon} alt="Back" className="auth-back-icon" />
          </button>

          <div className="auth-email-display">
            <span className="auth-email-text">{email}</span>
            <button type="button" className="auth-edit-btn" onClick={handleBack}>
              Edit
            </button>
          </div>

          <div className="auth-forgot-content">
            <h2 className="auth-forgot-title">Check your inbox</h2>
            <p className="auth-forgot-subtitle">We've sent a password reset link to {email}.</p>

            <button
              type="button"
              className="auth-btn-continue auth-btn-enabled"
              onClick={() => setStep('password')}
            >
              Back to Log In
            </button>

            <p className="auth-forgot-resend">
              Didn't get it? <button type="button" className="auth-forgot-resend-btn" onClick={() => setStep('reset-password')}>Resend link</button>
            </p>
          </div>
        </div>
      </div>
    )
  }

  // ─── PASSWORD STEP (existing email user) ───
  if (step === 'password') {
    return (
      <div className="modal-overlay" onClick={closeModal}>
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <button type="button" className="auth-back-btn" onClick={handleBack}>
            <img src={arrowLeftIcon} alt="Back" className="auth-back-icon" />
          </button>

          <div className="auth-email-display">
            <span className="auth-email-text">{email}</span>
            <button type="button" className="auth-edit-btn" onClick={handleBack}>
              Edit
            </button>
          </div>

          <div className="auth-register-header">
            <h2 className="auth-register-title">Enter your password</h2>
            <p className="auth-register-subtitle">Welcome back! Please enter your password to sign in.</p>
          </div>

          <form className="auth-register-form" onSubmit={handlePasswordSubmit}>
            <div className="auth-password-field-group">
              <div className="auth-password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setPasswordError(false) }}
                  className={`auth-password-input ${passwordError ? 'auth-password-input-error' : ''}`}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6C6C77" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6C6C77" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              <button type="button" className="auth-forgot-password-btn" onClick={() => setStep('reset-password')}>
                Forgot password?
              </button>
            </div>

            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className={`auth-btn-continue ${password.length > 0 ? 'auth-btn-enabled' : ''}`}
              disabled={password.length === 0}
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ─── OTP STEP ───
  if (step === 'otp') {
    return (
      <div className="modal-overlay">
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <button type="button" className="auth-back-btn" onClick={() => { setStep('mobile'); setError('') }}>
            <img src={arrowLeftIcon} alt="Back" className="auth-back-icon" />
          </button>

          <div className="auth-otp-header">
            <h2 className="auth-otp-title">Enter verification code</h2>
            <p className="auth-otp-subtitle">We sent a 6-digit code to +91 {formatPhoneDisplay(phone)}.</p>
          </div>

          <form className="auth-otp-form" onSubmit={handleOtpVerify}>
            <div className="auth-otp-inputs">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { otpRefs.current[i] = el }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => { handleOtpChange(i, e.target.value); setOtpError(false) }}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  onPaste={i === 0 ? handleOtpPaste : undefined}
                  className={`auth-otp-box ${otpError ? 'auth-otp-box-error' : ''}`}
                />
              ))}
            </div>

            <p className="auth-otp-resend">
              Didn't get a code?{' '}
              {resendTimer > 0 ? (
                <span className="auth-otp-resend-timer">Resend in 00:{resendTimer.toString().padStart(2, '0')}</span>
              ) : (
                <button type="button" className="auth-otp-resend-btn" onClick={handleResend}>Resend</button>
              )}
            </p>

            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className={`auth-btn-continue ${otpValid ? 'auth-btn-enabled' : ''}`}
              disabled={!otpValid}
            >
              Verify
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ─── MOBILE STEP ───
  if (step === 'mobile') {
    return (
      <div className="modal-overlay" onClick={closeModal}>
        <div className="auth-modal" onClick={e => e.stopPropagation()}>
          <div className="auth-logo-circle" />

          <div className="auth-modal-header">
            <h2 className="auth-modal-title">Welcome to Creators.app</h2>
            <p className="auth-modal-subtitle">Please sign in or sign up below.</p>
          </div>

          <form className="auth-modal-form" onSubmit={handleMobileSubmit}>
            <div className="auth-field-header">
              <label htmlFor="auth-phone">Mobile number</label>
              <button type="button" className="auth-mobile-link" onClick={() => { setStep('email'); setError('') }}>
                <img src={envelopeIcon} alt="" className="auth-mobile-icon" />
                Use Email
              </button>
            </div>

            <div className="auth-phone-wrapper">
              <span className="auth-phone-prefix">+91</span>
              <input
                id="auth-phone"
                type="tel"
                placeholder="00000 00000"
                value={phone}
                onChange={e => {
                  const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 10)
                  if (digits.startsWith('0')) return
                  setPhone(digits)
                }}
                className="auth-phone-input"
              />
            </div>

            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className={`auth-btn-continue ${phoneValid ? 'auth-btn-enabled' : ''}`}
              disabled={!phoneValid}
            >
              Send Code
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ─── EMAIL STEP ───
  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="auth-modal" onClick={e => e.stopPropagation()}>
        <div className="auth-logo-circle" />

        <div className="auth-modal-header">
          <h2 className="auth-modal-title">Welcome to Creators.app</h2>
          <p className="auth-modal-subtitle">Please sign in or sign up below.</p>
        </div>

        <form className="auth-modal-form" onSubmit={handleEmailSubmit}>
          <div className="auth-field-header">
            <label htmlFor="auth-email">Email</label>
            <button type="button" className="auth-mobile-link" onClick={() => { setStep('mobile'); setError('') }}>
              <img src={deviceMobileIcon} alt="" className="auth-mobile-icon" />
              Use Mobile Number
            </button>
          </div>

          <input
            id="auth-email"
            type="email"
            placeholder="you@email.com"
            value={email}
            onChange={e => { setEmail(e.target.value); setEmailError(false) }}
            className={`auth-input ${emailError ? 'auth-input-error' : ''}`}
          />

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className={`auth-btn-continue ${emailValid ? 'auth-btn-enabled' : ''}`}
            disabled={!emailValid}
          >
            Continue with Email
          </button>
        </form>

        <hr className="auth-divider" />

        <div className="auth-social-buttons">
          <button type="button" className="auth-btn-social">
            <img src={googleLogo} alt="Google" className="auth-social-icon" />
            Sign in with Google
          </button>
          <button type="button" className="auth-btn-social">
            <img src={appleLogo} alt="Apple" className="auth-social-icon" />
            Sign in with Apple
          </button>
        </div>
      </div>
    </div>
  )
}
