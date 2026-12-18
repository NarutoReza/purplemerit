import { useState } from 'react'
import { X, CaretLeft, CaretRight } from '@phosphor-icons/react'
import CalendarIcon from '../assets/images/sidebar/Calendar.svg'
import WarningIcon from '../assets/images/Warning.svg'
import './AddUnavailableDaysModal.css'

interface UnavailableDay {
  id: string
  label: string
  dateRange: string
  title: string
  description: string
  startDate: string
  endDate: string
}

interface BookedCall {
  name: string
  date: string
  time: string
  type: string
}

const MOCK_BOOKED_CALLS: BookedCall[] = [
  { name: 'Ananya Rao', date: 'Wed, Oct 21', time: '6:00 PM', type: 'Voice' },
  { name: 'Mamaearth', date: 'Thu, Oct 22', time: '2:00 PM', type: 'Video' },
]

interface AddUnavailableDaysModalProps {
  existingUnavailable: UnavailableDay[]
  accentColor?: string
  isReturningUser?: boolean
  onAdd: (entry: UnavailableDay) => void
  onClose: () => void
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAY_SHORT = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const WEEKDAY_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function toDateStr(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

function parseDate(str: string) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function formatShortDate(date: Date) {
  const dayName = WEEKDAY_FULL[((date.getDay() + 6) % 7)]?.slice(0, 3)
  return `${dayName}, ${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`
}

function daysBetween(a: string, b: string) {
  const da = parseDate(a)
  const db = parseDate(b)
  return Math.round((db.getTime() - da.getTime()) / (1000 * 60 * 60 * 24)) + 1
}

function getMonday(date: Date) {
  const d = date.getDay()
  return d === 0 ? 6 : d - 1
}

export default function AddUnavailableDaysModal({ existingUnavailable, accentColor, isReturningUser, onAdd, onClose }: AddUnavailableDaysModalProps) {
  const selectedColor = accentColor || '#18171D'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate())

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [rangeStart, setRangeStart] = useState<string | null>(null)
  const [rangeEnd, setRangeEnd] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const goToPrevMonth = () => {
    if (viewMonth === 0) { setViewYear(viewYear - 1); setViewMonth(11) }
    else setViewMonth(viewMonth - 1)
  }

  const goToNextMonth = () => {
    if (viewMonth === 11) { setViewYear(viewYear + 1); setViewMonth(0) }
    else setViewMonth(viewMonth + 1)
  }

  // Can't go before current month
  const canGoPrev = viewYear > today.getFullYear() || (viewYear === today.getFullYear() && viewMonth > today.getMonth())

  // Build calendar grid
  const firstDay = new Date(viewYear, viewMonth, 1)
  const startOffset = getMonday(firstDay)
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

  const calendarCells: (number | null)[] = []
  for (let i = 0; i < startOffset; i++) calendarCells.push(null)
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d)
  while (calendarCells.length % 7 !== 0) calendarCells.push(null)

  const [clickCount, setClickCount] = useState(0)

  const handleDayClick = (day: number) => {
    const dateStr = toDateStr(viewYear, viewMonth, day)
    if (dateStr < todayStr) return

    if (clickCount === 0 || !rangeStart) {
      // First click — set start
      setRangeStart(dateStr)
      setRangeEnd(dateStr)
      setClickCount(1)
    } else if (clickCount === 1) {
      // Second click — set end (auto-swap if before start)
      if (dateStr < rangeStart) {
        setRangeStart(dateStr)
        setRangeEnd(rangeStart)
      } else {
        setRangeEnd(dateStr)
      }
      setClickCount(2)
    } else {
      // Third+ click — adjust nearest boundary
      const distToStart = Math.abs(parseDate(dateStr).getTime() - parseDate(rangeStart!).getTime())
      const distToEnd = Math.abs(parseDate(dateStr).getTime() - parseDate(rangeEnd!).getTime())

      if (distToStart <= distToEnd) {
        // Closer to start — move start
        if (dateStr <= rangeEnd!) {
          setRangeStart(dateStr)
        } else {
          setRangeStart(rangeEnd!)
          setRangeEnd(dateStr)
        }
      } else {
        // Closer to end — move end
        if (dateStr >= rangeStart!) {
          setRangeEnd(dateStr)
        } else {
          setRangeEnd(rangeStart!)
          setRangeStart(dateStr)
        }
      }
    }
  }

  const isInRange = (day: number) => {
    if (!rangeStart || !rangeEnd) return false
    const dateStr = toDateStr(viewYear, viewMonth, day)
    return dateStr >= rangeStart && dateStr <= rangeEnd
  }

  const isRangeStart = (day: number) => {
    if (!rangeStart) return false
    return toDateStr(viewYear, viewMonth, day) === rangeStart
  }

  const isRangeEnd = (day: number) => {
    if (!rangeEnd) return false
    return toDateStr(viewYear, viewMonth, day) === rangeEnd
  }

  const isPast = (day: number) => {
    return toDateStr(viewYear, viewMonth, day) < todayStr
  }

  // Existing unavailable dates that fall in this month
  const existingInMonth = existingUnavailable.filter(u => {
    const start = parseDate(u.startDate)
    const end = parseDate(u.endDate)
    const monthStart = new Date(viewYear, viewMonth, 1)
    const monthEnd = new Date(viewYear, viewMonth + 1, 0)
    return start <= monthEnd && end >= monthStart
  })

  const isExistingUnavailable = (day: number) => {
    const dateStr = toDateStr(viewYear, viewMonth, day)
    return existingUnavailable.some(u => dateStr >= u.startDate && dateStr <= u.endDate)
  }

  // Summary
  const hasSelection = rangeStart && rangeEnd
  const selectionDays = hasSelection ? daysBetween(rangeStart, rangeEnd) : 0
  const startDate = hasSelection ? parseDate(rangeStart) : null
  const endDate = hasSelection ? parseDate(rangeEnd) : null

  const summaryText = hasSelection
    ? rangeStart === rangeEnd
      ? `${formatShortDate(startDate!)} · 1 day unavailable`
      : `${formatShortDate(startDate!)} – ${formatShortDate(endDate!)} · ${selectionDays} days unavailable`
    : null

  // Check overlap with existing
  const overlaps = hasSelection
    ? existingUnavailable.filter(u => rangeStart! <= u.endDate && rangeEnd! >= u.startDate)
    : []

  const handleSubmit = () => {
    if (!rangeStart || !rangeEnd) return

    let finalStart = rangeStart
    let finalEnd = rangeEnd
    let finalTitle = note || 'Unavailable'

    // Merge overlapping entries
    if (overlaps.length > 0) {
      for (const o of overlaps) {
        if (o.startDate < finalStart) finalStart = o.startDate
        if (o.endDate > finalEnd) finalEnd = o.endDate
      }
    }

    const start = parseDate(finalStart)
    const end = parseDate(finalEnd)
    const monthLabel = MONTH_SHORT[start.getMonth()].toUpperCase()
    const startDay = start.getDate()
    const endDay = end.getDate()
    const dateRange = startDay === endDay ? `${startDay}` : `${startDay}–${endDay}`

    const entry: UnavailableDay = {
      id: Date.now().toString(),
      label: monthLabel,
      dateRange,
      title: finalTitle,
      description: 'Unavailable all day',
      startDate: finalStart,
      endDate: finalEnd,
    }

    onAdd(entry)
  }

  return (
    <div className="add-unavail-overlay" onClick={onClose}>
      <div className="add-unavail-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="add-unavail-header">
          <div className="add-unavail-header-text">
            <h2 className="add-unavail-title">Add unavailable days</h2>
            <p className="add-unavail-subtitle">Pick the days you're not available. No one can book you on these days.</p>
          </div>
          <button className="add-unavail-close" onClick={onClose}>
            <X size={15} color="#5F5F69" weight="bold" />
          </button>
        </div>

        {/* Calendar */}
        <div className="add-unavail-calendar">
          <div className="add-unavail-cal-nav">
            <button className="add-unavail-cal-arrow" onClick={goToPrevMonth} disabled={!canGoPrev}>
              <CaretLeft size={14} color={canGoPrev ? '#18171D' : '#D8D5CF'} weight="bold" />
            </button>
            <span className="add-unavail-cal-month">{MONTH_NAMES[viewMonth]} {viewYear}</span>
            <button className="add-unavail-cal-arrow" onClick={goToNextMonth}>
              <CaretRight size={14} color="#18171D" weight="bold" />
            </button>
          </div>

          <div className="add-unavail-cal-grid">
            {WEEKDAY_SHORT.map(d => (
              <div className="add-unavail-cal-weekday" key={d}>{d}</div>
            ))}
            {calendarCells.map((day, i) => {
              if (day === null) return <div className="add-unavail-cal-cell" key={`empty-${i}`} />

              const past = isPast(day)
              const inRange = isInRange(day)
              const isStart = isRangeStart(day)
              const isEnd = isRangeEnd(day)
              const existingUnavail = isExistingUnavailable(day)

              let className = 'add-unavail-cal-day'
              if (past) className += ' past'
              if (inRange) className += ' in-range'
              if (isStart) className += ' range-start'
              if (isEnd) className += ' range-end'
              if (isStart && isEnd) className += ' single'
              if (existingUnavail && !inRange) className += ' existing-unavail'

              const style: React.CSSProperties = {}
              if (isStart && !isEnd) style.background = selectedColor
              else if (isStart && isEnd) style.background = selectedColor
              else if (isEnd && !isStart) style.background = selectedColor

              return (
                <div className="add-unavail-cal-cell" key={day}>
                  <button
                    className={className}
                    style={style}
                    onClick={() => !past && handleDayClick(day)}
                    disabled={past}
                  >
                    {day}
                  </button>
                </div>
              )
            })}
          </div>

          {/* Existing unavailable note */}
          {existingInMonth.length > 0 && (
            <div className="add-unavail-existing-note">
              {existingInMonth.map(u => (
                <span key={u.id}>
                  {MONTH_SHORT[parseDate(u.startDate).getMonth()]} {parseDate(u.startDate).getDate()}–{parseDate(u.endDate).getDate()} is already unavailable ({u.title})
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        {summaryText && (
          <div className="add-unavail-summary">
            <img src={CalendarIcon} alt="" className="add-unavail-summary-icon" />
            <span>{summaryText}</span>
          </div>
        )}

        {/* Note */}
        <div className="add-unavail-note-section">
          <label className="add-unavail-note-label">Note for yourself (optional)</label>
          <input
            type="text"
            className="add-unavail-note-input"
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Add a note"
          />
        </div>

        {/* Booked calls conflict warning */}
        {isReturningUser && hasSelection && (
          <div className="add-unavail-conflict-banner">
            <div className="add-unavail-conflict-header">
              <img src={WarningIcon} alt="" width={16} height={16} />
              <span>{MOCK_BOOKED_CALLS.length} booked calls fall on these days</span>
            </div>
            <div className="add-unavail-conflict-list">
              {MOCK_BOOKED_CALLS.map((call, i) => (
                <div className="add-unavail-conflict-item" key={i}>
                  <span className="add-unavail-conflict-name">{call.name}</span>
                  <span className="add-unavail-conflict-date">{call.date} · {call.time} · {call.type}</span>
                </div>
              ))}
            </div>
            <p className="add-unavail-conflict-note">These calls stay booked. If you can't make one, cancel it from Upcoming — they'll get your booking link to pick another time.</p>
          </div>
        )}

        {/* Overlap warning */}
        {overlaps.length > 0 && hasSelection && (
          <div className="add-unavail-warning">
            <span className="add-unavail-warning-title">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1.5L1 14h14L8 1.5z" stroke="#C4841D" strokeWidth="1.2" strokeLinejoin="round"/><path d="M8 6v4M8 11.5v.5" stroke="#C4841D" strokeWidth="1.2" strokeLinecap="round"/></svg>
              Overlaps with existing unavailable days
            </span>
            <p className="add-unavail-warning-desc">
              The selected dates overlap with existing entries. They will be merged into a single range.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="add-unavail-actions">
          <button className="add-unavail-cancel" onClick={onClose}>Cancel</button>
          <button className="add-unavail-submit" disabled={!hasSelection} style={hasSelection ? { background: selectedColor } : undefined} onClick={handleSubmit}>
            Add unavailable days
          </button>
        </div>
      </div>
    </div>
  )
}
