
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./AddAnimal.css";

function AddAnimal() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    species: "Dog",
    breed: "",
    age: "",
    gender: "Male",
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

      const response = await fetch(
        "http://localhost:5000/api/animals",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: data,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add animal.");
      }

      alert("Animal added successfully!");
      navigate("/shelter-dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-animal-page">
      <div className="add-animal-layout">

        {/* LEFT INFORMATION PANEL */}
        <aside className="add-animal-sidebar">
          <Link to="/shelter-dashboard" className="add-animal-back">
            <span>←</span> Back to Dashboard
          </Link>

          <div className="sidebar-content">
            <span className="sidebar-label">PAWCONNECT / SHELTER PORTAL</span>

            <h1>
              Every animal
              <br />
              deserves a
              <br />
              <span>loving home.</span>
            </h1>

            <p>
              Create a thoughtful listing and help your animals
              connect with people who are ready to welcome them
              into their families.
            </p>

            <div className="sidebar-divider"></div>

            <div className="sidebar-note">
              <span className="note-number">01</span>
              <div>
                <h3>Share their story</h3>
                <p>Tell adopters what makes each animal special.</p>
              </div>
            </div>

            <div className="sidebar-note">
              <span className="note-number">02</span>
              <div>
                <h3>Find the right match</h3>
                <p>Provide clear details to help adopters decide.</p>
              </div>
            </div>
          </div>

          <div className="sidebar-footer">
            PAWCONNECT <span>•</span> A BETTER WAY TO FIND A HOME
          </div>
        </aside>

        {/* RIGHT FORM SECTION */}
        <main className="add-animal-main">
          <div className="add-animal-form-container">

            <div className="form-heading">
              <div>
                <span className="form-eyebrow">NEW LISTING</span>
                <h2>Add an Animal</h2>
                <p>Enter the details below to create a new adoption listing.</p>
              </div>
            </div>

            {error && <div className="add-animal-error">{error}</div>}

            <form onSubmit={handleSubmit}>

              <div className="form-section">
                <div className="section-heading">
                  <span>01</span>
                  <div>
                    <h3>Basic Information</h3>
                    <p>Tell us about the animal.</p>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label>Animal Name <span>*</span></label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter animal name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Species <span>*</span></label>
                    <select
                      name="species"
                      value={formData.species}
                      onChange={handleChange}
                      required
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Breed</label>
                    <input
                      type="text"
                      name="breed"
                      placeholder="Enter breed"
                      value={formData.breed}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Age (in years) <span>*</span></label>
                    <input
                      type="number"
                      name="age"
                      placeholder="Enter age"
                      min="0"
                      value={formData.age}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Gender <span>*</span></label>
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

                  <div className="form-group">
                    <label>Location <span>*</span></label>
                    <input
                      type="text"
                      name="location"
                      placeholder="City or area"
                      value={formData.location}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-section description-section">
                <div className="section-heading">
                  <span>02</span>
                  <div>
                    <h3>About the Animal</h3>
                    <p>Help potential adopters get to know them.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label>Description <span>*</span></label>
                  <textarea
                    name="description"
                    placeholder="Describe the animal's personality, behaviour and any other important details..."
                    rows="4"
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-section image-section">
                <div className="section-heading">
                  <span>03</span>
                  <div>
                    <h3>Animal Photograph</h3>
                    <p>Add a photograph to complete the listing.</p>
                  </div>
                </div>

                <div className="upload-area">
                  <input
                    type="file"
                    id="animal-image"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                  <label htmlFor="animal-image" className="upload-label">
                    <span className="upload-icon">+</span>
                    <span className="upload-title">
                      {image ? "Change photograph" : "Choose a photograph"}
                    </span>
                    <span className="upload-subtitle">
                      JPG, PNG or other image formats · Max 5 MB
                    </span>
                  </label>

                  {preview && (
                    <div className="image-preview">
                      <img src={preview} alt="Animal preview" />
                      <span>Image selected</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="form-actions">
                <Link
                  to="/shelter-dashboard"
                  className="cancel-button"
                >
                  Cancel
                </Link>

                <button type="submit" disabled={loading}>
                  {loading ? "Creating Listing..." : "Create Listing"}
                  {!loading && <span>→</span>}
                </button>
              </div>

            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AddAnimal;
