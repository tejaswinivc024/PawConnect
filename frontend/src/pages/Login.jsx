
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
          background: #fffaf5;
          padding: 45px 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: inherit;
          color: #3e3028;
        }

        .paw-login * {
          box-sizing: border-box;
        }

        .paw-login .login-wrapper {
          width: 100%;
          max-width: 1050px;
          min-height: 570px;
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 12px 40px rgba(75, 49, 32, 0.10);
          border: 1px solid #eee3da;
        }

        .paw-login .login-intro {
          background: linear-gradient(150deg, #795548, #513a30);
          color: white;
          padding: 55px 40px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .paw-login .intro-label {
          color: #f2d8c3;
          font-size: 12px;
          letter-spacing: 2px;
          font-weight: 700;
          margin-bottom: 22px;
        }

        .paw-login .login-intro h1 {
          font-size: clamp(30px, 4vw, 42px);
          line-height: 1.2;
          margin: 0 0 18px;
          color: white;
        }

        .paw-login .login-intro > p {
          color: #eadbd1;
          font-size: 15px;
          line-height: 1.8;
          margin: 0 0 32px;
        }

        .paw-login .intro-points {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .paw-login .intro-point {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          color: #f7e9df;
          font-size: 14px;
          line-height: 1.6;
        }

        .paw-login .point-number {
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

        .paw-login .login-form-section {
          padding: 55px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .paw-login .form-heading {
          margin-bottom: 32px;
        }

        .paw-login .form-heading span {
          color: #a17a5d;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .paw-login .form-heading h2 {
          color: #49352a;
          font-size: 32px;
          margin: 10px 0 8px;
        }

        .paw-login .form-heading p {
          color: #88776c;
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
        }

        .paw-login .login-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .paw-login .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .paw-login .form-group label {
          color: #574337;
          font-size: 13px;
          font-weight: 700;
        }

        .paw-login .form-group input {
          width: 100%;
          height: 50px;
          border: 1px solid #e5d8cd;
          border-radius: 9px;
          background: #fffdfb;
          color: #49352a;
          padding: 0 14px;
          font-size: 14px;
          outline: none;
          transition: border 0.2s, box-shadow 0.2s;
        }

        .paw-login .form-group input:focus {
          border-color: #a77b5c;
          box-shadow: 0 0 0 3px rgba(167, 123, 92, 0.12);
        }

        .paw-login .form-group input::placeholder {
          color: #b0a198;
        }

        .paw-login .login-submit {
          width: 100%;
          height: 50px;
          border: none;
          border-radius: 9px;
          background: #795548;
          color: white;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 8px;
          transition: background 0.2s;
        }

        .paw-login .login-submit:hover:not(:disabled) {
          background: #5e4035;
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
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.5;
          margin: 0;
        }

        .paw-login .register-prompt {
          text-align: center;
          margin: 25px 0 0;
          color: #88776c;
          font-size: 14px;
        }

        .paw-login .register-prompt a {
          color: #795548;
          font-weight: 700;
          text-decoration: none;
        }

        .paw-login .register-prompt a:hover {
          text-decoration: underline;
        }

        .paw-login .login-note {
          text-align: center;
          color: #a18d7f;
          font-size: 12px;
          margin-top: 30px;
          line-height: 1.6;
        }

        @media (max-width: 750px) {
          .paw-login .login-wrapper {
            grid-template-columns: 1fr;
            max-width: 520px;
          }

          .paw-login .login-intro {
            padding: 35px 30px;
          }

          .paw-login .login-intro > p {
            margin-bottom: 20px;
          }

          .paw-login .intro-points {
            gap: 12px;
          }

          .paw-login .login-form-section {
            padding: 40px 30px;
          }
        }

        @media (max-width: 450px) {
          .paw-login {
            padding: 20px 12px;
          }

          .paw-login .login-intro {
            padding: 30px 23px;
          }

          .paw-login .login-form-section {
            padding: 32px 22px;
          }

          .paw-login .form-heading h2 {
            font-size: 27px;
          }
        }
      `}</style>

      <div className="login-wrapper">
        <section className="login-intro">
          <span className="intro-label">WELCOME BACK TO PAWCONNECT</span>

          <h1>Every Pet Deserves a Loving Home.</h1>

          <p>
            Continue your journey with PawConnect.
            Sign in to manage your account and stay connected
            with the animals waiting for a family.
          </p>

          <div className="intro-points">
            <div className="intro-point">
              <span className="point-number">01</span>
              <span>Explore animals looking for a home.</span>
            </div>

            <div className="intro-point">
              <span className="point-number">02</span>
              <span>Track your adoption and foster applications.</span>
            </div>

            <div className="intro-point">
              <span className="point-number">03</span>
              <span>Stay connected with your PawConnect account.</span>
            </div>
          </div>
        </section>

        <section className="login-form-section">
          <div className="form-heading">
            <span>YOUR ACCOUNT</span>
            <h2>Welcome Back</h2>
            <p>Enter your login details to continue.</p>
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
            Don't have an account? <Link to="/register">Create Account</Link>
          </p>

          <p className="login-note">
            By continuing, you are helping build a better future
            for animals in need.
          </p>
        </section>
      </div>
    </div>
  );
}

export default Login;
