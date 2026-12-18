# Project Goal

This is a test assignment project that replicates a Figma design exactly. The app is a **creator management platform** focused on 1:1 bookings (video/voice calls).

## Design Source

- Figma: https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=0-1
- The design must be followed exactly. No deviations.

---

## User Flows

### 1. Landing Page
- User lands on the main landing page (`/`)
- Can click **Sign In** or **Join as a Creator** buttons in the Navbar
- Both open the AuthModal as a popup over the landing page

### 2. Authentication Flow (AuthModal)
A single multi-step modal handles all auth scenarios:

#### New Email User
1. Enter email → app detects new user → **Register** step
2. Create password (8+ chars, letters, numbers, symbols)
3. **Profile** step: upload avatar (crop to 300x300 circle), enter first/last name, choose username
4. User saved to `data/users.json` and authenticated
5. Redirect to `/website-preview`

#### Existing Email User
1. Enter email → app detects existing user → **Password** step
2. Enter password → authenticate
3. Route based on onboarding state:
   - `profileComplete: false` → Profile step
   - `siteCustomized: false` → `/website-preview`
   - Both complete → `/dashboard/home`

#### New Phone User
1. Switch to mobile tab → enter 10-digit phone (+91)
2. OTP verification (6 digits, resend timer)
3. App detects new phone → creates user → **Profile** step
4. Same as email flow from step 3

#### Existing Phone User
1. Switch to mobile tab → enter phone → OTP
2. App detects existing phone → authenticate immediately
3. Route based on onboarding state (same as email)

#### Forgot Password
- Password step → "Forgot password?" → Reset link request → Confirmation
- Placeholder flow (no actual email sent)

### 3. Website Customization (`/website-preview`)
- **Left side:** Live browser mockup of the creator's public website
- **Right side:** Customization panel
  - **Colors:** Purple (#592EFF), Charcoal (#000100), Orange (#FF4D00), Red (#E9281F)
  - **Fonts:** Geist, Figtree, DM Sans, Urbanist
- Selected color/font applied in real-time to the preview
- "Complete Building the Website" saves preferences and goes to dashboard
- "Skip to Dashboard" saves with defaults and goes to dashboard

### 4. Dashboard (`/dashboard/*`)
Main app area with sidebar navigation. Only **Bookings** and **Availability** are fully functional.

#### Bookings Page (`/dashboard/bookings`)
**Onboarding mode** (first visit, no availability set):
- Hero banner explaining 1:1 calls
- Two-step setup prompt (set hours → enable AI agent)

**Main mode** (after availability setup):
- **Stats row:** Total live streams, video calls, audio calls, bookings (with trend arrows)
- **Left column:**
  - "Needs Your Response" — booking request cards with accept/decline actions
  - "Upcoming" — upcoming calls list with join buttons
  - "Cancel all upcoming calls" option
- **Right column:**
  - Summary cards (needs response count, upcoming this week)
  - Earned from calls card
  - Next call card (dynamic: live now / imminent / later)
  - AI agent promotional card
- **Booking request detail drawer:** Full details with decline/accept
- **Decline modal:** Reason selection, custom message, refund notice
- **Accept/Cancel modals:** Confirmation dialogs

#### Availability Page (`/dashboard/bookings/availability`)
- **Weekly hours:** 7-day schedule with toggle + time slot editor per day
- **Copy hours:** Copy a day's schedule to other days
- **Unavailable days:** Calendar picker for date ranges, merge overlapping ranges
- **Booking rules:** Break between calls, notice period, booking window (dropdowns)
- **Barter collaborations:** Status based on follower count
- **Save button:** Validates and persists to localStorage with toast feedback
- **Navigation guard:** Prevents leaving with unsaved changes

#### Other Tabs (Placeholders)
- Home, Messages, Analytics, Brands & Work, DM Automation, Scheduling Posts, Wallet & Earnings, Learn & Earn

### 5. Call Reminder (CallReminder component)
- Triggered when a call is <10 minutes away
- Shows notification with caller info, type, duration
- Actions: "Remind me in 5 min" (snooze) or "Open lobby" / "Join now"
- Changes state when call goes live (shows time elapsed)

---

## Data Strategy

- **No backend.** A custom Vite dev server plugin provides API endpoints.
- **API endpoints** (defined in `vite.config.js`):
  - `GET /api/users` — reads `data/users.json`
  - `PUT /api/users` — writes `data/users.json`
  - `POST /api/upload-avatar` — saves base64 image to `public/uploads/`, returns URL
- **Runtime persistence:**
  - User data: `data/users.json` (via API) + `localStorage` (current user cache)
  - Availability/bookings: `localStorage` keys (`availability_data`, `accepted_requests`, `declined_requests`)
- **Uploaded images** are saved to `public/uploads/` as `{userId}-{timestamp}.{ext}`
- **Seed data:** `src/data/users.json` serves as initial state template
