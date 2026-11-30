
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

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
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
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

      if (image) {
        data.append("image", image);
      }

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
      <style>{`
        * {
          box-sizing: border-box;
        }

        .add-animal-page {
          min-height: 100vh;
          background: #fff9f2;
          padding: 35px 20px 60px;
          font-family: Arial, sans-serif;
          color: #3e3028;
        }

        .add-animal-container {
          max-width: 1000px;
          margin: auto;
        }

        .add-animal-top {
          margin-bottom: 20px;
        }

        .add-animal-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #795548;
          background: #f5e6d8;
          border: 1px solid #ead9cb;
          padding: 9px 15px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: 0.2s;
        }

        .add-animal-back:hover {
          background: #ead9cb;
        }

        .add-animal-heading {
          margin-bottom: 25px;
        }

        .add-animal-heading h1 {
          font-size: 30px;
          margin: 0 0 9px;
          color: #3e3028;
        }

        .add-animal-heading p {
          color: #81736b;
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
        }

        .add-animal-card {
          background: #ffffff;
          border: 1px solid #eee2d8;
          border-radius: 18px;
          padding: 32px;
          box-shadow: 0 8px 25px rgba(62, 48, 40, 0.06);
        }

        .add-animal-section-title {
          font-size: 18px;
          margin: 0 0 22px;
          padding-bottom: 13px;
          border-bottom: 1px solid #eee5de;
          color: #594237;
        }

        .add-animal-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .add-animal-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-bottom: 20px;
        }

        .add-animal-field.full {
          grid-column: 1 / -1;
        }

        .add-animal-field label {
          font-size: 13px;
          font-weight: 600;
          color: #594237;
        }

        .add-animal-field input,
        .add-animal-field select,
        .add-animal-field textarea {
          width: 100%;
          padding: 13px 14px;
          border: 1px solid #e5d8ce;
          border-radius: 9px;
          background: #fffdfb;
          color: #3e3028;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          transition: 0.2s;
        }

        .add-animal-field input:focus,
        .add-animal-field select:focus,
        .add-animal-field textarea:focus {
          border-color: #9b7561;
          box-shadow: 0 0 0 3px rgba(121, 85, 72, 0.09);
        }

        .add-animal-field textarea {
          min-height: 115px;
          resize: vertical;
        }

        .add-animal-upload {
          border: 2px dashed #d8c4b5;
          background: #fffaf6;
          border-radius: 12px;
          padding: 25px;
          text-align: center;
        }

        .add-animal-upload input {
          max-width: 100%;
          border: none;
          background: transparent;
          padding: 10px;
        }

        .add-animal-upload p {
          color: #81736b;
          font-size: 12px;
          margin: 8px 0 0;
        }

        .add-animal-preview {
          margin-top: 18px;
          display: flex;
          justify-content: center;
        }

        .add-animal-preview img {
          width: 100%;
          max-width: 340px;
          height: 230px;
          object-fit: contain;
          background: #f5e6d8;
          border-radius: 10px;
          padding: 6px;
        }

        .add-animal-error {
          background: #fff0ed;
          color: #b33a2b;
          border: 1px solid #f0c7bf;
          padding: 12px 15px;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 20px;
        }

        .add-animal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 12px;
          padding-top: 22px;
          border-top: 1px solid #eee5de;
        }

        .add-animal-cancel,
        .add-animal-submit {
          padding: 13px 24px;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          font-family: inherit;
        }

        .add-animal-cancel {
          background: #f5e6d8;
          color: #694c3d;
          border: 1px solid #ead9cb;
        }

        .add-animal-submit {
          background: #795548;
          color: white;
          border: none;
          min-width: 145px;
        }

        .add-animal-submit:hover {
          background: #5f4035;
        }

        .add-animal-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        @media (max-width: 650px) {
          .add-animal-page {
            padding: 25px 14px 40px;
          }

          .add-animal-card {
            padding: 22px 17px;
          }

          .add-animal-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .add-animal-heading h1 {
            font-size: 25px;
          }

          .add-animal-actions {
            flex-direction: column-reverse;
          }

          .add-animal-cancel,
          .add-animal-submit {
            text-align: center;
            width: 100%;
          }
        }
      `}</style>

      <div className="add-animal-container">
        <div className="add-animal-top">
          <Link to="/shelter-dashboard" className="add-animal-back">
            <span>←</span> Dashboard
          </Link>
        </div>

        <div className="add-animal-heading">
          <h1>Add a New Animal</h1>
          <p>
            Create an animal listing and help them find a loving home.
          </p>
        </div>

        <form className="add-animal-card" onSubmit={handleSubmit}>
          <h2 className="add-animal-section-title">
            Animal Information
          </h2>

          {error && (
            <div className="add-animal-error">{error}</div>
          )}

          <div className="add-animal-grid">
            <div className="add-animal-field">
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

            <div className="add-animal-field">
              <label>Species *</label>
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

            <div className="add-animal-field">
              <label>Breed</label>
              <input
                type="text"
                name="breed"
                placeholder="Enter breed"
                value={formData.breed}
                onChange={handleChange}
              />
            </div>

            <div className="add-animal-field">
              <label>Age (in years) *</label>
              <input
                type="number"
                name="age"
                min="0"
                placeholder="Enter age"
                value={formData.age}
                onChange={handleChange}
                required
              />
            </div>

            <div className="add-animal-field">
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

            <div className="add-animal-field">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                placeholder="Enter animal location"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="add-animal-field full">
              <label>Description *</label>
              <textarea
                name="description"
                placeholder="Write about the animal, its personality and needs..."
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <h2 className="add-animal-section-title">
            Animal Photograph
          </h2>

          <div className="add-animal-upload">
            <div className="add-animal-field">
              <label>Upload Animal Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>

            <p>Supported image files · Maximum size 5 MB</p>

            {preview && (
              <div className="add-animal-preview">
                <img src={preview} alt="Animal preview" />
              </div>
            )}
          </div>

          <div className="add-animal-actions">
            <Link
              to="/shelter-dashboard"
              className="add-animal-cancel"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="add-animal-submit"
              disabled={loading}
            >
              {loading ? "Adding Animal..." : "Add Animal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddAnimal;
