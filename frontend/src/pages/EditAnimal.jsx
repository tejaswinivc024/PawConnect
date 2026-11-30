
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

function EditAnimal() {
  const { id } = useParams();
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    let objectUrl = "";

    const fetchAnimal = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/animals/my-animals",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const animals = await response.json();

        if (!response.ok) {
          throw new Error("Unable to fetch animal details.");
        }

        const animal = animals.find((item) => item._id === id);

        if (!animal) {
          throw new Error("Animal not found.");
        }

        setFormData({
          name: animal.name || "",
          species: animal.species || "Dog",
          breed: animal.breed || "",
          age: animal.age ?? "",
          gender: animal.gender || "Male",
          description: animal.description || "",
          location: animal.location || "",
        });

        if (animal.image) {
          setPreview(`http://localhost:5000/${animal.image}`);
        }
      } catch (err) {
        alert(err.message);
        navigate("/shelter-dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchAnimal();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, token, navigate]);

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

      const response = await fetch(
        `http://localhost:5000/api/animals/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: data,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update animal.");
      }

      alert("Animal details updated successfully!");
      navigate("/shelter-dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-loading">
        <p>Loading animal details...</p>
        <style>{`
          .edit-loading {
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            background: #fff9f2;
            color: #795548;
            font-family: Arial, sans-serif;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="edit-animal-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .edit-animal-page {
          min-height: 100vh;
          background: #fff9f2;
          padding: 35px 20px 60px;
          font-family: Arial, sans-serif;
          color: #3e3028;
        }

        .edit-animal-container {
          max-width: 1000px;
          margin: auto;
        }

        .edit-animal-top {
          margin-bottom: 20px;
        }

        .edit-animal-back {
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

        .edit-animal-back:hover {
          background: #ead9cb;
        }

        .edit-animal-heading {
          margin-bottom: 25px;
        }

        .edit-animal-heading h1 {
          font-size: 30px;
          margin: 0 0 9px;
          color: #3e3028;
        }

        .edit-animal-heading p {
          color: #81736b;
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
        }

        .edit-animal-card {
          background: #ffffff;
          border: 1px solid #eee2d8;
          border-radius: 18px;
          padding: 32px;
          box-shadow: 0 8px 25px rgba(62, 48, 40, 0.06);
        }

        .edit-section-title {
          font-size: 18px;
          margin: 0 0 22px;
          padding-bottom: 13px;
          border-bottom: 1px solid #eee5de;
          color: #594237;
        }

        .edit-animal-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px;
        }

        .edit-animal-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-bottom: 20px;
        }

        .edit-animal-field.full {
          grid-column: 1 / -1;
        }

        .edit-animal-field label {
          font-size: 13px;
          font-weight: 600;
          color: #594237;
        }

        .edit-animal-field input,
        .edit-animal-field select,
        .edit-animal-field textarea {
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

        .edit-animal-field input:focus,
        .edit-animal-field select:focus,
        .edit-animal-field textarea:focus {
          border-color: #9b7561;
          box-shadow: 0 0 0 3px rgba(121, 85, 72, 0.09);
        }

        .edit-animal-field textarea {
          min-height: 115px;
          resize: vertical;
        }

        .edit-image-upload {
          border: 2px dashed #d8c4b5;
          background: #fffaf6;
          border-radius: 12px;
          padding: 25px;
          text-align: center;
        }

        .edit-image-upload input {
          max-width: 100%;
          border: none;
          background: transparent;
          padding: 10px;
        }

        .edit-image-upload p {
          color: #81736b;
          font-size: 12px;
          margin: 8px 0 0;
          line-height: 1.6;
        }

        .edit-image-preview {
          margin-top: 18px;
          display: flex;
          justify-content: center;
        }

        .edit-image-preview img {
          width: 100%;
          max-width: 340px;
          height: 230px;
          object-fit: contain;
          background: #f5e6d8;
          border-radius: 10px;
          padding: 6px;
        }

        .edit-animal-error {
          background: #fff0ed;
          color: #b33a2b;
          border: 1px solid #f0c7bf;
          padding: 12px 15px;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 20px;
        }

        .edit-animal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 25px;
          padding-top: 22px;
          border-top: 1px solid #eee5de;
        }

        .edit-cancel,
        .edit-save {
          padding: 13px 24px;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          font-family: inherit;
        }

        .edit-cancel {
          background: #f5e6d8;
          color: #694c3d;
          border: 1px solid #ead9cb;
        }

        .edit-save {
          background: #795548;
          color: white;
          border: none;
          min-width: 145px;
        }

        .edit-save:hover {
          background: #5f4035;
        }

        .edit-save:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        @media (max-width: 650px) {
          .edit-animal-page {
            padding: 25px 14px 40px;
          }

          .edit-animal-card {
            padding: 22px 17px;
          }

          .edit-animal-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .edit-animal-heading h1 {
            font-size: 25px;
          }

          .edit-animal-actions {
            flex-direction: column-reverse;
          }

          .edit-cancel,
          .edit-save {
            text-align: center;
            width: 100%;
          }
        }
      `}</style>

      <div className="edit-animal-container">
        <div className="edit-animal-top">
          <Link
            to="/shelter-dashboard"
            className="edit-animal-back"
          >
            <span>←</span> Dashboard
          </Link>
        </div>

        <div className="edit-animal-heading">
          <h1>Edit Animal Details</h1>
          <p>
            Update the animal's information and photograph.
          </p>
        </div>

        <form className="edit-animal-card" onSubmit={handleSubmit}>
          <h2 className="edit-section-title">
            Animal Information
          </h2>

          {error && (
            <div className="edit-animal-error">{error}</div>
          )}

          <div className="edit-animal-grid">
            <div className="edit-animal-field">
              <label>Animal Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter animal name"
                required
              />
            </div>

            <div className="edit-animal-field">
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

            <div className="edit-animal-field">
              <label>Breed *</label>
              <input
                name="breed"
                value={formData.breed}
                onChange={handleChange}
                placeholder="Enter breed"
                required
              />
            </div>

            <div className="edit-animal-field">
              <label>Age (in years) *</label>
              <input
                type="number"
                name="age"
                min="0"
                value={formData.age}
                onChange={handleChange}
                placeholder="Enter age"
                required
              />
            </div>

            <div className="edit-animal-field">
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

            <div className="edit-animal-field">
              <label>Location *</label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter animal location"
                required
              />
            </div>

            <div className="edit-animal-field full">
              <label>Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write about the animal, its personality and needs..."
                required
              />
            </div>
          </div>

          <h2 className="edit-section-title">
            Animal Photograph
          </h2>

          <div className="edit-image-upload">
            <div className="edit-animal-field">
              <label>Update Animal Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>

            <p>
              Select a new photo to replace the existing one.
              Leave empty to keep the current photo. Maximum size: 5 MB.
            </p>

            {preview && (
              <div className="edit-image-preview">
                <img src={preview} alt="Animal preview" />
              </div>
            )}
          </div>

          <div className="edit-animal-actions">
            <button
              type="button"
              className="edit-cancel"
              onClick={() => navigate("/shelter-dashboard")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="edit-save"
              disabled={saving}
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditAnimal;
