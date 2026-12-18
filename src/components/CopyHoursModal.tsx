import { useState } from 'react'
import './CopyHoursModal.css'

interface TimeSlot {
  start: string
  end: string
}

interface DaySchedule {
  enabled: boolean
  slots: TimeSlot[]
}

type WeekDay = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'

const DAYS: WeekDay[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

interface CopyHoursModalProps {
  sourceDay: WeekDay
  sourceSlots: TimeSlot[]
  schedule: Record<WeekDay, DaySchedule>
  accentColor?: string
  onCopy: (targetDays: WeekDay[]) => void
  onClose: () => void
}

function slotsMatch(a: TimeSlot[], b: TimeSlot[]): boolean {
  if (a.length !== b.length) return false
  return a.every((s, i) => s.start === b[i].start && s.end === b[i].end)
}

export default function CopyHoursModal({ sourceDay, sourceSlots, schedule, accentColor, onCopy, onClose }: CopyHoursModalProps) {
  const [selected, setSelected] = useState<Set<WeekDay>>(new Set())

  const otherDays = DAYS.filter(d => d !== sourceDay)

  const toggleDay = (day: WeekDay) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(day)) next.delete(day)
      else next.add(day)
      return next
    })
  }

  const slotsText = sourceSlots.map(s => `${s.start} – ${s.end}`).join(', ')
  const selectedCount = selected.size

  const hasSameHours = (day: WeekDay) => schedule[day].enabled && slotsMatch(sourceSlots, schedule[day].slots)

  const sameDays = otherDays.filter(d => hasSameHours(d))
  const sameDaysShort = sameDays.map(d => d.slice(0, 3))

  const submitLabel = selectedCount === 1
    ? `Copy to ${Array.from(selected)[0]}`
    : `Copy to ${selectedCount} day${selectedCount !== 1 ? 's' : ''}`

  return (
    <div className="copy-hours-overlay" onClick={onClose}>
      <div className="copy-hours-modal" onClick={e => e.stopPropagation()}>
        <div>
          <h2 className="copy-hours-title">Copy {sourceDay}'s hours to</h2>
          <p className="copy-hours-slots">{slotsText}</p>
        </div>

        {sameDays.length > 0 && (
          <div className="copy-hours-same-msg">
            {sameDaysShort.join(', ').replace(/, ([^,]*)$/, ' and $1')} already have these hours — nothing to copy there.
          </div>
        )}

        <div className="copy-hours-days">
          {otherDays.map(day => {
            const isChecked = selected.has(day)
            const isDisabled = !schedule[day].enabled
            const isSame = hasSameHours(day)

            return (
              <label className={`copy-hours-day${isSame ? ' copy-hours-day--disabled' : ''}`} key={day}>
                <input
                  type="checkbox"
                  checked={isSame || isChecked}
                  disabled={isSame}
                  onChange={() => toggleDay(day)}
                  className="copy-hours-checkbox-input"
                />
                <span
                  className={`copy-hours-checkbox${isSame ? ' copy-hours-checkbox--disabled' : ''}`}
                  style={isChecked && !isSame ? { background: accentColor || '#18171D', borderColor: accentColor || '#18171D' } : undefined}
                >
                  {(isSame || isChecked) && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke={isSame ? '#BEBDC4' : '#fff'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  )}
                </span>
                <span className={`copy-hours-day-name${isSame ? ' copy-hours-day-name--disabled' : ''}`}>{day}</span>
                {isSame && <span className="copy-hours-same">Same hours</span>}
                {isDisabled && !isSame && <span className="copy-hours-turns-on">Turns it on</span>}
              </label>
            )
          })}
        </div>

        <p className="copy-hours-note">Replaces the hours on the days you pick.</p>

        <div className="copy-hours-actions">
          <button className="copy-hours-cancel" onClick={onClose}>Cancel</button>
          <button
            className="copy-hours-submit"
            disabled={selectedCount === 0}
            style={selectedCount > 0 && accentColor ? { background: accentColor } : undefined}
            onClick={() => onCopy(Array.from(selected))}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
