
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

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
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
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
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "admin") {
        navigate("/admin-dashboard");
      } else if (data.user.role === "shelter") {
        navigate("/shelter-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      setMessage(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="paw-login">
      <style>{`
        .paw-login {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px;
          background: #fffaf5;
          color: #3e3028;
          font-family: inherit;
        }

        .paw-login * {
          box-sizing: border-box;
        }

        .paw-login .login-wrapper {
          width: 100%;
          max-width: 1120px;
          min-height: 650px;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          overflow: hidden;
          border-radius: 24px;
          background: #ffffff;
          box-shadow: 0 18px 55px rgba(75, 49, 32, 0.12);
          border: 1px solid #eee3da;
        }

        .paw-login .login-intro {
          position: relative;
          min-height: 650px;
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

        .paw-login .brand-content {
          color: #ffffff !important;
        }

        .paw-login .brand-name {
          color: #ffffff !important;
          font-size: 34px;
          font-weight: 800;
          letter-spacing: -1px;
          margin: 0 0 8px;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
        }

        .paw-login .brand-tagline {
          color: #ffffff !important;
          font-size: 15px;
          margin: 0;
          text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
        }

        .paw-login .login-form-section {
          padding: 65px 60px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .paw-login .form-heading {
          margin-bottom: 36px;
        }

        .paw-login .form-heading span {
          display: inline-block;
          color: #a17a5d;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          margin-bottom: 12px;
        }

        .paw-login .form-heading h2 {
          color: #49352a;
          font-size: 36px;
          margin: 0 0 10px;
          letter-spacing: -1px;
        }

        .paw-login .form-heading p {
          color: #88776c;
          font-size: 14px;
          line-height: 1.7;
          margin: 0;
        }

        .paw-login .login-form {
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .paw-login .form-group {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .paw-login .form-group label {
          color: #574337;
          font-size: 13px;
          font-weight: 700;
        }

        .paw-login .form-group input {
          width: 100%;
          height: 54px;
          border: 1px solid #e8ddd3;
          border-radius: 11px;
          background: #fffdfb;
          color: #49352a;
          padding: 0 17px;
          font-size: 14px;
          outline: none;
          transition: 0.2s ease;
        }

        .paw-login .form-group input:focus {
          border-color: #a77b5c;
          box-shadow: 0 0 0 4px rgba(167, 123, 92, 0.12);
        }

        .paw-login .form-group input::placeholder {
          color: #b0a198;
        }

        .paw-login .login-submit {
          width: 100%;
          height: 54px;
          border: none;
          border-radius: 11px;
          background: #795548;
          color: #ffffff;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 8px;
          transition: 0.2s ease;
        }

        .paw-login .login-submit:hover:not(:disabled) {
          background: #5e4035;
          transform: translateY(-1px);
          box-shadow: 0 7px 18px rgba(94, 64, 53, 0.2);
        }

        .paw-login .login-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .paw-login .login-message {
          background: #fff0ed;
          color: #a33c32;
          border: 1px solid #f1d0ca;
          padding: 12px 14px;
          border-radius: 9px;
          font-size: 13px;
          margin: 0;
        }

        .paw-login .register-prompt {
          text-align: center;
          margin: 28px 0 0;
          color: #88776c;
          font-size: 14px;
        }

        .paw-login .register-prompt a {
          color: #795548;
          font-weight: 800;
          text-decoration: none;
        }

        .paw-login .register-prompt a:hover {
          text-decoration: underline;
        }

        @media (max-width: 800px) {
          .paw-login {
            padding: 20px;
          }

          .paw-login .login-wrapper {
            max-width: 520px;
            grid-template-columns: 1fr;
          }

          .paw-login .login-intro {
            min-height: 260px;
            padding: 28px;
          }

          .paw-login .login-form-section {
            padding: 42px 35px;
          }
        }

        @media (max-width: 480px) {
          .paw-login {
            padding: 12px;
          }

          .paw-login .login-intro {
            min-height: 210px;
          }

          .paw-login .login-form-section {
            padding: 35px 23px;
          }

          .paw-login .form-heading h2 {
            font-size: 30px;
          }
        }
      `}</style>

      <div className="login-wrapper">
        <section className="login-intro">
          <div className="brand-content">
            <h1 className="brand-name">PawConnect</h1>
            <p className="brand-tagline">
              Every paw deserves a loving home.
            </p>
          </div>
        </section>

        <section className="login-form-section">
          <div className="form-heading">
            <span>WELCOME BACK</span>
            <h2>Sign In</h2>
            <p>Log in to continue to your PawConnect account.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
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
              <p className="login-message">{message}</p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Logging In..." : "Login to Your Account"}
            </button>
          </form>

          <p className="register-prompt">
            Don't have an account?{" "}
            <Link to="/register">Create Account</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default Login;
