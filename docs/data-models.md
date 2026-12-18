# Data Models & Storage

## TypeScript Interfaces

### User

**File:** `src/types/index.ts`

```typescript
interface User {
  id: string            // UUID (crypto.randomUUID())
  email: string         // Email address or {phone}@phone.local for phone users
  password: string      // Plain text password (or random UUID for phone users)
  name: string          // Display name (firstName + lastName, or email prefix initially)
  phone?: string        // Phone number with country code (e.g., "+919876543210")
  firstName?: string    // First name (set during profile completion)
  lastName?: string     // Last name (set during profile completion)
  username?: string     // Unique username (set during profile completion)
  avatar?: string       // Avatar URL path (e.g., "/uploads/abc-123.png")
  profileComplete?: boolean  // True after profile step is completed
  siteCustomized?: boolean   // True after website preview step is completed
  siteColor?: string    // Chosen accent color hex (e.g., "#592EFF")
  siteFont?: string     // Chosen font family (e.g., "Geist")
}
```

### AuthState

```typescript
interface AuthState {
  user: User | null
  isAuthenticated: boolean
}
```

---

## Storage Locations

### Server-side (Vite Plugin)

| File | Description |
|---|---|
| `data/users.json` | Runtime user data. Read/written by `/api/users` endpoint. |
| `public/uploads/` | Uploaded avatar images. Written by `/api/upload-avatar`. |

### Client-side (localStorage)

| Key | Type | Description |
|---|---|---|
| `puple_merit_current_user` | `User` (JSON) | Cached currently logged-in user |
| `availability_data` | Object (JSON) | Weekly schedule, unavailable days, booking rules |
| `accepted_requests` | `string[]` (JSON) | IDs of accepted booking requests |
| `declined_requests` | `string[]` (JSON) | IDs of declined booking requests |

---

## API Endpoints

All endpoints are served by the custom Vite plugin in `vite.config.js`.

### GET /api/users
Returns all users from `data/users.json`.

**Response:** `User[]`

### PUT /api/users
Overwrites `data/users.json` with the request body.

**Request Body:** `User[]`
**Response:** `{ ok: true }`

### POST /api/upload-avatar
Saves a base64-encoded image to `public/uploads/`.

**Request Body:**
```json
{
  "dataUrl": "data:image/png;base64,...",
  "userId": "abc-123"
}
```

**Response:**
```json
{
  "url": "/uploads/abc-123-1702900000.png"
}
```

**Validation:**
- Accepts only `image/png`, `image/jpeg`, `image/jpg`
- Filename: `{userId}-{timestamp}.{ext}`
- Creates `public/uploads/` directory if it doesn't exist

---

## Booking Data Structures

### Booking Request (in-memory, BookingsPage)

```typescript
{
  id: string
  name: string            // Requester's display name
  handle: string          // Requester's @handle
  note: string            // "Expert in..." descriptor
  type: 'Video' | 'Voice'
  duration: string        // e.g., "30 min"
  price: string           // e.g., "1,500"
  date: string            // e.g., "Wed, Oct 21"
  time: string            // e.g., "4:00 PM – 4:30 PM"
  respondIn: string       // e.g., "Respond in 72h"
  avatar: string          // Single letter initial
  fanSince: string        // e.g., "Fan since Jan 2024"
  message: string         // Personal message from requester
  requestDate: Date       // Actual JS Date for time calculations
}
```

### Upcoming Call (in-memory, BookingsPage)

```typescript
{
  id: string
  name: string
  avatar: string          // Single letter initial
  dayLabel: string        // 'TODAY', 'MON', 'TUE', etc.
  dayNumber: string       // Day of month
  time: string            // e.g., "4:00 PM – 4:30 PM"
  type: 'Video' | 'Voice'
  duration: string        // e.g., "30 min"
  durationMin: number     // Duration in minutes (for calculations)
  price: string           // e.g., "1,500"
  startsIn?: string       // e.g., "Starts in 5 min"
  startDate?: Date        // Actual JS Date
  isToday?: boolean       // Whether call is today
}
```

### Availability Data (localStorage)

```typescript
{
  schedule: {
    [day: string]: {
      enabled: boolean
      slots: { start: string, end: string }[]  // e.g., "10:00 AM", "1:00 PM"
    }
  }
  unavailableDays: {
    id: string
    label: string          // e.g., "Dec 25 – Dec 31"
    title: string          // Optional title
    description: string    // Optional note
    startDate: string      // ISO date string
    endDate: string        // ISO date string
  }[]
  breakBetween: string     // e.g., "15 min"
  noticeBefore: string     // e.g., "24 hours"
  bookUpTo: string         // e.g., "30 days ahead"
}
```
