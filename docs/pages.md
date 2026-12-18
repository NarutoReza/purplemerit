# Pages Reference

## Routes

| Path | Component | Auth Required | Description |
|---|---|---|---|
| `/` | AuthRedirect | No | Redirects authenticated users based on onboarding state |
| `/website-preview` | WebsitePreviewPage | Yes | Site color/font customization with live preview |
| `/dashboard/home` | HomePage | Yes | Dashboard home (placeholder) |
| `/dashboard/bookings` | BookingsPage | Yes | Bookings management |
| `/dashboard/bookings/availability` | AvailabilityPage | Yes | Availability and pricing setup |
| `*` | Redirect to `/` | — | Catch-all redirect |

Dashboard routes are wrapped in `MainLayout` which provides the `Sidebar`.

### Auth Redirect Logic (`/`)
- Not authenticated → show LandingPage
- Authenticated + `!siteCustomized` → redirect to `/website-preview`
- Authenticated + `siteCustomized` → redirect to `/dashboard/home`

---

## LandingPage

**File:** `src/pages/LandingPage.tsx`

Public landing page for unauthenticated users.

- Navbar with Sign In / Join as a Creator buttons
- Hero section: eyebrow text, headline, subtext
- CTA buttons: "Get Started", "Learn More"
- Image placeholder area
- AuthModal rendered as overlay when triggered

---

## HomePage

**File:** `src/pages/HomePage.tsx`

Minimal dashboard home page. Currently a placeholder with just a "Home" heading.

---

## BookingsPage

**File:** `src/pages/BookingsPage.tsx`

The most complex page in the app. Manages booking requests and upcoming calls.

### Onboarding Mode
Shown when no `availability_data` exists in localStorage.

- Hero banner explaining 1:1 calls feature
- Two-step setup instructions:
  1. Set your hours and pricing
  2. Enable the AI Agent (coming soon)
- CTA: "Set Hours & Pricing" → navigates to availability page

### Main Mode
Two-column layout with stats, requests, and upcoming calls.

#### Stats Row
Four stat cards: Total live streams, Video calls, Audio calls, Bookings — each with trend indicator.

#### Left Column

**Needs Your Response:**
- Booking request cards showing: avatar, name, handle, call type/duration/price, date/time, respond deadline
- Each card has: "View Details" button, Decline/Accept action buttons
- Clicking "View Details" opens the request detail drawer

**Upcoming Calls:**
- List of accepted calls sorted by date
- Each entry: date circle, user info, type/duration/price, "Starts in" badge, Join button
- Badge color: Red (<15 min), Orange (<60 min), Gray (>60 min)
- "Cancel all upcoming calls" link at bottom

#### Right Column
- **Summary cards:** Needs response count, upcoming this week count
- **Earned from calls:** Revenue display
- **Next call card:** Dynamic based on time proximity:
  - Later (>60 min): Shows countdown
  - Imminent (<60 min): Yellow/orange highlight
  - Live now: Green highlight with "Join now"
- **AI Agent card:** Promotional card for upcoming feature

#### Modals/Drawers

**Request Detail Drawer:**
- Full booking details: type, duration, price, date/time, payment method
- Message from the booking user
- Fan since date
- Decline / Accept buttons

**Decline Modal:**
- Reason selection (radio buttons)
- Custom message textarea
- "Send booking link" checkbox
- Refund notice

**Accept Confirmation Modal:**
- Simple confirmation with the call details

**Cancel All Modal:**
- Confirmation to cancel all upcoming calls

### Data
- Demo requests generated with dates relative to current time
- Accepted/declined tracked in localStorage (`accepted_requests`, `declined_requests`)
- Past calls automatically filtered out

---

## AvailabilityPage

**File:** `src/pages/AvailabilityPage.tsx`

Availability scheduling and booking rules configuration.

### Sections

**Weekly Hours:**
- 7-day schedule (Monday through Sunday)
- Each day: enabled/disabled toggle + time slot editor
- "Copy" button to duplicate hours to other days (opens CopyHoursModal)
- Uses `TimeSlotEditor` component for each day's slots

**Unavailable Days:**
- List of existing unavailable date ranges with labels
- "Remove" button on each entry
- "+ Add Unavailable Days" button opens `AddUnavailableDaysModal`

**Booking Rules:**
- Break between calls: dropdown (None, 5/10/15/30/45/60 min)
- Notice before booking: dropdown (None, 1/2/4/8/12/24/48/72 hours)
- Book up to: dropdown (7/14/21/30/60/90 days ahead)

**Barter Collaborations:**
- Status display based on follower count

**Bottom Bar:**
- Booking page URL display (creators.app/{username}/bookings)
- "Open" button

### Features
- **Navigation guard:** Warns before leaving with unsaved changes via confirmation modal
- **Save button:** Validates all data, persists to localStorage key `availability_data`, shows toast
- **Validation:** Time format checking, overlap detection, conflict merging

### Data Structure (localStorage: `availability_data`)
```json
{
  "schedule": {
    "Monday": { "enabled": true, "slots": [{"start": "10:00 AM", "end": "1:00 PM"}] },
    "Tuesday": { "enabled": false, "slots": [] }
  },
  "unavailableDays": [
    { "id": "...", "label": "Dec 25 – Dec 31", "title": "Holiday", "startDate": "...", "endDate": "..." }
  ],
  "breakBetween": "15 min",
  "noticeBefore": "24 hours",
  "bookUpTo": "30 days ahead"
}
```

---

## WebsitePreviewPage

**File:** `src/pages/WebsitePreviewPage.tsx`

Website customization page shown after profile completion.

### Left Side — Live Preview
Browser mockup of the creator's public website:
- Profile header: cover photo, avatar, name (verified badge), bio
- Action buttons: "Send Enquiry", "Connect"
- Highlights section: Yoga, Recipes, Studio, Q&A, Travel, Tip (icons)
- Feed tabs: All, Members Only, Public
- Sample posts with images, text, timestamps
- Right sidebar: Upcoming event card, subscriptions (Community, Inner Circle)

### Right Side — Customization Panel

**Color Options:**
| Name | Hex | CSS Variable |
|---|---|---|
| Purple | #592EFF | — |
| Charcoal | #000100 | — |
| Orange | #FF4D00 | — |
| Red | #E9281F | — |

**Font Options:** Geist, Figtree, DM Sans, Urbanist

**Feature List:**
- Post exclusive content
- Sell memberships
- Replace bio links

### Behavior
- Selected color/font applied in real-time to the preview elements
- "Complete Building the Website" → saves `siteColor`, `siteFont`, `siteCustomized: true` → navigates to `/dashboard/home`
- "Skip to Dashboard" → saves with current selections → navigates to `/dashboard/home`
- Color is reused throughout the app (sidebar accents, booking buttons, etc.)
