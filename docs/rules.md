# Development Rules

## Mandatory Process
- Before every change, describe what will change and ask for permission.
- No changes without user approval.

## Design
- Follow the Figma design exactly. No modifications to the design.
- Match colors, typography, spacing, layout precisely.

## Code Standards
- Use TypeScript for all files.
- Create reusable components in `src/components/`.
- Use clear, descriptive file and folder names.
- Follow best frontend practices for code structure.
- Keep components small and focused.

## Modal Standards
- All modals share these container styles:
  - Width: 38.89vw (560px on 1440px canvas)
  - Height: auto
  - Background: #fff
  - Padding: 48px
  - Border: 1px solid #E2E0E6
  - Border-radius: 24px
  - Box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08)
- All child elements inside a modal take full width (100%).

## Size References
- All size references are against 1440px Figma canvas.
- Use vw units for proportional sizing (value / 1440 * 100).

## Data Handling
- No backend — a custom Vite plugin provides API endpoints at dev time.
- User data is stored in `data/users.json` (read/written via `/api/users`).
- Availability and booking state is stored in `localStorage`.
- Uploaded images go to `public/uploads/` via `/api/upload-avatar`.

## File Naming
- Components: PascalCase (e.g., `LoginForm.tsx`)
- Utilities/hooks: camelCase (e.g., `useAuth.ts`, `storage.ts`)
- Types: PascalCase in `src/types/` (e.g., `index.ts`)
- Pages: PascalCase with `Page` suffix (e.g., `BookingsPage.tsx`)
- Layouts: PascalCase with `Layout` suffix (e.g., `MainLayout.tsx`)
