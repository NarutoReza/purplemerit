import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CaretDown } from '@phosphor-icons/react'
import { useAuth } from '../context/AuthContext.tsx'
import coverPhoto from '../assets/images/cover-photo.jpg'
import paperPlaneIcon from '../assets/images/PaperPlaneTilt.svg'
import sealCheckIcon from '../assets/images/SealCheck.svg'
import checkerImg from '../assets/images/checker.png'
import pushPinIcon from '../assets/images/PushPin.svg'
import profilePhotoZoomIcon from '../assets/images/profile-photo-zoom.svg'
import creditCardIcon from '../assets/images/CreditCard.svg'
import linkSimpleIcon from '../assets/images/LinkSimple.svg'
import './WebsitePreviewPage.css'

const COLORS = [
  { name: 'Purple', value: '#592EFF' },
  { name: 'Charcoal', value: '#000100' },
  { name: 'Orange', value: '#FF4D00' },
  { name: 'Red', value: '#E9281F' },
]

const FONTS = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']

export default function WebsitePreviewPage() {
  const navigate = useNavigate()
  const { user, updateUser } = useAuth()
  const [selectedColor, setSelectedColor] = useState(user?.siteColor || COLORS[0].value)
  const [selectedFont, setSelectedFont] = useState(user?.siteFont || FONTS[0])

  return (
    <div className="website-preview-page">
      <div className="website-preview-header">
        <h1 className="website-preview-title">Here's your website</h1>
        <p className="website-preview-subtitle">Preview and customize the look — you can always change this later.</p>
      </div>

      <div className="website-preview-content">
        {/* Left: Browser preview */}
        <div className="website-preview-browser">
          <div className="browser-chrome">
            <div className="browser-dots">
              <span className="browser-dot" />
              <span className="browser-dot" />
              <span className="browser-dot" />
            </div>
            <div className="browser-url">creators.app/{user?.username || 'aanya'}</div>
          </div>
          <div className="browser-nav">
            <span className="browser-nav-item browser-nav-item-selected">Home</span>
            <span className="browser-nav-item">Exclusive</span>
            <div className="browser-nav-right">
              <span className="browser-nav-login">Log In</span>
              <button
                className="browser-nav-join"
                style={{ backgroundColor: selectedColor, fontFamily: selectedFont }}
              >
                Join
              </button>
              <button className="browser-nav-icon-btn">
                <img src={paperPlaneIcon} alt="Share" className="browser-nav-icon" />
              </button>
            </div>
          </div>
          <div className="browser-body">
            <div className="browser-preview-content">
              {/* Left Column */}
              <div className="bp-left">
                <div className="bp-left-row1">
                  <div className="bp-cover-wrapper">
                    <img src={coverPhoto} alt="Cover" className="bp-cover-photo" />
                    <div className="bp-avatar-wrapper" style={{ borderColor: selectedColor }}>
                      {user?.avatar && (
                        <img src={user.avatar} alt="Profile" className="bp-avatar" />
                      )}
                    </div>
                  </div>
                  <div className="bp-profile-info">
                    <div className="bp-name-row">
                      <span className="bp-name" style={{ fontFamily: selectedFont }}>{user?.firstName} {user?.lastName}</span>
                      <img src={sealCheckIcon} alt="Verified" className="bp-verified" />
                    </div>
                    <p className="bp-bio">
                      Yoga teacher & wellness coach · slow living advocate. Sharing what's helping me build a life that feels good, one mindful step at a time <span className="bp-see-more" style={{ fontFamily: selectedFont }}>see more</span>
                    </p>
                    <div className="bp-actions">
                      <button className="bp-btn-enquiry" style={{ backgroundColor: selectedColor, fontFamily: selectedFont }}>Send Enquiry</button>
                      <button className="bp-btn-connect" style={{ fontFamily: selectedFont }}>Connect <CaretDown className="bp-connect-arrow" size={8} /></button>
                    </div>
                  </div>
                </div>
                <div className="bp-left-row2">
                  <div className="bp-highlights">
                    <span className="bp-highlights-title" style={{ fontFamily: selectedFont }}>Highlights</span>
                    <div className="bp-highlights-row">
                      {['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tip'].map(label => (
                        <div key={label} className="bp-highlight-item">
                          <div className="bp-highlight-circle">
                            <img src={checkerImg} alt="" className="bp-highlight-img" />
                          </div>
                          <span className="bp-highlight-label">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Center Column */}
              <div className="bp-center">
                <div className="bp-filter-tabs">
                  <span className="bp-tab bp-tab-selected" style={{ backgroundColor: selectedColor, fontFamily: selectedFont }}>All</span>
                  <span className="bp-tab" style={{ fontFamily: selectedFont }}>Members Only</span>
                  <span className="bp-tab" style={{ fontFamily: selectedFont }}>Public</span>
                </div>

                <span className="bp-recent-label" style={{ fontFamily: selectedFont }}>Recent</span>

                {/* Post 1 - Pinned with image grid */}
                <div className="bp-post">
                  <div className="bp-post-meta">
                    <span className="bp-pinned" style={{ fontFamily: selectedFont }}>
                      <img src={pushPinIcon} alt="" className="bp-pinned-icon" />
                      Pinned
                    </span>
                    <span className="bp-time" style={{ fontFamily: selectedFont }}>1h ago</span>
                  </div>
                  <div className="bp-image-grid">
                    <div className="bp-grid-left">
                      <div className="bp-grid-img bp-grid-img-large" />
                    </div>
                    <div className="bp-grid-right">
                      <div className="bp-grid-img" />
                      <div className="bp-grid-img" />
                      <div className="bp-grid-img" />
                      <div className="bp-grid-img bp-grid-overlay">
                        <span className="bp-overlay-text">+3</span>
                      </div>
                    </div>
                  </div>
                  <p className="bp-post-text" style={{ fontFamily: selectedFont }}>Sunday market haul + what's in my studio bag this week</p>
                </div>

                {/* Post 2 - Text only */}
                <div className="bp-post">
                  <div className="bp-post-meta">
                    <span className="bp-time" style={{ fontFamily: selectedFont }}>2h ago</span>
                  </div>
                  <p className="bp-post-text" style={{ fontFamily: selectedFont }}>
                    Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students' bodies, rest is a practice not a reward, and the...
                  </p>
                  <span className="bp-see-more" style={{ fontFamily: selectedFont }}>see more</span>
                </div>

                {/* Post 3 - Image grid */}
                <div className="bp-post">
                  <div className="bp-post-meta">
                    <span className="bp-time" style={{ fontFamily: selectedFont }}>5h ago</span>
                  </div>
                  <div className="bp-image-grid">
                    <div className="bp-grid-left">
                      <div className="bp-grid-img bp-grid-img-large" />
                    </div>
                    <div className="bp-grid-right">
                      <div className="bp-grid-img" />
                      <div className="bp-grid-img" />
                      <div className="bp-grid-img" />
                    </div>
                  </div>
                  <p className="bp-post-text" style={{ fontFamily: selectedFont }}>Studio shoot</p>
                </div>

                <div className="bp-post">
                  <div className="bp-post-meta">
                    <span className="bp-time" style={{ fontFamily: selectedFont }}>18h ago</span>
                  </div>
                  <p className="bp-post-text" style={{ fontFamily: selectedFont }}>Morning routine check-in: how I start my day without reaching for my phone</p>
                </div>

                <div className="bp-post">
                  <div className="bp-post-meta">
                    <span className="bp-time" style={{ fontFamily: selectedFont }}>1d ago</span>
                  </div>
                  <div className="bp-image-grid">
                    <div className="bp-grid-left">
                      <div className="bp-grid-img bp-grid-img-large" />
                    </div>
                    <div className="bp-grid-right">
                      <div className="bp-grid-img" />
                      <div className="bp-grid-img" />
                      <div className="bp-grid-img" />
                      <div className="bp-grid-img" />
                    </div>
                  </div>
                  <p className="bp-post-text" style={{ fontFamily: selectedFont }}>Weekend retreat highlights</p>
                </div>

                <div className="bp-post">
                  <div className="bp-post-meta">
                    <span className="bp-time" style={{ fontFamily: selectedFont }}>2d ago</span>
                  </div>
                  <p className="bp-post-text" style={{ fontFamily: selectedFont }}>What I learned from 30 days of silent meditation — and why I'll never do it again...</p>
                  <span className="bp-see-more" style={{ fontFamily: selectedFont }}>see more</span>
                </div>
              </div>

              {/* Right Column */}
              <div className="bp-right">
                <div className="bp-event-card" style={{ backgroundColor: selectedColor }}>
                  <span className="bp-event-badge" style={{ fontFamily: selectedFont }}>
                    <span
                      className="bp-event-dot"
                      style={{ backgroundColor: selectedColor === '#FF4D00' || selectedColor === '#E9281F' ? '#FFFFFF' : '#FF6666' }}
                    />
                    UPCOMING EVENT
                  </span>
                  <div className="bp-event-bottom">
                    <h3 className="bp-event-title" style={{ fontFamily: selectedFont }}>Live Q&A: Building a Slow Morning Routine</h3>
                    <span className="bp-event-date" style={{ fontFamily: selectedFont }}>Sun, Aug 24, 7:00 PM</span>
                    <button className="bp-event-btn" style={{ fontFamily: selectedFont }}>Set Reminder</button>
                  </div>
                </div>
                <div className="bp-event-dots">
                  <span className="bp-dot-active" style={{ backgroundColor: selectedColor }} />
                  <span className="bp-dot-inactive" />
                  <span className="bp-dot-inactive" />
                </div>

                <div className="bp-subscriptions">
                  <div className="bp-subs-header">
                    <span className="bp-subs-title" style={{ fontFamily: selectedFont }}>Subscriptions</span>
                    <span className="bp-subs-view-all">View all ›</span>
                  </div>

                  <div className="bp-sub-card">
                    <div className="bp-sub-top">
                      <span className="bp-sub-name" style={{ fontFamily: selectedFont }}>Community</span>
                      <div className="bp-sub-price-row">
                        <span className="bp-sub-price" style={{ fontFamily: selectedFont }}>₹199</span>
                        <span className="bp-sub-period" style={{ fontFamily: selectedFont }}>/mo</span>
                      </div>
                    </div>
                    <span className="bp-sub-desc" style={{ fontFamily: selectedFont }}>Community posts & Lives</span>
                    <button className="bp-sub-btn" style={{ backgroundColor: selectedColor, fontFamily: selectedFont }}>Subscribe</button>
                  </div>

                  <div className="bp-sub-card">
                    <div className="bp-sub-top">
                      <span className="bp-sub-name" style={{ fontFamily: selectedFont }}>Inner Circle</span>
                      <div className="bp-sub-price-row">
                        <span className="bp-sub-price" style={{ fontFamily: selectedFont }}>₹599</span>
                        <span className="bp-sub-period" style={{ fontFamily: selectedFont }}>/mo</span>
                      </div>
                    </div>
                    <span className="bp-sub-desc" style={{ fontFamily: selectedFont }}>Everything + 1:1 access</span>
                    <button className="bp-sub-btn" style={{ backgroundColor: selectedColor, fontFamily: selectedFont }}>Subscribe</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Customization panel */}
        <div className="website-preview-panel">
          <div className="panel-section">
            <h2 className="panel-title">Make it yours</h2>
            <p className="panel-subtitle">Pick a look for your site. You can change this anytime.</p>
          </div>

          <div className="panel-section">
            <label className="panel-label">Color</label>
            <div className="color-options">
              {COLORS.map(color => (
                <div key={color.value} className="color-option" onClick={() => setSelectedColor(color.value)}>
                  <div className={`color-circle-outer ${selectedColor === color.value ? 'color-circle-outer-selected' : ''}`}>
                    <div
                      className="color-circle"
                      style={{ backgroundColor: color.value }}
                    />
                  </div>
                  <span className="color-name">{color.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-section">
            <label className="panel-label">Font</label>
            <div className="font-options">
              {FONTS.map(font => (
                <button
                  key={font}
                  className={`font-option ${selectedFont === font ? 'font-option-selected' : ''}`}
                  onClick={() => setSelectedFont(font)}
                >
                  <span className="font-preview" style={{ fontFamily: font }}>Aa</span>
                  <span className="font-name">{font}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="panel-features">
            <div className="panel-feature">
              <img src={profilePhotoZoomIcon} alt="" className="feature-icon-img" />
              <span className="feature-text">Post exclusive content for your subscribers</span>
            </div>
            <div className="panel-feature">
              <img src={creditCardIcon} alt="" className="feature-icon-img" />
              <span className="feature-text">Sell memberships & one-off unlocks</span>
            </div>
            <div className="panel-feature">
              <img src={linkSimpleIcon} alt="" className="feature-icon-img" />
              <span className="feature-text">Replace every other bio link with this one</span>
            </div>
          </div>
        </div>
      </div>

      <div className="website-preview-actions">
        <button className="btn-complete" style={{ backgroundColor: selectedColor }} onClick={async () => { await updateUser({ siteCustomized: true, siteColor: selectedColor, siteFont: selectedFont }); navigate('/dashboard') }}>
          Complete Building the Website
        </button>
        <button className="btn-skip" onClick={async () => { await updateUser({ siteCustomized: true, siteColor: selectedColor, siteFont: selectedFont }); navigate('/dashboard') }}>
          Skip to Dashboard
        </button>
      </div>
    </div>
  )
}
