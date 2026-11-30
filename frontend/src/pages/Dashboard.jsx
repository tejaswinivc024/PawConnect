
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/applications/my-applications",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch applications");
        }

        const data = await response.json();
        setApplications(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load your applications. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    alert("Logged out successfully!");
    navigate("/login");
  };

  const getImageUrl = (image) => {
    if (!image) return "";
    return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
  };

  const totalApplications = applications.length;

  const pendingApplications = applications.filter(
    (app) => app.status === "Pending"
  ).length;

  const approvedApplications = applications.filter(
    (app) => app.status === "Approved"
  ).length;

  const rejectedApplications = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  const getStatusClass = (status) => {
    if (status === "Approved") return "approved";
    if (status === "Rejected") return "rejected";
    return "pending";
  };

  return (
    <div className="applicant-dashboard">
      <style>{`
        .applicant-dashboard {
          min-height: 100vh;
          background: #fff9f2;
          color: #3e3028;
          padding-bottom: 50px;
          font-family: Arial, sans-serif;
        }

        .applicant-dashboard * {
          box-sizing: border-box;
        }

        .applicant-dashboard .dashboard-hero {
          background: linear-gradient(120deg, #795548, #5f4035);
          padding: 55px 7%;
        }

        .applicant-dashboard .hero-content {
          max-width: 1200px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 30px;
          flex-wrap: wrap;
        }

        .applicant-dashboard .welcome-text {
          max-width: 650px;
        }

        .applicant-dashboard .welcome-label {
          display: inline-block;
          color: #795548;
          background: #fff9f2;
          padding: 8px 16px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          margin-bottom: 16px;
        }

        .applicant-dashboard .welcome-text h1 {
          font-size: clamp(30px, 5vw, 43px);
          margin: 0 0 13px;
          color: #ffffff;
          line-height: 1.2;
        }

        .applicant-dashboard .welcome-text p {
          color: #f4e8df;
          font-size: 16px;
          line-height: 1.7;
          margin: 0;
        }

        .applicant-dashboard .hero-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          align-items: center;
        }

        .applicant-dashboard .hero-button {
          display: inline-block;
          padding: 13px 21px;
          border-radius: 9px;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
          transition: 0.2s;
        }

        .applicant-dashboard .explore-button {
          background: #fff9f2;
          color: #69483a;
          border: 1px solid #fff9f2;
        }

        .applicant-dashboard .explore-button:hover {
          background: #f5e6d8;
        }

        .applicant-dashboard .profile-button {
          background: transparent;
          color: white;
          border: 1px solid #dfc8b8;
        }

        .applicant-dashboard .profile-button:hover {
          background: rgba(255,255,255,0.12);
        }

        /* LOGOUT BUTTON - SAME AS ADMIN DASHBOARD */
        .applicant-dashboard .logout-button {
          background: #a9473e;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 12px 23px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .applicant-dashboard .logout-button:hover {
          background: #87362f;
        }

        .applicant-dashboard .dashboard-container {
          max-width: 1200px;
          margin: auto;
          padding: 40px 25px;
        }

        .applicant-dashboard .section-heading {
          margin-bottom: 20px;
        }

        .applicant-dashboard .section-heading h2,
        .applicant-dashboard .applications-heading h2 {
          color: #3e3028;
          font-size: 25px;
          margin: 0 0 7px;
        }

        .applicant-dashboard .section-heading p,
        .applicant-dashboard .applications-heading p {
          color: #81736b;
          font-size: 14px;
          margin: 0;
        }

        .applicant-dashboard .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          margin-bottom: 42px;
        }

        .applicant-dashboard .stat-card {
          background: white;
          border: 1px solid #eee2d8;
          border-radius: 14px;
          padding: 22px;
          box-shadow: 0 5px 18px rgba(62, 48, 40, 0.05);
        }

        .applicant-dashboard .stat-card span {
          display: block;
          color: #81736b;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .applicant-dashboard .stat-card strong {
          font-size: 30px;
          color: #3e3028;
        }

        .applicant-dashboard .stat-card.pending-stat {
          border-top: 4px solid #d6a44d;
        }

        .applicant-dashboard .stat-card.approved-stat {
          border-top: 4px solid #6a9b75;
        }

        .applicant-dashboard .stat-card.rejected-stat {
          border-top: 4px solid #c76c62;
        }

        .applicant-dashboard .stat-card.total-stat {
          border-top: 4px solid #795548;
        }

        .applicant-dashboard .applications-heading {
          margin-bottom: 22px;
        }

        .applicant-dashboard .applications-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        .applicant-dashboard .application-card {
          background: white;
          border: 1px solid #eee2d8;
          border-radius: 15px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 5px 18px rgba(62, 48, 40, 0.05);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .applicant-dashboard .application-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 25px rgba(62, 48, 40, 0.09);
        }

        .applicant-dashboard .application-image {
          width: 100%;
          height: 220px;
          object-fit: cover;
          display: block;
          background: #f5e6d8;
        }

        .applicant-dashboard .application-image-placeholder {
          height: 150px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f5e6d8;
          color: #795548;
          font-size: 14px;
        }

        .applicant-dashboard .application-content {
          padding: 22px;
        }

        .applicant-dashboard .application-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }

        .applicant-dashboard .application-type {
          background: #f5e6d8;
          color: #69483a;
          padding: 7px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .applicant-dashboard .status-badge {
          padding: 7px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .applicant-dashboard .status-badge.pending {
          background: #fff3d7;
          color: #916a19;
        }

        .applicant-dashboard .status-badge.approved {
          background: #e0f0e3;
          color: #347447;
        }

        .applicant-dashboard .status-badge.rejected {
          background: #f9e3e0;
          color: #a33c32;
        }

        .applicant-dashboard .application-content h3 {
          color: #3e3028;
          font-size: 23px;
          margin: 0 0 6px;
        }

        .applicant-dashboard .application-subtitle {
          color: #795548;
          font-size: 14px;
          margin: 0 0 18px;
        }

        .applicant-dashboard .application-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          border-top: 1px solid #eee2d8;
          border-bottom: 1px solid #eee2d8;
          padding: 17px 0;
          margin-bottom: 17px;
        }

        .applicant-dashboard .info-item {
          color: #81736b;
          font-size: 12px;
        }

        .applicant-dashboard .info-item strong {
          display: block;
          color: #3e3028;
          font-size: 14px;
          margin-top: 5px;
          overflow-wrap: anywhere;
        }

        .applicant-dashboard .application-reason {
          color: #75665d;
          font-size: 13px;
          line-height: 1.6;
          margin: 0 0 12px;
          overflow-wrap: anywhere;
        }

        .applicant-dashboard .submitted-date {
          color: #81736b;
          font-size: 12px;
          margin: 0;
        }

        .applicant-dashboard .empty-state,
        .applicant-dashboard .loading-state {
          background: white;
          border: 1px solid #eee2d8;
          border-radius: 15px;
          padding: 50px 20px;
          text-align: center;
          color: #75665d;
          box-shadow: 0 5px 18px rgba(62, 48, 40, 0.04);
        }

        .applicant-dashboard .empty-state h3 {
          color: #3e3028;
          font-size: 22px;
          margin: 0 0 10px;
        }

        .applicant-dashboard .empty-state p {
          font-size: 14px;
          margin: 0 0 20px;
          line-height: 1.6;
        }

        .applicant-dashboard .empty-button {
          display: inline-block;
          background: #795548;
          color: white;
          padding: 12px 22px;
          border-radius: 9px;
          text-decoration: none;
          font-size: 14px;
          font-weight: 700;
        }

        .applicant-dashboard .empty-button:hover {
          background: #5f4035;
        }

        .applicant-dashboard .error-message {
          background: #fff0ed;
          color: #a33c32;
          padding: 18px;
          border-radius: 10px;
          text-align: center;
        }

        .applicant-dashboard .dashboard-footer {
          border-top: 1px solid #eee2d8;
          margin-top: 40px;
          padding-top: 25px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .applicant-dashboard .dashboard-footer p {
          color: #81736b;
          font-size: 13px;
          margin: 0;
        }

        @media (max-width: 850px) {
          .applicant-dashboard .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .applicant-dashboard .applications-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 550px) {
          .applicant-dashboard .dashboard-hero {
            padding: 40px 20px;
          }

          .applicant-dashboard .dashboard-container {
            padding: 30px 16px;
          }

          .applicant-dashboard .hero-actions {
            width: 100%;
          }

          .applicant-dashboard .hero-button,
          .applicant-dashboard .logout-button {
            text-align: center;
            flex: 1;
          }

          .applicant-dashboard .stats-grid {
            gap: 12px;
          }

          .applicant-dashboard .stat-card {
            padding: 16px;
          }

          .applicant-dashboard .stat-card strong {
            font-size: 25px;
          }

          .applicant-dashboard .dashboard-footer {
            align-items: flex-start;
          }
        }
      `}</style>

      <section className="dashboard-hero">
        <div className="hero-content">
          <div className="welcome-text">
            <span className="welcome-label">
              YOUR PAWCONNECT ACCOUNT
            </span>

            <h1>Welcome, {user.name || "Pet Lover"}!</h1>

            <p>
              Every great friendship begins with a little love.
              Explore our adorable animals and keep track of your
              adoption and foster applications all in one place.
            </p>
          </div>

          <div className="hero-actions">
            <Link to="/animals" className="hero-button explore-button">
              Explore Available Pets
            </Link>

            <Link to="/profile" className="hero-button profile-button">
              My Profile
            </Link>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </section>

      <main className="dashboard-container">
        <div className="section-heading">
          <h2>Application Overview</h2>
          <p>Keep track of your adoption and foster applications.</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card total-stat">
            <span>Total Applications</span>
            <strong>{loading ? "..." : totalApplications}</strong>
          </div>

          <div className="stat-card pending-stat">
            <span>Pending</span>
            <strong>{loading ? "..." : pendingApplications}</strong>
          </div>

          <div className="stat-card approved-stat">
            <span>Approved</span>
            <strong>{loading ? "..." : approvedApplications}</strong>
          </div>

          <div className="stat-card rejected-stat">
            <span>Rejected</span>
            <strong>{loading ? "..." : rejectedApplications}</strong>
          </div>
        </div>

        <div className="applications-heading">
          <div>
            <h2>My Applications</h2>
            <p>View the details and current status of your applications.</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            Loading your applications...
          </div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <h3>Your adoption journey starts here</h3>
            <p>
              You haven't submitted any applications yet.
              Find an animal you love and take the first step towards
              giving them a happy home.
            </p>

            <Link to="/animals" className="empty-button">
              Find Your Best Friend
            </Link>
          </div>
        ) : (
          <div className="applications-grid">
            {applications.map((application) => {
              const animal = application.animal;

              return (
                <article
                  className="application-card"
                  key={application._id}
                >
                  {animal?.image ? (
                    <img
                      className="application-image"
                      src={getImageUrl(animal.image)}
                      alt={animal.name || "Animal"}
                    />
                  ) : (
                    <div className="application-image-placeholder">
                      Animal image not available
                    </div>
                  )}

                  <div className="application-content">
                    <div className="application-top">
                      <span className="application-type">
                        {application.applicationType}
                      </span>

                      <span
                        className={`status-badge ${getStatusClass(
                          application.status
                        )}`}
                      >
                        {application.status}
                      </span>
                    </div>

                    <h3>{animal?.name || "Animal"}</h3>

                    <p className="application-subtitle">
                      {animal?.species || "Species not available"}
                      {animal?.breed ? ` · ${animal.breed}` : ""}
                    </p>

                    <div className="application-info">
                      <div className="info-item">
                        Age
                        <strong>
                          {animal?.age !== undefined
                            ? `${animal.age} ${Number(animal.age) === 1 ? "year" : "years"}`
                            : "N/A"}
                        </strong>
                      </div>

                      <div className="info-item">
                        Location
                        <strong>{animal?.location || "N/A"}</strong>
                      </div>

                      <div className="info-item">
                        Contact Number
                        <strong>{application.contactNumber || "N/A"}</strong>
                      </div>

                      <div className="info-item">
                        Submitted On
                        <strong>
                          {application.createdAt
                            ? new Date(application.createdAt).toLocaleDateString()
                            : "N/A"}
                        </strong>
                      </div>
                    </div>

                    <p className="application-reason">
                      <strong>Reason:</strong>{" "}
                      {application.reason || "Not provided"}
                    </p>

                    <p className="submitted-date">
                      Application ID: {application._id}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="dashboard-footer">
          <p>Thank you for being a part of PawConnect.</p>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
