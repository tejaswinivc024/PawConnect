import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api, {
  getApiErrorMessage,
  getImageUrl,
  getStoredUser,
} from "../api/axios";

function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("overview");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [applications, setApplications] = useState([]);
  const [reports, setReports] = useState([]);
  const [visits, setVisits] = useState([]);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [animalSearch, setAnimalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [applicationSearch, setApplicationSearch] = useState("");
  const [applicationFilter, setApplicationFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [deletingUser, setDeletingUser] = useState("");
  const [deletingAnimal, setDeletingAnimal] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const user = getStoredUser() || {};

  const fetchAll = async () => {
    try {
      const [statsRes, usersRes, animalsRes, appsRes, reportsRes, visitsRes] =
        await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/users"),
          api.get("/admin/animals"),
          api.get("/admin/applications"),
          api.get("/admin/lost-found").catch(() => ({ data: [] })),
          api.get("/admin/visits").catch(() => ({ data: [] })),
        ]);

      setStats(statsRes.data);
      setUsers(usersRes.data || []);
      setAnimals(animalsRes.data || []);
      setApplications(appsRes.data || []);
      setReports(reportsRes.data || []);
      setVisits(visitsRes.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load admin dashboard data."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/admin/dashboard"),
      api.get("/admin/users"),
      api.get("/admin/animals"),
      api.get("/admin/applications"),
      api.get("/admin/lost-found").catch(() => ({ data: [] })),
      api.get("/admin/visits").catch(() => ({ data: [] })),
    ])
      .then(([statsRes, usersRes, animalsRes, appsRes, reportsRes, visitsRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setUsers(usersRes.data || []);
        setAnimals(animalsRes.data || []);
        setApplications(appsRes.data || []);
        setReports(reportsRes.data || []);
        setVisits(visitsRes.data || []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load admin dashboard data."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDeleteUser = async (userId, userName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete ${userName}? This will also remove their related records.`
      )
    ) {
      return;
    }

    try {
      setDeletingUser(userId);
      const { data } = await api.delete(`/admin/users/${userId}`);
      setNotice(data.message || "User deleted.");
      await fetchAll();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to delete user."));
    } finally {
      setDeletingUser("");
    }
  };

  const handleDeleteAnimal = async (animalId, animalName) => {
    if (
      !window.confirm(
        `Delete ${animalName}? All related applications and bookings will also be removed.`
      )
    ) {
      return;
    }

    try {
      setDeletingAnimal(animalId);
      const { data } = await api.delete(`/admin/animals/${animalId}`);
      setNotice(data.message || "Animal deleted.");
      await fetchAll();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to delete animal."));
    } finally {
      setDeletingAnimal("");
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm("Delete this Lost & Found report?")) return;
    try {
      await api.delete(`/lost-found/${reportId}`);
      setNotice("Lost & Found report deleted.");
      await fetchAll();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to delete report."));
    }
  };

  const statCards = stats
    ? [
        { title: "Total Users", value: stats.totalUsers, tone: "" },
        { title: "Applicants", value: stats.totalApplicants, tone: "gold" },
        { title: "Shelters", value: stats.totalShelters, tone: "sage" },
        { title: "Total Animals", value: stats.totalAnimals, tone: "" },
        { title: "Available Animals", value: stats.availableAnimals, tone: "sage" },
        { title: "Adopted / Fostered", value: (stats.adoptedAnimals || 0) + (stats.fosteredAnimals || 0), tone: "gold" },
        { title: "Total Applications", value: stats.totalApplications, tone: "" },
        { title: "Pending Applications", value: stats.pendingApplications, tone: "red" },
        { title: "Approved Applications", value: stats.approvedApplications, tone: "sage" },
        { title: "Lost & Found Reports", value: stats.totalLostFoundReports ?? 0, tone: "red" },
        { title: "Reunited Pets", value: stats.reunitedPets ?? 0, tone: "sage" },
        { title: "Shelter Visits", value: stats.totalVisits ?? 0, tone: "gold" },
      ]
    : [];

  const filteredUsers = users.filter((item) => {
    const matchesSearch =
      (item.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.email || "").toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "All" || item.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredAnimals = animals.filter((animal) => {
    const matchesSearch =
      (animal.name || "").toLowerCase().includes(animalSearch.toLowerCase()) ||
      (animal.breed || "").toLowerCase().includes(animalSearch.toLowerCase()) ||
      (animal.location || "").toLowerCase().includes(animalSearch.toLowerCase());
    const matchesStatus = statusFilter === "All" || animal.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredApplications = applications.filter((app) => {
    const applicantName = app.applicant?.name || "";
    const animalName = app.animal?.name || "";
    const matchesSearch =
      applicantName.toLowerCase().includes(applicationSearch.toLowerCase()) ||
      animalName.toLowerCase().includes(applicationSearch.toLowerCase());
    const matchesStatus =
      applicationFilter === "All" || app.status === applicationFilter;
    return matchesSearch && matchesStatus;
  });

  const getBadgeClass = (status) => {
    if (["Approved", "Available", "Completed", "Reunited", "Found"].includes(status)) {
      return "ed-badge-sage";
    }
    if (["Rejected", "Cancelled", "Closed", "Lost"].includes(status)) {
      return "ed-badge-red";
    }
    if (["Adopted", "Fostered"].includes(status)) return "ed-badge-beige";
    return "ed-badge-gold";
  };

  const navItems = [
    { id: "overview", label: "Platform Overview" },
    { id: "users", label: "Users", count: users.length },
    { id: "animals", label: "Animals", count: animals.length },
    { id: "applications", label: "Applications", count: applications.length },
    { id: "lost-found", label: "Lost & Found", count: reports.length },
    { id: "visits", label: "Shelter Visits", count: visits.length },
  ];

  return (
    <DashboardLayout
      roleLabel="System Administration"
      title={`Admin Console — ${user.name || "Admin"}`}
      subtitle="Monitor live PawConnect metrics, manage accounts, moderate listings, and oversee community activity."
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
    >
      {notice && <div className="ed-alert ed-alert-success">{notice}</div>}
      {error && <div className="ed-alert ed-alert-error">{error}</div>}

      {loading ? (
        <div className="ed-empty">Loading platform metrics...</div>
      ) : (
        <>
          {activeSection === "overview" && (
            <section>
              <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 16px" }}>
                Platform Statistics
              </h2>
              <div className="ed-stats-row">
                {statCards.map((card) => (
                  <div className={`ed-stat-box ${card.tone}`} key={card.title}>
                    <span>{card.title}</span>
                    <strong>{card.value ?? 0}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(activeSection === "overview" || activeSection === "users") && (
            <section style={{ marginTop: activeSection === "overview" ? 16 : 0, marginBottom: 38 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <h2 className="ed-serif" style={{ fontSize: 22, margin: 0 }}>
                  Registered Users ({filteredUsers.length})
                </h2>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Search name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      height: 38,
                      padding: "0 12px",
                      border: "1px solid var(--pc-border)",
                      borderRadius: 6,
                      background: "#ffffff",
                      fontSize: 13,
                    }}
                  />
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    style={{
                      height: 38,
                      padding: "0 12px",
                      border: "1px solid var(--pc-border)",
                      borderRadius: 6,
                      background: "#ffffff",
                      fontSize: 13,
                    }}
                  >
                    <option value="All">All Roles</option>
                    <option value="applicant">Applicants</option>
                    <option value="shelter">Shelters</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
              </div>

              <div className="ed-table-wrap">
                <table className="ed-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((item) => (
                      <tr key={item._id}>
                        <td><strong>{item.name || "N/A"}</strong></td>
                        <td>{item.email || "N/A"}</td>
                        <td>
                          <span className="ed-badge ed-badge-beige">
                            {item.role ? item.role.charAt(0).toUpperCase() + item.role.slice(1) : "N/A"}
                          </span>
                        </td>
                        <td>
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>
                        <td>
                          {item.role === "admin" ? (
                            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--pc-ink-soft)" }}>
                              Protected
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="ed-btn ed-btn-danger"
                              style={{ padding: "6px 12px", fontSize: 12 }}
                              onClick={() => handleDeleteUser(item._id, item.name)}
                              disabled={deletingUser === item._id}
                            >
                              {deletingUser === item._id ? "Deleting..." : "Delete"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(activeSection === "overview" || activeSection === "animals") && (
            <section style={{ marginBottom: 38 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <h2 className="ed-serif" style={{ fontSize: 22, margin: 0 }}>
                  Animal Listings ({filteredAnimals.length})
                </h2>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Search pet, breed, location..."
                    value={animalSearch}
                    onChange={(e) => setAnimalSearch(e.target.value)}
                    style={{
                      height: 38,
                      padding: "0 12px",
                      border: "1px solid var(--pc-border)",
                      borderRadius: 6,
                      background: "#ffffff",
                      fontSize: 13,
                    }}
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{
                      height: 38,
                      padding: "0 12px",
                      border: "1px solid var(--pc-border)",
                      borderRadius: 6,
                      background: "#ffffff",
                      fontSize: 13,
                    }}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Available">Available</option>
                    <option value="Adopted">Adopted</option>
                    <option value="Fostered">Fostered</option>
                  </select>
                </div>
              </div>

              <div className="ed-table-wrap">
                <table className="ed-table">
                  <thead>
                    <tr>
                      <th>Animal</th>
                      <th>Species / Breed</th>
                      <th>Shelter</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAnimals.map((animal) => (
                      <tr key={animal._id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            {animal.image ? (
                              <img
                                src={getImageUrl(animal.image)}
                                alt={animal.name}
                                style={{
                                  width: 40,
                                  height: 40,
                                  objectFit: "cover",
                                  borderRadius: 6,
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: 6,
                                  background: "var(--pc-beige)",
                                }}
                              />
                            )}
                            <strong>{animal.name}</strong>
                          </div>
                        </td>
                        <td>
                          {animal.species} · {animal.breed || "Mixed"}
                        </td>
                        <td>{animal.shelter?.name || "Unknown"}</td>
                        <td>{animal.location}</td>
                        <td>
                          <span className={`ed-badge ${getBadgeClass(animal.status)}`}>
                            {animal.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="ed-btn ed-btn-danger"
                            style={{ padding: "6px 12px", fontSize: 12 }}
                            onClick={() => handleDeleteAnimal(animal._id, animal.name)}
                            disabled={deletingAnimal === animal._id}
                          >
                            {deletingAnimal === animal._id ? "Deleting..." : "Delete"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(activeSection === "overview" || activeSection === "applications") && (
            <section style={{ marginBottom: 38 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 14,
                }}
              >
                <h2 className="ed-serif" style={{ fontSize: 22, margin: 0 }}>
                  Applications ({filteredApplications.length})
                </h2>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Search applicant or pet..."
                    value={applicationSearch}
                    onChange={(e) => setApplicationSearch(e.target.value)}
                    style={{
                      height: 38,
                      padding: "0 12px",
                      border: "1px solid var(--pc-border)",
                      borderRadius: 6,
                      background: "#ffffff",
                      fontSize: 13,
                    }}
                  />
                  <select
                    value={applicationFilter}
                    onChange={(e) => setApplicationFilter(e.target.value)}
                    style={{
                      height: 38,
                      padding: "0 12px",
                      border: "1px solid var(--pc-border)",
                      borderRadius: 6,
                      background: "#ffffff",
                      fontSize: 13,
                    }}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="ed-table-wrap">
                <table className="ed-table">
                  <thead>
                    <tr>
                      <th>Animal</th>
                      <th>Applicant</th>
                      <th>Type</th>
                      <th>Contact</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.map((app) => (
                      <tr key={app._id}>
                        <td><strong>{app.animal?.name || "Animal"}</strong></td>
                        <td>
                          {app.applicant?.name || "Unknown"} ({app.applicant?.email || "N/A"})
                        </td>
                        <td>
                          <span className="ed-badge ed-badge-beige">
                            {app.applicationType}
                          </span>
                        </td>
                        <td>{app.contactNumber}</td>
                        <td>
                          <span className={`ed-badge ${getBadgeClass(app.status)}`}>
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(activeSection === "overview" || activeSection === "lost-found") && (
            <section style={{ marginBottom: 38 }}>
              <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 14px" }}>
                Lost &amp; Found Reports ({reports.length})
              </h2>
              {reports.length === 0 ? (
                <div className="ed-empty">No Lost &amp; Found reports submitted yet.</div>
              ) : (
                <div className="ed-table-wrap">
                  <table className="ed-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Pet</th>
                        <th>Location</th>
                        <th>Owner</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map((rep) => (
                        <tr key={rep._id}>
                          <td>
                            <span className={`ed-badge ${getBadgeClass(rep.reportType)}`}>
                              {rep.reportType}
                            </span>
                          </td>
                          <td>
                            <strong>{rep.petName}</strong> ({rep.species})
                          </td>
                          <td>{rep.location}</td>
                          <td>
                            {rep.contactName} · {rep.contactPhone}
                          </td>
                          <td>
                            <span className={`ed-badge ${getBadgeClass(rep.status)}`}>
                              {rep.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="ed-btn ed-btn-danger"
                              style={{ padding: "6px 12px", fontSize: 12 }}
                              onClick={() => handleDeleteReport(rep._id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {(activeSection === "overview" || activeSection === "visits") && (
            <section>
              <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 14px" }}>
                Shelter Visit Bookings ({visits.length})
              </h2>
              {visits.length === 0 ? (
                <div className="ed-empty">No shelter visits scheduled yet.</div>
              ) : (
                <div className="ed-table-wrap">
                  <table className="ed-table">
                    <thead>
                      <tr>
                        <th>Visitor</th>
                        <th>Shelter</th>
                        <th>Pet</th>
                        <th>Date &amp; Slot</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visits.map((visit) => (
                        <tr key={visit._id}>
                          <td><strong>{visit.visitorName}</strong></td>
                          <td>{visit.shelter?.name || "N/A"}</td>
                          <td>{visit.animal?.name || "General Visit"}</td>
                          <td>
                            {visit.visitDate} · {visit.timeSlot}
                          </td>
                          <td>
                            <span className={`ed-badge ${getBadgeClass(visit.status)}`}>
                              {visit.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

export default AdminDashboard;
