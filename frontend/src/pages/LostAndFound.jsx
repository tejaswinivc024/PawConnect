import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeftIcon, MapPinIcon, SearchIcon } from "../components/Icons";
import api, {
  getApiErrorMessage,
  getDashboardPath,
  getImageUrl,
  getStoredUser,
  getToken,
} from "../api/axios";

const TODAY_STR = new Date().toISOString().split("T")[0];

const initialReportForm = {
  reportType: "Lost",
  petName: "",
  species: "Dog",
  breed: "",
  color: "",
  gender: "Unknown",
  ageEstimate: "",
  location: "",
  dateOccurred: TODAY_STR,
  description: "",
  contactName: "",
  contactPhone: "",
  contactEmail: "",
};

function LostAndFound() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = getToken();
  const user = getStoredUser();
  const isLoggedIn = Boolean(token && user);

  const initialTabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(
    isLoggedIn && (initialTabParam === "submit" || initialTabParam === "my-reports")
      ? initialTabParam
      : "browse"
  );

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    reportType: "All",
    species: "All",
    status: "All",
    location: "",
    search: "",
  });

  const [myReports, setMyReports] = useState([]);
  const [myLoading, setMyLoading] = useState(false);

  const [formData, setFormData] = useState({
    ...initialReportForm,
    contactName: user?.name || "",
    contactEmail: user?.email || "",
  });
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [contactTarget, setContactTarget] = useState(null);
  const [contactForm, setContactForm] = useState({
    senderName: user?.name || "",
    senderPhone: "",
    senderEmail: user?.email || "",
    message: "",
  });
  const [sendingMessage, setSendingMessage] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchReports = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const params = {};
      if (activeFilters.reportType !== "All") params.reportType = activeFilters.reportType;
      if (activeFilters.species !== "All") params.species = activeFilters.species;
      if (activeFilters.status !== "All") params.status = activeFilters.status;
      if (activeFilters.location.trim()) params.location = activeFilters.location.trim();
      if (activeFilters.search.trim()) params.search = activeFilters.search.trim();

      const { data } = await api.get("/lost-found", { params });
      setReports(data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load Lost & Found reports."));
    } finally {
      setLoading(false);
    }
  };

  const fetchMyReports = async () => {
    if (!isLoggedIn) return;
    setMyLoading(true);
    try {
      const { data } = await api.get("/lost-found/my-reports");
      setMyReports(data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load your reports."));
    } finally {
      setMyLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api
      .get("/lost-found")
      .then(({ data }) => {
        if (active) setReports(data || []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load Lost & Found reports."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    if (isLoggedIn) {
      api
        .get("/lost-found/my-reports")
        .then(({ data }) => {
          if (active) setMyReports(data || []);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [isLoggedIn]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchReports(filters);
  };

  const handleResetFilters = () => {
    const reset = {
      reportType: "All",
      species: "All",
      status: "All",
      location: "",
      search: "",
    };
    setFilters(reset);
    fetchReports(reset);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be under 5 MB.");
      return;
    }
    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const resetReportForm = () => {
    setEditingId(null);
    setFormData({
      ...initialReportForm,
      contactName: user?.name || "",
      contactEmail: user?.email || "",
    });
    setImageFile(null);
    setImagePreview("");
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, value);
      });
      if (imageFile) {
        payload.append("image", imageFile);
      }

      if (editingId) {
        await api.put(`/lost-found/${editingId}`, payload);
        setNotice("Your report has been updated.");
      } else {
        await api.post("/lost-found", payload);
        setNotice(`${formData.reportType} pet report published successfully.`);
      }

      resetReportForm();
      await Promise.all([fetchReports(), fetchMyReports()]);
      setActiveTab("my-reports");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to save report."));
    } finally {
      setSubmitting(false);
    }
  };

  const startEditReport = (report) => {
    setEditingId(report._id);
    setFormData({
      reportType: report.reportType || "Lost",
      petName: report.petName || "",
      species: report.species || "Dog",
      breed: report.breed || "",
      color: report.color || "",
      gender: report.gender || "Unknown",
      ageEstimate: report.ageEstimate || "",
      location: report.location || "",
      dateOccurred: report.dateOccurred
        ? new Date(report.dateOccurred).toISOString().split("T")[0]
        : "",
      description: report.description || "",
      contactName: report.contactName || "",
      contactPhone: report.contactPhone || "",
      contactEmail: report.contactEmail || "",
    });
    setImageFile(null);
    setImagePreview(report.image ? getImageUrl(report.image) : "");
    setActiveTab("submit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStatusChange = async (reportId, newStatus) => {
    setError("");
    setNotice("");
    try {
      await api.patch(`/lost-found/${reportId}/status`, { status: newStatus });
      setNotice(`Report status updated to ${newStatus}.`);
      await Promise.all([fetchReports(), fetchMyReports()]);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update report status."));
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/lost-found/${reportId}`);
      setNotice("Report deleted.");
      await Promise.all([fetchReports(), fetchMyReports()]);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to delete report."));
    }
  };

  const handleSendContact = async (e) => {
    e.preventDefault();
    if (!contactTarget) return;
    setSendingMessage(true);
    setError("");
    setNotice("");

    try {
      await api.post(`/lost-found/${contactTarget._id}/contact`, contactForm);
      setNotice(
        `Message delivered to ${contactTarget.contactName}. Direct phone: ${contactTarget.contactPhone}`
      );
      setContactTarget(null);
      setContactForm({
        senderName: user?.name || "",
        senderPhone: "",
        senderEmail: user?.email || "",
        message: "",
      });
      if (isLoggedIn) fetchMyReports();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to send message."));
    } finally {
      setSendingMessage(false);
    }
  };

  const switchTab = (tabName) => {
    if ((tabName === "submit" || tabName === "my-reports") && !isLoggedIn) {
      navigate("/login", { state: { from: `/lost-and-found?tab=${tabName}` } });
      return;
    }
    setActiveTab(tabName);
    if (tabName === "browse") {
      setSearchParams({});
    } else {
      setSearchParams({ tab: tabName });
    }
    if (tabName === "my-reports" && isLoggedIn) {
      fetchMyReports();
    }
  };

  const getStatusBadge = (status) => {
    if (status === "Reunited") return "ed-badge-sage";
    if (status === "In Progress") return "ed-badge-gold";
    if (status === "Closed") return "ed-badge-red";
    return "ed-badge-beige";
  };

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .lf-seg {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .lf-seg-btn {
          padding: 9px 17px;
          border-radius: 6px;
          border: 1px solid var(--pc-border);
          background: var(--pc-surface);
          color: var(--pc-ink-muted);
          font-size: 13.5px;
          font-weight: 700;
        }

        .lf-seg-btn.active {
          background: var(--pc-brown);
          color: var(--pc-warm-white);
          border-color: var(--pc-brown);
        }

        .lf-filter-strip {
          background: var(--pc-surface);
          border: 1px solid var(--pc-border);
          border-radius: 10px;
          padding: 18px 20px;
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr 1.1fr auto;
          gap: 12px;
          align-items: end;
          margin: 26px 0;
        }

        .lf-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
          padding-bottom: 64px;
        }

        .lf-card {
          background: var(--pc-surface);
          border: 1px solid var(--pc-border);
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .lf-card.is-lost {
          border-top: 3px solid var(--pc-muted-red);
        }

        .lf-card.is-found {
          border-top: 3px solid var(--pc-sage);
        }

        .lf-photo {
          height: 235px;
          background: var(--pc-beige);
          overflow: hidden;
        }

        .lf-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .lf-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .lf-meta-strip {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          border-top: 1px solid var(--pc-border-subtle);
          border-bottom: 1px solid var(--pc-border-subtle);
          padding: 12px 0;
          margin: 12px 0;
          font-size: 12.5px;
          color: var(--pc-ink-soft);
        }

        .lf-meta-strip strong {
          display: block;
          color: var(--pc-brown);
          font-size: 13px;
          margin-top: 2px;
        }

        .lf-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .lf-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(62, 48, 40, 0.56);
          z-index: 300;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .lf-modal {
          background: var(--pc-surface);
          border: 1px solid var(--pc-border);
          border-radius: 10px;
          max-width: 520px;
          width: 100%;
          padding: 28px;
          max-height: 90vh;
          overflow-y: auto;
        }

        @media (max-width: 1040px) {
          .lf-filter-strip {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .lf-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .lf-filter-strip,
          .lf-grid,
          .lf-form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header className="ed-page-header">
        <div className="ed-wrap ed-page-header-row">
          <div>
            <span className="ed-eyebrow">COMMUNITY REUNIFICATION</span>
            <h1 className="ed-page-title">Lost &amp; Found Pets</h1>
            <p className="ed-page-lead">
              Report missing or found pets with photographs, search local
              sightings, contact report owners, and manage active alert statuses.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {isLoggedIn && (
              <Link to={getDashboardPath(user?.role)} className="ed-btn ed-btn-outline">
                <ArrowLeftIcon size={15} />
                <span>Back to Dashboard</span>
              </Link>
            )}
            <div className="lf-seg">
            <button
              type="button"
              className={`lf-seg-btn ${activeTab === "browse" ? "active" : ""}`}
              onClick={() => switchTab("browse")}
            >
              Alert Board ({reports.length})
            </button>
            <button
              type="button"
              className={`lf-seg-btn ${activeTab === "submit" ? "active" : ""}`}
              onClick={() => {
                if (activeTab !== "submit") resetReportForm();
                switchTab("submit");
              }}
            >
              {editingId ? "Edit Report" : "Submit Report"}
            </button>
            <button
              type="button"
              className={`lf-seg-btn ${activeTab === "my-reports" ? "active" : ""}`}
              onClick={() => switchTab("my-reports")}
            >
              My Reports {isLoggedIn ? `(${myReports.length})` : ""}
            </button>
            </div>
          </div>
        </div>
      </header>

      <main className="ed-main ed-wrap" style={{ paddingTop: 24, paddingBottom: 64 }}>
        {notice && <div className="ed-alert ed-alert-success">{notice}</div>}
        {error && <div className="ed-alert ed-alert-error">{error}</div>}

        {activeTab === "browse" && (
          <>
            <form className="lf-filter-strip" onSubmit={handleFilterSubmit}>
              <div className="ed-field">
                <label htmlFor="lf-search">Search Keyword</label>
                <div style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: 12,
                      top: 13,
                      color: "var(--pc-ink-soft)",
                      pointerEvents: "none",
                    }}
                  >
                    <SearchIcon size={15} />
                  </span>
                  <input
                    id="lf-search"
                    type="text"
                    style={{ paddingLeft: 36 }}
                    placeholder="Pet name, breed, collar..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  />
                </div>
              </div>

              <div className="ed-field">
                <label htmlFor="lf-type">Alert Type</label>
                <select
                  id="lf-type"
                  value={filters.reportType}
                  onChange={(e) =>
                    setFilters({ ...filters, reportType: e.target.value })
                  }
                >
                  <option value="All">All Alerts</option>
                  <option value="Lost">Lost</option>
                  <option value="Found">Found</option>
                </select>
              </div>

              <div className="ed-field">
                <label htmlFor="lf-species">Species</label>
                <select
                  id="lf-species"
                  value={filters.species}
                  onChange={(e) => setFilters({ ...filters, species: e.target.value })}
                >
                  <option value="All">All Species</option>
                  <option value="Dog">Dog</option>
                  <option value="Cat">Cat</option>
                  <option value="Bird">Bird</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="ed-field">
                <label htmlFor="lf-status">Status</label>
                <select
                  id="lf-status"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Reunited">Reunited</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="ed-field">
                <label htmlFor="lf-location">Area / City</label>
                <input
                  id="lf-location"
                  type="text"
                  placeholder="Location..."
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                />
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button type="submit" className="ed-btn ed-btn-primary" style={{ height: 44 }}>
                  Apply
                </button>
                <button
                  type="button"
                  className="ed-btn ed-btn-outline"
                  style={{ height: 44 }}
                  onClick={handleResetFilters}
                >
                  Reset
                </button>
              </div>
            </form>

            {loading ? (
              <div className="ed-empty">Loading Lost &amp; Found alert board...</div>
            ) : reports.length === 0 ? (
              <div className="ed-empty">
                <h3>No matching reports</h3>
                <p>Clear your filters or publish a new Lost or Found report.</p>
                <button
                  type="button"
                  className="ed-btn ed-btn-primary"
                  onClick={() => switchTab("submit")}
                >
                  Publish a Report
                </button>
              </div>
            ) : (
              <div className="lf-grid">
                {reports.map((report) => (
                  <article
                    className={`lf-card ${
                      report.reportType === "Lost" ? "is-lost" : "is-found"
                    }`}
                    key={report._id}
                  >
                    <div className="lf-photo">
                      {report.image ? (
                        <img src={getImageUrl(report.image)} alt={report.petName} />
                      ) : (
                        <div
                          style={{
                            height: "100%",
                            display: "grid",
                            placeItems: "center",
                            color: "var(--pc-ink-muted)",
                            fontSize: 13.5,
                          }}
                        >
                          No photograph uploaded
                        </div>
                      )}
                    </div>

                    <div className="lf-body">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 10,
                        }}
                      >
                        <span
                          className={`ed-badge ${
                            report.reportType === "Lost" ? "ed-badge-red" : "ed-badge-sage"
                          }`}
                        >
                          {report.reportType} Pet
                        </span>
                        <span className={`ed-badge ${getStatusBadge(report.status)}`}>
                          {report.status}
                        </span>
                      </div>

                      <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 4px" }}>
                        {report.petName || "Unknown Pet"}
                      </h2>
                      <p style={{ margin: 0, fontSize: 13, color: "var(--pc-medium-brown)", fontWeight: 600 }}>
                        {report.species}
                        {report.breed ? ` · ${report.breed}` : ""}
                        {report.color ? ` · ${report.color}` : ""}
                      </p>

                      <div className="lf-meta-strip">
                        <div>
                          Location
                          <strong style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <MapPinIcon size={13} />
                            {report.location}
                          </strong>
                        </div>
                        <div>
                          Date {report.reportType}
                          <strong>
                            {report.dateOccurred
                              ? new Date(report.dateOccurred).toLocaleDateString()
                              : "N/A"}
                          </strong>
                        </div>
                      </div>

                      <p
                        style={{
                          fontSize: 13.5,
                          color: "var(--pc-ink-muted)",
                          margin: "0 0 18px",
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {report.description}
                      </p>

                      <button
                        type="button"
                        className="ed-btn ed-btn-dark"
                        style={{ marginTop: "auto", width: "100%" }}
                        onClick={() => setContactTarget(report)}
                      >
                        Contact Report Owner
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === "submit" && (
          <div className="ed-surface" style={{ maxWidth: 840, margin: "8px auto 0", padding: 34 }}>
            {!isLoggedIn ? (
              <div className="ed-empty" style={{ border: "none", padding: 24 }}>
                <h3>Sign in to publish a report</h3>
                <p>
                  Authenticated accounts can upload pet photos, manage report
                  statuses, and view incoming sighting messages.
                </p>
                <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                  <Link to="/login" className="ed-btn ed-btn-primary">
                    Sign In
                  </Link>
                  <Link to="/register" className="ed-btn ed-btn-outline">
                    Create Account
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitReport}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: 18,
                    marginBottom: 22,
                    borderBottom: "1px solid var(--pc-border)",
                    flexWrap: "wrap",
                    gap: 12,
                  }}
                >
                  <div>
                    <span className="ed-eyebrow">REPORT DETAILS</span>
                    <h2 className="ed-serif" style={{ fontSize: 28, margin: 0 }}>
                      {editingId ? "Update Lost / Found Report" : "Publish Lost or Found Report"}
                    </h2>
                  </div>
                  {editingId && (
                    <button
                      type="button"
                      className="ed-btn ed-btn-outline"
                      onClick={resetReportForm}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="lf-form-grid">
                  <div className="ed-field">
                    <label htmlFor="report-type">Report Type *</label>
                    <select
                      id="report-type"
                      value={formData.reportType}
                      onChange={(e) =>
                        setFormData({ ...formData, reportType: e.target.value })
                      }
                      required
                    >
                      <option value="Lost">Lost Pet</option>
                      <option value="Found">Found Pet</option>
                    </select>
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-species">Species *</label>
                    <select
                      id="report-species"
                      value={formData.species}
                      onChange={(e) =>
                        setFormData({ ...formData, species: e.target.value })
                      }
                      required
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Bird">Bird</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-pet-name">
                      Pet Name {formData.reportType === "Found" ? "(Optional)" : "*"}
                    </label>
                    <input
                      id="report-pet-name"
                      type="text"
                      placeholder="e.g., Buddy or Unknown"
                      value={formData.petName}
                      onChange={(e) =>
                        setFormData({ ...formData, petName: e.target.value })
                      }
                      required={formData.reportType === "Lost"}
                    />
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-breed">Breed</label>
                    <input
                      id="report-breed"
                      type="text"
                      placeholder="e.g., Labrador, Tabby"
                      value={formData.breed}
                      onChange={(e) =>
                        setFormData({ ...formData, breed: e.target.value })
                      }
                    />
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-color">Color &amp; Markings</label>
                    <input
                      id="report-color"
                      type="text"
                      placeholder="e.g., Tan coat, blue collar"
                      value={formData.color}
                      onChange={(e) =>
                        setFormData({ ...formData, color: e.target.value })
                      }
                    />
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-gender">Gender</label>
                    <select
                      id="report-gender"
                      value={formData.gender}
                      onChange={(e) =>
                        setFormData({ ...formData, gender: e.target.value })
                      }
                    >
                      <option value="Unknown">Unknown</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-location">Last Seen / Found Location *</label>
                    <input
                      id="report-location"
                      type="text"
                      placeholder="Street, park, or city"
                      value={formData.location}
                      onChange={(e) =>
                        setFormData({ ...formData, location: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-date">Date Lost / Found *</label>
                    <input
                      id="report-date"
                      type="date"
                      value={formData.dateOccurred}
                      onChange={(e) =>
                        setFormData({ ...formData, dateOccurred: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-contact-name">Contact Name *</label>
                    <input
                      id="report-contact-name"
                      type="text"
                      value={formData.contactName}
                      onChange={(e) =>
                        setFormData({ ...formData, contactName: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-contact-phone">Contact Phone *</label>
                    <input
                      id="report-contact-phone"
                      type="tel"
                      value={formData.contactPhone}
                      onChange={(e) =>
                        setFormData({ ...formData, contactPhone: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-contact-email">Contact Email</label>
                    <input
                      id="report-contact-email"
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, contactEmail: e.target.value })
                      }
                    />
                  </div>

                  <div className="ed-field">
                    <label htmlFor="report-image">Photograph (Max 5 MB)</label>
                    <input
                      id="report-image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </div>
                </div>

                {imagePreview && (
                  <div style={{ marginTop: 16 }}>
                    <img
                      src={imagePreview}
                      alt="Pet preview"
                      style={{
                        width: 190,
                        height: 140,
                        objectFit: "cover",
                        borderRadius: 8,
                        border: "1px solid var(--pc-border)",
                      }}
                    />
                  </div>
                )}

                <div className="ed-field" style={{ marginTop: 18 }}>
                  <label htmlFor="report-description">Identifying Details *</label>
                  <textarea
                    id="report-description"
                    rows={4}
                    placeholder="Collar details, temperament, microchip status, nearby landmarks..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    required
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 22 }}>
                  <button
                    type="button"
                    className="ed-btn ed-btn-outline"
                    onClick={() => setActiveTab("browse")}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="ed-btn ed-btn-primary"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Saving..."
                      : editingId
                      ? "Save Report Changes"
                      : "Publish Report"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {activeTab === "my-reports" && (
          <>
            {!isLoggedIn ? (
              <div className="ed-empty">
                <h3>Sign in to manage your reports</h3>
                <p>
                  Update reunion statuses, edit report information, and read
                  incoming community sighting messages.
                </p>
                <Link to="/login" className="ed-btn ed-btn-primary">
                  Sign In
                </Link>
              </div>
            ) : myLoading ? (
              <div className="ed-empty">Loading your reports...</div>
            ) : myReports.length === 0 ? (
              <div className="ed-empty">
                <h3>No reports submitted yet</h3>
                <p>Create a Lost or Found report whenever you need community help.</p>
                <button
                  type="button"
                  className="ed-btn ed-btn-primary"
                  onClick={() => setActiveTab("submit")}
                >
                  Create a Report
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {myReports.map((report) => (
                  <article className="ed-surface" key={report._id}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 16,
                        flexWrap: "wrap",
                        paddingBottom: 16,
                        borderBottom: "1px solid var(--pc-border-subtle)",
                      }}
                    >
                      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                        {report.image && (
                          <img
                            src={getImageUrl(report.image)}
                            alt={report.petName}
                            style={{
                              width: 84,
                              height: 84,
                              objectFit: "cover",
                              borderRadius: 8,
                              border: "1px solid var(--pc-border)",
                            }}
                          />
                        )}
                        <div>
                          <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                            <span
                              className={`ed-badge ${
                                report.reportType === "Lost" ? "ed-badge-red" : "ed-badge-sage"
                              }`}
                            >
                              {report.reportType}
                            </span>
                            <span className={`ed-badge ${getStatusBadge(report.status)}`}>
                              {report.status}
                            </span>
                          </div>
                          <h3 className="ed-serif" style={{ fontSize: 21, margin: "0 0 2px" }}>
                            {report.petName || "Unknown Pet"} ({report.species})
                          </h3>
                          <p style={{ margin: 0, fontSize: 13, color: "var(--pc-ink-soft)" }}>
                            {report.location} ·{" "}
                            {report.dateOccurred
                              ? new Date(report.dateOccurred).toLocaleDateString()
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                        <select
                          aria-label="Update status"
                          value={report.status}
                          onChange={(e) => handleStatusChange(report._id, e.target.value)}
                          style={{
                            height: 38,
                            padding: "0 12px",
                            borderRadius: 6,
                            border: "1px solid var(--pc-border)",
                            background: "var(--pc-warm-white)",
                            fontSize: 13,
                            fontWeight: 600,
                          }}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Reunited">Reunited</option>
                          <option value="Closed">Closed</option>
                        </select>
                        <button
                          type="button"
                          className="ed-btn ed-btn-outline"
                          onClick={() => startEditReport(report)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="ed-btn ed-btn-danger"
                          onClick={() => handleDeleteReport(report._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <p style={{ margin: "14px 0", fontSize: 14, color: "var(--pc-ink-muted)" }}>
                      {report.description}
                    </p>

                    <div
                      style={{
                        background: "var(--pc-warm-white)",
                        border: "1px solid var(--pc-border-subtle)",
                        borderRadius: 8,
                        padding: 16,
                      }}
                    >
                      <strong style={{ display: "block", fontSize: 13, marginBottom: 10 }}>
                        Incoming Sighting Messages ({report.messages?.length || 0})
                      </strong>
                      {!report.messages || report.messages.length === 0 ? (
                        <p style={{ margin: 0, fontSize: 13, color: "var(--pc-ink-soft)" }}>
                          No messages received yet.
                        </p>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {report.messages.map((msg) => (
                            <div
                              key={msg._id}
                              style={{
                                background: "#ffffff",
                                border: "1px solid var(--pc-border)",
                                borderRadius: 6,
                                padding: 12,
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  fontSize: 12.5,
                                  fontWeight: 700,
                                  color: "var(--pc-dark-brown)",
                                  marginBottom: 4,
                                  flexWrap: "wrap",
                                  gap: 8,
                                }}
                              >
                                <span>
                                  {msg.senderName}
                                  {msg.senderPhone ? ` · ${msg.senderPhone}` : ""}
                                  {msg.senderEmail ? ` · ${msg.senderEmail}` : ""}
                                </span>
                                <span style={{ color: "var(--pc-ink-soft)", fontWeight: 500 }}>
                                  {msg.createdAt
                                    ? new Date(msg.createdAt).toLocaleString()
                                    : ""}
                                </span>
                              </div>
                              <p style={{ margin: 0, fontSize: 13.5, color: "var(--pc-brown)" }}>
                                {msg.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {contactTarget && (
        <div
          className="lf-modal-backdrop"
          onClick={() => setContactTarget(null)}
        >
          <div className="lf-modal" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <h3 className="ed-serif" style={{ fontSize: 22, margin: 0 }}>
                Contact {contactTarget.contactName}
              </h3>
              <button
                type="button"
                className="ed-btn ed-btn-outline"
                style={{ padding: "6px 12px" }}
                onClick={() => setContactTarget(null)}
              >
                Close
              </button>
            </div>

            <div
              style={{
                background: "var(--pc-warm-white)",
                border: "1px solid var(--pc-border)",
                borderRadius: 8,
                padding: 14,
                marginBottom: 18,
                fontSize: 13.5,
              }}
            >
              <div><strong>Phone:</strong> {contactTarget.contactPhone}</div>
              {contactTarget.contactEmail && (
                <div><strong>Email:</strong> {contactTarget.contactEmail}</div>
              )}
            </div>

            <form
              onSubmit={handleSendContact}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div className="ed-field">
                <label htmlFor="contact-sender-name">Your Name *</label>
                <input
                  id="contact-sender-name"
                  type="text"
                  value={contactForm.senderName}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, senderName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="ed-field">
                <label htmlFor="contact-sender-phone">Your Phone</label>
                <input
                  id="contact-sender-phone"
                  type="tel"
                  value={contactForm.senderPhone}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, senderPhone: e.target.value })
                  }
                />
              </div>

              <div className="ed-field">
                <label htmlFor="contact-sender-email">Your Email</label>
                <input
                  id="contact-sender-email"
                  type="email"
                  value={contactForm.senderEmail}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, senderEmail: e.target.value })
                  }
                />
              </div>

              <div className="ed-field">
                <label htmlFor="contact-message">Sighting / Message *</label>
                <textarea
                  id="contact-message"
                  rows={3}
                  placeholder="Where and when did you see this pet?"
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, message: e.target.value })
                  }
                  required
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  className="ed-btn ed-btn-outline"
                  onClick={() => setContactTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ed-btn ed-btn-primary"
                  disabled={sendingMessage}
                >
                  {sendingMessage ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default LostAndFound;
