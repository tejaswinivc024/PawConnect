
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">
      {/* Navigation Bar */}
      <nav className="navbar">
        <h2 className="logo">🐾 PawConnect</h2>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/animals">Explore Pets</Link>
          <Link to="/login">Login</Link>
          <Link to="/register" className="nav-button">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <p className="hero-tag">GIVE LOVE. FIND LOVE.</p>

          <h1>
            Find Your New
            <br />
            Best Friend
          </h1>

          <p className="hero-description">
            Every pet deserves a loving home. Discover adorable
            animals waiting for a family and make a difference
            through adoption or foster care.
          </p>

          <div className="hero-buttons">
            <Link to="/animals">
              <button>Explore Pets →</button>
            </Link>

            <Link to="/register">
              <button className="secondary-button">
                Join PawConnect
              </button>
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-emoji">🐶</div>
          <div className="hero-small-emoji">🐱</div>
          <p>Adopt. Love. Repeat.</p>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-section">
        <h2>How PawConnect Works</h2>
        <p className="section-description">
          A simple journey towards finding your perfect companion.
        </p>

        <div className="feature-container">
          <div className="feature-card">
            <div className="feature-icon">🐕</div>
            <h3>Discover Pets</h3>
            <p>
              Explore animals from shelters looking for loving homes.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">❤️</div>
            <h3>Apply for Adoption</h3>
            <p>
              Submit adoption or foster applications for your
              favourite pets.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🏡</div>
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
        <p>© 2026 PawConnect. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
