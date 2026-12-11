import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowRightIcon } from "../components/Icons";
import api, {
  getDashboardPath,
  getImageUrl,
  getStoredUser,
  getToken,
} from "../api/axios";

function Home() {
  const [featuredAnimals, setFeaturedAnimals] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);

  const token = getToken();
  const user = getStoredUser();
  const isLoggedIn = Boolean(token && user);

  useEffect(() => {
    let active = true;
    api
      .get("/animals")
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setFeaturedAnimals(res.data.slice(0, 3));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingPets(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="home-page">
      <Navbar />

      {/* PRESERVED HERO SECTION — GOLDEN RETRIEVER PHOTO & PRESENTATION */}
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
            {isLoggedIn ? (
              <>
                <Link to="/animals" className="primary-btn">
                  Explore Pets →
                </Link>
                <Link
                  to={getDashboardPath(user?.role)}
                  className="secondary-btn"
                >
                  My Dashboard →
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="primary-btn">
                  Join PawConnect →
                </Link>
                <Link to="/login" className="secondary-btn">
                  Login →
                </Link>
              </>
            )}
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

      {/* 1. SOPHISTICATED INTRODUCTION SECTION */}
      <section className="hm-intro">
        <div className="ed-wrap hm-intro-grid">
          <div>
            <span className="ed-eyebrow">ABOUT PAWCONNECT</span>
            <h2 className="hm-intro-title">
              Thoughtful matchmaking between rescue shelters and caring homes.
            </h2>
            <p className="hm-intro-copy">
              PawConnect brings clarity and warmth to pet adoption. Whether you
              are welcoming a lifelong companion, offering temporary foster care,
              visiting a local shelter in person, or helping reunite a missing
              pet with their family, every step happens in one trustworthy place.
            </p>

            <div className="hm-intro-pillars">
              <div className="hm-intro-pillar">
                <strong>Verified Shelters</strong>
                <span>Direct listings managed by registered shelter teams.</span>
              </div>
              <div className="hm-intro-pillar">
                <strong>Clear Applications</strong>
                <span>Real-time review updates from submission to approval.</span>
              </div>
              <div className="hm-intro-pillar">
                <strong>Community Care</strong>
                <span>Wishlist tracking, visit scheduling, and Lost &amp; Found alerts.</span>
              </div>
            </div>
          </div>

          <div className="hm-intro-photo-frame">
            <img
              src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=900&q=80"
              alt="Rescue dog resting comfortably indoors"
            />
            <div className="hm-intro-caption">
              <span>Foster &amp; Adoption Network</span>
              <Link to="/animals" style={{ fontWeight: 700, fontSize: 12.5 }}>
                Explore Animals →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PETS SECTION (LARGE PHOTOGRAPHIC CARDS) */}
      <section className="hm-featured">
        <div className="ed-wrap">
          <div className="hm-sec-head">
            <div>
              <span className="ed-eyebrow">AVAILABLE COMPANIONS</span>
              <h2>Pets Waiting for a Family</h2>
              <p>
                Live listings from partner shelters currently open for adoption
                or foster care.
              </p>
            </div>
            <Link to="/animals" className="ed-btn ed-btn-outline">
              <span>Explore All Pets</span>
              <ArrowRightIcon size={15} />
            </Link>
          </div>

          {loadingPets ? (
            <div className="ed-empty">Loading available companions...</div>
          ) : featuredAnimals.length === 0 ? (
            <div className="hm-split-grid ed-surface" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ height: 340, background: "var(--pc-beige)" }}>
                <img
                  src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1000&q=80"
                  alt="Dog looking attentively"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
              <div style={{ padding: 38 }}>
                <span className="ed-eyebrow">LIVE ADOPTION DIRECTORY</span>
                <h3 className="ed-serif" style={{ fontSize: 28, marginBottom: 12 }}>
                  New animal profiles are published directly by shelters.
                </h3>
                <p style={{ color: "var(--pc-ink-muted)", marginBottom: 22 }}>
                  Browse our adoption center for newly listed pets or sign in as a
                  partner shelter to publish animals ready for loving homes.
                </p>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <Link to="/animals" className="ed-btn ed-btn-primary">
                    Open Explore Pets
                  </Link>
                  <Link to="/visits" className="ed-btn ed-btn-secondary">
                    Browse Shelters
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="hm-pets-mosaic">
              {featuredAnimals.map((animal) => (
                <article className="hm-pet-tile" key={animal._id}>
                  <div className="hm-pet-tile-media">
                    {animal.image ? (
                      <img src={getImageUrl(animal.image)} alt={animal.name} />
                    ) : (
                      <div
                        style={{
                          height: "100%",
                          display: "grid",
                          placeItems: "center",
                          color: "var(--pc-ink-muted)",
                          fontSize: 13.5,
                        }}
                      >
                        Photograph unavailable
                      </div>
                    )}
                  </div>

                  <div className="hm-pet-tile-body">
                    <div className="hm-pet-tile-top">
                      <span className="ed-badge ed-badge-beige">{animal.species}</span>
                      <span style={{ fontSize: 12.5, color: "var(--pc-ink-soft)", fontWeight: 600 }}>
                        {animal.gender} · {animal.age}{" "}
                        {Number(animal.age) === 1 ? "yr" : "yrs"}
                      </span>
                    </div>

                    <h3>{animal.name}</h3>
                    <p className="hm-pet-tile-meta">
                      {animal.breed || "Mixed Breed"} · {animal.location}
                    </p>
                    <p className="hm-pet-tile-desc">{animal.description}</p>

                    <div style={{ marginTop: "auto", display: "flex", gap: 10 }}>
                      <Link
                        to={`/animals/${animal._id}`}
                        className="ed-btn ed-btn-outline"
                        style={{ flex: 1 }}
                      >
                        View Profile
                      </Link>
                      <Link
                        to={`/apply/${animal._id}`}
                        className="ed-btn ed-btn-primary"
                        style={{ flex: 1 }}
                      >
                        Apply
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. ADOPTION JOURNEY SECTION (EDITORIAL TIMELINE) */}
      <section className="hm-journey">
        <div className="ed-wrap">
          <span className="ed-eyebrow">THE ADOPTION JOURNEY</span>
          <h2 className="ed-serif" style={{ fontSize: "clamp(26px, 3vw, 36px)", margin: "0 0 8px" }}>
            Four measured steps from discovery to homecoming.
          </h2>
          <p style={{ color: "var(--pc-ink-muted)", margin: 0, maxWidth: 580, fontSize: 15 }}>
            Every stage is designed to protect the wellbeing of the animal and
            give your family confidence.
          </p>

          <div className="hm-journey-track">
            <div className="hm-journey-step">
              <span className="hm-journey-num">01</span>
              <h3>Explore &amp; Filter</h3>
              <p>
                Search available dogs, cats, and companion animals by breed,
                gender, and neighbourhood.
              </p>
            </div>

            <div className="hm-journey-step">
              <span className="hm-journey-num">02</span>
              <h3>Save to Wishlist</h3>
              <p>
                Bookmark favourites in your personal wishlist to review profiles
                and compare care needs.
              </p>
            </div>

            <div className="hm-journey-step">
              <span className="hm-journey-num">03</span>
              <h3>Visit the Shelter</h3>
              <p>
                Reserve a confirmed date and time slot with the listing shelter
                to meet your pet in person.
              </p>
            </div>

            <div className="hm-journey-step">
              <span className="hm-journey-num">04</span>
              <h3>Apply &amp; Welcome</h3>
              <p>
                Submit an adoption or foster application and follow shelter
                approval directly on your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LOST & FOUND PETS FEATURE SECTION */}
      <section className="hm-lostfound">
        <div className="ed-wrap hm-split-grid">
          <div className="hm-split-photo">
            <img
              src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1000&q=85"
              alt="Alert dog outdoors waiting to be reunited"
            />
          </div>

          <div>
            <span className="ed-eyebrow" style={{ color: "var(--pc-muted-red)" }}>
              LOST &amp; FOUND COMMUNITY BOARD
            </span>
            <h2 className="ed-serif" style={{ fontSize: "clamp(26px, 3vw, 36px)", margin: "0 0 14px" }}>
              Bringing lost companions safely back home.
            </h2>
            <p style={{ color: "var(--pc-ink-muted)", margin: 0, fontSize: 15.5 }}>
              When a pet goes missing or a stray is found, time matters. Publish
              a photographic report with exact location details so neighbours
              can share sightings and contact owners directly.
            </p>

            <ul className="hm-split-list">
              <li>
                <strong>Photo Reports</strong>
                <span>Upload clear pet photographs for quick neighbourhood recognition.</span>
              </li>
              <li>
                <strong>Smart Filters</strong>
                <span>Filter by Lost or Found, species, status, and area.</span>
              </li>
              <li>
                <strong>Direct Contact</strong>
                <span>Send sighting messages directly to the report owner&apos;s inbox.</span>
              </li>
            </ul>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/lost-and-found" className="ed-btn ed-btn-primary">
                Browse Lost &amp; Found
              </Link>
              <Link to="/lost-and-found" className="ed-btn ed-btn-outline">
                Submit a Report
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SHELTER VISIT BOOKING FEATURE SECTION */}
      <section className="hm-visits">
        <div className="ed-wrap hm-split-grid">
          <div>
            <span className="ed-eyebrow" style={{ color: "#4d785b" }}>
              IN-PERSON MEET &amp; GREET
            </span>
            <h2 className="ed-serif" style={{ fontSize: "clamp(26px, 3vw, 36px)", margin: "0 0 14px" }}>
              Book a quiet shelter visit before you commit.
            </h2>
            <p style={{ color: "var(--pc-ink-muted)", margin: 0, fontSize: 15.5 }}>
              Browse registered animal shelters, select the companion you would
              like to meet, and reserve an available time slot with live
              availability checks.
            </p>

            <div className="hm-slot-preview" aria-label="Sample daily shelter visiting hours">
              <div className="hm-slot-chip sage">09:00 AM</div>
              <div className="hm-slot-chip sage">10:30 AM</div>
              <div className="hm-slot-chip">12:00 PM</div>
              <div className="hm-slot-chip sage">02:00 PM</div>
              <div className="hm-slot-chip sage">03:30 PM</div>
              <div className="hm-slot-chip">05:00 PM</div>
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/visits" className="ed-btn ed-btn-dark">
                Schedule a Shelter Visit
              </Link>
              <Link to="/animals" className="ed-btn ed-btn-outline">
                Choose a Pet First
              </Link>
            </div>
          </div>

          <div className="hm-split-photo">
            <img
              src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1000&q=85"
              alt="Two happy dogs walking together outdoors"
            />
          </div>
        </div>
      </section>

      {/* 6. STRONG ADOPTION CALL-TO-ACTION */}
      <section className="hm-cta">
        <div className="ed-wrap hm-cta-inner">
          <div>
            <span className="ed-eyebrow" style={{ color: "var(--pc-gold)" }}>
              BEGIN TODAY
            </span>
            <h2>Every empty kennel is waiting for a warm living room.</h2>
            <p>
              Explore pets seeking adoption or foster care, or join as a
              shelter partner to manage listings, applications, and visit
              appointments in one place.
            </p>
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link to="/animals" className="ed-btn ed-btn-secondary">
              Explore Available Pets
            </Link>
            {!isLoggedIn && (
              <Link
                to="/register"
                className="ed-btn"
                style={{
                  borderColor: "rgba(255, 249, 242, 0.45)",
                  color: "var(--pc-warm-white)",
                }}
              >
                Create Free Account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 7. REDESIGNED PROFESSIONAL FOOTER */}
      <Footer />
    </div>
  );
}

export default Home;
