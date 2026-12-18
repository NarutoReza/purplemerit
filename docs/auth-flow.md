# Authentication Flow

## Architecture

Authentication is managed by `AuthContext` (`src/context/AuthContext.tsx`), which provides:
- User state and authentication status
- Login/signup functions
- User CRUD operations
- Auth modal visibility control

The `AuthModal` component (`src/components/AuthModal.tsx`) handles all UI steps.

---

## Flow Diagrams

### New Email User

```
[Landing Page] → Click "Sign In" / "Join as a Creator"
       ↓
[Email Step] → Enter email → "Continue with Email"
       ↓
   emailExists? ──No──→ [Register Step]
                              ↓
                     Create password (8+, letters, numbers, symbols)
                              ↓
                     saveUser() → user saved to data/users.json
                     setPendingUser() → NOT yet authenticated
                              ↓
                     [Profile Step]
                     Upload avatar → [Crop Step] → save to /uploads/
                     Enter first name, last name, username
                              ↓
                     handleProfileSubmit()
                     → saveUser() with profileComplete: true
                     → setLoggedInUser() → NOW authenticated
                     → closeModal() → navigate('/website-preview')
                              ↓
                     [Website Preview] → customize color/font
                              ↓
                     updateUser({ siteCustomized: true })
                     → navigate('/dashboard/home')
```

### Existing Email User

```
[Email Step] → Enter email
       ↓
   emailExists? ──Yes──→ [Password Step]
                              ↓
                     Enter password → login(email, password)
                              ↓
                     routeAfterLogin(user):
                        !profileComplete → [Profile Step]
                        !siteCustomized  → /website-preview
                        both complete    → /dashboard/home
```

### New Phone User

```
[Mobile Step] → Enter 10-digit phone
       ↓
[OTP Step] → Enter 6-digit code → verify
       ↓
   phoneExists? ──No──→ Create user with phone
                              ↓
                     saveUser() → setPendingUser()
                              ↓
                     [Profile Step] → (same as email flow)
```

### Existing Phone User

```
[Mobile Step] → Enter phone → [OTP Step] → verify
       ↓
   phoneExists? ──Yes──→ loginByPhone()
                              ↓
                     routeAfterLogin(user) → (same routing as email)
```

---

## Key Design Decisions

### Pending User Pattern
During registration, the user is saved to `data/users.json` immediately but is NOT set as the authenticated user. A `pendingUser` state holds the user object until profile completion. Only after `handleProfileSubmit()` succeeds is `setLoggedInUser()` called.

This ensures:
- User data is persisted even if they abandon the flow
- The app never considers a user "logged in" without a completed profile
- The profile step can reference the user's ID for avatar uploads

### Route Protection
- `ProtectedRoute` wrapper checks `isAuthenticated` before rendering dashboard routes
- The root route (`/`) uses `AuthRedirect` to send authenticated users to the appropriate page based on their onboarding state
- If a cached user in localStorage no longer exists in `data/users.json`, they are logged out

### Session Persistence
- Current user cached in `localStorage` under `puple_merit_current_user`
- On app load, `AuthContext` fetches all users from `/api/users` and validates the cached user still exists
- If valid, the fresh user object from the server replaces the cached version

---

## Context API

```typescript
interface AuthContextType {
  user: User | null                                    // Current logged-in user
  isAuthenticated: boolean                             // !!user
  isLoading: boolean                                   // True during initial user fetch
  isModalOpen: boolean                                 // Auth modal visibility
  users: User[]                                        // All registered users
  emailExists(email: string): boolean                  // Check if email is registered
  phoneExists(phone: string): boolean                  // Check if phone is registered
  findByEmail(email: string): User | undefined         // Find user by email
  findByPhone(phone: string): User | undefined         // Find user by phone
  login(email: string, password: string): string | null // Login, returns error or null
  loginByPhone(phone: string): string | null           // Login by phone, returns error or null
  saveUser(user: User): Promise<void>                  // Save user to users.json (no auth)
  setLoggedInUser(user: User): void                    // Set user as authenticated
  updateUser(updates: Partial<User>): Promise<User | undefined> // Update logged-in user
  logout(): void                                       // Clear session
  openAuthModal(): void                                // Show auth modal
  closeModal(): void                                   // Hide auth modal
}
```
