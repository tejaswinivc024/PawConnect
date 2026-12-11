import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeftIcon } from "../components/Icons";
import api, { getApiErrorMessage, getDashboardPath } from "../api/axios";

function Profile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    bio: "",
    role: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/profile")
      .then(({ data }) => {
        if (!active) return;
        setFormData({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          bio: data.bio || "",
          role: data.role || "",
        });
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load profile."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put("/profile", {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        bio: formData.bio,
      });

      const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          name: data.user.name,
          email: data.user.email,
          phone: data.user.phone,
          address: data.user.address,
          bio: data.user.bio,
        })
      );

      setNotice("Profile updated successfully.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update profile."));
    } finally {
      setSaving(false);
    }
  };

  const initials = (formData.name || "P")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .pr-layout {
          display: grid;
          grid-template-columns: 0.72fr 1.48fr;
          gap: 32px;
          align-items: start;
          padding: 34px 0 72px;
        }
        .pr-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }
        .pr-full {
          grid-column: 1 / -1;
        }
        @media (max-width: 860px) {
          .pr-layout {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 600px) {
          .pr-grid {
            grid-template-columns: 1fr;
          }
          .pr-full {
            grid-column: auto;
          }
        }
      `}</style>

      <header className="ed-page-header">
        <div className="ed-wrap ed-page-header-row">
          <div>
            <span className="ed-eyebrow">ACCOUNT SETTINGS</span>
            <h1 className="ed-page-title">My Profile</h1>
            <p className="ed-page-lead">
              Keep your personal or shelter contact details current across PawConnect.
            </p>
          </div>
          <button
            type="button"
            className="ed-btn ed-btn-outline"
            onClick={() => navigate(getDashboardPath(formData.role))}
          >
            <ArrowLeftIcon size={15} />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </header>

      <main className="ed-main ed-wrap">
        {loading ? (
          <div className="ed-empty" style={{ margin: "34px 0 72px" }}>
            Loading your profile...
          </div>
        ) : (
          <div className="pr-layout">
            <aside className="ed-surface" style={{ textAlign: "center", padding: 30 }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 10,
                  background: "var(--pc-brown)",
                  color: "var(--pc-warm-white)",
                  fontFamily: "var(--font-display)",
                  fontSize: 26,
                  fontWeight: 700,
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 14px",
                }}
              >
                {initials}
              </div>
              <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 4px" }}>
                {formData.name || "Member"}
              </h2>
              <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--pc-ink-soft)" }}>
                {formData.email}
              </p>
              {formData.role && (
                <span className="ed-badge ed-badge-beige">
                  {formData.role.charAt(0).toUpperCase() + formData.role.slice(1)} Account
                </span>
              )}
            </aside>

            <section className="ed-surface" style={{ padding: 34 }}>
              <span className="ed-eyebrow">PROFILE DETAILS</span>
              <h2 className="ed-serif" style={{ fontSize: 26, margin: "0 0 22px", paddingBottom: 14, borderBottom: "1px solid var(--pc-border)" }}>
                Contact &amp; Bio Information
              </h2>

              {notice && <div className="ed-alert ed-alert-success">{notice}</div>}
              {error && <div className="ed-alert ed-alert-error">{error}</div>}

              <form className="pr-grid" onSubmit={handleSubmit}>
                <div className="ed-field">
                  <label htmlFor="profile-name">Full Name / Shelter Name *</label>
                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ed-field">
                  <label htmlFor="profile-email">Email Address</label>
                  <input
                    id="profile-email"
                    type="email"
                    value={formData.email}
                    disabled
                    style={{ background: "var(--pc-beige)", color: "var(--pc-ink-muted)", cursor: "not-allowed" }}
                  />
                </div>

                <div className="ed-field">
                  <label htmlFor="profile-phone">Phone Number</label>
                  <input
                    id="profile-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone number"
                  />
                </div>

                <div className="ed-field">
                  <label htmlFor="profile-role">Account Role</label>
                  <input
                    id="profile-role"
                    type="text"
                    value={
                      formData.role
                        ? formData.role.charAt(0).toUpperCase() + formData.role.slice(1)
                        : ""
                    }
                    disabled
                    style={{ background: "var(--pc-beige)", color: "var(--pc-ink-muted)", cursor: "not-allowed" }}
                  />
                </div>

                <div className="ed-field pr-full">
                  <label htmlFor="profile-address">Address / Shelter Location</label>
                  <textarea
                    id="profile-address"
                    name="address"
                    rows={3}
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street, city, or shelter address"
                  />
                </div>

                <div className="ed-field pr-full">
                  <label htmlFor="profile-bio">About</label>
                  <textarea
                    id="profile-bio"
                    name="bio"
                    rows={4}
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Share information about your household or shelter..."
                  />
                </div>

                <div
                  className="pr-full"
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 12,
                    paddingTop: 18,
                    borderTop: "1px solid var(--pc-border-subtle)",
                  }}
                >
                  <button
                    type="button"
                    className="ed-btn ed-btn-outline"
                    onClick={() => navigate(-1)}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="ed-btn ed-btn-primary"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Profile;
