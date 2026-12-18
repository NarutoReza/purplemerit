import { useState, useEffect } from 'react'
import { VideoCamera, X } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext.tsx'
import './CallReminder.css'

const AVAILABILITY_KEY = 'availability_data'

interface NextCall {
  name: string
  avatar: string
  type: 'Video' | 'Voice'
  duration: string
  startDate: Date
}

function getNextCall(): NextCall | null {
  if (!localStorage.getItem(AVAILABILITY_KEY)) return null

  const now = new Date()
  const kabirDate = new Date(now.getTime() + 3 * 3600000)
  kabirDate.setMinutes(0, 0, 0)

  const diffMin = Math.round((kabirDate.getTime() - now.getTime()) / 60000)
  if (diffMin > 10) return null
  // Allow up to 30 min past start (call duration)
  if (diffMin < -30) return null

  return {
    name: 'Kabir Singh',
    avatar: 'K',
    type: 'Video',
    duration: '30 min',
    startDate: kabirDate,
  }
}

export default function CallReminder() {
  const { user } = useAuth()
  const [visible, setVisible] = useState(false)
  const [call, setCall] = useState<NextCall | null>(null)
  const [minutesLeft, setMinutesLeft] = useState(0)
  const [snoozedUntil, setSnoozedUntil] = useState<number | null>(null)

  useEffect(() => {
    const check = () => {
      const nextCall = getNextCall()
      if (!nextCall) {
        setVisible(false)
        return
      }

      const now = new Date()
      const diffMin = Math.round((nextCall.startDate.getTime() - now.getTime()) / 60000)

      if (snoozedUntil && now.getTime() < snoozedUntil) {
        setVisible(false)
        return
      }

      if (diffMin <= 10) {
        setCall(nextCall)
        setMinutesLeft(diffMin)
        setVisible(true)
      } else {
        setVisible(false)
      }
    }

    check()
    const interval = setInterval(check, 30000)
    return () => clearInterval(interval)
  }, [snoozedUntil])

  const handleSnooze = () => {
    const snoozeMs = 5 * 60000
    const now = new Date()
    const snoozeTarget = now.getTime() + snoozeMs
    setSnoozedUntil(snoozeTarget)
    setVisible(false)
  }

  const handleDismiss = () => {
    setVisible(false)
    setSnoozedUntil(Date.now() + 10 * 60000)
  }

  if (!visible || !call) return null

  const isLive = minutesLeft < 0

  return (
    <div className="call-reminder">
      <div className="call-reminder-data">
        <div className="call-reminder-avatar">{call.avatar}</div>
        <div className="call-reminder-info">
          {isLive ? (
            <span className="call-reminder-live">
              <span className="call-reminder-live-dot" />
              LIVE NOW
            </span>
          ) : (
            <span className="call-reminder-label">STARTS IN {minutesLeft} MIN</span>
          )}
          <span className="call-reminder-title">
            {isLive
              ? `${call.name.split(' ')[0]} is waiting — your call has started`
              : `Your call with ${call.name.split(' ')[0]} is coming up`}
          </span>
          <span className="call-reminder-meta">{call.name} · {call.type} · {call.duration}</span>
        </div>
        <button className="call-reminder-close" onClick={handleDismiss}>
          <X size={12} />
        </button>
      </div>
      <div className="call-reminder-actions">
        {isLive ? (
          <>
            <button className="call-reminder-snooze" onClick={handleDismiss}>Dismiss</button>
            <button className="call-reminder-lobby call-reminder-lobby-live">
              <VideoCamera size={14} /> Join now
            </button>
          </>
        ) : (
          <>
            <button className="call-reminder-snooze" onClick={handleSnooze}>Remind me in 5 min</button>
            <button className="call-reminder-lobby" style={{ background: user?.siteColor || '#18171D' }}>
              <VideoCamera size={14} /> Open lobby
            </button>
          </>
        )}
      </div>
    </div>
  )
}
