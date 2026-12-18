import { useAuth } from '../context/AuthContext.tsx'

export default function DashboardPage() {
  const { user, logout } = useAuth()

  return (
    <div className="dashboard-page">
      <header>
        <h1>Welcome, {user?.name}</h1>
        <button onClick={logout}>Logout</button>
      </header>
      <nav className="dashboard-tabs">
        <button className="tab active">Bookings</button>
        <button className="tab" disabled>Other Tab</button>
        <button className="tab" disabled>Other Tab</button>
      </nav>
      <main>
        <p>Bookings content will go here — waiting for Figma screens.</p>
      </main>
    </div>
  )
}
