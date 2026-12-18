# Project Structure

```
puple-merit/
├── CLAUDE.md                           # AI assistant project guide
├── docs/                               # Documentation
│   ├── goal.md                         # Project goal, flows, and data strategy
│   ├── rules.md                        # Development rules and standards
│   └── project-structure.md            # This file
├── data/
│   └── users.json                      # Runtime user data (read/written by API)
├── public/
│   └── uploads/                        # User-uploaded avatar images
├── src/
│   ├── assets/
│   │   └── images/                     # Static assets (SVGs, PNGs, JPGs)
│   │       ├── ArrowLeft.svg
│   │       ├── ArrowUpRight.svg
│   │       ├── Broadcast.svg
│   │       ├── Clock.svg
│   │       ├── CreditCard.svg
│   │       ├── DeviceMobile.svg
│   │       ├── Envelope.svg
│   │       ├── EnvelopeSimple.svg
│   │       ├── Globe.svg
│   │       ├── Handshake.svg
│   │       ├── LinkSimple.svg
│   │       ├── PaperPlaneTilt.svg
│   │       ├── PushPin.svg
│   │       ├── SealCheck.svg
│   │       ├── Shield.svg
│   │       ├── Sparkle.svg
│   │       ├── TrendUp.svg
│   │       ├── Warning.svg
│   │       ├── apple-logo.svg
│   │       ├── google-logo.svg
│   │       ├── profile-photo-zoom.svg
│   │       ├── checker.png
│   │       ├── cover-photo.jpg
│   │       ├── user-complete-profile.svg
│   │       └── sidebar/               # Sidebar navigation icons
│   │           ├── BookOpen.svg
│   │           ├── Calendar.svg
│   │           ├── ChartBar.svg
│   │           ├── ChatCircleDots.svg
│   │           ├── Handshake.svg
│   │           ├── House.svg
│   │           ├── Images.svg
│   │           ├── Lightning.svg
│   │           └── Wallet.svg
│   ├── components/                     # Reusable UI components
│   │   ├── AuthModal.tsx               # Multi-step auth modal (email/phone/OTP/password/profile/crop)
│   │   ├── AuthModal.css
│   │   ├── Navbar.tsx                  # Top navigation bar with auth buttons
│   │   ├── Navbar.css
│   │   ├── Sidebar.tsx                 # Dashboard sidebar with navigation and user profile
│   │   ├── Sidebar.css
│   │   ├── ProtectedRoute.tsx          # Auth route guard wrapper
│   │   ├── CallReminder.tsx            # In-app notification for upcoming calls
│   │   ├── CallReminder.css
│   │   ├── TimeSlotEditor.tsx          # Time slot selection/editing chips
│   │   ├── TimeSlotEditor.css
│   │   ├── CopyHoursModal.tsx          # Modal to copy hours between days
│   │   ├── CopyHoursModal.css
│   │   ├── AddUnavailableDaysModal.tsx # Calendar modal for marking unavailable dates
│   │   └── AddUnavailableDaysModal.css
│   ├── context/                        # React context providers
│   │   ├── AuthContext.tsx             # Auth state, user CRUD, modal management
│   │   └── NavigationGuardContext.tsx  # Prevents navigation with unsaved changes
│   ├── data/
│   │   └── users.json                  # Seed data for user accounts
│   ├── layouts/
│   │   ├── MainLayout.tsx              # Dashboard layout with Sidebar + Outlet
│   │   └── MainLayout.css
│   ├── pages/
│   │   ├── LandingPage.tsx             # Public landing page with hero section
│   │   ├── LandingPage.css
│   │   ├── HomePage.tsx                # Dashboard home (placeholder)
│   │   ├── HomePage.css
│   │   ├── DashboardPage.tsx           # Legacy dashboard (mostly superseded)
│   │   ├── BookingsPage.tsx            # Bookings management with requests and upcoming calls
│   │   ├── BookingsPage.css
│   │   ├── AvailabilityPage.tsx        # Weekly hours, unavailable days, booking rules
│   │   ├── AvailabilityPage.css
│   │   ├── WebsitePreviewPage.tsx      # Site customization with live preview
│   │   └── WebsitePreviewPage.css
│   ├── types/
│   │   └── index.ts                    # Shared TypeScript interfaces (User, AuthState)
│   ├── utils/
│   │   ├── storage.ts                  # API calls (users CRUD, avatar upload)
│   │   └── validation.ts              # Password validation rules
│   ├── App.tsx                         # Root component with routing
│   ├── App.css
│   ├── index.css                       # Global reset and base styles
│   ├── main.tsx                        # React entry point
│   └── vite-env.d.ts                   # Vite type declarations
├── index.html                          # HTML entry point
├── package.json
├── tsconfig.json
└── vite.config.js                      # Vite config with custom API middleware
```
