
import { useState } from "react";
import { Link } from "react-router-dom";

function Register() {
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
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage("Registration successful! Please login to continue.");
      setMessageType("success");

      setFormData({
        name: "",
        email: "",
        password: "",
        role: "applicant",
      });
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="paw-register">
      <style>{`
        .paw-register {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px;
          background: #fffaf5;
          color: #3e3028;
          font-family: inherit;
        }

        .paw-register * {
          box-sizing: border-box;
        }

        .paw-register .register-wrapper {
          width: 100%;
          max-width: 1120px;
          min-height: 680px;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          overflow: hidden;
          border-radius: 24px;
          background: #ffffff;
          box-shadow: 0 18px 55px rgba(75, 49, 32, 0.12);
          border: 1px solid #eee3da;
        }

        .paw-register .register-intro {
          position: relative;
          min-height: 680px;
          background-image:
            linear-gradient(
              to top,
              rgba(48, 31, 23, 0.72),
              rgba(48, 31, 23, 0.03) 65%
            ),
            url("https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1200&q=85");
          background-size: cover;
          background-position: center;
          display: flex;
          align-items: flex-end;
          padding: 45px;
        }

        .paw-register .brand-content {
          color: #ffffff !important;
        }

        .paw-register .brand-name {
          color: #ffffff !important;
          font-size: 34px;
          font-weight: 800;
          letter-spacing: -1px;
          margin: 0 0 8px;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
        }

        .paw-register .brand-tagline {
          color: #ffffff !important;
          font-size: 15px;
          margin: 0;
          text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
        }

        .paw-register .register-form-section {
          padding: 55px 60px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .paw-register .form-heading {
          margin-bottom: 28px;
        }

        .paw-register .form-heading span {
          display: inline-block;
          color: #a17a5d;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          margin-bottom: 12px;
        }

        .paw-register .form-heading h2 {
          color: #49352a;
          font-size: 34px;
          margin: 0 0 10px;
          letter-spacing: -1px;
        }

        .paw-register .form-heading p {
          color: #88776c;
          font-size: 14px;
          line-height: 1.7;
          margin: 0;
        }

        .paw-register .register-form {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .paw-register .form-group {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .paw-register .form-group label {
          color: #574337;
          font-size: 13px;
          font-weight: 700;
        }

        .paw-register .form-group input,
        .paw-register .form-group select {
          width: 100%;
          height: 52px;
          border: 1px solid #e8ddd3;
          border-radius: 11px;
          background: #fffdfb;
          color: #49352a;
          padding: 0 15px;
          font-size: 14px;
          outline: none;
          transition: 0.2s ease;
        }

        .paw-register .form-group input:focus,
        .paw-register .form-group select:focus {
          border-color: #a77b5c;
          box-shadow: 0 0 0 4px rgba(167, 123, 92, 0.12);
        }

        .paw-register .form-group input::placeholder {
          color: #b0a198;
        }

        .paw-register .register-submit {
          width: 100%;
          height: 53px;
          border: none;
          border-radius: 11px;
          background: #795548;
          color: #ffffff;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 7px;
          transition: 0.2s ease;
        }

        .paw-register .register-submit:hover:not(:disabled) {
          background: #5e4035;
          transform: translateY(-1px);
          box-shadow: 0 7px 18px rgba(94, 64, 53, 0.2);
        }

        .paw-register .register-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .paw-register .register-message {
          padding: 12px 14px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.5;
          margin: 0;
        }

        .paw-register .register-message.success {
          background: #e9f5eb;
          color: #347447;
          border: 1px solid #cce5d1;
        }

        .paw-register .register-message.error {
          background: #fff0ed;
          color: #a33c32;
          border: 1px solid #f1d0ca;
        }

        .paw-register .login-prompt {
          text-align: center;
          margin: 25px 0 0;
          color: #88776c;
          font-size: 14px;
        }

        .paw-register .login-prompt a {
          color: #795548;
          font-weight: 800;
          text-decoration: none;
        }

        .paw-register .login-prompt a:hover {
          text-decoration: underline;
        }

        @media (max-width: 800px) {
          .paw-register {
            padding: 20px;
          }

          .paw-register .register-wrapper {
            max-width: 520px;
            grid-template-columns: 1fr;
          }

          .paw-register .register-intro {
            min-height: 260px;
            padding: 28px;
          }

          .paw-register .register-form-section {
            padding: 42px 35px;
          }
        }

        @media (max-width: 480px) {
          .paw-register {
            padding: 12px;
          }

          .paw-register .register-intro {
            min-height: 210px;
          }

          .paw-register .register-form-section {
            padding: 35px 23px;
          }

          .paw-register .form-heading h2 {
            font-size: 29px;
          }
        }
      `}</style>

      <div className="register-wrapper">
        <section className="register-intro">
          <div className="brand-content">
            <h1 className="brand-name">PawConnect</h1>
            <p className="brand-tagline">
              Every paw deserves a loving home.
            </p>
          </div>
        </section>

        <section className="register-form-section">
          <div className="form-heading">
            <span>GET STARTED</span>
            <h2>Create Account</h2>
            <p>Join PawConnect and create your account.</p>
          </div>

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="register-name">Full Name</label>
              <input
                id="register-name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-email">Email Address</label>
              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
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

            <div className="form-group">
              <label htmlFor="register-role">I want to join as</label>
              <select
                id="register-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="applicant">
                  Adopter / Foster Volunteer
                </option>
                <option value="shelter">
                  Animal Shelter
                </option>
              </select>
            </div>

            {message && (
              <p className={`register-message ${messageType}`}>
                {message}
              </p>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="login-prompt">
            Already have an account?{" "}
            <Link to="/login">Login here</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default Register;
