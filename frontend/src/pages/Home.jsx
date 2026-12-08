
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">

      {/* Navigation */}
      <nav className="navbar">
        <Link to="/" className="logo">
          <span className="logo-icon">🐾</span>
          PawConnect
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">
            A SECOND CHANCE. A FOREVER HOME.
          </span>

          <h1>
            A Little Love
            <br />
            Can Change a Life.
          </h1>

          <p className="hero-description">
            Every pet deserves a loving home. Discover adorable
            animals waiting for a family and make a difference
            through adoption or foster care.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="primary-btn">
              Join PawConnect →
            </Link>

            <Link to="/login" className="secondary-btn">
              Login →
            </Link>
          </div>

          <div className="hero-note">
            <span>♥</span> Give love. Find love. Make a difference.
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="https://images.unsplash.com/photo-1552053831-71594a27632d?w=1000&auto=format&fit=crop&q=85"
            alt="Happy golden retriever waiting for a loving home"
          />

          <div className="photo-label">
            <span>Meet your new best friend</span>
            <strong>Adopt. Love. Repeat.</strong>
          </div>

          <div className="floating-note">
            Made for love ♥
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-section">
        <div className="section-heading">
          <span className="section-tag">YOUR JOURNEY STARTS HERE</span>
          <h2>Love begins with a connection.</h2>
          <p className="section-description">
            A simple journey towards finding your perfect companion.
          </p>
        </div>

        <div className="feature-container">
          <div className="feature-card">
            <span className="step-number">01</span>
            <div className="feature-icon">🐕</div>
            <h3>Discover Pets</h3>
            <p>
              Explore animals from shelters looking for loving homes.
            </p>
          </div>

          <div className="feature-card">
            <span className="step-number">02</span>
            <div className="feature-icon">♡</div>
            <h3>Apply for Adoption</h3>
            <p>
              Submit adoption or foster applications for your
              favourite pets.
            </p>
          </div>

          <div className="feature-card">
            <span className="step-number">03</span>
            <div className="feature-icon">⌂</div>
            <h3>Find Your Companion</h3>
            <p>
              Track your application and connect with animal shelters.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <h2>🐾 PawConnect</h2>
        <p>Connecting loving hearts with paws in need.</p>
        <p className="copyright">
          © 2026 PawConnect. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Home;
