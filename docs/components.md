# Components Reference

## AuthModal

**File:** `src/components/AuthModal.tsx`

Multi-step authentication modal handling all login, registration, and profile completion flows.

### Steps

| Step | Description |
|---|---|
| `email` | Email input with social auth buttons (Google, Apple). Toggle to mobile. |
| `mobile` | Phone number input (+91 prefix, 10 digits). Toggle to email. |
| `otp` | 6-digit OTP verification with paste support and 30s resend timer. |
| `password` | Password input for existing users. Eye toggle, forgot password link. |
| `register` | Create password for new users. Validates 8+ chars with letters, numbers, symbols. |
| `profile` | Avatar upload, first/last name, username with uniqueness check and suggestions. |
| `crop` | Circular image cropper with zoom slider (1x-3x) and drag-to-pan. Outputs 300x300 PNG. |
| `upload-failed` | Error recovery screen with retry option. |
| `forgot-password` | Shows "check your inbox" confirmation. |
| `reset-password` | "Send Reset Link" button (placeholder). |

### Avatar Upload Flow
1. User clicks avatar area → file picker opens (PNG/JPG, max 5MB)
2. File loaded as data URL → crop step
3. User adjusts zoom and position → "Save Photo"
4. Cropped image uploaded to `/api/upload-avatar` → saved to `public/uploads/`
5. Returned URL (`/uploads/{userId}-{timestamp}.png`) stored in state

### Validation Rules
- **Email:** `^[^\s@]+@[^\s@]+\.[^\s@]+$`
- **Phone:** 10 digits, no leading zero
- **Password:** 8+ characters, has letter, has number, has symbol
- **Username:** Must be unique across all users
- **Profile complete:** First name + last name + username + avatar all required

---

## Navbar

**File:** `src/components/Navbar.tsx`

Top navigation bar shown on the landing page.

- Logo placeholder (left)
- Nav links (Nav 1-4, placeholders)
- Auth buttons (right): "Sign In" and "Join as a Creator" if unauthenticated, "Logout" if authenticated

---

## Sidebar

**File:** `src/components/Sidebar.tsx`

Dashboard sidebar navigation with three sections:

### YOUR WEBSITE
- Circular avatar (or initials fallback) with user's accent color
- Username link (creators.app/{username})

### OVERVIEW
- Home (`/dashboard/home`)
- Bookings (`/dashboard/bookings`) — active indicator
- Messages (placeholder)
- Analytics (placeholder)

### MAIN
- Brands & Work (badge: "3")
- DM Automation
- Scheduling Posts

### MORE
- Wallet & Earnings
- Learn & Earn

### User Profile (bottom)
- Avatar/initials, name, email
- Click → logout confirmation modal

### Features
- Active route highlighting with accent color
- Navigation guard integration (confirms leaving if unsaved changes)
- Uses `user.siteColor` for accent elements

---

## ProtectedRoute

**File:** `src/components/ProtectedRoute.tsx`

Route guard wrapper that checks `isAuthenticated` from AuthContext.
- Shows nothing during loading
- Redirects to `/` if not authenticated
- Renders children if authenticated

---

## CallReminder

**File:** `src/components/CallReminder.tsx`

Floating notification for upcoming calls, triggered when a call is <10 minutes away.

### States
| State | Trigger | Actions |
|---|---|---|
| Imminent | Call starts in ≤10 min | "Remind me in 5 min", "Open lobby" |
| Live | Call has started | "Dismiss", "Join now" |
| Snoozed | User clicked snooze | Hidden for 5 minutes |
| Dismissed | User clicked dismiss | Hidden permanently |

Shows: avatar, caller name, call type/duration, countdown timer.

---

## TimeSlotEditor

**File:** `src/components/TimeSlotEditor.tsx`

Inline time slot editor used on the Availability page.

- Renders time slots as editable chips
- **View mode:** Shows "10:00 AM - 1:00 PM" style labels
- **Edit mode:** Start/end time dropdowns (30-min increments), confirm, delete
- **Add mode:** "+" button to add a new slot
- Prevents overlapping slots (merges on save)
- Shows "in use" for already-booked times
- Auto-bumps end time if start moves past it
- Uses accent color for active states

---

## CopyHoursModal

**File:** `src/components/CopyHoursModal.tsx`

Modal to copy one day's schedule to other days.

- Shows source day's hours
- Checklist of target days (excludes source day)
- Disabled state for days with identical hours ("Same hours" label)
- Notes which disabled days will be turned on
- Uses accent color for selected checkboxes

---

## AddUnavailableDaysModal

**File:** `src/components/AddUnavailableDaysModal.tsx`

Calendar-based modal for marking unavailable date ranges.

- Full month calendar view (Mon-Sun grid)
- Month/year navigation (can't go before current month)
- Click to select date range (3-click adjusts range boundaries)
- Shows existing unavailable dates with distinct styling
- Booked calls conflict warning (shows mock conflicts for returning users)
- Overlap warning when overlapping existing entries
- Optional "Note for yourself" text field
- Merge logic: overlapping entries combine into a single range
- Uses accent color for selected range and submit button
