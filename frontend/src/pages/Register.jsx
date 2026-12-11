import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { getApiErrorMessage } from "../api/axios";

function Register() {
  const location = useLocation();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "applicant",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await api.post("/auth/register", formData);
      setMessage("Account created successfully. You may now sign in.");
      setMessageType("success");
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "applicant",
      });
    } catch (error) {
      setMessage(getApiErrorMessage(error, "Registration failed"));
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .auth-stage {
          flex: 1;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          min-height: calc(100vh - 76px);
          background: var(--pc-warm-white);
        }

        .auth-photo-panel {
          position: relative;
          background: var(--pc-brown);
          overflow: hidden;
          min-height: 460px;
        }

        .auth-photo-panel img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          opacity: 0.88;
        }

        .auth-photo-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(62, 48, 40, 0.86) 0%, rgba(62, 48, 40, 0.12) 55%);
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 48px;
          color: var(--pc-warm-white);
        }

        .auth-photo-overlay h1 {
          font-family: var(--font-display);
          font-size: clamp(28px, 3vw, 40px);
          color: var(--pc-warm-white);
          margin: 0 0 10px;
          max-width: 440px;
        }

        .auth-photo-overlay p {
          color: var(--pc-beige);
          margin: 0;
          max-width: 420px;
          font-size: 14.5px;
        }

        .auth-form-panel {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 52px 48px;
          background: var(--pc-warm-white);
        }

        .auth-form-box {
          width: 100%;
          max-width: 420px;
        }

        .auth-form-box h2 {
          font-family: var(--font-display);
          font-size: 32px;
          margin: 0 0 8px;
        }

        @media (max-width: 860px) {
          .auth-stage {
            grid-template-columns: 1fr;
          }
          .auth-photo-panel {
            min-height: 250px;
          }
          .auth-photo-overlay {
            padding: 28px;
          }
          .auth-form-panel {
            padding: 36px 22px 52px;
          }
        }
      `}</style>

      <main className="auth-stage">
        <section className="auth-photo-panel">
          <img
            src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=85"
            alt="Beagle portrait looking forward"
          />
          <div className="auth-photo-overlay">
            <span className="ed-eyebrow" style={{ color: "var(--pc-gold)" }}>
              JOIN PAWCONNECT
            </span>
            <h1>Give a companion a place to belong.</h1>
            <p>
              Register as an adopter or foster volunteer to save pets, schedule
              shelter visits, and apply online — or join as a partner shelter.
            </p>
          </div>
        </section>

        <section className="auth-form-panel">
          <div className="auth-form-box">
            <span className="ed-eyebrow">NEW ACCOUNT</span>
            <h2>Create Account</h2>
            <p style={{ color: "var(--pc-ink-muted)", fontSize: 14, margin: "0 0 24px" }}>
              Choose your account role and enter your details below.
            </p>

            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <div className="ed-field">
                <label htmlFor="register-name">Full Name or Shelter Name</label>
                <input
                  id="register-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="ed-field">
                <label htmlFor="register-email">Email Address</label>
                <input
                  id="register-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="ed-field">
                <label htmlFor="register-password">Password</label>
                <input
                  id="register-password"
                  type="password"
                  name="password"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />
              </div>

              <div className="ed-field">
                <label htmlFor="register-role">Account Role</label>
                <select
                  id="register-role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="applicant">Adopter / Foster Volunteer</option>
                  <option value="shelter">Animal Shelter</option>
                </select>
              </div>

              {message && (
                <div
                  className={`ed-alert ${
                    messageType === "success" ? "ed-alert-success" : "ed-alert-error"
                  }`}
                  style={{ marginBottom: 0 }}
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="ed-btn ed-btn-primary"
                style={{ width: "100%", height: 48, marginTop: 4 }}
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p style={{ marginTop: 24, fontSize: 13.5, color: "var(--pc-ink-muted)" }}>
              Already have an account?{" "}
              <Link
                to="/login"
                state={location.state}
                style={{ fontWeight: 700, color: "var(--pc-brown)" }}
              >
                Sign in here →
              </Link>
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Register;
