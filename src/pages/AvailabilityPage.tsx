import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.tsx'
import { useNavigationGuard } from '../context/NavigationGuardContext.tsx'
import { CaretDown, Check } from '@phosphor-icons/react'
import ArrowLeftIcon from '../assets/images/ArrowLeft.svg'
import GlobeIcon from '../assets/images/Globe.svg'
import TimeSlotEditor from '../components/TimeSlotEditor.tsx'
import CopyHoursModal from '../components/CopyHoursModal.tsx'
import AddUnavailableDaysModal from '../components/AddUnavailableDaysModal.tsx'
import './AvailabilityPage.css'

interface TimeSlot {
  start: string
  end: string
}

interface DaySchedule {
  enabled: boolean
  slots: TimeSlot[]
}

interface UnavailableDay {
  id: string
  label: string
  dateRange: string
  title: string
  description: string
  startDate: string
  endDate: string
}

type WeekDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'

const STORAGE_KEY = 'availability_data'

const DEFAULT_SCHEDULE: Record<WeekDay, DaySchedule> = {
  Monday: { enabled: true, slots: [{ start: '10:00 AM', end: '1:00 PM' }, { start: '3:00 PM', end: '6:00 PM' }] },
  Tuesday: { enabled: true, slots: [{ start: '10:00 AM', end: '1:00 PM' }, { start: '2:00 PM', end: '6:00 PM' }] },
  Wednesday: { enabled: true, slots: [{ start: '10:00 AM', end: '6:00 PM' }] },
  Thursday: { enabled: true, slots: [{ start: '11:00 AM', end: '1:00 PM' }, { start: '2:00 PM', end: '6:00 PM' }] },
  Friday: { enabled: true, slots: [{ start: '10:00 AM', end: '4:00 PM' }] },
  Saturday: { enabled: true, slots: [{ start: '11:00 AM', end: '2:00 PM' }] },
  Sunday: { enabled: false, slots: [] },
}

const DEFAULT_UNAVAILABLE: UnavailableDay[] = []

const DAYS: WeekDay[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function isValidTimeFormat(time: string): boolean {
  return /^\d{1,2}:\d{2}\s*(AM|PM)$/i.test(time)
}

function loadAvailability() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) {
    try {
      const data = JSON.parse(stored)
      // Validate stored times have AM/PM — clear stale data if not
      if (data?.schedule) {
        for (const day of Object.values(data.schedule) as { slots?: { start: string; end: string }[] }[]) {
          if (day.slots) {
            for (const slot of day.slots) {
              if (!isValidTimeFormat(slot.start) || !isValidTimeFormat(slot.end)) {
                localStorage.removeItem(STORAGE_KEY)
                return null
              }
            }
          }
        }
      }
      return data
    } catch { /* use defaults */ }
  }
  return null
}

function saveAvailability(data: { schedule: Record<WeekDay, DaySchedule>; unavailableDays: UnavailableDay[]; breakBetween: string; noticeBefore: string; bookUpTo: string }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export default function AvailabilityPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { setGuard } = useNavigationGuard()

  const saved = loadAvailability()
  const [schedule, setSchedule] = useState<Record<WeekDay, DaySchedule>>(saved?.schedule || DEFAULT_SCHEDULE)
  const [unavailableDays, setUnavailableDays] = useState<UnavailableDay[]>(saved?.unavailableDays || DEFAULT_UNAVAILABLE)
  const [breakBetween, setBreakBetween] = useState(saved?.breakBetween || '15 min')
  const [noticeBefore, setNoticeBefore] = useState(saved?.noticeBefore || '24 hours')
  const [bookUpTo, setBookUpTo] = useState(saved?.bookUpTo || '30 days ahead')
  const [hasChanges, setHasChanges] = useState(!saved)
  const [isSaving, setIsSaving] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [copyDay, setCopyDay] = useState<WeekDay | null>(null)
  const [showAddUnavailable, setShowAddUnavailable] = useState(false)

  const [showLeaveModal, setShowLeaveModal] = useState(false)
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null)

  const markChanged = () => setHasChanges(true)

  const isReturningUser = !!saved

  // Browser tab/window close warning
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [hasChanges])

  // Sidebar navigation guard
  useEffect(() => {
    if (hasChanges) {
      setGuard((path: string) => {
        setPendingNavigation(path)
        setShowLeaveModal(true)
        return false // block navigation
      })
    } else {
      setGuard(null)
    }
    return () => setGuard(null)
  }, [hasChanges, setGuard])

  const handleNavigateAway = useCallback((path: string) => {
    if (hasChanges) {
      setPendingNavigation(path)
      setShowLeaveModal(true)
    } else {
      navigate(path)
    }
  }, [hasChanges, navigate])

  const handleDiscard = () => {
    setShowLeaveModal(false)
    setHasChanges(false)
    if (pendingNavigation) navigate(pendingNavigation)
  }

  const handleSaveAndLeave = async () => {
    setShowLeaveModal(false)
    saveAvailability({ schedule, unavailableDays, breakBetween, noticeBefore, bookUpTo })
    setHasChanges(false)
    if (pendingNavigation) navigate(pendingNavigation)
  }

  const handleToggleDay = (day: WeekDay) => {
    setSchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        enabled: !prev[day].enabled,
      },
    }))
    markChanged()
  }

  const handleSlotsChange = (day: WeekDay, newSlots: TimeSlot[]) => {
    setSchedule(prev => ({
      ...prev,
      [day]: { ...prev[day], slots: newSlots },
    }))
    markChanged()
  }

  const handleCopyHours = (targetDays: WeekDay[]) => {
    if (!copyDay) return
    const sourceSlots = schedule[copyDay].slots
    setSchedule(prev => {
      const updated = { ...prev }
      for (const day of targetDays) {
        updated[day] = { enabled: true, slots: [...sourceSlots] }
      }
      return updated
    })
    markChanged()
    setCopyDay(null)
  }

  const handleRemoveUnavailable = (id: string) => {
    setUnavailableDays(prev => prev.filter(d => d.id !== id))
    markChanged()
  }

  const handleAddUnavailable = (entry: UnavailableDay) => {
    setUnavailableDays(prev => {
      // Find overlapping entries
      const overlapping = prev.filter(u => entry.startDate <= u.endDate && entry.endDate >= u.startDate)
      if (overlapping.length === 0) {
        // No overlap — just add
        return [...prev, entry]
      }
      // Merge: combine into one range
      let mergedStart = entry.startDate
      let mergedEnd = entry.endDate
      for (const o of overlapping) {
        if (o.startDate < mergedStart) mergedStart = o.startDate
        if (o.endDate > mergedEnd) mergedEnd = o.endDate
      }
      const startD = new Date(mergedStart)
      const endD = new Date(mergedEnd)
      const monthShort = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
      const label = monthShort[startD.getMonth()].toUpperCase()
      const startDay = startD.getDate()
      const endDay = endD.getDate()
      const dateRange = startDay === endDay ? `${startDay}` : `${startDay}–${endDay}`
      const merged: UnavailableDay = {
        id: Date.now().toString(),
        label,
        dateRange,
        title: entry.title,
        description: 'Unavailable all day',
        startDate: mergedStart,
        endDate: mergedEnd,
      }
      // Remove overlapping, add merged
      const remaining = prev.filter(u => !overlapping.includes(u))
      return [...remaining, merged]
    })
    markChanged()
    setShowAddUnavailable(false)
  }

  const handleSave = async () => {
    if (!hasChanges || isSaving) return
    setIsSaving(true)
    saveAvailability({ schedule, unavailableDays, breakBetween, noticeBefore, bookUpTo })
    await new Promise(resolve => setTimeout(resolve, 800))
    setHasChanges(false)
    setIsSaving(false)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  return (
    <div className="availability-page">
      {/* Back link */}
      <button className="availability-back" onClick={() => handleNavigateAway('/dashboard/bookings')}>
        <img src={ArrowLeftIcon} alt="" />
        <span>Bookings</span>
      </button>

      {/* Page header row */}
      <div className="availability-header">
        <div className="availability-header-left">
          <h1 className="availability-title">Availability</h1>
          <p className="availability-subtitle">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="availability-header-right">
          <div className="availability-timezone">
            <img src={GlobeIcon} alt="" />
            <span>Asia/Kolkata (IST)</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 4.5L6 7.5L9 4.5" stroke="#5F5F69" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <button className={`availability-save-btn ${hasChanges && !isSaving ? 'active' : ''}`} disabled={!hasChanges || isSaving} onClick={handleSave} style={hasChanges && !isSaving && user?.siteColor ? { background: user.siteColor } : undefined}>{isSaving ? 'Saving...' : 'Save availability'}</button>
        </div>
      </div>

      {/* Main content */}
      <div className="availability-content">
        {/* Left column */}
        <div className="availability-left">
          {/* Weekly hours card */}
          <div className="availability-card">
            <div className="availability-card-header">
              <h2 className="availability-card-title">Weekly hours</h2>
              <p className="availability-card-desc">
                Set when you're free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent's hours while it's on.
              </p>
            </div>

            <div className="availability-days">
              {DAYS.map(day => {
                const dayData = schedule[day]
                return (
                  <div className="availability-day-row" key={day}>
                    <label className="availability-day-check">
                      <input
                        type="checkbox"
                        checked={dayData.enabled}
                        onChange={() => handleToggleDay(day)}
                        className="availability-checkbox"
                      />
                      <span className="availability-checkbox-custom" style={dayData.enabled ? { background: user?.siteColor || '#18171D', borderColor: user?.siteColor || '#18171D' } : undefined}>
                        {dayData.enabled && (
                          <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        )}
                      </span>
                      <span className={`availability-day-name ${!dayData.enabled ? 'availability-day-disabled' : ''}`}>{day}</span>
                    </label>

                    <div className="availability-day-slots">
                      {dayData.enabled ? (
                        <TimeSlotEditor
                          slots={dayData.slots}
                          onSlotsChange={(newSlots) => handleSlotsChange(day, newSlots)}
                          accentColor={user?.siteColor}
                        />
                      ) : (
                        <span className="availability-unavailable-text">Unavailable</span>
                      )}
                    </div>

                    <button className="availability-copy-btn" onClick={() => setCopyDay(day)}>Copy</button>
                  </div>
                )
              })}
            </div>

            <div className="availability-info-note">
              <img src="/src/assets/images/Shield.svg" alt="" />
              <span>Changes to your hours only apply to new bookings — calls already booked won't change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</span>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="availability-right">
          {/* Unavailable days */}
          <div className="availability-card">
            <h2 className="availability-card-title">Unavailable days</h2>
            <p className="availability-card-desc-sm">
              No one can book you on these days. If your AI agent is on, it still takes brand calls.
            </p>

            {unavailableDays.map(day => (
              <div className="availability-unavail-item" key={day.id}>
                <div className="availability-unavail-date">
                  <span className="availability-unavail-month">{day.label}</span>
                  <span className="availability-unavail-range">{day.dateRange}</span>
                </div>
                <div className="availability-unavail-info">
                  <span className="availability-unavail-title">{day.title}</span>
                  <span className="availability-unavail-desc">{day.description}</span>
                </div>
                <button className="availability-unavail-remove" onClick={() => handleRemoveUnavailable(day.id)}>
                  <svg width="11" height="11" viewBox="0 0 14 14" fill="none"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7" stroke="#9695A0" strokeWidth="1.2" strokeLinecap="round"/></svg>
                </button>
              </div>
            ))}

            <button className="availability-add-unavail-btn" onClick={() => setShowAddUnavailable(true)}>Add unavailable days</button>
          </div>

          {/* Booking rules */}
          <div className="availability-card">
            <h2 className="availability-card-title">Booking rules</h2>
            <p className="availability-card-desc-sm">Recommended settings — most creators keep these.</p>

            <div className="availability-rules">
              <div className="availability-rule-row">
                <span className="availability-rule-label">Break between calls</span>
                <div className="availability-rule-select-wrapper">
                  <select className="availability-rule-select" value={breakBetween} onChange={e => { setBreakBetween(e.target.value); markChanged() }}>
                    <option>5 min</option>
                    <option>10 min</option>
                    <option>15 min</option>
                    <option>30 min</option>
                  </select>
                  <CaretDown size={11} color="#5F5F69" />
                </div>
              </div>
              <div className="availability-rule-row">
                <span className="availability-rule-label">Notice before a booking</span>
                <div className="availability-rule-select-wrapper">
                  <select className="availability-rule-select" value={noticeBefore} onChange={e => { setNoticeBefore(e.target.value); markChanged() }}>
                    <option>1 hour</option>
                    <option>2 hours</option>
                    <option>4 hours</option>
                    <option>12 hours</option>
                    <option>24 hours</option>
                    <option>48 hours</option>
                  </select>
                  <CaretDown size={11} color="#5F5F69" />
                </div>
              </div>
              <div className="availability-rule-row">
                <span className="availability-rule-label">Book up to</span>
                <div className="availability-rule-select-wrapper">
                  <select className="availability-rule-select" value={bookUpTo} onChange={e => { setBookUpTo(e.target.value); markChanged() }}>
                    <option>7 days ahead</option>
                    <option>14 days ahead</option>
                    <option>30 days ahead</option>
                    <option>60 days ahead</option>
                    <option>90 days ahead</option>
                  </select>
                  <CaretDown size={11} color="#5F5F69" />
                </div>
              </div>
            </div>

            <button className="availability-reset-link">Reset to recommended</button>
          </div>

          {/* Barter collaborations */}
          <div className="availability-card">
            <h2 className="availability-card-title">Barter collaborations</h2>
            <p className="availability-card-desc-sm">
              Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
            </p>

            <div className="availability-barter-status">
              <span className="availability-barter-dot" />
              <span className="availability-barter-label">Available to you — under 10,000 Instagram followers</span>
            </div>
            <span className="availability-barter-desc">AI never takes a barter call, even if your AI agent is on. You'll handle those yourself.</span>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="availability-bottom-bar">
        <div className="availability-bottom-pill">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#5F5F69" strokeWidth="1.2"/><ellipse cx="8" cy="8" rx="3" ry="7" stroke="#5F5F69" strokeWidth="1.2"/><line x1="1" y1="8" x2="15" y2="8" stroke="#5F5F69" strokeWidth="1.2"/></svg>
          <div className="availability-bottom-text">
            <span className="availability-bottom-label">Your booking page</span>
            <span className="availability-bottom-url">creator.link/{user?.username || 'aisha'}</span>
          </div>
          <button className="availability-bottom-copy">Copy</button>
          <button className="availability-bottom-open" style={{ background: user?.siteColor || '#18171D' }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5.25 2.33H3.5a1.17 1.17 0 00-1.17 1.17v7a1.17 1.17 0 001.17 1.17h7a1.17 1.17 0 001.17-1.17V8.75" stroke="#fff" strokeWidth="1.2" strokeLinecap="round"/><path d="M8.17 2.33h3.5v3.5" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M6.42 7.58L11.67 2.33" stroke="#fff" strokeWidth="1.2" strokeLinecap="round"/></svg>
            Open
          </button>
        </div>
      </div>

      {showAddUnavailable && (
        <AddUnavailableDaysModal
          existingUnavailable={unavailableDays}
          accentColor={user?.siteColor}
          isReturningUser={isReturningUser}
          onAdd={handleAddUnavailable}
          onClose={() => setShowAddUnavailable(false)}
        />
      )}

      {copyDay && (
        <CopyHoursModal
          sourceDay={copyDay}
          sourceSlots={schedule[copyDay].slots}
          schedule={schedule}
          accentColor={user?.siteColor}
          onCopy={handleCopyHours}
          onClose={() => setCopyDay(null)}
        />
      )}

      {showToast && (
        <div className="availability-toast">
          <Check size={16} color="#fff" weight="bold" />
          <span>Availability saved · Your booked calls stay as they are</span>
        </div>
      )}

      {showLeaveModal && (
        <div className="availability-leave-overlay" onClick={() => setShowLeaveModal(false)}>
          <div className="availability-leave-modal" onClick={e => e.stopPropagation()}>
            <h2 className="availability-leave-title">Save changes to availability?</h2>
            <p className="availability-leave-desc">You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost.</p>
            <div className="availability-leave-actions">
              <button className="availability-leave-discard" onClick={handleDiscard}>Discard</button>
              <button className="availability-leave-save" style={user?.siteColor ? { background: user.siteColor } : undefined} onClick={handleSaveAndLeave}>Save availability</button>
            </div>
            <button className="availability-leave-keep" onClick={() => setShowLeaveModal(false)}>Stay on Availability</button>
          </div>
        </div>
      )}
    </div>
  )
}
