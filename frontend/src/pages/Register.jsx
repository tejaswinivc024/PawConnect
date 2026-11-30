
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
          background: #fffaf5;
          padding: 45px 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: inherit;
          color: #3e3028;
        }

        .paw-register * {
          box-sizing: border-box;
        }

        .paw-register .register-wrapper {
          width: 100%;
          max-width: 1050px;
          min-height: 620px;
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 12px 40px rgba(75, 49, 32, 0.10);
          border: 1px solid #eee3da;
        }

        .paw-register .register-intro {
          background: linear-gradient(150deg, #795548, #513a30);
          color: white;
          padding: 55px 40px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .paw-register .intro-label {
          color: #f2d8c3;
          font-size: 12px;
          letter-spacing: 2px;
          font-weight: 700;
          margin-bottom: 22px;
        }

        .paw-register .register-intro h1 {
          font-size: clamp(30px, 4vw, 42px);
          line-height: 1.2;
          margin: 0 0 18px;
          color: white;
        }

        .paw-register .register-intro > p {
          color: #eadbd1;
          font-size: 15px;
          line-height: 1.8;
          margin: 0 0 32px;
        }

        .paw-register .intro-points {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .paw-register .intro-point {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          color: #f7e9df;
          font-size: 14px;
          line-height: 1.6;
        }

        .paw-register .point-number {
          min-width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.16);
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 12px;
          font-weight: 700;
        }

        .paw-register .register-form-section {
          padding: 55px 55px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .paw-register .form-heading {
          margin-bottom: 30px;
        }

        .paw-register .form-heading span {
          color: #a17a5d;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .paw-register .form-heading h2 {
          color: #49352a;
          font-size: 30px;
          margin: 10px 0 8px;
        }

        .paw-register .form-heading p {
          color: #88776c;
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
        }

        .paw-register .register-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .paw-register .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .paw-register .form-group label {
          color: #574337;
          font-size: 13px;
          font-weight: 700;
        }

        .paw-register .form-group input,
        .paw-register .form-group select {
          width: 100%;
          height: 49px;
          border: 1px solid #e5d8cd;
          border-radius: 9px;
          background: #fffdfb;
          color: #49352a;
          padding: 0 14px;
          font-size: 14px;
          outline: none;
          transition: border 0.2s, box-shadow 0.2s;
        }

        .paw-register .form-group input:focus,
        .paw-register .form-group select:focus {
          border-color: #a77b5c;
          box-shadow: 0 0 0 3px rgba(167, 123, 92, 0.12);
        }

        .paw-register .form-group input::placeholder {
          color: #b0a198;
        }

        .paw-register .register-submit {
          width: 100%;
          height: 50px;
          border: none;
          border-radius: 9px;
          background: #795548;
          color: white;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 5px;
          transition: background 0.2s;
        }

        .paw-register .register-submit:hover:not(:disabled) {
          background: #5e4035;
        }

        .paw-register .register-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .paw-register .register-message {
          padding: 12px 14px;
          border-radius: 8px;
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
          margin: 24px 0 0;
          color: #88776c;
          font-size: 14px;
        }

        .paw-register .login-prompt a {
          color: #795548;
          font-weight: 700;
          text-decoration: none;
        }

        .paw-register .login-prompt a:hover {
          text-decoration: underline;
        }

        @media (max-width: 750px) {
          .paw-register .register-wrapper {
            grid-template-columns: 1fr;
            max-width: 520px;
          }

          .paw-register .register-intro {
            padding: 35px 30px;
          }

          .paw-register .register-intro > p {
            margin-bottom: 20px;
          }

          .paw-register .intro-points {
            gap: 12px;
          }

          .paw-register .register-form-section {
            padding: 40px 30px;
          }
        }

        @media (max-width: 450px) {
          .paw-register {
            padding: 20px 12px;
          }

          .paw-register .register-intro {
            padding: 30px 23px;
          }

          .paw-register .register-form-section {
            padding: 32px 22px;
          }

          .paw-register .form-heading h2 {
            font-size: 26px;
          }
        }
      `}</style>

      <div className="register-wrapper">
        <section className="register-intro">
          <span className="intro-label">WELCOME TO PAWCONNECT</span>

          <h1>A Little Love Can Change a Life.</h1>

          <p>
            Join our community and help animals find the safe,
            caring and loving homes they deserve.
          </p>

          <div className="intro-points">
            <div className="intro-point">
              <span className="point-number">01</span>
              <span>Discover animals looking for loving families.</span>
            </div>

            <div className="intro-point">
              <span className="point-number">02</span>
              <span>Apply for adoption or become a foster volunteer.</span>
            </div>

            <div className="intro-point">
              <span className="point-number">03</span>
              <span>Help shelters connect with caring people.</span>
            </div>
          </div>
        </section>

        <section className="register-form-section">
          <div className="form-heading">
            <span>CREATE YOUR ACCOUNT</span>
            <h2>Join PawConnect</h2>
            <p>
              Enter your details below to get started.
            </p>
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
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default Register;
