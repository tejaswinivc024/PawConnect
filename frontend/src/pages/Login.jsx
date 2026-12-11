import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { getApiErrorMessage, getDashboardPath } from "../api/axios";

function resolvePostLoginRoute(intendedPath, role) {
  if (!intendedPath || typeof intendedPath !== "string" || !intendedPath.startsWith("/")) {
    return getDashboardPath(role);
  }
  if (intendedPath.startsWith("/login") || intendedPath.startsWith("/register")) {
    return getDashboardPath(role);
  }
  if (
    (intendedPath.startsWith("/apply/") || intendedPath.startsWith("/dashboard")) &&
    role !== "applicant"
  ) {
    return getDashboardPath(role);
  }
  if (
    (intendedPath.startsWith("/shelter-dashboard") ||
      intendedPath.startsWith("/add-animal") ||
      intendedPath.startsWith("/edit-animal")) &&
    role !== "shelter"
  ) {
    return getDashboardPath(role);
  }
  if (intendedPath.startsWith("/admin-dashboard") && role !== "admin") {
    return getDashboardPath(role);
  }
  if (intendedPath.startsWith("/visits") && role === "shelter") {
    return getDashboardPath(role);
  }
  return intendedPath;
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const intendedFrom = location.state?.from || "";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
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
      const { data } = await api.post("/auth/login", formData);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      const target = resolvePostLoginRoute(intendedFrom, data.user.role);
      navigate(target, { replace: true });
    } catch (error) {
      setMessage(getApiErrorMessage(error, "Login failed"));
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
          padding: 56px 48px;
          background: var(--pc-warm-white);
        }

        .auth-form-box {
          width: 100%;
          max-width: 410px;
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
            min-height: 260px;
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
            src="https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1200&q=85"
            alt="Dog and cat resting together"
          />
          <div className="auth-photo-overlay">
            <span className="ed-eyebrow" style={{ color: "var(--pc-gold)" }}>
              PAWCONNECT PORTAL
            </span>
            <h1>Welcome back to your adoption community.</h1>
            <p>
              Sign in to track your applications, manage saved pets in your
              wishlist, view shelter visits, or update Lost &amp; Found reports.
            </p>
          </div>
        </section>

        <section className="auth-form-panel">
          <div className="auth-form-box">
            <span className="ed-eyebrow">MEMBER SIGN IN</span>
            <h2>Sign In</h2>
            <p style={{ color: "var(--pc-ink-muted)", fontSize: 14, margin: "0 0 24px" }}>
              Enter your email and password to access your account.
            </p>

            {intendedFrom && (
              <div
                className="ed-alert"
                style={{
                  background: "var(--pc-beige)",
                  borderColor: "var(--pc-border)",
                  color: "var(--pc-brown)",
                }}
              >
                Please sign in to continue to your requested action.
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: 18 }}
            >
              <div className="ed-field">
                <label htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="ed-field">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              {message && (
                <div className="ed-alert ed-alert-error" style={{ marginBottom: 0 }}>
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="ed-btn ed-btn-primary"
                style={{ width: "100%", height: 48, marginTop: 4 }}
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <p style={{ marginTop: 26, fontSize: 13.5, color: "var(--pc-ink-muted)" }}>
              New to PawConnect?{" "}
              <Link
                to="/register"
                state={location.state}
                style={{ fontWeight: 700, color: "var(--pc-brown)" }}
              >
                Create an account →
              </Link>
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Login;
