import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeftIcon } from "../components/Icons";
import api, { getApiErrorMessage, getImageUrl } from "../api/axios";

function EditAnimal() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    species: "Dog",
    breed: "",
    age: "",
    gender: "Male",
    healthStatus: "",
    description: "",
    location: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/animals/my-animals")
      .then(({ data: animals }) => {
        if (!active) return;
        const animal = (animals || []).find((item) => item._id === id);
        if (!animal) {
          throw new Error("Animal not found.");
        }

        setFormData({
          name: animal.name || "",
          species: animal.species || "Dog",
          breed: animal.breed || "",
          age: animal.age ?? "",
          gender: animal.gender || "Male",
          healthStatus: animal.healthStatus || "Vaccinated & Healthy",
          description: animal.description || "",
          location: animal.location || "",
        });

        if (animal.image) {
          setPreview(getImageUrl(animal.image));
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to fetch animal details."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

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

  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];
    if (!selectedImage) return;

    if (!selectedImage.type.startsWith("image/")) {
      setError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.breed.trim() ||
      !formData.description.trim() ||
      !formData.location.trim() ||
      formData.age === "" ||
      Number(formData.age) < 0
    ) {
      setError("Please fill in all fields correctly.");
      return;
    }

    setSaving(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });
      if (image) {
        data.append("image", image);
      }

      await api.put(`/animals/${id}`, data);
      navigate("/shelter-dashboard");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update animal."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .ea-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }
        .ea-full {
          grid-column: 1 / -1;
        }
        @media (max-width: 640px) {
          .ea-grid {
            grid-template-columns: 1fr;
          }
          .ea-full {
            grid-column: auto;
          }
        }
      `}</style>

      <header className="ed-page-header">
        <div className="ed-wrap ed-page-header-row">
          <div>
            <span className="ed-eyebrow">SHELTER PORTAL</span>
            <h1 className="ed-page-title">Edit Animal Details</h1>
            <p className="ed-page-lead">
              Update listing information and photograph for this companion.
            </p>
          </div>
          <Link to="/shelter-dashboard" className="ed-btn ed-btn-outline">
            <ArrowLeftIcon size={15} />
            <span>Back to Shelter Portal</span>
          </Link>
        </div>
      </header>

      <main className="ed-main ed-wrap" style={{ paddingTop: 32, paddingBottom: 72 }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          {loading ? (
            <div className="ed-empty">Loading animal details...</div>
          ) : (
            <form className="ed-surface" style={{ padding: 34 }} onSubmit={handleSubmit}>
              <span className="ed-eyebrow">ANIMAL RECORD</span>
              <h2 className="ed-serif" style={{ fontSize: 26, margin: "0 0 22px", paddingBottom: 14, borderBottom: "1px solid var(--pc-border)" }}>
                Profile &amp; Photograph
              </h2>

              {error && <div className="ed-alert ed-alert-error">{error}</div>}

              <div className="ea-grid">
                <div className="ed-field">
                  <label>Animal Name *</label>
                  <input
                    name="name"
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
                  <label>Breed *</label>
                  <input
                    name="breed"
                    value={formData.breed}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ed-field">
                  <label>Age (Years) *</label>
                  <input
                    type="number"
                    name="age"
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
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ed-field ea-full">
                  <label>Health Status</label>
                  <input
                    name="healthStatus"
                    value={formData.healthStatus}
                    onChange={handleChange}
                    placeholder="e.g., Vaccinated, Microchipped & Healthy"
                  />
                </div>

                <div className="ed-field ea-full">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    rows={4}
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="ed-field ea-full">
                  <label>Update Photograph (Max 5 MB)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  {preview && (
                    <div style={{ marginTop: 12 }}>
                      <img
                        src={preview}
                        alt="Animal preview"
                        style={{
                          width: 220,
                          height: 165,
                          objectFit: "cover",
                          borderRadius: 8,
                          border: "1px solid var(--pc-border)",
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 12,
                  marginTop: 26,
                  paddingTop: 20,
                  borderTop: "1px solid var(--pc-border-subtle)",
                }}
              >
                <button
                  type="button"
                  className="ed-btn ed-btn-outline"
                  onClick={() => navigate("/shelter-dashboard")}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ed-btn ed-btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default EditAnimal;
