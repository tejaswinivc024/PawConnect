
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [applications, setApplications] = useState([]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [animalSearch, setAnimalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [applicationSearch, setApplicationSearch] = useState("");
  const [applicationFilter, setApplicationFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [animalsLoading, setAnimalsLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);

  const [deletingUser, setDeletingUser] = useState("");
  const [deletingAnimal, setDeletingAnimal] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const fetchDashboard = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/dashboard",
          { headers }
        );

        if (!response.ok) throw new Error("Unable to load dashboard");

        setStats(await response.json());
      } catch (error) {
        console.error(error);
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchUsers = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/users",
          { headers }
        );

        if (!response.ok) throw new Error("Unable to load users");

        setUsers(await response.json());
      } catch (error) {
        console.error(error);
        alert(error.message);
      } finally {
        setUsersLoading(false);
      }
    };

    const fetchAnimals = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/animals",
          { headers }
        );

        if (!response.ok) throw new Error("Unable to load animals");

        setAnimals(await response.json());
      } catch (error) {
        console.error(error);
        alert(error.message);
      } finally {
        setAnimalsLoading(false);
      }
    };

    const fetchApplications = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/applications",
          { headers }
        );

        if (!response.ok) throw new Error("Unable to load applications");

        setApplications(await response.json());
      } catch (error) {
        console.error(error);
        alert(error.message);
      } finally {
        setApplicationsLoading(false);
      }
    };

    fetchDashboard();
    fetchUsers();
    fetchAnimals();
    fetchApplications();
  }, [token]);

  // DELETE USER
  const handleDeleteUser = async (userId, userName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${userName}? This will also delete their related records. This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingUser(userId);

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete user");
      }

      alert(data.message);
      window.location.reload();
    } catch (error) {
      alert(error.message);
      setDeletingUser("");
    }
  };

  // DELETE ANIMAL
  const handleDeleteAnimal = async (animalId, animalName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${animalName}? All related applications will also be deleted. This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingAnimal(animalId);

      const response = await fetch(
        `http://localhost:5000/api/admin/animals/${animalId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete animal");
      }

      alert(data.message);
      window.location.reload();
    } catch (error) {
      alert(error.message);
      setDeletingAnimal("");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    alert("Logged out successfully!");
    navigate("/login");
  };

  // STATISTICS
  const statCards = stats
    ? [
        { title: "Total Users", value: stats.totalUsers },
        { title: "Applicants", value: stats.totalApplicants },
        { title: "Shelters", value: stats.totalShelters },
        { title: "Total Animals", value: stats.totalAnimals },
        { title: "Available Animals", value: stats.availableAnimals },
        { title: "Adopted Animals", value: stats.adoptedAnimals },
        { title: "Fostered Animals", value: stats.fosteredAnimals },
        { title: "Total Applications", value: stats.totalApplications },
        { title: "Pending Applications", value: stats.pendingApplications },
        { title: "Approved Applications", value: stats.approvedApplications },
        { title: "Rejected Applications", value: stats.rejectedApplications },
      ]
    : [];

  // FILTER USERS
  const filteredUsers = users.filter((item) => {
    const matchesSearch =
      (item.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.email || "").toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "All" || item.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // FILTER ANIMALS
  const filteredAnimals = animals.filter((animal) => {
    const matchesSearch =
      (animal.name || "").toLowerCase().includes(animalSearch.toLowerCase()) ||
      (animal.breed || "").toLowerCase().includes(animalSearch.toLowerCase()) ||
      (animal.location || "").toLowerCase().includes(animalSearch.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || animal.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // FILTER APPLICATIONS
  const filteredApplications = applications.filter((application) => {
    const applicantName = application.applicant?.name || "";
    const animalName = application.animal?.name || "";

    const matchesSearch =
      applicantName.toLowerCase().includes(applicationSearch.toLowerCase()) ||
      animalName.toLowerCase().includes(applicationSearch.toLowerCase());

    const matchesStatus =
      applicationFilter === "All" ||
      application.status === applicationFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusClass = (status) => {
    if (status === "Approved") return "admin-status-approved";
    if (status === "Rejected") return "admin-status-rejected";
    if (status === "Adopted") return "admin-status-adopted";
    if (status === "Fostered") return "admin-status-fostered";
    if (status === "Available") return "admin-status-available";
    return "admin-status-pending";
  };

  const formatRole = (role) => {
    if (!role) return "N/A";
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  return (
    <div className="admin-dashboard">
      <style>{`
        .admin-dashboard {
          min-height: 100vh;
          padding: 35px 5%;
          background: #fff9f2;
          color: #3e3028;
          font-family: inherit;
        }

        .admin-dashboard * {
          box-sizing: border-box;
        }

        .admin-container {
          max-width: 1300px;
          margin: auto;
        }

        /* WELCOME SECTION */
        .admin-hero {
          background: linear-gradient(120deg, #795548, #49352e);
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

        .admin-hero-label {
          color: #ead6c6;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.7px;
        }

        .admin-hero h1 {
          color: white;
          font-size: clamp(27px, 4vw, 36px);
          margin: 10px 0;
        }

        .admin-hero p {
          color: #f0e3da;
          font-size: 14px;
          line-height: 1.7;
          margin: 0;
        }

        .admin-logout {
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

        .admin-logout:hover {
          background: #87362f;
        }

        /* SECTION HEADINGS */
        .admin-section {
          margin-top: 38px;
        }

        .admin-section-heading {
          margin-bottom: 20px;
        }

        .admin-section-heading h2 {
          color: #49352e;
          font-size: 23px;
          margin: 0 0 7px;
        }

        .admin-section-heading p {
          color: #927f72;
          font-size: 13px;
          line-height: 1.6;
          margin: 0;
        }

        /* STATISTICS CARDS */
        .admin-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 17px;
        }

        .admin-stat-card {
          background: white;
          border: 1px solid #eee3da;
          border-top: 5px solid #795548;
          border-radius: 13px;
          padding: 22px;
          box-shadow: 0 3px 12px rgba(70, 45, 30, 0.04);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        /* FOUR COLORS FROM APPLICATION OVERVIEW */
        .admin-stat-card:nth-child(4n + 1) {
          border-top-color: #795548;
        }

        .admin-stat-card:nth-child(4n + 2) {
          border-top-color: #d6a544;
        }

        .admin-stat-card:nth-child(4n + 3) {
          border-top-color: #719b7e;
        }

        .admin-stat-card:nth-child(4n) {
          border-top-color: #c56f6b;
        }

        .admin-stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 20px rgba(70, 45, 30, 0.08);
        }

        .admin-stat-card span {
          display: block;
          color: #8d7b70;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.5;
          min-height: 20px;
        }

        .admin-stat-card strong {
          display: block;
          margin-top: 12px;
          color: #49352e;
          font-size: 30px;
        }

        /* SEARCH AND FILTERS */
        .admin-toolbar {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin: 20px 0;
        }

        .admin-toolbar input,
        .admin-toolbar select {
          height: 45px;
          padding: 0 14px;
          border: 1px solid #e5d8cd;
          border-radius: 8px;
          background: white;
          color: #49352a;
          font-size: 13px;
          outline: none;
        }

        .admin-toolbar input {
          flex: 1;
          min-width: 220px;
          max-width: 390px;
        }

        .admin-toolbar select {
          min-width: 165px;
          cursor: pointer;
        }

        .admin-toolbar input:focus,
        .admin-toolbar select:focus {
          border-color: #a77b5c;
          box-shadow: 0 0 0 3px rgba(167, 123, 92, 0.1);
        }

        /* TABLES */
        .admin-table-wrapper {
          width: 100%;
          overflow-x: auto;
          background: white;
          border: 1px solid #eee3da;
          border-radius: 13px;
          box-shadow: 0 3px 12px rgba(70, 45, 30, 0.04);
        }

        .admin-table {
          width: 100%;
          min-width: 750px;
          border-collapse: collapse;
          text-align: left;
        }

        .admin-table thead {
          background: #f5e6d8;
        }

        .admin-table th {
          padding: 16px;
          color: #574337;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .admin-table td {
          padding: 15px 16px;
          color: #6e5b50;
          font-size: 13px;
          border-bottom: 1px solid #f0e8e1;
        }

        .admin-table tbody tr:last-child td {
          border-bottom: none;
        }

        .admin-table tbody tr:hover {
          background: #fffaf6;
        }

        .admin-role {
          display: inline-block;
          padding: 6px 11px;
          background: #f5e6d8;
          color: #795548;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .admin-protected {
          color: #795548;
          font-size: 12px;
          font-weight: 700;
        }

        /* DELETE BUTTONS */
        .admin-delete-btn {
          background: #a9473e;
          color: white;
          border: none;
          border-radius: 7px;
          padding: 9px 14px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
          white-space: nowrap;
        }

        .admin-delete-btn:hover:not(:disabled) {
          background: #87362f;
        }

        .admin-delete-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* ANIMAL CARDS */
        .admin-animal-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 21px;
        }

        .admin-animal-card {
          background: white;
          border: 1px solid #eee3da;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(70, 45, 30, 0.05);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .admin-animal-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 9px 23px rgba(70, 45, 30, 0.09);
        }

        .admin-animal-image {
          height: 205px;
          width: 100%;
          background: #f2e7dd;
          overflow: hidden;
        }

        .admin-animal-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .admin-no-image {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #a48c7b;
          font-size: 13px;
        }

        .admin-animal-content {
          padding: 19px;
        }

        .admin-animal-title {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 14px;
        }

        .admin-animal-title h3 {
          color: #49352a;
          font-size: 19px;
          margin: 0;
        }

        /* STATUS LABELS */
        .admin-status {
          display: inline-block;
          padding: 6px 11px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .admin-status-available,
        .admin-status-approved {
          background: #e4f2e7;
          color: #356b43;
        }

        .admin-status-adopted {
          background: #e9e4f5;
          color: #65518a;
        }

        .admin-status-fostered {
          background: #e4edf8;
          color: #42678c;
        }

        .admin-status-pending {
          background: #fff1d6;
          color: #946719;
        }

        .admin-status-rejected {
          background: #fbe5e2;
          color: #a33e35;
        }

        .admin-animal-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 15px;
        }

        .admin-detail {
          color: #817166;
          font-size: 13px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .admin-detail strong {
          display: block;
          color: #574337;
          font-size: 11px;
          margin-bottom: 3px;
        }

        .admin-shelter-info {
          border-top: 1px solid #f0e8e1;
          padding-top: 13px;
          margin-top: 5px;
        }

        .admin-shelter-info p {
          color: #817166;
          font-size: 12px;
          line-height: 1.6;
          margin: 5px 0;
          overflow-wrap: anywhere;
        }

        .admin-shelter-info strong {
          color: #574337;
        }

        .admin-animal-delete {
          width: 100%;
          margin-top: 15px;
        }

        /* APPLICATION CARDS */
        .admin-application-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .admin-application-card {
          background: white;
          border: 1px solid #eee3da;
          border-radius: 13px;
          padding: 21px;
          box-shadow: 0 3px 12px rgba(70, 45, 30, 0.04);
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .admin-application-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 7px 18px rgba(70, 45, 30, 0.07);
        }

        .admin-application-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          flex-wrap: wrap;
          padding-bottom: 15px;
          border-bottom: 1px solid #f0e8e1;
        }

        .admin-application-top h3 {
          color: #49352a;
          font-size: 18px;
          margin: 0 0 6px;
        }

        .admin-application-top p {
          color: #8b786c;
          font-size: 12px;
          margin: 0;
        }

        .admin-application-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          padding: 17px 0;
        }

        .admin-info-item {
          color: #75655a;
          font-size: 12px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .admin-info-item strong {
          display: block;
          color: #503b30;
          font-size: 11px;
          margin-bottom: 3px;
        }

        .admin-reason {
          background: #fffaf5;
          border-radius: 9px;
          padding: 13px;
          color: #75655a;
          font-size: 12px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .admin-reason strong {
          display: block;
          color: #503b30;
          margin-bottom: 4px;
        }

        /* EMPTY AND LOADING STATES */
        .admin-result-count {
          color: #8d7b70;
          font-size: 12px;
          margin-top: 14px;
        }

        .admin-empty {
          background: white;
          border: 1px dashed #ddcabb;
          border-radius: 13px;
          padding: 35px 20px;
          text-align: center;
          color: #8d7b70;
          font-size: 13px;
        }

        .admin-loading {
          color: #927f72;
          padding: 20px 0;
          font-size: 13px;
        }

        /* RESPONSIVE DESIGN */
        @media (max-width: 1050px) {
          .admin-stats-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .admin-animal-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .admin-dashboard {
            padding: 22px 15px;
          }

          .admin-hero {
            padding: 28px 23px;
          }

          .admin-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 11px;
          }

          .admin-stat-card {
            padding: 17px;
          }

          .admin-stat-card strong {
            font-size: 25px;
          }

          .admin-animal-grid,
          .admin-application-grid {
            grid-template-columns: 1fr;
          }

          .admin-section-heading h2 {
            font-size: 20px;
          }
        }

        @media (max-width: 400px) {
          .admin-stats-grid {
            grid-template-columns: 1fr;
          }

          .admin-toolbar input,
          .admin-toolbar select {
            width: 100%;
            max-width: none;
          }

          .admin-application-info {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="admin-container">

        {/* WELCOME SECTION */}
        <section className="admin-hero">
          <div>
            <span className="admin-hero-label">ADMINISTRATION</span>
            <h1>Welcome, {user.name || "Admin"}</h1>
            <p>
              Monitor platform activity, manage registered users and
              oversee animal listings and applications.
            </p>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            Logout
          </button>
        </section>

        {/* PLATFORM OVERVIEW */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <h2>Platform Overview</h2>
            <p>
              A complete overview of PawConnect activity and statistics.
            </p>
          </div>

          {loading ? (
            <p className="admin-loading">
              Loading dashboard statistics...
            </p>
          ) : stats ? (
            <div className="admin-stats-grid">
              {statCards.map((card) => (
                <div className="admin-stat-card" key={card.title}>
                  <span>{card.title}</span>
                  <strong>{card.value ?? 0}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty">
              Dashboard statistics could not be loaded.
            </div>
          )}
        </section>

        {/* USER MANAGEMENT */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <h2>User Management</h2>
            <p>
              View and manage all registered applicants, shelters and
              administrators.
            </p>
          </div>

          <div className="admin-toolbar">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="applicant">Applicants</option>
              <option value="shelter">Shelters</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          {usersLoading ? (
            <p className="admin-loading">Loading users...</p>
          ) : filteredUsers.length === 0 ? (
            <div className="admin-empty">No users found.</div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Registered On</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((item) => (
                    <tr key={item._id}>
                      <td>{item.name || "N/A"}</td>
                      <td>{item.email || "N/A"}</td>
                      <td>
                        <span className="admin-role">
                          {formatRole(item.role)}
                        </span>
                      </td>
                      <td>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>
                      <td>
                        {item.role === "admin" ? (
                          <span className="admin-protected">
                            Protected
                          </span>
                        ) : (
                          <button
                            className="admin-delete-btn"
                            onClick={() =>
                              handleDeleteUser(item._id, item.name)
                            }
                            disabled={deletingUser === item._id}
                          >
                            {deletingUser === item._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="admin-result-count">
            Showing {filteredUsers.length} of {users.length} users
          </p>
        </section>

        {/* ANIMAL MANAGEMENT */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <h2>Animal Management</h2>
            <p>
              Monitor all animal listings submitted by registered shelters.
            </p>
          </div>

          <div className="admin-toolbar">
            <input
              type="text"
              placeholder="Search by name, breed or location..."
              value={animalSearch}
              onChange={(e) => setAnimalSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Adopted">Adopted</option>
              <option value="Fostered">Fostered</option>
            </select>
          </div>

          {animalsLoading ? (
            <p className="admin-loading">Loading animals...</p>
          ) : filteredAnimals.length === 0 ? (
            <div className="admin-empty">No animals found.</div>
          ) : (
            <div className="admin-animal-grid">
              {filteredAnimals.map((animal) => (
                <div className="admin-animal-card" key={animal._id}>
                  <div className="admin-animal-image">
                    {animal.image ? (
                      <img
                        src={`http://localhost:5000/${animal.image.replace(
                          /\\/g,
                          "/"
                        )}`}
                        alt={animal.name}
                      />
                    ) : (
                      <div className="admin-no-image">
                        No image available
                      </div>
                    )}
                  </div>

                  <div className="admin-animal-content">
                    <div className="admin-animal-title">
                      <h3>{animal.name}</h3>
                      <span
                        className={`admin-status ${getStatusClass(
                          animal.status
                        )}`}
                      >
                        {animal.status}
                      </span>
                    </div>

                    <div className="admin-animal-details">
                      <div className="admin-detail">
                        <strong>Species</strong>
                        {animal.species || "N/A"}
                      </div>

                      <div className="admin-detail">
                        <strong>Breed</strong>
                        {animal.breed || "Unknown"}
                      </div>

                      <div className="admin-detail">
                        <strong>Age</strong>
                        {animal.age ?? "N/A"} years
                      </div>

                      <div className="admin-detail">
                        <strong>Gender</strong>
                        {animal.gender || "N/A"}
                      </div>

                      <div className="admin-detail">
                        <strong>Location</strong>
                        {animal.location || "N/A"}
                      </div>
                    </div>

                    <div className="admin-shelter-info">
                      <p>
                        <strong>Shelter:</strong>{" "}
                        {animal.shelter?.name || "Unknown"}
                      </p>
                      <p>
                        <strong>Shelter Email:</strong>{" "}
                        {animal.shelter?.email || "N/A"}
                      </p>
                    </div>

                    <button
                      className="admin-delete-btn admin-animal-delete"
                      onClick={() =>
                        handleDeleteAnimal(animal._id, animal.name)
                      }
                      disabled={deletingAnimal === animal._id}
                    >
                      {deletingAnimal === animal._id
                        ? "Deleting..."
                        : "Delete Animal"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="admin-result-count">
            Showing {filteredAnimals.length} of {animals.length} animals
          </p>
        </section>

        {/* APPLICATION MANAGEMENT */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <h2>Application Management</h2>
            <p>
              Monitor adoption and foster applications submitted on
              PawConnect.
            </p>
          </div>

          <div className="admin-toolbar">
            <input
              type="text"
              placeholder="Search by applicant or animal..."
              value={applicationSearch}
              onChange={(e) => setApplicationSearch(e.target.value)}
            />

            <select
              value={applicationFilter}
              onChange={(e) => setApplicationFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {applicationsLoading ? (
            <p className="admin-loading">Loading applications...</p>
          ) : filteredApplications.length === 0 ? (
            <div className="admin-empty">No applications found.</div>
          ) : (
            <div className="admin-application-grid">
              {filteredApplications.map((application) => (
                <div
                  className="admin-application-card"
                  key={application._id}
                >
                  <div className="admin-application-top">
                    <div>
                      <h3>{application.animal?.name || "Animal"}</h3>
                      <p>
                        {application.applicationType || "N/A"} Application
                      </p>
                    </div>

                    <span
                      className={`admin-status ${getStatusClass(
                        application.status
                      )}`}
                    >
                      {application.status}
                    </span>
                  </div>

                  <div className="admin-application-info">
                    <div className="admin-info-item">
                      <strong>Species</strong>
                      {application.animal?.species || "N/A"}
                    </div>

                    <div className="admin-info-item">
                      <strong>Applicant</strong>
                      {application.applicant?.name || "Unknown"}
                    </div>

                    <div className="admin-info-item">
                      <strong>Email</strong>
                      {application.applicant?.email || "N/A"}
                    </div>

                    <div className="admin-info-item">
                      <strong>Contact Number</strong>
                      {application.contactNumber || "N/A"}
                    </div>

                    <div className="admin-info-item">
                      <strong>Address</strong>
                      {application.address || "N/A"}
                    </div>

                    <div className="admin-info-item">
                      <strong>Submitted On</strong>
                      {application.createdAt
                        ? new Date(
                            application.createdAt
                          ).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </div>

                  <div className="admin-reason">
                    <strong>Applicant's Reason</strong>
                    {application.reason || "No reason provided."}
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="admin-result-count">
            Showing {filteredApplications.length} of {applications.length}{" "}
            applications
          </p>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
