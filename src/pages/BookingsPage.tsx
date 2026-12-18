import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.tsx'
import { Bell, Calendar, Phone, CaretRight, DotsThree, VideoCamera, X } from '@phosphor-icons/react'
import CalendarIcon from '../assets/images/sidebar/Calendar.svg'
import WalletIcon from '../assets/images/sidebar/Wallet.svg'
import BroadcastIcon from '../assets/images/Broadcast.svg'
import TrendUpIcon from '../assets/images/TrendUp.svg'
import ClockIcon from '../assets/images/Clock.svg'
import SparkleIcon from '../assets/images/Sparkle.svg'
import './BookingsPage.css'

const AVAILABILITY_KEY = 'availability_data'
const DECLINED_REQUESTS_KEY = 'declined_requests'
const ACCEPTED_REQUESTS_KEY = 'accepted_requests'

interface StatCard {
  label: string
  value: string
  changeNumber: string
  changeText: string
}

interface BookingRequest {
  id: string
  name: string
  handle: string
  note: string
  type: 'Video' | 'Voice'
  duration: string
  price: string
  date: string
  time: string
  respondIn: string
  avatar: string
  fanSince: string
  message: string
  requestDate: Date
}

interface UpcomingCall {
  id: string
  name: string
  avatar: string
  dayLabel: string
  dayNumber: string
  time: string
  type: 'Video' | 'Voice'
  duration: string
  durationMin: number
  price: string
  startsIn?: string
  startDate?: Date
  isToday?: boolean
}

const STATS: StatCard[] = [
  { label: 'Total live streams', value: '1,000', changeNumber: '+12', changeText: 'from last week' },
  { label: 'Total video calls', value: '1,000', changeNumber: '+12', changeText: 'from last week' },
  { label: 'Total audio calls', value: '1,000', changeNumber: '+12', changeText: 'from last week' },
  { label: 'Total bookings', value: '1,000', changeNumber: '+12', changeText: 'from last week' },
]

const DAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

function formatTime12(hours: number, minutes: number): string {
  const period = hours >= 12 ? 'PM' : 'AM'
  const h = hours % 12 || 12
  const m = minutes.toString().padStart(2, '0')
  return `${h}:${m} ${period}`
}

function formatTimeRange(start: Date, durationMin: number): string {
  const end = new Date(start.getTime() + durationMin * 60000)
  const startStr = formatTime12(start.getHours(), start.getMinutes())
  const endStr = formatTime12(end.getHours(), end.getMinutes())
  return `${startStr.replace(/ (AM|PM)/, '')} – ${endStr}`
}

function formatDate(d: Date): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`
}

function getStartsInLabel(target: Date): string | undefined {
  const now = new Date()
  const diffMs = target.getTime() - now.getTime()
  if (diffMs < 0) return undefined
  const diffMin = Math.round(diffMs / 60000)
  if (diffMin <= 60) return `Starts in ${diffMin} min`
  const diffHours = Math.round(diffMin / 60)
  if (diffHours <= 6) return `Starts in ${diffHours}h`
  return undefined
}

function getStartsInStyle(target: Date): { background: string; color: string; iconFilter: string } {
  const now = new Date()
  const diffMin = Math.round((target.getTime() - now.getTime()) / 60000)
  if (diffMin <= 15) return { background: '#EAFAF0', color: '#2E9260', iconFilter: 'brightness(0) saturate(100%) invert(44%) sepia(52%) saturate(557%) hue-rotate(110deg) brightness(96%) contrast(87%)' }
  if (diffMin <= 60) return { background: '#FFF4E5', color: '#B06810', iconFilter: 'brightness(0) saturate(100%) invert(42%) sepia(96%) saturate(400%) hue-rotate(10deg) brightness(90%) contrast(90%)' }
  return { background: 'none', color: '#353241', iconFilter: 'brightness(0) saturate(100%) invert(17%) sepia(10%) saturate(1200%) hue-rotate(210deg) brightness(95%) contrast(95%)' }
}

function getRespondInLabel(target: Date): string {
  const now = new Date()
  const diffMs = target.getTime() - now.getTime()
  const diffHours = Math.max(1, Math.round(diffMs / 3600000))
  return `Respond in ${diffHours}h`
}

function getRespondInHours(label: string): number {
  const match = label.match(/(\d+)h/)
  return match ? parseInt(match[1]) : 0
}

function getDemoData() {
  const now = new Date()

  // Upcoming: Kabir in 3 hours, Ananya in 2 days, Meera in 5 days
  const kabirDate = new Date(now.getTime() + 3 * 3600000)
  kabirDate.setMinutes(0, 0, 0)
  const ananyaDate = new Date(now)
  ananyaDate.setDate(ananyaDate.getDate() + 2)
  ananyaDate.setHours(18, 0, 0, 0)
  const meeraDate = new Date(now)
  meeraDate.setDate(meeraDate.getDate() + 5)
  meeraDate.setHours(12, 0, 0, 0)

  const isToday = (d: Date) => {
    const t = new Date()
    return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear()
  }

  const upcoming: UpcomingCall[] = [
    {
      id: '1',
      name: 'Kabir Singh',
      avatar: 'K',
      dayLabel: isToday(kabirDate) ? 'TODAY' : DAY_LABELS[kabirDate.getDay()],
      dayNumber: String(kabirDate.getDate()),
      time: formatTimeRange(kabirDate, 30),
      type: 'Video',
      duration: '30 min',
      durationMin: 30,
      price: '1,500',
      startsIn: getStartsInLabel(kabirDate),
      startDate: kabirDate,
      isToday: isToday(kabirDate),
    },
    {
      id: '2',
      name: 'Ananya Rao',
      avatar: 'A',
      dayLabel: DAY_LABELS[ananyaDate.getDay()],
      dayNumber: String(ananyaDate.getDate()),
      time: formatTimeRange(ananyaDate, 15),
      type: 'Voice',
      duration: '15 min',
      durationMin: 15,
      price: '800',
      startsIn: getStartsInLabel(ananyaDate),
      startDate: ananyaDate,
    },
    {
      id: '3',
      name: 'Meera Iyer',
      avatar: 'M',
      dayLabel: DAY_LABELS[meeraDate.getDay()],
      dayNumber: String(meeraDate.getDate()),
      time: formatTimeRange(meeraDate, 30),
      type: 'Video',
      duration: '30 min',
      durationMin: 30,
      price: '1,500',
      startsIn: getStartsInLabel(meeraDate),
      startDate: meeraDate,
    },
  ]

  // Requests: Priya in 3 days, Rohan in 4 days
  const priyaDate = new Date(now)
  priyaDate.setDate(priyaDate.getDate() + 3)
  priyaDate.setHours(16, 0, 0, 0)
  const rohanDate = new Date(now)
  rohanDate.setDate(rohanDate.getDate() + 4)
  rohanDate.setHours(11, 0, 0, 0)

  const requests: BookingRequest[] = [
    {
      id: '1',
      name: 'Priya Sharma',
      handle: '@priya.wellness',
      note: 'First-time booking',
      type: 'Video',
      duration: '30 min',
      price: '1,500',
      date: formatDate(priyaDate),
      time: formatTimeRange(priyaDate, 30),
      respondIn: getRespondInLabel(priyaDate),
      avatar: 'P',
      fanSince: 'Fan since Aug 2026',
      message: 'Excited to chat about my wellness routine — first time booking!\nI\'d love tips on building a morning habit.',
      requestDate: priyaDate,
    },
    {
      id: '2',
      name: 'Rohan Mehta',
      handle: '@rohan.lifts',
      note: 'Booked 2 calls before',
      type: 'Voice',
      duration: '15 min',
      price: '800',
      date: formatDate(rohanDate),
      time: formatTimeRange(rohanDate, 15),
      respondIn: getRespondInLabel(rohanDate),
      avatar: 'R',
      fanSince: 'Fan since Mar 2026',
      message: 'Quick fitness Q&A, following up on your last reel.',
      requestDate: rohanDate,
    },
  ]

  return { upcoming, requests, nextCall: kabirDate }
}

export default function BookingsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [showAcceptModal, setShowAcceptModal] = useState(false)
  const [showDeclineModal, setShowDeclineModal] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<BookingRequest | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [declineReason, setDeclineReason] = useState<string>('')
  const [declineMessage, setDeclineMessage] = useState('')
  const [declineSendLink, setDeclineSendLink] = useState(true)

  const hasSetup = !!localStorage.getItem(AVAILABILITY_KEY)

  const declinedIds: string[] = JSON.parse(localStorage.getItem(DECLINED_REQUESTS_KEY) || '[]')
  const acceptedIds: string[] = JSON.parse(localStorage.getItem(ACCEPTED_REQUESTS_KEY) || '[]')

  const { upcoming: allUpcoming, requests: initialRequests } = getDemoData()
  const now = new Date()
  const filteredUpcoming = allUpcoming.filter(call => {
    if (!call.startDate) return true
    const endTime = call.startDate.getTime() + call.durationMin * 60000
    return endTime > now.getTime()
  })

  const [requests, setRequests] = useState<BookingRequest[]>(initialRequests.filter(r => !declinedIds.includes(r.id) && !acceptedIds.includes(r.id)))
  const [upcoming, setUpcoming] = useState<UpcomingCall[]>(filteredUpcoming)

  const handleAcceptConfirm = () => {
    if (!selectedRequest) return
    const accepted: string[] = JSON.parse(localStorage.getItem(ACCEPTED_REQUESTS_KEY) || '[]')
    accepted.push(selectedRequest.id)
    localStorage.setItem(ACCEPTED_REQUESTS_KEY, JSON.stringify(accepted))
    // Remove from requests
    setRequests(prev => prev.filter(r => r.id !== selectedRequest.id))
    // Add to upcoming
    const dateParts = selectedRequest.date
    const durationMin = parseInt(selectedRequest.duration)
    const newCall: UpcomingCall = {
      id: `accepted-${selectedRequest.id}`,
      name: selectedRequest.name,
      avatar: selectedRequest.avatar,
      dayLabel: dateParts.split(',')[0].toUpperCase().trim(),
      dayNumber: dateParts.match(/\d+/)?.[0] || '',
      time: selectedRequest.time,
      type: selectedRequest.type,
      duration: selectedRequest.duration,
      durationMin: isNaN(durationMin) ? 30 : durationMin,
      price: selectedRequest.price,
      startDate: selectedRequest.requestDate,
    }
    setUpcoming(prev => [...prev, newCall].sort((a, b) => {
      const aTime = a.startDate?.getTime() ?? Infinity
      const bTime = b.startDate?.getTime() ?? Infinity
      return aTime - bTime
    }))
    setShowAcceptModal(false)
    setSelectedRequest(null)
    setDrawerOpen(false)
  }

  const openDeclineModal = (req: BookingRequest) => {
    setSelectedRequest(req)
    setDeclineReason('')
    setDeclineMessage('')
    setDeclineSendLink(true)
    setShowDeclineModal(true)
  }

  const closeDeclineModal = () => {
    setShowDeclineModal(false)
    if (!drawerOpen) setSelectedRequest(null)
  }

  const handleDeclineConfirm = () => {
    if (!selectedRequest) return
    const declined: string[] = JSON.parse(localStorage.getItem(DECLINED_REQUESTS_KEY) || '[]')
    declined.push(selectedRequest.id)
    localStorage.setItem(DECLINED_REQUESTS_KEY, JSON.stringify(declined))
    setRequests(prev => prev.filter(r => r.id !== selectedRequest.id))
    setShowDeclineModal(false)
    setSelectedRequest(null)
    setDrawerOpen(false)
  }

  // If not set up, show onboarding view
  if (!hasSetup) {
    return <BookingsOnboarding user={user} navigate={navigate} />
  }

  return (
    <div className="bookings-page">
      {/* Header */}
      <div className="bookings-header">
        <div className="bookings-header-left">
          <h1 className="bookings-title">Bookings</h1>
          <p className="bookings-subtitle">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <button className="bookings-manage-btn" onClick={() => navigate('/dashboard/bookings/availability')}>
          <img src={CalendarIcon} alt="" className="bookings-manage-btn-icon" />
          Manage availability & Pricing
        </button>
      </div>

      {/* Stats row */}
      <div className="bookings-stats">
        {STATS.map((stat, i) => (
          <div className="bookings-stat-card" key={i}>
            <div className="bookings-stat-inner">
              <div className="bookings-stat-icon">
                <img src={BroadcastIcon} alt="" />
              </div>
              <div className="bookings-stat-title-num">
                <span className="bookings-stat-label">{stat.label}</span>
                <span className="bookings-stat-value">{stat.value}</span>
              </div>
            </div>
            <div className="bookings-stat-change">
              <img src={TrendUpIcon} alt="" />
              <span className="bookings-stat-change-number">{stat.changeNumber}</span>
              <span className="bookings-stat-change-text">{stat.changeText}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="bookings-content">
        {/* Left column */}
        <div className="bookings-left">
          {/* Past calls link */}
          <div className="bookings-past-calls">
            <button className="bookings-past-calls-link">
              Past calls <CaretRight size={12} weight="bold" />
            </button>
          </div>

          {/* Needs your response */}
          <div className="bookings-section">
            <div className="bookings-section-header">
              <div className="bookings-section-title-row">
                <span className="bookings-section-title">NEEDS YOUR RESPONSE</span>
                <span className="bookings-section-count">{requests.length}</span>
              </div>
              <span className="bookings-section-note">Unanswered requests expire after 48h, or 2h before the call.</span>
            </div>

            {requests.map((req: BookingRequest) => (
              <div className="bookings-request-card" key={req.id}>
                <div className="bookings-request-top">
                  <div className="bookings-request-avatar">{req.avatar}</div>
                  <div className="bookings-request-info">
                    <div className="bookings-request-details">
                      <div className="bookings-request-name-row">
                        <span className="bookings-request-name">{req.name}</span>
                        <span className="bookings-request-type-badge">
                          {req.type === 'Video' ? <VideoCamera size={12} /> : <Phone size={12} />}
                          {req.type} · {req.duration}
                        </span>
                      </div>
                      <span className="bookings-request-handle">{req.handle} · {req.note}</span>
                    </div>
                    <div className="bookings-request-right">
                      <span className="bookings-request-price">₹{req.price}</span>
                      <span className="bookings-request-respond">
                        <img src={ClockIcon} alt="" />
                        {req.respondIn}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bookings-request-datetime">
                  <Calendar size={14} />
                  <span>{req.date} · {req.time}</span>
                </div>
                <div className="bookings-request-bottom">
                  <button className="bookings-request-view-details" onClick={() => { setSelectedRequest(req); setDrawerOpen(true) }}>View details <CaretRight size={12} /></button>
                  <div className="bookings-request-actions">
                    <button className="bookings-request-decline" onClick={(e) => { e.stopPropagation(); openDeclineModal(req) }}>Decline</button>
                    <button className="bookings-request-accept" style={{ background: user?.siteColor || '#18171D' }} onClick={(e) => { e.stopPropagation(); setDrawerOpen(false); setSelectedRequest(req); setShowAcceptModal(true) }}>Accept</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Upcoming */}
          <div className="bookings-section">
            <div className="bookings-section-header">
              <div className="bookings-section-title-row">
                <span className="bookings-section-title">upcoming</span>
                <span className="bookings-section-count">{upcoming.length}</span>
              </div>
            </div>

            <div className={`bookings-upcoming-group ${upcoming.length === 1 ? 'bookings-upcoming-single' : ''}`}>
              {upcoming.map((call, i) => (
                <div
                  className={`bookings-upcoming-card ${i === 0 ? 'bookings-upcoming-first' : ''} ${i === upcoming.length - 1 ? 'bookings-upcoming-last' : ''}`}
                  key={call.id}
                >
                  <div
                    className={`bookings-upcoming-date ${call.isToday ? 'bookings-upcoming-today' : ''}`}
                    style={call.isToday ? { background: user?.siteColor || '#18171D' } : undefined}
                  >
                    <span className="bookings-upcoming-day-label">{call.dayLabel}</span>
                    <span className="bookings-upcoming-day-number">{call.dayNumber}</span>
                  </div>
                  <div className="bookings-upcoming-user">
                    <div className="bookings-upcoming-avatar">{call.avatar}</div>
                    <div className="bookings-upcoming-info">
                      <span className="bookings-upcoming-name">{call.name}</span>
                      <span className="bookings-upcoming-meta">
                        {call.type === 'Video' ? <VideoCamera size={12} /> : <Phone size={12} />}
                        {call.time} · {call.type} · {call.duration} · ₹{call.price}
                      </span>
                    </div>
                  </div>
                  <div className="bookings-upcoming-actions">
                    {call.startsIn && (
                      <>
                        {(() => {
                          const s = call.startDate ? getStartsInStyle(call.startDate) : undefined
                          return (
                            <span className="bookings-upcoming-starts-in" style={s ? { background: s.background, color: s.color } : undefined}>
                              <img src={ClockIcon} alt="" className="bookings-upcoming-starts-icon" style={s ? { filter: s.iconFilter } : undefined} /> {call.startsIn}
                            </span>
                          )
                        })()}
                        {call.startDate && Math.round((call.startDate.getTime() - new Date().getTime()) / 60000) <= 10 && (
                          <button className="bookings-upcoming-join-btn" style={{ background: user?.siteColor || '#18171D' }}>
                            <VideoCamera size={14} /> Join
                          </button>
                        )}
                      </>
                    )}
                    {!call.startsIn && (
                      <button className="bookings-upcoming-details-btn">Details</button>
                    )}
                    <button className="bookings-upcoming-more">
                      <DotsThree size={20} weight="bold" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cancel all */}
          <button className="bookings-cancel-all" onClick={() => setShowCancelModal(true)}>Cancel all upcoming calls</button>
        </div>

        {/* Right column */}
        <div className="bookings-right">
          {/* Summary cards */}
          <div className="bookings-summary-row">
            <div className="bookings-summary-card">
              <div className="bookings-summary-header">
                <div className="bookings-summary-icon">
                  <Bell size={16} />
                </div>
                <span className="bookings-summary-label">Needs your response</span>
              </div>
              <span className="bookings-summary-value">{String(requests.length).padStart(2, '0')}</span>
              <span className="bookings-summary-detail">{requests.filter(r => r.type === 'Video').length} from fans · {requests.filter(r => r.type === 'Voice').length} from brands</span>
            </div>
            <div className="bookings-summary-card">
              <div className="bookings-summary-header">
                <div className="bookings-summary-icon">
                  <Calendar size={16} />
                </div>
                <span className="bookings-summary-label">Upcoming this week</span>
              </div>
              <span className="bookings-summary-value">{String(upcoming.length).padStart(2, '0')}</span>
              <span className="bookings-summary-detail">{upcoming.length > 0 && upcoming[0].startDate ? `Next: ${upcoming[0].isToday ? 'Today' : upcoming[0].dayLabel}, ${formatTime12(upcoming[0].startDate.getHours(), upcoming[0].startDate.getMinutes())}` : 'No upcoming calls'}</span>
            </div>
          </div>

          {/* Earned from calls */}
          <div className="bookings-earned-card">
            <div className="bookings-earned-header">
              <img src={WalletIcon} alt="" />
              <span className="bookings-earned-label">Earned from calls · Oct</span>
            </div>
            <span className="bookings-earned-amount">₹24,300</span>
            <span className="bookings-earned-change">+18% vs September</span>
          </div>

          {/* Next call card */}
          {upcoming.length > 0 && (() => {
            const next = upcoming[0]
            const nextDate = next.startDate!
            const nowMs = new Date().getTime()
            const diffMin = Math.round((nextDate.getTime() - nowMs) / 60000)
            const isLive = diffMin < 0
            const isImminent = diffMin <= 10 && diffMin >= 0

            if (isLive) {
              const agoMin = Math.abs(diffMin)
              return (
                <div className="bookings-next-call" style={{ background: user?.siteColor || '#18171D' }}>
                  <div className="bookings-next-call-header">
                    <span className="bookings-next-call-label">Live now</span>
                    <span className="bookings-next-call-time">Started {agoMin} min ago</span>
                  </div>
                  <div className="bookings-next-call-info">
                    <div className="bookings-next-call-avatar">{next.avatar}</div>
                    <div className="bookings-next-call-details">
                      <span className="bookings-next-call-name">{next.name}</span>
                      <span className="bookings-next-call-meta">Today · {formatTime12(nextDate.getHours(), nextDate.getMinutes())} · {next.type} · {next.duration}</span>
                    </div>
                  </div>
                  <button className="bookings-next-call-join bookings-next-call-join-live">Join now</button>
                  <span className="bookings-next-call-note">{next.name.split(' ')[0]} is waiting for you.</span>
                </div>
              )
            }

            if (isImminent) {
              return (
                <div className="bookings-next-call" style={{ background: user?.siteColor || '#18171D' }}>
                  <div className="bookings-next-call-header">
                    <span className="bookings-next-call-label">Next call</span>
                    <span className="bookings-next-call-time">in {diffMin} min</span>
                  </div>
                  <div className="bookings-next-call-info">
                    <div className="bookings-next-call-avatar">{next.avatar}</div>
                    <div className="bookings-next-call-details">
                      <span className="bookings-next-call-name">{next.name}</span>
                      <span className="bookings-next-call-meta">Today · {formatTime12(nextDate.getHours(), nextDate.getMinutes())} · {next.type} · {next.duration}</span>
                    </div>
                  </div>
                  <button className="bookings-next-call-join">Join call</button>
                  <span className="bookings-next-call-note">Check your camera and mic in the lobby before {next.name.split(' ')[0]} joins.</span>
                </div>
              )
            }

            // Non-imminent design (> 10 min away)
            const hours = Math.floor(diffMin / 60)
            const mins = diffMin % 60
            const timeLabel = hours > 0 ? `in ${hours}h ${mins}m` : `in ${mins}m`
            const opensAt = new Date(nextDate.getTime() - 10 * 60000)

            return (
              <div className="bookings-next-call bookings-next-call-later" style={{ background: user?.siteColor || '#18171D' }}>
                <div className="bookings-next-call-header">
                  <span className="bookings-next-call-label">Next call</span>
                  <span className="bookings-next-call-time">{timeLabel}</span>
                </div>
                <div className="bookings-next-call-info">
                  <div className="bookings-next-call-avatar">{next.avatar}</div>
                  <div className="bookings-next-call-details">
                    <span className="bookings-next-call-name">{next.name}</span>
                    <span className="bookings-next-call-meta">{next.dayLabel === 'TODAY' ? 'Today' : next.dayLabel} · {formatTime12(nextDate.getHours(), nextDate.getMinutes())} · {next.type} · {next.duration}</span>
                  </div>
                </div>
                <div className="bookings-next-call-opens">Opens at {formatTime12(opensAt.getHours(), opensAt.getMinutes())}</div>
                <span className="bookings-next-call-note">You can join 10 minutes before the call.</span>
              </div>
            )
          })()}

          {/* AI agent card */}
          <div className="bookings-ai-agent">
            <div className="bookings-ai-agent-content">
              <img src={SparkleIcon} alt="" className="bookings-ai-agent-icon" />
              <span className="bookings-ai-agent-text">Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
            </div>
            <button className="bookings-ai-agent-view">
              View all <CaretRight size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Request detail drawer */}
      {selectedRequest && drawerOpen && (
        <div className="bookings-drawer-overlay" onClick={() => { setSelectedRequest(null); setDrawerOpen(false) }}>
          <div className="bookings-drawer" onClick={e => e.stopPropagation()}>
            <div className="bookings-drawer-header">
              <div className="bookings-drawer-avatar">{selectedRequest.avatar}</div>
              <div className="bookings-drawer-header-info">
                <span className="bookings-drawer-name">{selectedRequest.name}</span>
                <span className="bookings-drawer-handle">{selectedRequest.handle} · {selectedRequest.fanSince}</span>
                <div className="bookings-drawer-badges">
                  <span className="bookings-drawer-badge">{selectedRequest.note}</span>
                  {(() => {
                    const hours = getRespondInHours(selectedRequest.respondIn)
                    const isUrgent = hours <= 6
                    const color = isUrgent ? '#BE2828' : '#B06810'
                    const bg = isUrgent ? '#FFEBEB' : '#FFF4E5'
                    const iconFilter = isUrgent
                      ? 'brightness(0) saturate(100%) invert(18%) sepia(95%) saturate(3000%) hue-rotate(350deg) brightness(85%) contrast(95%)'
                      : 'brightness(0) saturate(100%) invert(42%) sepia(96%) saturate(400%) hue-rotate(10deg) brightness(90%) contrast(90%)'
                    return (
                      <span className="bookings-drawer-badge bookings-drawer-badge-respond" style={{ background: bg, color }}>
                        <img src={ClockIcon} alt="" style={{ filter: iconFilter }} />
                        {selectedRequest.respondIn}
                      </span>
                    )
                  })()}
                </div>
              </div>
              <button className="bookings-drawer-close" onClick={() => { setSelectedRequest(null); setDrawerOpen(false) }}>
                <X size={20} />
              </button>
            </div>

            <div className="bookings-drawer-divider" />

            <div className="bookings-drawer-body">
              <div className="bookings-drawer-section">
                <div className="bookings-drawer-row">
                  <div className="bookings-drawer-row-icon">
                    {selectedRequest.type === 'Video' ? <VideoCamera size={16} /> : <Phone size={16} />}
                  </div>
                  <div className="bookings-drawer-row-content">
                    <span className="bookings-drawer-row-label">Call</span>
                    <span className="bookings-drawer-row-value">{selectedRequest.type} call · {selectedRequest.duration}</span>
                  </div>
                </div>

                <div className="bookings-drawer-row">
                  <div className="bookings-drawer-row-icon">
                    <Calendar size={16} />
                  </div>
                  <div className="bookings-drawer-row-content">
                    <span className="bookings-drawer-row-label">When</span>
                    <span className="bookings-drawer-row-value">{selectedRequest.date} · {selectedRequest.time} IST</span>
                    <span className="bookings-drawer-row-note">1 other request for this time — the first one you accept gets the slot</span>
                  </div>
                </div>

                <div className="bookings-drawer-row">
                  <div className="bookings-drawer-row-icon">
                    <img src={WalletIcon} alt="" width={16} height={16} />
                  </div>
                  <div className="bookings-drawer-row-content">
                    <span className="bookings-drawer-row-label">Payment</span>
                    <span className="bookings-drawer-row-value">₹{selectedRequest.price} paid</span>
                    <span className="bookings-drawer-row-note">Held safely until you accept. Refunded to {selectedRequest.name.split(' ')[0]} automatically if you decline.</span>
                  </div>
                </div>
              </div>

              <div className="bookings-drawer-message">
                <span className="bookings-drawer-message-label">Message from {selectedRequest.name.split(' ')[0]}</span>
                <p className="bookings-drawer-message-text">"{selectedRequest.message}"</p>
              </div>
            </div>

            <div className="bookings-drawer-footer">
              <button className="bookings-drawer-decline" onClick={() => setShowDeclineModal(true)}>Decline</button>
              <button className="bookings-drawer-accept" style={{ background: user?.siteColor || '#18171D' }} onClick={() => setShowAcceptModal(true)}>Accept</button>
            </div>
          </div>
        </div>
      )}

      {/* Decline modal */}
      {showDeclineModal && selectedRequest && (
        <div className="bookings-cancel-overlay" onClick={closeDeclineModal}>
          <div className="bookings-decline-modal" onClick={e => e.stopPropagation()}>
            <div className="bookings-decline-modal-header">
              <div>
                <h2 className="bookings-decline-modal-title">Decline {selectedRequest.name.split(' ')[0]}'s request?</h2>
                <p className="bookings-decline-modal-subtitle">{selectedRequest.date} · {selectedRequest.time} · {selectedRequest.type} · {selectedRequest.duration} · ₹{selectedRequest.price}</p>
              </div>
              <button className="bookings-drawer-close" onClick={closeDeclineModal}>
                <X size={20} />
              </button>
            </div>

            <div className="bookings-decline-section">
              <span className="bookings-decline-label">Reason</span>
              <div className="bookings-decline-reasons">
                {['I\'m not available then', 'Not something I offer', 'Fully booked this week', 'Other'].map(reason => (
                  <button
                    key={reason}
                    className={`bookings-decline-reason ${declineReason === reason ? 'bookings-decline-reason-active' : ''}`}
                    style={declineReason === reason ? { background: user?.siteColor || '#18171D', color: '#fff', borderColor: user?.siteColor || '#18171D' } : undefined}
                    onClick={() => setDeclineReason(reason)}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            <div className="bookings-decline-section">
              <span className="bookings-decline-label">Message for {selectedRequest.name.split(' ')[0]} <span className="bookings-decline-optional">(optional)</span></span>
              <p className="bookings-decline-hint">{selectedRequest.name.split(' ')[0]} will see this. A short note on why helps.</p>
              <div className="bookings-decline-textarea-wrap">
                <textarea
                  className="bookings-decline-textarea"
                  placeholder={`e.g. "So sorry ${selectedRequest.name.split(' ')[0]}, I'm travelling that day — would love to chat another time!"`}
                  value={declineMessage}
                  onChange={e => setDeclineMessage(e.target.value.slice(0, 300))}
                  rows={3}
                />
                <span className="bookings-decline-counter">{declineMessage.length} / 300</span>
              </div>
            </div>

            <label className="bookings-decline-checkbox-row">
              <input type="checkbox" checked={declineSendLink} onChange={e => setDeclineSendLink(e.target.checked)} className="bookings-decline-checkbox" />
              <div className="bookings-decline-checkbox-text">
                <span className="bookings-decline-checkbox-label">Send my booking link so {selectedRequest.name.split(' ')[0]} can pick another time</span>
                <span className="bookings-decline-checkbox-hint">They'll see your open times for the next 30 days.</span>
              </div>
            </label>

            <div className="bookings-decline-refund">
              <img src={WalletIcon} alt="" width={14} height={14} />
              <span>{selectedRequest.name.split(' ')[0]} gets her ₹{selectedRequest.price} back automatically. The slot opens up for others.</span>
            </div>

            <div className="bookings-decline-actions">
              <button className="bookings-cancel-modal-no" onClick={closeDeclineModal}>Cancel</button>
              <button className="bookings-decline-confirm" onClick={handleDeclineConfirm}>Decline request</button>
            </div>
          </div>
        </div>
      )}

      {/* Accept confirmation modal */}
      {showAcceptModal && selectedRequest && (
        <div className="bookings-cancel-overlay" onClick={() => { setShowAcceptModal(false); if (!drawerOpen) setSelectedRequest(null) }}>
          <div className="bookings-cancel-modal" onClick={e => e.stopPropagation()}>
            <h2 className="bookings-cancel-modal-title">Accept this booking?</h2>
            <p className="bookings-cancel-modal-desc">You're about to accept {selectedRequest.name}'s {selectedRequest.type.toLowerCase()} call request for {selectedRequest.date}.</p>
            <div className="bookings-cancel-modal-actions">
              <button className="bookings-cancel-modal-no" onClick={() => { setShowAcceptModal(false); if (!drawerOpen) setSelectedRequest(null) }}>Cancel</button>
              <button className="bookings-cancel-modal-yes" style={{ background: user?.siteColor || '#18171D' }} onClick={handleAcceptConfirm}>Accept</button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel all modal */}
      {showCancelModal && (
        <div className="bookings-cancel-overlay" onClick={() => setShowCancelModal(false)}>
          <div className="bookings-cancel-modal" onClick={e => e.stopPropagation()}>
            <h2 className="bookings-cancel-modal-title">Cancel all upcoming calls?</h2>
            <p className="bookings-cancel-modal-desc">This will cancel all your upcoming calls. Your fans and brands will be notified.</p>
            <div className="bookings-cancel-modal-actions">
              <button className="bookings-cancel-modal-no" onClick={() => setShowCancelModal(false)}>No</button>
              <button className="bookings-cancel-modal-yes" style={{ background: user?.siteColor || '#18171D' }} onClick={() => setShowCancelModal(false)}>Yes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* Onboarding view (pre-setup) */
function BookingsOnboarding({ user, navigate }: { user: any; navigate: any }) {
  return (
    <div className="bookings-page">
      {/* Page header */}
      <div className="bookings-header">
        <div className="bookings-header-left">
          <h1 className="bookings-title">Bookings</h1>
          <p className="bookings-subtitle">Get booked for 1:1 calls by fans and brands.</p>
        </div>
      </div>

      {/* Hero banner */}
      <div className="bookings-hero" style={{ background: user?.siteColor || '#18171D' }}>
        <div className="bookings-hero-content">
          <span className="bookings-hero-label">BOOKINGS · 1:1 CALLS</span>
          <h2 className="bookings-hero-heading">
            Get paid for your time,{'\n'}and let brands come to you
          </h2>
          <p className="bookings-hero-desc">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
          </p>
          <button className="bookings-hero-btn" onClick={() => navigate('/dashboard/bookings/availability')}>
            Set up bookings <img src="/src/assets/images/ArrowUpRight.svg" alt="" className="bookings-hero-btn-arrow" />
          </button>
          <p className="bookings-hero-note">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>

        <div className="bookings-hero-visual">
          {/* Concentric circles */}
          <div className="bookings-hero-circles">
            <div className="bookings-hero-circle" />
            <div className="bookings-hero-circle" />
            <div className="bookings-hero-circle" />
          </div>
          {/* Floating booking card */}
          <div className="bookings-hero-card">
            <div className="bookings-hero-card-top">
              <div className="bookings-hero-card-avatar">P</div>
              <div className="bookings-hero-card-info">
                <span className="bookings-hero-card-name">Priya Sharma</span>
                <span className="bookings-hero-card-detail">Video · 30 min · Thu 4:00 PM</span>
              </div>
              <span className="bookings-hero-card-price">₹1,500</span>
            </div>
            <div className="bookings-hero-card-actions">
              <button className="bookings-hero-card-decline">Decline</button>
              <button className="bookings-hero-card-accept" style={{ background: user?.siteColor || '#18171D' }}>Accept</button>
            </div>
          </div>

          {/* Nike collab badge */}
          <div className="bookings-hero-badge">
            <img src="/src/assets/images/sidebar/Handshake.svg" alt="" width="12" height="12" /> Nike wants a collab call
          </div>
        </div>
      </div>

      {/* Get Started section */}
      <div className="bookings-getstarted">
        <div className="bookings-getstarted-header">
          <span className="bookings-getstarted-label">GET STARTED · 2 STEPS + 2 s OPTIONAL</span>
          <div className="bookings-getstarted-progress">
            <div className="bookings-getstarted-dots">
              <span className="bookings-dot bookings-dot-inactive" />
              <span className="bookings-dot bookings-dot-inactive" />
            </div>
            <span className="bookings-getstarted-count">0 of 2 done</span>
          </div>
        </div>

        <div className="bookings-steps">
          {/* Step 1 */}
          <div className="bookings-step-card">
            <span className="bookings-step-number">1</span>
            <h3 className="bookings-step-title">Set your hours & prices</h3>
            <p className="bookings-step-desc">Pick when people can book you and what each call costs — all on one page.</p>
            <button className="bookings-step-btn" style={{ background: user?.siteColor || '#18171D' }} onClick={() => navigate('/dashboard/bookings/availability')}>
              <img src="/src/assets/images/sidebar/Calendar.svg" alt="" width="14" height="14" /> Set hours & prices
            </button>
          </div>

          {/* Step 2 */}
          <div className="bookings-step-card">
            <span className="bookings-step-number">2</span>
            <div className="bookings-step-title-row">
              <h3 className="bookings-step-title">Let AI take brand calls</h3>
              <span className="bookings-step-optional">Optional</span>
            </div>
            <p className="bookings-step-desc">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
