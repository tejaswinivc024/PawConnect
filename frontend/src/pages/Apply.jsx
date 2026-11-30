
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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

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
    }
  };

  return (
    <div>
      <h1>Apply for a Pet 🐾</h1>

      <form onSubmit={handleSubmit}>
        <label>Application Type</label>
        <select
          name="applicationType"
          value={formData.applicationType}
          onChange={handleChange}
        >
          <option value="Adoption">Adoption</option>
          <option value="Foster">Foster</option>
        </select>

        <textarea
          name="reason"
          placeholder="Why do you want to adopt or foster this animal?"
          value={formData.reason}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="contactNumber"
          placeholder="Contact Number"
          value={formData.contactNumber}
          onChange={handleChange}
          required
        />

        <textarea
          name="address"
          placeholder="Your Address"
          value={formData.address}
          onChange={handleChange}
          required
        />

        <button type="submit">Submit Application</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default Apply;
