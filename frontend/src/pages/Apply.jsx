
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function Apply() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    applicationType: "Adoption",
    reason: "",
    contactNumber: "",
    address: "",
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
        "http://localhost:5000/api/applications",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            animal: id,
            ...formData,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Application submission failed");
      }

      alert("Application submitted successfully!");
      navigate("/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .apply-page {
          min-height: 100vh;
          padding: 35px;
          background: #fff9f2;
          color: #3e3028;
        }

        .apply-layout {
          max-width: 1350px;
          min-height: 850px;
          margin: auto;
          display: grid;
          grid-template-columns: 0.78fr 1.5fr;
          background: #fff;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 12px 45px rgba(62, 48, 40, 0.09);
        }

        .apply-sidebar {
          background: #49352e;
          color: #fff9f2;
          padding: 42px 38px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .apply-back {
          display: inline-block;
          width: fit-content;
          color: #e6d5c9;
          text-decoration: none;
          font-size: 14px;
          transition: 0.2s;
          border: none;
          background: transparent;
          padding: 0;
          cursor: pointer;
          font-family: inherit;
        }

        .apply-back:hover {
          color: #fff;
        }

        .apply-sidebar-content {
          margin: 65px 0;
        }

        .apply-eyebrow,
        .apply-form-label {
          font-size: 11px;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .apply-eyebrow {
          color: #c9aa96;
          margin-bottom: 25px;
        }

        .apply-sidebar h1 {
          font-size: 43px;
          line-height: 1.18;
          font-weight: 600;
          margin: 0 0 22px;
          color: #fff9f2;
        }

        .apply-sidebar h1 span {
          display: block;
          color: #d8bca8;
        }

        .apply-intro {
          color: #d8c9c0;
          font-size: 14px;
          line-height: 1.9;
          max-width: 340px;
        }

        .apply-info-list {
          margin-top: 55px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .apply-info-item {
          display: flex;
          gap: 17px;
          align-items: flex-start;
        }

        .apply-info-item > span {
          color: #c9a58e;
          font-size: 13px;
          font-weight: 700;
          padding-top: 3px;
        }

        .apply-info-item h3 {
          font-size: 15px;
          color: #fff9f2;
          margin: 0 0 6px;
          font-weight: 600;
        }

        .apply-info-item p {
          font-size: 12px;
          line-height: 1.6;
          color: #cdbbb0;
          margin: 0;
        }

        .apply-sidebar-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.15);
          padding-top: 20px;
          font-size: 12px;
          color: #cdbbb0;
          letter-spacing: 0.4px;
        }

        .apply-main {
          background: #fffdfb;
          padding: 65px 75px;
          display: flex;
          justify-content: center;
        }

        .apply-form-container {
          width: 100%;
          max-width: 720px;
        }

        .apply-heading {
          margin-bottom: 45px;
        }

        .apply-form-label {
          color: #9b7966;
          margin: 0 0 12px;
        }

        .apply-heading h2 {
          font-size: 34px;
          color: #3e3028;
          margin: 0 0 10px;
          font-weight: 700;
        }

        .apply-heading > p:last-child {
          color: #8a7970;
          font-size: 14px;
          margin: 0;
        }

        .apply-form {
          display: flex;
          flex-direction: column;
          gap: 35px;
        }

        .apply-section {
          border-bottom: 1px solid #eee5df;
          padding-bottom: 30px;
        }

        .apply-section-heading {
          display: flex;
          align-items: flex-start;
          gap: 17px;
          margin-bottom: 27px;
        }

        .apply-section-heading > span {
          color: #a17b65;
          font-size: 13px;
          font-weight: 700;
          background: #f5e9df;
          padding: 9px 11px;
          border-radius: 6px;
        }

        .apply-section-heading h3 {
          font-size: 18px;
          color: #49352e;
          margin: 0 0 6px;
        }

        .apply-section-heading p {
          color: #95857b;
          font-size: 12px;
          margin: 0;
        }

        .apply-field {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 23px;
        }

        .apply-field:last-child {
          margin-bottom: 0;
        }

        .apply-field label {
          font-size: 13px;
          font-weight: 600;
          color: #5f4035;
        }

        .apply-field input,
        .apply-field select,
        .apply-field textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 15px 16px;
          border: 1px solid #e8ddd5;
          border-radius: 8px;
          background: #fff;
          color: #3e3028;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          transition: 0.2s ease;
        }

        .apply-field input,
        .apply-field select {
          min-height: 49px;
        }

        .apply-field textarea {
          resize: vertical;
          line-height: 1.6;
        }

        .apply-field input:focus,
        .apply-field select:focus,
        .apply-field textarea:focus {
          border-color: #9b7966;
          box-shadow: 0 0 0 3px rgba(155, 121, 102, 0.1);
        }

        .apply-field input::placeholder,
        .apply-field textarea::placeholder {
          color: #b5a69d;
        }

        .apply-error {
          background: #fff0ed;
          color: #a43e32;
          padding: 13px 16px;
          border-radius: 7px;
          font-size: 13px;
          border: 1px solid #f2d3cd;
        }

        .apply-actions {
          display: flex;
          justify-content: flex-end;
          gap: 13px;
          margin-top: 3px;
        }

        .apply-actions button {
          padding: 14px 24px;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .apply-cancel {
          border: 1px solid #e5d9d1;
          color: #6d5549;
          background: transparent;
        }

        .apply-cancel:hover {
          background: #f8f0ea;
        }

        .apply-submit {
          background: #65483b;
          color: white;
          border: 1px solid #65483b;
        }

        .apply-submit:hover {
          background: #49352e;
        }

        .apply-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .apply-note {
          text-align: right;
          color: #a09289;
          font-size: 11px;
          margin-top: -17px;
        }

        @media (max-width: 950px) {
          .apply-page {
            padding: 18px;
          }

          .apply-layout {
            grid-template-columns: 1fr;
          }

          .apply-sidebar {
            padding: 30px;
          }

          .apply-sidebar-content {
            margin: 40px 0;
          }

          .apply-sidebar h1 {
            font-size: 35px;
          }

          .apply-info-list {
            margin-top: 30px;
          }

          .apply-main {
            padding: 45px 35px;
          }
        }

        @media (max-width: 550px) {
          .apply-page {
            padding: 10px;
          }

          .apply-sidebar {
            padding: 25px 22px;
          }

          .apply-sidebar h1 {
            font-size: 32px;
          }

          .apply-main {
            padding: 35px 20px;
          }

          .apply-heading h2 {
            font-size: 28px;
          }

          .apply-actions {
            flex-direction: column-reverse;
          }

          .apply-actions button {
            width: 100%;
          }

          .apply-note {
            text-align: center;
            margin-top: 0;
          }
        }
      `}</style>

      <div className="apply-page">
        <div className="apply-layout">

          <aside className="apply-sidebar">
            <button
              type="button"
              className="apply-back"
              onClick={() => navigate(-1)}
            >
              ← Back to Pets
            </button>

            <div className="apply-sidebar-content">
              <p className="apply-eyebrow">
                PAWCONNECT / APPLICATION PORTAL
              </p>

              <h1>
                A new beginning
                <span> starts with you.</span>
              </h1>

              <p className="apply-intro">
                Every animal deserves a safe and loving home.
                Take the first step towards making a difference
                in an animal's life.
              </p>

              <div className="apply-info-list">
                <div className="apply-info-item">
                  <span>01</span>
                  <div>
                    <h3>Tell us about yourself</h3>
                    <p>Share why you would be a good match.</p>
                  </div>
                </div>

                <div className="apply-info-item">
                  <span>02</span>
                  <div>
                    <h3>Choose your commitment</h3>
                    <p>Apply to adopt or provide temporary care.</p>
                  </div>
                </div>

                <div className="apply-info-item">
                  <span>03</span>
                  <div>
                    <h3>Make a difference</h3>
                    <p>Begin the journey towards a loving home.</p>
                  </div>
                </div>
              </div>
            </div>

            <p className="apply-sidebar-footer">
              A little kindness can change a life.
            </p>
          </aside>

          <main className="apply-main">
            <div className="apply-form-container">

              <div className="apply-heading">
                <p className="apply-form-label">YOUR NEXT CHAPTER</p>
                <h2>Pet Application</h2>
                <p>
                  Complete the details below to submit your application.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="apply-form">

                <section className="apply-section">
                  <div className="apply-section-heading">
                    <span>01</span>
                    <div>
                      <h3>Application Details</h3>
                      <p>Tell us what kind of care you wish to provide.</p>
                    </div>
                  </div>

                  <div className="apply-field">
                    <label>Application Type</label>
                    <select
                      name="applicationType"
                      value={formData.applicationType}
                      onChange={handleChange}
                    >
                      <option value="Adoption">Adoption</option>
                      <option value="Foster">Foster</option>
                    </select>
                  </div>

                  <div className="apply-field">
                    <label>Why do you want to adopt or foster?</label>
                    <textarea
                      name="reason"
                      placeholder="Tell us about your motivation and how you plan to care for the animal..."
                      value={formData.reason}
                      onChange={handleChange}
                      required
                      rows="4"
                    />
                  </div>
                </section>

                <section className="apply-section">
                  <div className="apply-section-heading">
                    <span>02</span>
                    <div>
                      <h3>Contact Information</h3>
                      <p>Provide your details so we can reach you.</p>
                    </div>
                  </div>

                  <div className="apply-field">
                    <label>Contact Number</label>
                    <input
                      type="tel"
                      name="contactNumber"
                      placeholder="Enter your phone number"
                      value={formData.contactNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="apply-field">
                    <label>Residential Address</label>
                    <textarea
                      name="address"
                      placeholder="Enter your complete residential address"
                      value={formData.address}
                      onChange={handleChange}
                      required
                      rows="3"
                    />
                  </div>
                </section>

                {message && (
                  <div className="apply-error">{message}</div>
                )}

                <div className="apply-actions">
                  <button
                    type="button"
                    className="apply-cancel"
                    onClick={() => navigate(-1)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="apply-submit"
                    disabled={loading}
                  >
                    {loading ? "Submitting..." : "Submit Application"}
                    {!loading && <span> →</span>}
                  </button>
                </div>

                <p className="apply-note">
                  Your application will be reviewed by the shelter.
                </p>

              </form>
            </div>
          </main>

        </div>
      </div>
    </>
  );
}

export default Apply;
