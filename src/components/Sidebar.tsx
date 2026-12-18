import { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.tsx'
import { useNavigationGuard } from '../context/NavigationGuardContext.tsx'
import { CaretUp, CaretDown, CaretRight } from '@phosphor-icons/react'
import HouseIcon from '../assets/images/sidebar/House.svg'
import CalendarIcon from '../assets/images/sidebar/Calendar.svg'
import ChatCircleDotsIcon from '../assets/images/sidebar/ChatCircleDots.svg'
import ChartBarIcon from '../assets/images/sidebar/ChartBar.svg'
import HandshakeIcon from '../assets/images/sidebar/Handshake.svg'
import LightningIcon from '../assets/images/sidebar/Lightning.svg'
import ImagesIcon from '../assets/images/sidebar/Images.svg'
import WalletIcon from '../assets/images/sidebar/Wallet.svg'
import BookOpenIcon from '../assets/images/sidebar/BookOpen.svg'
import './Sidebar.css'

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { tryNavigate } = useNavigationGuard()
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    if (location.pathname === to) return
    e.preventDefault()
    tryNavigate(to, navigate)
  }

  const initials = user
    ? `${(user.firstName || user.name || '')[0] || ''}${(user.lastName || '')[0] || ''}`.toUpperCase()
    : ''

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon" style={user?.siteColor ? { background: user.siteColor } : undefined} />
          <span className="sidebar-logo-text">Creators.app</span>
        </div>

        {/* Website link */}
        <div className="sidebar-website-section">
          <div className="sidebar-section-label">YOUR WEBSITE</div>
          <button className="sidebar-website-link" onClick={() => navigate('/website-preview')}>
            <div className="sidebar-website-avatar" style={user?.siteColor ? { background: user.siteColor } : undefined}>
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="sidebar-website-avatar-img" />
              ) : (
                <span className="sidebar-website-avatar-initials">{initials}</span>
              )}
            </div>
            <span className="sidebar-website-url">creators.app/{user?.username || 'username'}</span>
            <CaretRight size={14} className="sidebar-website-caret" />
          </button>
        </div>

        {/* Overview section */}
        <div className="sidebar-nav-section">
          <div className="sidebar-section-label">OVERVIEW</div>
          <nav className="sidebar-nav">
            <NavLink to="/dashboard/home" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/home')}>
              <img src={HouseIcon} alt="" className="sidebar-nav-icon" />
              <span>Home</span>
            </NavLink>
            <NavLink to="/dashboard/bookings" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/bookings')}>
              <img src={CalendarIcon} alt="" className="sidebar-nav-icon" />
              <span>Bookings</span>
            </NavLink>
            <NavLink to="/dashboard/messages" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/messages')}>
              <img src={ChatCircleDotsIcon} alt="" className="sidebar-nav-icon" />
              <span>Messages</span>
            </NavLink>
            <NavLink to="/dashboard/analytics" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/analytics')}>
              <img src={ChartBarIcon} alt="" className="sidebar-nav-icon" />
              <span>Analytics</span>
            </NavLink>
          </nav>
        </div>

        {/* Main section */}
        <div className="sidebar-nav-section">
          <div className="sidebar-section-label">MAIN</div>
          <nav className="sidebar-nav">
            <NavLink to="/dashboard/brands" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/brands')}>
              <img src={HandshakeIcon} alt="" className="sidebar-nav-icon" />
              <span>Brands & Work</span>
              <span className="sidebar-badge">3</span>
            </NavLink>
            <NavLink to="/dashboard/dm-automation" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/dm-automation')}>
              <img src={LightningIcon} alt="" className="sidebar-nav-icon" />
              <span>DM Automation</span>
            </NavLink>
            <NavLink to="/dashboard/scheduling" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/scheduling')}>
              <img src={ImagesIcon} alt="" className="sidebar-nav-icon" />
              <span>Scheduling Posts</span>
            </NavLink>
          </nav>
        </div>

        {/* More section */}
        <div className="sidebar-nav-section">
          <div className="sidebar-section-label">MORE</div>
          <nav className="sidebar-nav">
            <NavLink to="/dashboard/wallet" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/wallet')}>
              <img src={WalletIcon} alt="" className="sidebar-nav-icon" />
              <span>Wallet & Earnings</span>
            </NavLink>
            <NavLink to="/dashboard/learn" className={({ isActive }) => `sidebar-nav-item ${isActive ? 'sidebar-nav-item-active' : ''}`} onClick={e => handleNavClick(e, '/dashboard/learn')}>
              <img src={BookOpenIcon} alt="" className="sidebar-nav-icon" />
              <span>Learn & Earn</span>
            </NavLink>
          </nav>
        </div>
      </div>

      {/* User profile at bottom */}
      <div className="sidebar-user" onClick={() => setShowLogoutModal(true)}>
        <div className="sidebar-user-avatar" style={user?.siteColor ? { background: user.siteColor } : undefined}>
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="sidebar-user-avatar-img" />
          ) : (
            <span className="sidebar-user-avatar-initials">{initials}</span>
          )}
        </div>
        <div className="sidebar-user-info">
          <span className="sidebar-user-name">{user?.firstName} {user?.lastName}</span>
          <span className="sidebar-user-email">{user?.email}</span>
        </div>
        <div className="sidebar-user-carets">
          <CaretUp size={12} />
          <CaretDown size={12} />
        </div>
      </div>

      {showLogoutModal && (
        <div className="sidebar-logout-overlay" onClick={() => setShowLogoutModal(false)}>
          <div className="sidebar-logout-modal" onClick={e => e.stopPropagation()}>
            <h2 className="sidebar-logout-title">Log out?</h2>
            <p className="sidebar-logout-desc">Are you sure you want to log out of your account?</p>
            <div className="sidebar-logout-actions">
              <button className="sidebar-logout-cancel" onClick={() => setShowLogoutModal(false)}>Cancel</button>
              <button className="sidebar-logout-confirm" style={{ background: user?.siteColor || '#18171D' }} onClick={() => { logout(); navigate('/') }}>Log out</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
