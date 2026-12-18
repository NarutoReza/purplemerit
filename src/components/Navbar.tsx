import { useAuth } from '../context/AuthContext.tsx'
import './Navbar.css'

export default function Navbar() {
  const { isAuthenticated, openAuthModal, logout } = useAuth()

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <div className="logo-placeholder" />
      </div>

      <ul className="navbar-links">
        <li><a href="#">Nav 1</a></li>
        <li><a href="#">Nav 2</a></li>
        <li><a href="#">Nav 3</a></li>
        <li><a href="#">Nav 4</a></li>
      </ul>

      <div className="navbar-actions">
        {isAuthenticated ? (
          <button className="btn-sign-in" onClick={logout}>Logout</button>
        ) : (
          <>
            <button className="btn-sign-in" onClick={openAuthModal}>Sign In</button>
            <button className="btn-join" onClick={openAuthModal}>Join as a Creator</button>
          </>
        )}
      </div>
    </nav>
  )
}
