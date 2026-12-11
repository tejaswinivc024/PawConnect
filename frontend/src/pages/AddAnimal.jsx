import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeftIcon } from "../components/Icons";
import api, { getApiErrorMessage } from "../api/axios";
import "./AddAnimal.css";

function AddAnimal() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    species: "Dog",
    breed: "",
    age: "",
    gender: "Male",
    healthStatus: "Vaccinated & Healthy",
    description: "",
    location: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });
      if (image) data.append("image", image);

      await api.post("/animals", data);
      navigate("/shelter-dashboard");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to add animal."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ed-page">
      <Navbar />

      <header className="ed-page-header">
        <div className="ed-wrap ed-page-header-row">
          <div>
            <span className="ed-eyebrow">SHELTER PORTAL</span>
            <h1 className="ed-page-title">Publish Animal Listing</h1>
            <p className="ed-page-lead">
              Add a new pet to your shelter&apos;s adoption and foster directory.
            </p>
          </div>
          <Link to="/shelter-dashboard" className="ed-btn ed-btn-outline">
            <ArrowLeftIcon size={15} />
            <span>Back to Shelter Portal</span>
          </Link>
        </div>
      </header>

      <main className="ed-main ed-wrap">
        <div className="aa-layout">
          <aside className="aa-aside">
            <span className="ed-eyebrow" style={{ color: "var(--pc-gold)" }}>
              LISTING GUIDE
            </span>
            <h2 className="ed-serif" style={{ color: "var(--pc-warm-white)", fontSize: 26, marginBottom: 12 }}>
              Every detail helps the right family find them.
            </h2>
            <p style={{ color: "#dfd0c5", fontSize: 13.5, marginBottom: 24 }}>
              Clear descriptions and well-lit photographs significantly improve
              adoption inquiries.
            </p>

            <div className="aa-guide-item">
              <span>01</span>
              <div>
                <strong>Accurate Profile</strong>
                <p>Specify species, breed, age, and city accurately.</p>
              </div>
            </div>
            <div className="aa-guide-item">
              <span>02</span>
              <div>
                <strong>Personality Notes</strong>
                <p>Mention temperament, energy level, and home compatibility.</p>
              </div>
            </div>
          </aside>

          <form className="ed-surface" style={{ padding: 34 }} onSubmit={handleSubmit}>
            {error && <div className="ed-alert ed-alert-error">{error}</div>}

            <div className="aa-section">
              <span className="ed-eyebrow">01 · BASIC INFORMATION</span>
              <div className="aa-grid">
                <div className="ed-field">
                  <label>Animal Name *</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter animal name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ed-field">
                  <label>Species *</label>
                  <select
                    name="species"
                    value={formData.species}
                    onChange={handleChange}
                    required
                  >
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Rabbit">Rabbit</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="ed-field">
                  <label>Breed</label>
                  <input
                    type="text"
                    name="breed"
                    placeholder="Enter breed"
                    value={formData.breed}
                    onChange={handleChange}
                  />
                </div>

                <div className="ed-field">
                  <label>Age (Years) *</label>
                  <input
                    type="number"
                    name="age"
                    placeholder="0"
                    min="0"
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ed-field">
                  <label>Gender *</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="ed-field">
                  <label>Location *</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="City or area"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ed-field" style={{ gridColumn: "1 / -1" }}>
                  <label>Health Status</label>
                  <input
                    type="text"
                    name="healthStatus"
                    placeholder="e.g., Vaccinated, Spayed/Neutered & Dewormed"
                    value={formData.healthStatus}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="aa-section">
              <span className="ed-eyebrow">02 · BIOGRAPHY &amp; CARE</span>
              <div className="ed-field">
                <label>Description *</label>
                <textarea
                  name="description"
                  placeholder="Describe temperament, health notes, and ideal home..."
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div>
              <span className="ed-eyebrow">03 · PHOTOGRAPH</span>
              <div className="aa-upload">
                <input
                  type="file"
                  id="animal-image"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                <label htmlFor="animal-image" className="aa-upload-label">
                  <strong>{image ? "Change photograph" : "Select animal photograph"}</strong>
                  <span>JPG, PNG or WebP · Max 5 MB</span>
                </label>

                {preview && (
                  <div style={{ marginTop: 16 }}>
                    <img
                      src={preview}
                      alt="Animal preview"
                      style={{
                        width: 180,
                        height: 140,
                        objectFit: "cover",
                        borderRadius: 8,
                        border: "1px solid var(--pc-border)",
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 26 }}>
              <Link to="/shelter-dashboard" className="ed-btn ed-btn-outline">
                Cancel
              </Link>
              <button
                type="submit"
                className="ed-btn ed-btn-primary"
                disabled={loading}
              >
                {loading ? "Publishing..." : "Create Listing"}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AddAnimal;
