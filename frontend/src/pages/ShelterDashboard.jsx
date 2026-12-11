import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import api, {
  getApiErrorMessage,
  getImageUrl,
  getStoredUser,
} from "../api/axios";

function ShelterDashboard() {
  const [activeSection, setActiveSection] = useState("overview");
  const [animals, setAnimals] = useState([]);
  const [applications, setApplications] = useState([]);
  const [visits, setVisits] = useState([]);
  const [lostFoundReports, setLostFoundReports] = useState([]);
  const [myReports, setMyReports] = useState([]);
  const [visitNotes, setVisitNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const user = getStoredUser() || {};

  const fetchData = async () => {
    try {
      const [animalRes, appRes, visitRes, lfRes, myLfRes] = await Promise.all([
        api.get("/animals/my-animals"),
        api.get("/applications/shelter-applications"),
        api.get("/visits/shelter-visits"),
        api.get("/lost-found").catch(() => ({ data: [] })),
        api.get("/lost-found/my-reports").catch(() => ({ data: [] })),
      ]);

      setAnimals(animalRes.data || []);
      setApplications(appRes.data || []);
      setVisits(visitRes.data || []);
      setLostFoundReports(lfRes.data || []);
      setMyReports(myLfRes.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to fetch shelter data."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/animals/my-animals"),
      api.get("/applications/shelter-applications"),
      api.get("/visits/shelter-visits"),
      api.get("/lost-found").catch(() => ({ data: [] })),
      api.get("/lost-found/my-reports").catch(() => ({ data: [] })),
    ])
      .then(([animalRes, appRes, visitRes, lfRes, myLfRes]) => {
        if (!active) return;
        setAnimals(animalRes.data || []);
        setApplications(appRes.data || []);
        setVisits(visitRes.data || []);
        setLostFoundReports(lfRes.data || []);
        setMyReports(myLfRes.data || []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to fetch shelter data."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const deleteAnimal = async (id) => {
    if (!window.confirm("Are you sure you want to delete this animal?")) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/animals/${id}`);
      setNotice("Animal listing deleted.");
      fetchData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to delete animal."));
    }
  };

  const updateApplicationStatus = async (id, status) => {
    setError("");
    setNotice("");
    try {
      const { data } = await api.put(`/applications/${id}/status`, { status });
      setNotice(data.message || `Application ${status.toLowerCase()}.`);
      fetchData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update application."));
    }
  };

  const updateVisitStatus = async (visitId, status) => {
    setError("");
    setNotice("");
    try {
      const { data } = await api.put(`/visits/${visitId}/status`, {
        status,
        shelterNote: visitNotes[visitId] || "",
      });
      setNotice(data.message || `Visit ${status.toLowerCase()}.`);
      fetchData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update visit booking."));
    }
  };

  const updateReportStatus = async (reportId, status) => {
    setError("");
    setNotice("");
    try {
      await api.patch(`/lost-found/${reportId}/status`, { status });
      setNotice(`Report status updated to ${status}.`);
      fetchData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update report status."));
    }
  };

  const deleteReport = async (reportId) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/lost-found/${reportId}`);
      setNotice("Lost & Found report deleted.");
      fetchData();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to delete report."));
    }
  };

  const pendingAppsCount = applications.filter((a) => a.status === "Pending").length;
  const availableCount = animals.filter((a) => a.status === "Available").length;
  const pendingVisitsCount = visits.filter((v) => v.status === "Pending").length;

  const getBadgeClass = (status) => {
    if (["Available", "Approved", "Completed", "Reunited", "Found"].includes(status)) {
      return "ed-badge-sage";
    }
    if (["Adopted", "Fostered", "Open"].includes(status)) return "ed-badge-beige";
    if (["Rejected", "Cancelled", "Closed", "Lost"].includes(status)) return "ed-badge-red";
    return "ed-badge-gold";
  };

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "animals", label: "Animal Listings", count: animals.length },
    { id: "applications", label: "Applications", count: applications.length },
    { id: "visits", label: "Visit Requests", count: visits.length },
    { id: "lost-found", label: "Lost & Found", count: lostFoundReports.length },
  ];

  return (
    <DashboardLayout
      roleLabel="Shelter Management"
      title={`Welcome, ${user.name || "Shelter"}`}
      subtitle="Oversee animal listings, review adoption and foster applications, and coordinate shelter visits."
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      headerAction={
        <Link to="/add-animal" className="ed-btn ed-btn-primary">
          + Add Animal Listing
        </Link>
      }
    >
      {notice && <div className="ed-alert ed-alert-success">{notice}</div>}
      {error && <div className="ed-alert ed-alert-error">{error}</div>}

      <div className="ed-stats-row">
        <div className="ed-stat-box">
          <span>Total Listings</span>
          <strong>{loading ? "…" : animals.length}</strong>
        </div>
        <div className="ed-stat-box sage">
          <span>Available Pets</span>
          <strong>{loading ? "…" : availableCount}</strong>
        </div>
        <div className="ed-stat-box gold">
          <span>Pending Applications</span>
          <strong>{loading ? "…" : pendingAppsCount}</strong>
        </div>
        <div className="ed-stat-box red">
          <span>Pending Visit Requests</span>
          <strong>{loading ? "…" : pendingVisitsCount}</strong>
        </div>
      </div>

      {loading ? (
        <div className="ed-empty">Loading shelter workspace...</div>
      ) : (
        <>
          {/* ANIMAL LISTINGS SECTION */}
          {(activeSection === "overview" || activeSection === "animals") && (
            <section style={{ marginBottom: 38 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <h2 className="ed-serif" style={{ fontSize: 22, margin: 0 }}>
                  My Animal Listings
                </h2>
                <Link to="/add-animal" className="ed-btn ed-btn-secondary">
                  + Add Animal
                </Link>
              </div>

              {animals.length === 0 ? (
                <div className="ed-empty">
                  <h3>No animals listed yet</h3>
                  <p>Publish your first animal profile so adopters can discover them.</p>
                  <Link to="/add-animal" className="ed-btn ed-btn-primary">
                    Add First Animal
                  </Link>
                </div>
              ) : (
                <div className="ed-table-wrap">
                  <table className="ed-table">
                    <thead>
                      <tr>
                        <th>Animal</th>
                        <th>Species / Breed</th>
                        <th>Age &amp; Gender</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {animals.map((animal) => (
                        <tr key={animal._id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              {animal.image ? (
                                <img
                                  src={getImageUrl(animal.image)}
                                  alt={animal.name}
                                  style={{
                                    width: 44,
                                    height: 44,
                                    objectFit: "cover",
                                    borderRadius: 6,
                                  }}
                                />
                              ) : (
                                <div
                                  style={{
                                    width: 44,
                                    height: 44,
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
                          <td>
                            {animal.age} yrs · {animal.gender}
                          </td>
                          <td>{animal.location}</td>
                          <td>
                            <span className={`ed-badge ${getBadgeClass(animal.status)}`}>
                              {animal.status}
                            </span>
                          </td>
                          <td>
                            {animal.status === "Available" ? (
                              <div style={{ display: "flex", gap: 8 }}>
                                <Link
                                  to={`/edit-animal/${animal._id}`}
                                  className="ed-btn ed-btn-outline"
                                  style={{ padding: "6px 12px", fontSize: 12 }}
                                >
                                  Edit
                                </Link>
                                <button
                                  type="button"
                                  className="ed-btn ed-btn-danger"
                                  style={{ padding: "6px 12px", fontSize: 12 }}
                                  onClick={() => deleteAnimal(animal._id)}
                                >
                                  Delete
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: 12, color: "var(--pc-ink-soft)" }}>
                                Placed
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* APPLICATIONS SECTION */}
          {(activeSection === "overview" || activeSection === "applications") && (
            <section style={{ marginBottom: 38 }}>
              <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 14px" }}>
                Applications Received
              </h2>

              {applications.length === 0 ? (
                <div className="ed-empty">
                  <h3>No applications received yet</h3>
                  <p>Applications submitted for your animals will appear here.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {applications.map((app) => (
                    <article className="ed-surface" key={app._id}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 12,
                          paddingBottom: 14,
                          borderBottom: "1px solid var(--pc-border-subtle)",
                          marginBottom: 14,
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <h3 className="ed-serif" style={{ fontSize: 20, margin: "0 0 3px" }}>
                            {app.animal?.name || "Animal"} — {app.applicationType}
                          </h3>
                          <span style={{ fontSize: 12.5, color: "var(--pc-ink-soft)" }}>
                            Submitted{" "}
                            {app.createdAt
                              ? new Date(app.createdAt).toLocaleDateString()
                              : "N/A"}
                          </span>
                        </div>
                        <span className={`ed-badge ${getBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                          gap: 12,
                          fontSize: 13,
                          marginBottom: 14,
                        }}
                      >
                        <div>
                          <span style={{ color: "var(--pc-ink-soft)", display: "block" }}>
                            Applicant
                          </span>
                          <strong>{app.applicant?.name || "N/A"}</strong>
                        </div>
                        <div>
                          <span style={{ color: "var(--pc-ink-soft)", display: "block" }}>
                            Email
                          </span>
                          <strong>{app.applicant?.email || "N/A"}</strong>
                        </div>
                        <div>
                          <span style={{ color: "var(--pc-ink-soft)", display: "block" }}>
                            Phone
                          </span>
                          <strong>{app.contactNumber || "N/A"}</strong>
                        </div>
                        <div>
                          <span style={{ color: "var(--pc-ink-soft)", display: "block" }}>
                            Address
                          </span>
                          <strong>{app.address || "N/A"}</strong>
                        </div>
                      </div>

                      <div
                        style={{
                          background: "var(--pc-warm-white)",
                          border: "1px solid var(--pc-border-subtle)",
                          borderRadius: 6,
                          padding: 12,
                          fontSize: 13.5,
                          color: "var(--pc-ink-muted)",
                        }}
                      >
                        <strong style={{ color: "var(--pc-brown)" }}>Reason: </strong>
                        {app.reason}
                      </div>

                      {app.status === "Pending" && (
                        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                          <button
                            type="button"
                            className="ed-btn ed-btn-sage"
                            onClick={() => updateApplicationStatus(app._id, "Approved")}
                          >
                            Approve Application
                          </button>
                          <button
                            type="button"
                            className="ed-btn ed-btn-danger"
                            onClick={() => updateApplicationStatus(app._id, "Rejected")}
                          >
                            Reject Application
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* VISIT REQUESTS SECTION */}
          {(activeSection === "overview" || activeSection === "visits") && (
            <section>
              <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 14px" }}>
                Shelter Visit Requests
              </h2>

              {visits.length === 0 ? (
                <div className="ed-empty">
                  <h3>No visit requests yet</h3>
                  <p>Scheduled visitor requests will appear here for approval.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {visits.map((visit) => (
                    <article className="ed-surface" key={visit._id}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 12,
                          paddingBottom: 14,
                          borderBottom: "1px solid var(--pc-border-subtle)",
                          marginBottom: 14,
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <h3 className="ed-serif" style={{ fontSize: 20, margin: "0 0 3px" }}>
                            {visit.visitorName} — {visit.visitDate} ({visit.timeSlot})
                          </h3>
                          <span style={{ fontSize: 13, color: "var(--pc-ink-soft)" }}>
                            Pet:{" "}
                            {visit.animal?.name
                              ? `${visit.animal.name} (${visit.animal.species})`
                              : "General Shelter Visit"}{" "}
                            · {visit.visitorsCount}{" "}
                            {visit.visitorsCount === 1 ? "visitor" : "visitors"}
                          </span>
                        </div>
                        <span className={`ed-badge ${getBadgeClass(visit.status)}`}>
                          {visit.status}
                        </span>
                      </div>

                      <div style={{ fontSize: 13, color: "var(--pc-ink-muted)", marginBottom: 12 }}>
                        <strong>Contact:</strong> {visit.visitorPhone}
                        {visit.visitorEmail ? ` · ${visit.visitorEmail}` : ""}
                        {visit.notes ? ` — "${visit.notes}"` : ""}
                      </div>

                      {["Pending", "Approved"].includes(visit.status) && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          <div className="ed-field">
                            <input
                              type="text"
                              placeholder="Optional note for the visitor..."
                              value={visitNotes[visit._id] ?? visit.shelterNote ?? ""}
                              onChange={(e) =>
                                setVisitNotes({
                                  ...visitNotes,
                                  [visit._id]: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                            {visit.status === "Pending" && (
                              <>
                                <button
                                  type="button"
                                  className="ed-btn ed-btn-sage"
                                  onClick={() => updateVisitStatus(visit._id, "Approved")}
                                >
                                  Approve Visit
                                </button>
                                <button
                                  type="button"
                                  className="ed-btn ed-btn-danger"
                                  onClick={() => updateVisitStatus(visit._id, "Rejected")}
                                >
                                  Reject Visit
                                </button>
                              </>
                            )}
                            {visit.status === "Approved" && (
                              <button
                                type="button"
                                className="ed-btn ed-btn-primary"
                                onClick={() => updateVisitStatus(visit._id, "Completed")}
                              >
                                Mark Completed
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* LOST & FOUND SECTION */}
          {(activeSection === "overview" || activeSection === "lost-found") && (
            <section style={{ marginTop: 38 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <h2 className="ed-serif" style={{ fontSize: 22, margin: 0 }}>
                  Lost &amp; Found Reports
                </h2>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link to="/lost-and-found?tab=submit" className="ed-btn ed-btn-primary">
                    + Submit Report
                  </Link>
                  <Link to="/lost-and-found" className="ed-btn ed-btn-outline">
                    Open Alert Board
                  </Link>
                </div>
              </div>

              {myReports.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <h3 style={{ fontSize: 15, margin: "0 0 10px", color: "var(--pc-dark-brown)" }}>
                    My Shelter Reports ({myReports.length})
                  </h3>
                  <div className="ed-table-wrap">
                    <table className="ed-table">
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>Pet</th>
                          <th>Location</th>
                          <th>Messages</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myReports.map((report) => (
                          <tr key={report._id}>
                            <td>
                              <span className={`ed-badge ${getBadgeClass(report.reportType)}`}>
                                {report.reportType}
                              </span>
                            </td>
                            <td>
                              <strong>{report.petName || "Unknown"}</strong> ({report.species})
                            </td>
                            <td>{report.location}</td>
                            <td>{report.messages?.length || 0}</td>
                            <td>
                              <select
                                aria-label="Update report status"
                                value={report.status}
                                onChange={(e) => updateReportStatus(report._id, e.target.value)}
                                style={{
                                  height: 34,
                                  padding: "0 10px",
                                  borderRadius: 6,
                                  border: "1px solid var(--pc-border)",
                                  background: "var(--pc-warm-white)",
                                  fontSize: 12.5,
                                  fontWeight: 600,
                                }}
                              >
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Reunited">Reunited</option>
                                <option value="Closed">Closed</option>
                              </select>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="ed-btn ed-btn-danger"
                                style={{ padding: "6px 12px", fontSize: 12 }}
                                onClick={() => deleteReport(report._id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <h3 style={{ fontSize: 15, margin: "0 0 10px", color: "var(--pc-dark-brown)" }}>
                Community Lost &amp; Found Alerts ({lostFoundReports.length})
              </h3>
              {lostFoundReports.length === 0 ? (
                <div className="ed-empty">
                  <h3>No Lost &amp; Found reports</h3>
                  <p>Community lost and found pet reports will appear here.</p>
                </div>
              ) : (
                <div className="ed-table-wrap">
                  <table className="ed-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Pet</th>
                        <th>Location</th>
                        <th>Date</th>
                        <th>Contact</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lostFoundReports.map((report) => (
                        <tr key={report._id}>
                          <td>
                            <span className={`ed-badge ${getBadgeClass(report.reportType)}`}>
                              {report.reportType}
                            </span>
                          </td>
                          <td>
                            <strong>{report.petName || "Unknown"}</strong> ({report.species}
                            {report.breed ? ` · ${report.breed}` : ""})
                          </td>
                          <td>{report.location}</td>
                          <td>
                            {report.dateOccurred
                              ? new Date(report.dateOccurred).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td>
                            {report.contactName} · {report.contactPhone}
                          </td>
                          <td>
                            <span className={`ed-badge ${getBadgeClass(report.status)}`}>
                              {report.status}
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

export default ShelterDashboard;
