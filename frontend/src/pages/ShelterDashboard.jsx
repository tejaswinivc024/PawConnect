
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function ShelterDashboard() {
  const [animals, setAnimals] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [animalResponse, applicationResponse] = await Promise.all([
        fetch("http://localhost:5000/api/animals/my-animals", { headers }),
        fetch("http://localhost:5000/api/applications/shelter-applications", {
          headers,
        }),
      ]);

      if (!animalResponse.ok || !applicationResponse.ok) {
        throw new Error("Unable to fetch shelter data");
      }

      const animalData = await animalResponse.json();
      const applicationData = await applicationResponse.json();

      setAnimals(animalData);
      setApplications(applicationData);
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    alert("Logged out successfully!");
    navigate("/login");
  };

  const deleteAnimal = async (id) => {
    if (!window.confirm("Are you sure you want to delete this animal?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/animals/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete animal");
      }

      alert("Animal deleted successfully!");
      fetchData();
    } catch (error) {
      alert(error.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/applications/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update application");
      }

      alert(data.message);
      fetchData();
    } catch (error) {
      alert(error.message);
    }
  };

  const pendingCount = applications.filter(
    (application) => application.status === "Pending"
  ).length;

  const approvedCount = applications.filter(
    (application) => application.status === "Approved"
  ).length;

  const availableCount = animals.filter(
    (animal) => animal.status === "Available"
  ).length;

  const getStatusClass = (status) => {
    if (status === "Approved") return "status-approved";
    if (status === "Rejected") return "status-rejected";
    return "status-pending";
  };

  if (loading) {
    return (
      <div className="shelter-loading">
        <div className="loading-spinner"></div>
        <p>Loading your shelter dashboard...</p>
        <style>{`
          .shelter-loading {
            min-height: 70vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 15px;
            color: #795548;
            background: #fffaf5;
            font-family: inherit;
          }
          .loading-spinner {
            width: 38px;
            height: 38px;
            border: 4px solid #eadbd0;
            border-top-color: #795548;
            border-radius: 50%;
            animation: shelter-spin 0.8s linear infinite;
          }
          @keyframes shelter-spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="shelter-dashboard">
      <style>{`
        .shelter-dashboard {
          min-height: 100vh;
          background: #fffaf5;
          padding: 35px 5%;
          color: #3e3028;
          font-family: inherit;
        }

        .shelter-dashboard * {
          box-sizing: border-box;
        }

        .shelter-container {
          max-width: 1250px;
          margin: auto;
        }

        .shelter-hero {
          background: linear-gradient(120deg, #795548, #4d382e);
          padding: 38px 42px;
          border-radius: 18px;
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 25px;
          flex-wrap: wrap;
          box-shadow: 0 8px 24px rgba(74, 49, 35, 0.12);
        }

        .shelter-hero .welcome-label {
          color: #e9d4c3;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.7px;
        }

        .shelter-hero h1 {
          color: white;
          font-size: clamp(25px, 4vw, 36px);
          margin: 10px 0;
        }

        .shelter-hero p {
          color: #f0e3da;
          font-size: 14px;
          margin: 0;
          line-height: 1.7;
        }

        .shelter-actions {
          display: flex;
          gap: 11px;
          flex-wrap: wrap;
        }

        .shelter-actions a {
          text-decoration: none;
        }

        .shelter-btn {
          border: none;
          border-radius: 8px;
          padding: 12px 19px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          text-decoration: none;
        }

        .shelter-btn-light {
          background: white;
          color: #634638;
        }

        .shelter-btn-light:hover {
          background: #f3e6dc;
        }

        .shelter-btn-outline {
          border: 1px solid rgba(255,255,255,0.65);
          background: transparent;
          color: white;
        }

        .shelter-btn-outline:hover {
          background: rgba(255,255,255,0.12);
        }

        .shelter-btn-brown {
          background: #795548;
          color: white;
        }

        .shelter-btn-brown:hover {
          background: #5e4035;
        }

        .shelter-btn-danger {
          background: #a9473e;
          color: white;
        }

        .shelter-btn-danger:hover {
          background: #87362f;
        }

        .shelter-btn-success {
          background: #477b59;
          color: white;
        }

        .shelter-btn-success:hover {
          background: #356344;
        }

        .shelter-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          margin: 28px 0 38px;
        }

        .shelter-stat {
          background: white;
          border: 1px solid #eee3da;
          border-radius: 13px;
          padding: 23px;
          box-shadow: 0 3px 12px rgba(70, 45, 30, 0.04);
        }

        .shelter-stat span {
          display: block;
          color: #8d7b70;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .shelter-stat strong {
          display: block;
          font-size: 30px;
          color: #503b30;
        }

        .shelter-section {
          margin-top: 38px;
        }

        .shelter-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 20px;
        }

        .shelter-section-heading h2 {
          font-size: 23px;
          margin: 0;
          color: #49352a;
        }

        .shelter-section-heading p {
          margin: 6px 0 0;
          color: #927f72;
          font-size: 13px;
        }

        .shelter-animal-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .shelter-animal-card {
          background: white;
          border: 1px solid #eee3da;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(70, 45, 30, 0.05);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .shelter-animal-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 9px 23px rgba(70, 45, 30, 0.09);
        }

        .shelter-animal-image {
          width: 100%;
          height: 215px;
          background: #f2e7dd;
          overflow: hidden;
        }

        .shelter-animal-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .shelter-image-placeholder {
          height: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          color: #a48c7b;
          font-size: 14px;
        }

        .shelter-animal-content {
          padding: 19px;
        }

        .shelter-animal-title {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 13px;
        }

        .shelter-animal-title h3 {
          font-size: 19px;
          margin: 0;
          color: #49352a;
        }

        .shelter-status {
          display: inline-block;
          border-radius: 30px;
          padding: 6px 11px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .status-available, .status-approved {
          background: #e4f2e7;
          color: #356b43;
        }

        .status-adopted {
          background: #e9e4f5;
          color: #65518a;
        }

        .status-fostered {
          background: #e4edf8;
          color: #42678c;
        }

        .status-pending {
          background: #fff1d6;
          color: #946719;
        }

        .status-rejected {
          background: #fbe5e2;
          color: #a33e35;
        }

        .shelter-animal-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 17px;
        }

        .shelter-detail {
          color: #817166;
          font-size: 13px;
          line-height: 1.5;
        }

        .shelter-detail strong {
          display: block;
          color: #574337;
          font-size: 12px;
          margin-bottom: 2px;
        }

        .shelter-animal-location {
          border-top: 1px solid #f0e8e1;
          padding-top: 12px;
          margin: 0 0 16px;
          font-size: 13px;
          color: #827166;
        }

        .shelter-card-actions {
          display: flex;
          gap: 9px;
        }

        .shelter-card-actions .shelter-btn {
          flex: 1;
          padding: 10px;
        }

        .shelter-application-list {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .shelter-application-card {
          background: white;
          border: 1px solid #eee3da;
          border-radius: 13px;
          padding: 23px;
          box-shadow: 0 3px 12px rgba(70, 45, 30, 0.04);
        }

        .shelter-application-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
          flex-wrap: wrap;
          padding-bottom: 16px;
          border-bottom: 1px solid #f0e8e1;
        }

        .shelter-application-top h3 {
          margin: 0 0 6px;
          color: #49352a;
          font-size: 19px;
        }

        .shelter-application-top p {
          color: #8b786c;
          margin: 0;
          font-size: 13px;
        }

        .shelter-application-info {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          padding: 19px 0;
        }

        .shelter-info-item {
          font-size: 13px;
          color: #75655a;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .shelter-info-item strong {
          display: block;
          color: #503b30;
          font-size: 12px;
          margin-bottom: 3px;
        }

        .shelter-reason {
          background: #fffaf5;
          border-radius: 9px;
          padding: 14px;
          color: #75655a;
          font-size: 13px;
          line-height: 1.7;
          margin-bottom: 17px;
          overflow-wrap: anywhere;
        }

        .shelter-reason strong {
          display: block;
          color: #503b30;
          margin-bottom: 5px;
        }

        .shelter-application-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .shelter-empty {
          background: white;
          border: 1px dashed #ddcabb;
          border-radius: 13px;
          text-align: center;
          padding: 40px 20px;
          color: #8d7b70;
        }

        .shelter-empty h3 {
          color: #503b30;
          margin: 0 0 9px;
          font-size: 18px;
        }

        .shelter-empty p {
          font-size: 13px;
          margin: 0 0 17px;
          line-height: 1.6;
        }

        @media (max-width: 950px) {
          .shelter-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .shelter-animal-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .shelter-dashboard {
            padding: 22px 15px;
          }

          .shelter-hero {
            padding: 28px 23px;
          }

          .shelter-actions {
            width: 100%;
          }

          .shelter-actions a,
          .shelter-actions button {
            flex: 1;
          }

          .shelter-stats {
            gap: 11px;
          }

          .shelter-stat {
            padding: 17px;
          }

          .shelter-stat strong {
            font-size: 25px;
          }

          .shelter-animal-grid {
            grid-template-columns: 1fr;
          }

          .shelter-application-info {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .shelter-application-card {
            padding: 17px;
          }

          .shelter-section-heading h2 {
            font-size: 20px;
          }
        }
      `}</style>

      <div className="shelter-container">
        <section className="shelter-hero">
          <div>
            <span className="welcome-label">SHELTER MANAGEMENT</span>
            <h1>Welcome, {user.name || "Shelter"}</h1>
            <p>
              Manage your animal listings, review applications and
              help more animals find loving homes.
            </p>
          </div>

          <div className="shelter-actions">
            <Link to="/profile">
              <button className="shelter-btn shelter-btn-outline">
                My Profile
              </button>
            </Link>

            <Link to="/add-animal">
              <button className="shelter-btn shelter-btn-light">
                + Add New Animal
              </button>
            </Link>

            <button
              className="shelter-btn shelter-btn-danger"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </section>

        <section className="shelter-stats">
          <div className="shelter-stat">
            <span>Total Animals</span>
            <strong>{animals.length}</strong>
          </div>

          <div className="shelter-stat">
            <span>Available Animals</span>
            <strong>{availableCount}</strong>
          </div>

          <div className="shelter-stat">
            <span>Total Applications</span>
            <strong>{applications.length}</strong>
          </div>

          <div className="shelter-stat">
            <span>Pending Applications</span>
            <strong>{pendingCount}</strong>
          </div>
        </section>

        <section className="shelter-section">
          <div className="shelter-section-heading">
            <div>
              <h2>My Animal Listings</h2>
              <p>View and manage the animals listed by your shelter.</p>
            </div>

            <Link to="/add-animal">
              <button className="shelter-btn shelter-btn-brown">
                + Add Animal
              </button>
            </Link>
          </div>

          {animals.length === 0 ? (
            <div className="shelter-empty">
              <h3>No Animals Listed Yet</h3>
              <p>
                Start by adding an animal to your shelter's listings.
              </p>
              <Link to="/add-animal">
                <button className="shelter-btn shelter-btn-brown">
                  Add Your First Animal
                </button>
              </Link>
            </div>
          ) : (
            <div className="shelter-animal-grid">
              {animals.map((animal) => (
                <div className="shelter-animal-card" key={animal._id}>
                  <div className="shelter-animal-image">
                    {animal.image ? (
                      <img
                        src={`http://localhost:5000/${animal.image}`}
                        alt={animal.name}
                      />
                    ) : (
                      <div className="shelter-image-placeholder">
                        No image available
                      </div>
                    )}
                  </div>

                  <div className="shelter-animal-content">
                    <div className="shelter-animal-title">
                      <h3>{animal.name}</h3>
                      <span
                        className={`shelter-status status-${(
                          animal.status || "available"
                        ).toLowerCase()}`}
                      >
                        {animal.status}
                      </span>
                    </div>

                    <div className="shelter-animal-details">
                      <div className="shelter-detail">
                        <strong>Species</strong>
                        {animal.species || "N/A"}
                      </div>

                      <div className="shelter-detail">
                        <strong>Breed</strong>
                        {animal.breed || "N/A"}
                      </div>

                      <div className="shelter-detail">
                        <strong>Age</strong>
                        {animal.age} years
                      </div>

                      <div className="shelter-detail">
                        <strong>Gender</strong>
                        {animal.gender || "N/A"}
                      </div>
                    </div>

                    <p className="shelter-animal-location">
                      Location: {animal.location || "N/A"}
                    </p>

                    {animal.status === "Available" && (
                      <div className="shelter-card-actions">
                        <Link to={`/edit-animal/${animal._id}`}>
                          <button className="shelter-btn shelter-btn-brown">
                            Edit
                          </button>
                        </Link>

                        <button
                          className="shelter-btn shelter-btn-danger"
                          onClick={() => deleteAnimal(animal._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="shelter-section">
          <div className="shelter-section-heading">
            <div>
              <h2>Applications Received</h2>
              <p>
                Review adoption and foster applications submitted
                for your animals.
              </p>
            </div>
            <span className="shelter-status status-pending">
              {pendingCount} Pending
            </span>
          </div>

          {applications.length === 0 ? (
            <div className="shelter-empty">
              <h3>No Applications Received</h3>
              <p>
                Applications will appear here when people apply
                for animals listed by your shelter.
              </p>
            </div>
          ) : (
            <div className="shelter-application-list">
              {applications.map((application) => (
                <div
                  className="shelter-application-card"
                  key={application._id}
                >
                  <div className="shelter-application-top">
                    <div>
                      <h3>
                        {application.animal?.name || "Animal"}
                      </h3>
                      <p>
                        {application.applicationType} Application
                      </p>
                    </div>

                    <span
                      className={`shelter-status ${getStatusClass(
                        application.status
                      )}`}
                    >
                      {application.status}
                    </span>
                  </div>

                  <div className="shelter-application-info">
                    <div className="shelter-info-item">
                      <strong>Applicant Name</strong>
                      {application.applicant?.name || "N/A"}
                    </div>

                    <div className="shelter-info-item">
                      <strong>Email Address</strong>
                      {application.applicant?.email || "N/A"}
                    </div>

                    <div className="shelter-info-item">
                      <strong>Contact Number</strong>
                      {application.contactNumber || "N/A"}
                    </div>

                    <div className="shelter-info-item">
                      <strong>Address</strong>
                      {application.address || "N/A"}
                    </div>

                    <div className="shelter-info-item">
                      <strong>Application Type</strong>
                      {application.applicationType || "N/A"}
                    </div>

                    <div className="shelter-info-item">
                      <strong>Submitted On</strong>
                      {application.createdAt
                        ? new Date(
                            application.createdAt
                          ).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </div>

                  <div className="shelter-reason">
                    <strong>Applicant's Reason</strong>
                    {application.reason || "No reason provided."}
                  </div>

                  {application.status === "Pending" && (
                    <div className="shelter-application-actions">
                      <button
                        className="shelter-btn shelter-btn-success"
                        onClick={() =>
                          updateStatus(application._id, "Approved")
                        }
                      >
                        Approve Application
                      </button>

                      <button
                        className="shelter-btn shelter-btn-danger"
                        onClick={() =>
                          updateStatus(application._id, "Rejected")
                        }
                      >
                        Reject Application
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="shelter-section">
          <div className="shelter-section-heading">
            <div>
              <h2>Application Overview</h2>
              <p>Summary of application decisions.</p>
            </div>
          </div>

          <div className="shelter-stats">
            <div className="shelter-stat">
              <span>Pending</span>
              <strong>{pendingCount}</strong>
            </div>

            <div className="shelter-stat">
              <span>Approved</span>
              <strong>{approvedCount}</strong>
            </div>

            <div className="shelter-stat">
              <span>Rejected</span>
              <strong>
                {
                  applications.filter(
                    (application) => application.status === "Rejected"
                  ).length
                }
              </strong>
            </div>

            <div className="shelter-stat">
              <span>Available Animals</span>
              <strong>{availableCount}</strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ShelterDashboard;
