
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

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

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile");
        }

        setFormData({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          bio: data.bio || "",
          role: data.role || "",
        });
      } catch (error) {
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("Name is required");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: formData.name,
            phone: formData.phone,
            address: formData.address,
            bio: formData.bio,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile");
      }

      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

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

      alert("Profile updated successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        Loading your profile...

        <style>{`
          .profile-loading {
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            background: #fff9f2;
            color: #795548;
            font-size: 17px;
            font-weight: 600;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="paw-profile">
      <style>{`
        .paw-profile {
          min-height: 100vh;
          background: #fff9f2;
          color: #3e3028;
          padding-bottom: 60px;
          font-family: inherit;
        }

        .paw-profile * {
          box-sizing: border-box;
        }

        .profile-hero {
          background: linear-gradient(120deg, #795548, #5f4035);
          padding: 50px 20px;
          text-align: center;
          color: #ffffff;
        }

        .profile-hero h1 {
          color: #ffffff !important;
          font-size: clamp(30px, 5vw, 40px);
          margin: 0 0 12px;
          font-weight: 800;
        }

        .profile-hero p {
          color: #f5e9df;
          font-size: 16px;
          margin: 0;
          line-height: 1.6;
        }

        .profile-container {
          max-width: 850px;
          margin: 35px auto;
          padding: 0 20px;
        }

        .profile-card {
          background: #ffffff;
          border: 1px solid #eee2d8;
          border-radius: 16px;
          padding: 35px;
          box-shadow: 0 6px 22px rgba(75, 49, 32, 0.07);
        }

        .profile-card-heading {
          margin-bottom: 28px;
          padding-bottom: 20px;
          border-bottom: 1px solid #f0e7e0;
        }

        .profile-card-heading h2 {
          color: #49352a;
          font-size: 23px;
          margin: 0 0 8px;
        }

        .profile-card-heading p {
          color: #88776c;
          font-size: 14px;
          margin: 0;
          line-height: 1.6;
        }

        .profile-form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .profile-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .profile-field.full-width {
          grid-column: 1 / -1;
        }

        .profile-field label {
          color: #574337;
          font-size: 14px;
          font-weight: 700;
        }

        .profile-field input,
        .profile-field textarea {
          width: 100%;
          border: 1px solid #e5d8cd;
          border-radius: 9px;
          padding: 13px 14px;
          background: #fffdfb;
          color: #49352a;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          transition: border 0.2s, box-shadow 0.2s;
        }

        .profile-field input {
          height: 47px;
        }

        .profile-field textarea {
          resize: vertical;
          min-height: 100px;
          line-height: 1.6;
        }

        .profile-field input:focus,
        .profile-field textarea:focus {
          border-color: #a77b5c;
          box-shadow: 0 0 0 3px rgba(167, 123, 92, 0.12);
        }

        .profile-field input:disabled {
          background: #f5eee8;
          color: #806f64;
          cursor: not-allowed;
        }

        .profile-actions {
          grid-column: 1 / -1;
          display: flex;
          gap: 12px;
          margin-top: 8px;
          padding-top: 22px;
          border-top: 1px solid #f0e7e0;
        }

        .profile-save,
        .profile-back {
          padding: 13px 25px;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .profile-save {
          background: #795548;
          color: white;
          border: 1px solid #795548;
          flex: 1;
        }

        .profile-save:hover {
          background: #5f4035;
        }

        .profile-save:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .profile-back {
          background: #f5e6d8;
          color: #704c37;
          border: 1px solid #e5d2c1;
        }

        .profile-back:hover {
          background: #ead8c9;
        }

        @media (max-width: 600px) {
          .profile-hero {
            padding: 40px 18px;
          }

          .profile-container {
            margin: 25px auto;
            padding: 0 15px;
          }

          .profile-card {
            padding: 22px 18px;
          }

          .profile-form {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .profile-field.full-width {
            grid-column: auto;
          }

          .profile-actions {
            grid-column: auto;
            flex-direction: column;
          }

          .profile-save,
          .profile-back {
            width: 100%;
          }
        }
      `}</style>

      <section className="profile-hero">
        <h1>My Profile</h1>
        <p>
          Manage your personal information and keep your PawConnect
          account up to date.
        </p>
      </section>

      <main className="profile-container">
        <div className="profile-card">
          <div className="profile-card-heading">
            <h2>Account Information</h2>
            <p>
              Update your details below. Your email and account type
              cannot be changed here.
            </p>
          </div>

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="profile-field">
              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                value={formData.email}
                disabled
              />
            </div>

            <div className="profile-field">
              <label htmlFor="profile-phone">Phone Number</label>
              <input
                id="profile-phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />
            </div>

            <div className="profile-field">
              <label htmlFor="profile-role">Account Type</label>
              <input
                id="profile-role"
                type="text"
                value={
                  formData.role
                    ? formData.role.charAt(0).toUpperCase() +
                      formData.role.slice(1)
                    : ""
                }
                disabled
              />
            </div>

            <div className="profile-field full-width">
              <label htmlFor="profile-address">Address</label>
              <textarea
                id="profile-address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your address"
                rows="3"
              />
            </div>

            <div className="profile-field full-width">
              <label htmlFor="profile-bio">About Me</label>
              <textarea
                id="profile-bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us a little about yourself..."
                rows="4"
              />
            </div>

            <div className="profile-actions">
              <button
                type="submit"
                className="profile-save"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                className="profile-back"
                onClick={() => navigate(-1)}
              >
                Back
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Profile;
