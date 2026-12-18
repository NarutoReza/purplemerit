# Tech Stack

## Core

| Technology | Version | Purpose |
|---|---|---|
| React | 19.1.0 | UI library |
| TypeScript | 7.0.2 | Type-safe JavaScript |
| Vite | 6.3.5 | Build tool and dev server |
| React Router DOM | 7.18.7 | Client-side routing |

## UI

| Package | Version | Purpose |
|---|---|---|
| @phosphor-icons/react | 2.1.10 | Icon library |

## Dev Dependencies

| Package | Version | Purpose |
|---|---|---|
| @vitejs/plugin-react | 4.5.2 | React fast refresh for Vite |
| @types/react | 19.3.4 | React type definitions |
| @types/react-dom | 19.3.0 | React DOM type definitions |

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server (includes custom API middleware) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |

## Custom Vite Plugin

The project uses a custom Vite plugin (`usersApiPlugin` in `vite.config.js`) that adds API middleware to the dev server:

| Endpoint | Method | Description |
|---|---|---|
| `/api/users` | GET | Returns all users from `data/users.json` |
| `/api/users` | PUT | Overwrites `data/users.json` with request body |
| `/api/upload-avatar` | POST | Saves base64 image to `public/uploads/`, returns URL path |

This replaces the need for a separate backend server during development.
