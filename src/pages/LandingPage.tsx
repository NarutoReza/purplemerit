import Navbar from '../components/Navbar.tsx'
import './LandingPage.css'

export default function LandingPage() {
  return (
    <div className="landing-page">
      <Navbar />

      <section className="hero">
        <span className="hero-eyebrow">PLACEHOLDER EYEBROW TEXT</span>
        <h1 className="hero-headline">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="hero-subtext">
          Placeholder supporting copy for the dummy landing page. This
          text stands in for real messaging until content is finalized.
        </p>
        <div className="hero-buttons">
          <button className="btn-primary">Get Started</button>
          <button className="btn-outline">Learn More</button>
        </div>
        <div className="hero-image-placeholder">
          <span>IMAGE PLACEHOLDER</span>
        </div>
      </section>
    </div>
  )
}
