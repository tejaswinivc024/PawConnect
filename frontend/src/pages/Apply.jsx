import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeftIcon } from "../components/Icons";
import api, { getApiErrorMessage, getImageUrl } from "../api/axios";

function Apply() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [animal, setAnimal] = useState(null);
  const [formData, setFormData] = useState({
    applicationType: "Adoption",
    reason: "",
    contactNumber: "",
    address: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/animals/${id}`)
      .then(({ data }) => {
        if (active) setAnimal(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [id]);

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
      await api.post("/applications", {
        animal: id,
        ...formData,
      });
      navigate("/dashboard");
    } catch (error) {
      setMessage(getApiErrorMessage(error, "Application submission failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .ap-layout {
          display: grid;
          grid-template-columns: 0.82fr 1.38fr;
          gap: 32px;
          align-items: start;
          padding: 34px 0 72px;
        }

        .ap-aside {
          background: var(--pc-brown);
          color: var(--pc-warm-white);
          border-radius: 10px;
          padding: 28px;
        }

        .ap-section {
          padding-bottom: 24px;
          margin-bottom: 24px;
          border-bottom: 1px solid var(--pc-border-subtle);
        }

        @media (max-width: 900px) {
          .ap-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header className="ed-page-header">
        <div className="ed-wrap ed-page-header-row">
          <div>
            <span className="ed-eyebrow">APPLICATION DOSSIER</span>
            <h1 className="ed-page-title">
              Apply for {animal?.name || "Adoption or Foster"}
            </h1>
            <p className="ed-page-lead">
              Share your living environment and contact information so the
              shelter can review your application.
            </p>
          </div>
          <Link to={`/animals/${id}`} className="ed-btn ed-btn-outline">
            <ArrowLeftIcon size={15} />
            <span>Back to Pet Profile</span>
          </Link>
        </div>
      </header>

      <main className="ed-main ed-wrap">
        <div className="ap-layout">
          <aside className="ap-aside">
            {animal && (
              <div style={{ marginBottom: 22 }}>
                {animal.image && (
                  <img
                    src={getImageUrl(animal.image)}
                    alt={animal.name}
                    style={{
                      width: "100%",
                      height: 220,
                      objectFit: "cover",
                      borderRadius: 8,
                      marginBottom: 14,
                    }}
                  />
                )}
                <h2 className="ed-serif" style={{ color: "var(--pc-warm-white)", margin: "0 0 4px", fontSize: 24 }}>
                  {animal.name}
                </h2>
                <p style={{ color: "var(--pc-beige)", margin: 0, fontSize: 13 }}>
                  {animal.species} · {animal.breed || "Mixed Breed"} · {animal.location}
                </p>
              </div>
            )}

            <span className="ed-eyebrow" style={{ color: "var(--pc-gold)" }}>
              REVIEW PROCESS
            </span>
            <ul
              style={{
                paddingLeft: 18,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                fontSize: 13.5,
                color: "#e2d3c7",
              }}
            >
              <li>Choose permanent adoption or temporary foster support.</li>
              <li>Provide accurate phone and residential address details.</li>
              <li>Follow approval updates directly from your dashboard.</li>
            </ul>
          </aside>

          <form className="ed-surface" style={{ padding: 34 }} onSubmit={handleSubmit}>
            {message && <div className="ed-alert ed-alert-error">{message}</div>}

            <div className="ap-section">
              <span className="ed-eyebrow">01 · CARE COMMITMENT</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="ed-field">
                  <label htmlFor="app-type">Application Type *</label>
                  <select
                    id="app-type"
                    name="applicationType"
                    value={formData.applicationType}
                    onChange={handleChange}
                  >
                    <option value="Adoption">Adoption</option>
                    <option value="Foster">Foster</option>
                  </select>
                </div>

                <div className="ed-field">
                  <label htmlFor="app-reason">Why do you want to adopt or foster? *</label>
                  <textarea
                    id="app-reason"
                    name="reason"
                    rows={4}
                    placeholder="Describe your home environment, daily schedule, and experience with pets..."
                    value={formData.reason}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <span className="ed-eyebrow">02 · CONTACT &amp; RESIDENCE</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="ed-field">
                  <label htmlFor="app-phone">Contact Number *</label>
                  <input
                    id="app-phone"
                    type="tel"
                    name="contactNumber"
                    placeholder="Enter your phone number"
                    value={formData.contactNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ed-field">
                  <label htmlFor="app-address">Residential Address *</label>
                  <textarea
                    id="app-address"
                    name="address"
                    rows={3}
                    placeholder="Enter your complete residential address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 26 }}>
              <button
                type="button"
                className="ed-btn ed-btn-outline"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ed-btn ed-btn-primary"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Apply;
