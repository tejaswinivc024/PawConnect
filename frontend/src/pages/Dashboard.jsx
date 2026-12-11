import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import api, {
  getApiErrorMessage,
  getImageUrl,
  getStoredUser,
} from "../api/axios";

function Dashboard() {
  const [activeSection, setActiveSection] = useState("overview");
  const [applications, setApplications] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = getStoredUser() || {};

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/applications/my-applications"),
      api.get("/wishlist").catch(() => ({ data: [] })),
      api.get("/visits/my-visits").catch(() => ({ data: [] })),
    ])
      .then(([appsRes, wishRes, visitsRes]) => {
        if (!active) return;
        setApplications(appsRes.data || []);
        setWishlistCount(Array.isArray(wishRes.data) ? wishRes.data.length : 0);
        setVisits(Array.isArray(visitsRes.data) ? visitsRes.data : []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load your dashboard."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totalApplications = applications.length;
  const pendingApplications = applications.filter((a) => a.status === "Pending").length;
  const approvedApplications = applications.filter((a) => a.status === "Approved").length;

  const getBadgeClass = (status) => {
    if (status === "Approved" || status === "Completed") return "ed-badge-sage";
    if (status === "Rejected" || status === "Cancelled") return "ed-badge-red";
    return "ed-badge-gold";
  };

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "applications", label: "My Applications", count: totalApplications },
    { id: "visits", label: "Shelter Visits", count: visits.length },
  ];

  return (
    <DashboardLayout
      roleLabel="Adopter & Foster Portal"
      title={`Welcome, ${user.name || "Member"}`}
      subtitle="Follow your adoption applications, saved wishlist companions, and upcoming shelter visits."
      navItems={navItems}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      showQuickLinks
      headerAction={
        <Link to="/animals" className="ed-btn ed-btn-primary">
          Explore Available Pets
        </Link>
      }
    >
      {error && <div className="ed-alert ed-alert-error">{error}</div>}

      <div className="ed-stats-row">
        <div className="ed-stat-box">
          <span>Total Applications</span>
          <strong>{loading ? "…" : totalApplications}</strong>
        </div>
        <div className="ed-stat-box gold">
          <span>Pending Review</span>
          <strong>{loading ? "…" : pendingApplications}</strong>
        </div>
        <div className="ed-stat-box sage">
          <span>Approved</span>
          <strong>{loading ? "…" : approvedApplications}</strong>
        </div>
        <div className="ed-stat-box">
          <span>Saved in Wishlist</span>
          <strong>{loading ? "…" : wishlistCount}</strong>
        </div>
      </div>

      {loading ? (
        <div className="ed-empty">Loading your dashboard...</div>
      ) : (
        <>
          {(activeSection === "overview" || activeSection === "applications") && (
            <section style={{ marginBottom: 34 }}>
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
                  Adoption &amp; Foster Applications
                </h2>
                {activeSection === "overview" && applications.length > 0 && (
                  <button
                    type="button"
                    className="ed-btn ed-btn-outline"
                    onClick={() => setActiveSection("applications")}
                  >
                    View All ({applications.length})
                  </button>
                )}
              </div>

              {applications.length === 0 ? (
                <div className="ed-empty">
                  <h3>No applications submitted yet</h3>
                  <p>
                    Explore available animals and submit an adoption or foster
                    application when you find the right match.
                  </p>
                  <Link to="/animals" className="ed-btn ed-btn-primary">
                    Browse Pets
                  </Link>
                </div>
              ) : (
                <div className="ed-table-wrap">
                  <table className="ed-table">
                    <thead>
                      <tr>
                        <th>Pet</th>
                        <th>Type</th>
                        <th>Location</th>
                        <th>Submitted</th>
                        <th>Status</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((app) => (
                        <tr key={app._id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              {app.animal?.image ? (
                                <img
                                  src={getImageUrl(app.animal.image)}
                                  alt={app.animal.name}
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
                              <div>
                                <strong style={{ display: "block" }}>
                                  {app.animal?.name || "Animal"}
                                </strong>
                                <span style={{ fontSize: 12, color: "var(--pc-ink-soft)" }}>
                                  {app.animal?.species} {app.animal?.breed ? `· ${app.animal.breed}` : ""}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="ed-badge ed-badge-beige">
                              {app.applicationType}
                            </span>
                          </td>
                          <td>{app.animal?.location || "N/A"}</td>
                          <td>
                            {app.createdAt
                              ? new Date(app.createdAt).toLocaleDateString()
                              : "N/A"}
                          </td>
                          <td>
                            <span className={`ed-badge ${getBadgeClass(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                          <td>
                            {app.animal?._id && (
                              <Link
                                to={`/animals/${app.animal._id}`}
                                className="ed-btn ed-btn-outline"
                                style={{ padding: "6px 12px", fontSize: 12 }}
                              >
                                View Pet
                              </Link>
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

          {(activeSection === "overview" || activeSection === "visits") && (
            <section>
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
                  Scheduled Shelter Visits
                </h2>
                <Link to="/visits" className="ed-btn ed-btn-secondary">
                  Book New Visit
                </Link>
              </div>

              {visits.length === 0 ? (
                <div className="ed-empty">
                  <h3>No shelter visits scheduled</h3>
                  <p>
                    Reserve an open visiting window at a shelter to meet pets in
                    person before applying.
                  </p>
                  <Link to="/visits" className="ed-btn ed-btn-primary">
                    Browse Shelters
                  </Link>
                </div>
              ) : (
                <div className="ed-table-wrap">
                  <table className="ed-table">
                    <thead>
                      <tr>
                        <th>Shelter</th>
                        <th>Pet</th>
                        <th>Date</th>
                        <th>Time Slot</th>
                        <th>Status</th>
                        <th>Shelter Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visits.map((visit) => (
                        <tr key={visit._id}>
                          <td>
                            <strong>{visit.shelter?.name || "Shelter"}</strong>
                          </td>
                          <td>{visit.animal?.name || "General Visit"}</td>
                          <td>{visit.visitDate}</td>
                          <td>{visit.timeSlot}</td>
                          <td>
                            <span className={`ed-badge ${getBadgeClass(visit.status)}`}>
                              {visit.status}
                            </span>
                          </td>
                          <td style={{ color: "var(--pc-ink-muted)" }}>
                            {visit.shelterNote || "—"}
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

export default Dashboard;
