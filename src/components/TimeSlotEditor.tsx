import { useState, useRef, useEffect } from 'react'
import { X } from '@phosphor-icons/react'
import './TimeSlotEditor.css'

interface TimeSlot {
  start: string
  end: string
}

interface TimeSlotEditorProps {
  slots: TimeSlot[]
  onSlotsChange: (slots: TimeSlot[]) => void
  accentColor?: string
}

// Generate all 30-min time options from 12:00 AM to 11:30 PM, plus 11:59 PM
const TIME_OPTIONS: string[] = []
for (let h = 0; h < 24; h++) {
  for (let m = 0; m < 60; m += 30) {
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h
    const ampm = h < 12 ? 'AM' : 'PM'
    const minutes = m === 0 ? '00' : '30'
    TIME_OPTIONS.push(`${hour12}:${minutes} ${ampm}`)
  }
}
TIME_OPTIONS.push('11:59 PM')

function timeToMinutes(time: string): number {
  const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return -1
  let hours = parseInt(match[1])
  const minutes = parseInt(match[2])
  const ampm = match[3].toUpperCase()
  if (ampm === 'AM' && hours === 12) hours = 0
  if (ampm === 'PM' && hours !== 12) hours += 12
  return hours * 60 + minutes
}

function slotsOverlap(a: TimeSlot, b: TimeSlot): boolean {
  const aStart = timeToMinutes(a.start)
  const aEnd = timeToMinutes(a.end)
  const bStart = timeToMinutes(b.start)
  const bEnd = timeToMinutes(b.end)
  return aStart < bEnd && bStart < aEnd
}

function getUsedMinutes(slots: TimeSlot[], excludeIndex: number): Set<number> {
  const used = new Set<number>()
  slots.forEach((slot, i) => {
    if (i === excludeIndex) return
    const start = timeToMinutes(slot.start)
    const end = timeToMinutes(slot.end)
    if (start < 0 || end < 0) return
    for (let m = start; m < end; m += 30) {
      used.add(m)
    }
  })
  return used
}

function isFull24(slots: TimeSlot[]): boolean {
  const used = getUsedMinutes(slots, -1)
  return used.size >= 48 // 24 hours * 2 (every 30 min)
}

function findNextAvailableSlot(slots: TimeSlot[]): TimeSlot | null {
  const used = getUsedMinutes(slots, -1)
  // Find first available 30-min block
  for (let m = 0; m < 1440; m += 30) {
    if (!used.has(m)) {
      // Find end: extend as far as possible up to 2 hours or next used block
      let endM = m + 30
      const maxEnd = Math.min(m + 120, 1440) // max 2 hours
      while (endM < maxEnd && !used.has(endM)) {
        endM += 30
      }
      // Convert back to time strings
      const startTime = TIME_OPTIONS[m / 30]
      const endTime = endM >= 1440 ? '12:00 AM' : TIME_OPTIONS[endM / 30]
      return { start: startTime, end: endTime }
    }
  }
  return null
}

interface TimeDropdownProps {
  value: string
  onChange: (time: string) => void
  usedMinutes: Set<number>
  isStart: boolean
  startMins: number // current start time in minutes (for end dropdown bound)
  onClose: () => void
}

function TimeDropdown({ value, onChange, usedMinutes, isStart, startMins, onClose }: TimeDropdownProps) {
  const ref = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  useEffect(() => {
    if (selectedRef.current) {
      selectedRef.current.scrollIntoView({ block: 'center' })
    }
  }, [])

  return (
    <div className="slot-dropdown" ref={ref}>
      {TIME_OPTIONS.map(time => {
        const mins = timeToMinutes(time)
        const isSelected = time === value
        // Start dropdown: no bound restriction (user can move slot freely)
        // End dropdown: must be after start time
        const outOfRange = !isStart && mins <= startMins
        const inUseByOther = usedMinutes.has(mins)
        const isDisabled = outOfRange || inUseByOther

        return (
          <button
            key={time}
            ref={isSelected ? selectedRef : undefined}
            className={`slot-dropdown-item${isSelected ? ' selected' : ''}${isDisabled ? ' in-use' : ''}`}
            onClick={() => {
              if (isDisabled) return
              onChange(time)
              onClose()
            }}
          >
            <span>{time}</span>
            {isDisabled && !isSelected && <span className="in-use-label">{inUseByOther ? 'In use' : ''}</span>}
            {isSelected && !isDisabled && (
              <svg className="check-icon" viewBox="0 0 14 14" fill="none">
                <path d="M2 7L5.5 10.5L12 3.5" stroke="#18171D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>
        )
      })}
      <div className="slot-dropdown-footer">
        Times already in your hours are greyed out.
      </div>
    </div>
  )
}

export default function TimeSlotEditor({ slots, onSlotsChange, accentColor }: TimeSlotEditorProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editStart, setEditStart] = useState('')
  const [editEnd, setEditEnd] = useState('')
  const [openDropdown, setOpenDropdown] = useState<'start' | 'end' | null>(null)

  const handleStartChange = (time: string) => {
    setEditStart(time)
    const newStartM = timeToMinutes(time)
    const currentEndM = timeToMinutes(editEnd)
    // If start moves to or past end, auto-bump end to start + 30min
    if (newStartM >= currentEndM) {
      const newEndM = newStartM + 30
      if (newEndM < 1440) {
        setEditEnd(TIME_OPTIONS[newEndM / 30])
      }
    }
  }

  const startEditing = (index: number) => {
    setEditingIndex(index)
    setEditStart(slots[index].start)
    setEditEnd(slots[index].end)
    setOpenDropdown(null)
  }

  const startNew = () => {
    const newSlot = findNextAvailableSlot(slots)
    if (!newSlot) return
    const newSlots = [...slots, newSlot]
    onSlotsChange(newSlots)
    setEditingIndex(newSlots.length - 1)
    setEditStart(newSlot.start)
    setEditEnd(newSlot.end)
    setOpenDropdown(null)
  }

  const confirmEdit = () => {
    if (editingIndex === null) return
    const startM = timeToMinutes(editStart)
    const endM = timeToMinutes(editEnd)
    if (startM >= endM) return // invalid range

    const newSlot: TimeSlot = { start: editStart, end: editEnd }
    // Remove any slots that overlap with the new range (absorb them)
    const newSlots = slots.filter((slot, i) => {
      if (i === editingIndex) return false // will be replaced
      return !slotsOverlap(newSlot, slot)
    })
    newSlots.push(newSlot)
    // Sort by start time
    newSlots.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start))
    onSlotsChange(newSlots)
    setEditingIndex(null)
    setOpenDropdown(null)
  }

  const deleteSlot = () => {
    if (editingIndex === null) return
    const newSlots = slots.filter((_, i) => i !== editingIndex)
    onSlotsChange(newSlots)
    setEditingIndex(null)
    setOpenDropdown(null)
  }

  const usedMinutes = editingIndex !== null ? getUsedMinutes(slots, editingIndex) : new Set<number>()
  const showAdd = !isFull24(slots)

  return (
    <>
      {slots.map((slot, i) => {
        if (i === editingIndex) {
          return (
            <div className="slot-edit" key={i}>
              <div className="slot-edit-time-wrapper">
                <button
                  className={`slot-edit-time-btn${openDropdown === 'start' ? ' active' : ''}`}
                  style={openDropdown === 'start' ? { borderColor: accentColor || '#18171D' } : undefined}
                  onClick={() => setOpenDropdown(openDropdown === 'start' ? null : 'start')}
                >
                  {editStart}
                  <svg viewBox="0 0 11 11" fill="none"><path d="M2 4L5.5 7.5L9 4" stroke="#5F5F69" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
                {openDropdown === 'start' && (
                  <TimeDropdown
                    value={editStart}
                    onChange={handleStartChange}
                    usedMinutes={usedMinutes}
                    isStart={true}
                    startMins={timeToMinutes(editStart)}
                    onClose={() => setOpenDropdown(null)}
                  />
                )}
              </div>

              <span className="slot-edit-dash">–</span>

              <div className="slot-edit-time-wrapper">
                <button
                  className={`slot-edit-time-btn${openDropdown === 'end' ? ' active' : ''}`}
                  style={openDropdown === 'end' ? { borderColor: accentColor || '#18171D' } : undefined}
                  onClick={() => setOpenDropdown(openDropdown === 'end' ? null : 'end')}
                >
                  {editEnd}
                  <svg viewBox="0 0 11 11" fill="none"><path d="M2 4L5.5 7.5L9 4" stroke="#5F5F69" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
                {openDropdown === 'end' && (
                  <TimeDropdown
                    value={editEnd}
                    onChange={setEditEnd}
                    usedMinutes={usedMinutes}
                    isStart={false}
                    startMins={timeToMinutes(editStart)}
                    onClose={() => setOpenDropdown(null)}
                  />
                )}
              </div>

              <button
                className="slot-edit-confirm"
                style={accentColor ? { background: accentColor } : undefined}
                onClick={confirmEdit}
              >
                <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>

              <button className="slot-edit-delete" onClick={deleteSlot}>
                <X size={11} color="#5F5F69" weight="bold" />
              </button>
            </div>
          )
        }

        return (
          <span className="slot-chip" key={i} onClick={() => startEditing(i)}>
            {slot.start} – {slot.end}
          </span>
        )
      })}
      {showAdd && editingIndex === null && (
        <button className="availability-add-slot" onClick={startNew}>+</button>
      )}
    </>
  )
}
