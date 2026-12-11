import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeftIcon, CalendarIcon, MapPinIcon, PawLogoIcon } from "../components/Icons";
import api, {
  getApiErrorMessage,
  getDashboardPath,
  getImageUrl,
  getStoredUser,
  getToken,
} from "../api/axios";

const TODAY_DATE = new Date().toISOString().split("T")[0];

function ShelterVisits() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialShelterId = searchParams.get("shelterId") || "";
  const initialAnimalId = searchParams.get("animalId") || "";
  const initialTab = searchParams.get("tab") || "book";

  const token = getToken();
  const user = getStoredUser();
  const isLoggedIn = Boolean(token && user);

  const [activeTab, setActiveTab] = useState(
    isLoggedIn && initialTab === "my-visits" ? "my-visits" : "book"
  );
  const [shelters, setShelters] = useState([]);
  const [shelterSearch, setShelterSearch] = useState("");
  const [loadingShelters, setLoadingShelters] = useState(true);

  const [selectedShelterId, setSelectedShelterId] = useState(initialShelterId);
  const [selectedAnimalId, setSelectedAnimalId] = useState(initialAnimalId);

  const [visitDate, setVisitDate] = useState(TODAY_DATE);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState("");

  const [visitorForm, setVisitorForm] = useState({
    visitorName: user?.name || "",
    visitorPhone: user?.phone || "",
    visitorEmail: user?.email || "",
    visitorsCount: 1,
    notes: "",
  });

  const [myVisits, setMyVisits] = useState([]);
  const [visitsLoading, setVisitsLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchMyVisits = async () => {
    if (!isLoggedIn) return;
    setVisitsLoading(true);
    try {
      const { data } = await api.get("/visits/my-visits");
      setMyVisits(data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load your visit bookings."));
    } finally {
      setVisitsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    api
      .get("/visits/shelters")
      .then(({ data }) => {
        if (!active) return;
        const list = data || [];
        setShelters(list);
        if (list.length > 0 && !initialShelterId) {
          setSelectedShelterId(list[0]._id);
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load shelters."));
      })
      .finally(() => {
        if (active) setLoadingShelters(false);
      });

    if (isLoggedIn) {
      api
        .get("/visits/my-visits")
        .then(({ data }) => {
          if (active) setMyVisits(data || []);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [initialShelterId, isLoggedIn]);

  useEffect(() => {
    if (!selectedShelterId || !visitDate) {
      return;
    }

    let active = true;
    api
      .get("/visits/slots", {
        params: { shelterId: selectedShelterId, date: visitDate },
      })
      .then(({ data }) => {
        if (active) {
          setSlots(data?.slots || []);
          setSelectedSlot("");
          setSlotsLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setSlots([]);
          setSlotsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedShelterId, visitDate]);

  const selectedShelter = shelters.find((s) => s._id === selectedShelterId) || null;

  const filteredShelters = shelters.filter((shelter) => {
    const q = shelterSearch.toLowerCase();
    return (
      (shelter.name || "").toLowerCase().includes(q) ||
      (shelter.address || "").toLowerCase().includes(q)
    );
  });

  const handleSelectShelter = (shelterId) => {
    setSlotsLoading(true);
    setSelectedShelterId(shelterId);
    setSelectedAnimalId("");
    setSelectedSlot("");
    setNotice("");
    setError("");
  };

  const handleBookVisit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!selectedShelterId) {
      setError("Please select a shelter first.");
      return;
    }
    if (!selectedSlot) {
      setError("Please choose an available time slot.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/visits", {
        shelter: selectedShelterId,
        animal: selectedAnimalId || null,
        visitDate,
        timeSlot: selectedSlot,
        ...visitorForm,
      });

      setNotice("Shelter visit booking request submitted.");
      setSelectedSlot("");
      setVisitorForm((prev) => ({ ...prev, notes: "" }));

      const { data } = await api.get("/visits/slots", {
        params: { shelterId: selectedShelterId, date: visitDate },
      });
      setSlots(data?.slots || []);
      await fetchMyVisits();
      setActiveTab("my-visits");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to submit visit booking."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelVisit = async (visitId) => {
    if (!window.confirm("Cancel this shelter visit booking?")) return;
    setError("");
    setNotice("");
    try {
      await api.put(`/visits/${visitId}/cancel`);
      setNotice("Visit booking cancelled.");
      await fetchMyVisits();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to cancel visit."));
    }
  };

  const getVisitBadgeClass = (status) => {
    if (status === "Approved" || status === "Completed") return "ed-badge-sage";
    if (status === "Rejected" || status === "Cancelled") return "ed-badge-red";
    return "ed-badge-gold";
  };

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .vs-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .vs-tab {
          padding: 9px 17px;
          border-radius: 6px;
          border: 1px solid var(--pc-border);
          background: var(--pc-surface);
          color: var(--pc-ink-muted);
          font-size: 13.5px;
          font-weight: 700;
        }

        .vs-tab.active {
          background: var(--pc-brown);
          color: var(--pc-warm-white);
          border-color: var(--pc-brown);
        }

        .vs-studio {
          display: grid;
          grid-template-columns: 0.9fr 1.3fr;
          gap: 28px;
          align-items: start;
          padding-bottom: 64px;
        }

        .vs-shelter-item {
          width: 100%;
          text-align: left;
          padding: 16px;
          border-radius: 8px;
          border: 1px solid var(--pc-border);
          background: var(--pc-warm-white);
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .vs-shelter-item:hover {
          border-color: var(--pc-medium-brown);
        }

        .vs-shelter-item.selected {
          background: var(--pc-beige);
          border-color: var(--pc-brown);
        }

        .vs-pet-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin: 14px 0 24px;
        }

        .vs-pet-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          border-radius: 6px;
          border: 1px solid var(--pc-border);
          background: var(--pc-warm-white);
          text-align: left;
        }

        .vs-pet-card.selected {
          border-color: var(--pc-brown);
          background: var(--pc-beige);
        }

        .vs-pet-thumb {
          width: 50px;
          height: 50px;
          border-radius: 6px;
          object-fit: cover;
          background: var(--pc-beige-deep);
          flex-shrink: 0;
        }

        .vs-slots {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-top: 8px;
        }

        .vs-slot {
          padding: 10px 8px;
          border-radius: 6px;
          border: 1px solid var(--pc-border);
          background: var(--pc-warm-white);
          color: var(--pc-brown);
          font-size: 12.5px;
          font-weight: 700;
        }

        .vs-slot.selected {
          background: var(--pc-brown);
          color: var(--pc-warm-white);
          border-color: var(--pc-brown);
        }

        .vs-slot:disabled {
          background: #f2ebe4;
          color: var(--pc-ink-soft);
          border-style: dashed;
          cursor: not-allowed;
        }

        .vs-visitor-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .vs-bookings-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          padding-bottom: 64px;
        }

        @media (max-width: 960px) {
          .vs-studio,
          .vs-bookings-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .vs-pet-grid,
          .vs-slots,
          .vs-visitor-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header className="ed-page-header">
        <div className="ed-wrap ed-page-header-row">
          <div>
            <span className="ed-eyebrow">IN-PERSON APPOINTMENTS</span>
            <h1 className="ed-page-title">Shelter Visit Booking</h1>
            <p className="ed-page-lead">
              Browse registered shelters, choose a pet to meet, pick a date and
              available time slot, and follow booking approval status.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {isLoggedIn && (
              <Link to={getDashboardPath(user?.role)} className="ed-btn ed-btn-outline">
                <ArrowLeftIcon size={15} />
                <span>Back to Dashboard</span>
              </Link>
            )}
            <div className="vs-tabs">
            <button
              type="button"
              className={`vs-tab ${activeTab === "book" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("book");
                if (searchParams.get("tab")) {
                  const next = new URLSearchParams(searchParams);
                  next.delete("tab");
                  setSearchParams(next);
                }
              }}
            >
              Schedule Visit
            </button>
            <button
              type="button"
              className={`vs-tab ${activeTab === "my-visits" ? "active" : ""}`}
              onClick={() => {
                if (!isLoggedIn) {
                  navigate("/login", { state: { from: "/visits?tab=my-visits" } });
                  return;
                }
                setActiveTab("my-visits");
                fetchMyVisits();
              }}
            >
              My Bookings {isLoggedIn ? `(${myVisits.length})` : ""}
            </button>
            </div>
          </div>
        </div>
      </header>

      <main className="ed-main ed-wrap" style={{ paddingTop: 28 }}>
        {notice && <div className="ed-alert ed-alert-success">{notice}</div>}
        {error && <div className="ed-alert ed-alert-error">{error}</div>}

        {activeTab === "book" && (
          <>
            {loadingShelters ? (
              <div className="ed-empty" style={{ marginBottom: 64 }}>
                Loading partner shelters...
              </div>
            ) : shelters.length === 0 ? (
              <div className="ed-empty" style={{ marginBottom: 64 }}>
                <h3>No shelters registered yet</h3>
                <p>Registered animal shelters will appear here automatically.</p>
              </div>
            ) : (
              <div className="vs-studio">
                <section className="ed-surface">
                  <span className="ed-eyebrow">STEP 01</span>
                  <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 6px" }}>
                    Browse Shelters
                  </h2>
                  <p style={{ margin: "0 0 14px", fontSize: 13.5, color: "var(--pc-ink-muted)" }}>
                    Choose a shelter to view their available animals and slots.
                  </p>

                  <div className="ed-field" style={{ marginBottom: 14 }}>
                    <input
                      type="text"
                      placeholder="Filter by shelter name or address..."
                      value={shelterSearch}
                      onChange={(e) => setShelterSearch(e.target.value)}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {filteredShelters.map((shelter) => (
                      <button
                        type="button"
                        key={shelter._id}
                        className={`vs-shelter-item ${
                          selectedShelterId === shelter._id ? "selected" : ""
                        }`}
                        onClick={() => handleSelectShelter(shelter._id)}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 10,
                            marginBottom: 4,
                          }}
                        >
                          <strong style={{ fontSize: 15, color: "var(--pc-brown)" }}>
                            {shelter.name}
                          </strong>
                          <span className="ed-badge ed-badge-beige">
                            {shelter.animals.length}{" "}
                            {shelter.animals.length === 1 ? "pet" : "pets"}
                          </span>
                        </div>
                        <div style={{ fontSize: 12.5, color: "var(--pc-ink-muted)", display: "flex", alignItems: "center", gap: 5 }}>
                          <MapPinIcon size={13} />
                          <span>{shelter.address || "Address not provided"}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="ed-surface">
                  {!selectedShelter ? (
                    <div className="ed-empty" style={{ border: "none" }}>
                      Select a shelter on the left to begin scheduling.
                    </div>
                  ) : (
                    <>
                      <div
                        style={{
                          paddingBottom: 16,
                          marginBottom: 20,
                          borderBottom: "1px solid var(--pc-border)",
                        }}
                      >
                        <span className="ed-eyebrow">SELECTED SHELTER</span>
                        <h2 className="ed-serif" style={{ fontSize: 26, margin: "0 0 6px" }}>
                          {selectedShelter.name}
                        </h2>
                        <p style={{ margin: 0, fontSize: 13.5, color: "var(--pc-ink-muted)" }}>
                          {selectedShelter.bio ||
                            "Select a pet below and reserve a preferred date and visiting slot."}
                        </p>
                      </div>

                      <span className="ed-eyebrow">STEP 02</span>
                      <h3 style={{ fontSize: 16, margin: "0 0 4px" }}>
                        Select a Pet to Meet (Optional)
                      </h3>
                      <p style={{ margin: 0, fontSize: 13, color: "var(--pc-ink-soft)" }}>
                        Choose a specific companion or a general shelter tour.
                      </p>

                      <div className="vs-pet-grid">
                        <button
                          type="button"
                          className={`vs-pet-card ${
                            selectedAnimalId === "" ? "selected" : ""
                          }`}
                          onClick={() => setSelectedAnimalId("")}
                        >
                          <div
                            className="vs-pet-thumb"
                            style={{
                              display: "grid",
                              placeItems: "center",
                              color: "var(--pc-medium-brown)",
                            }}
                          >
                            <PawLogoIcon size={18} />
                          </div>
                          <div>
                            <strong style={{ display: "block", fontSize: 13.5 }}>
                              General Shelter Visit
                            </strong>
                            <span style={{ fontSize: 12, color: "var(--pc-ink-soft)" }}>
                              Meet available pets on site
                            </span>
                          </div>
                        </button>

                        {selectedShelter.animals.map((animal) => (
                          <button
                            type="button"
                            key={animal._id}
                            className={`vs-pet-card ${
                              selectedAnimalId === animal._id ? "selected" : ""
                            }`}
                            onClick={() => setSelectedAnimalId(animal._id)}
                          >
                            {animal.image ? (
                              <img
                                className="vs-pet-thumb"
                                src={getImageUrl(animal.image)}
                                alt={animal.name}
                              />
                            ) : (
                              <div
                                className="vs-pet-thumb"
                                style={{
                                  display: "grid",
                                  placeItems: "center",
                                  fontSize: 11,
                                  color: "var(--pc-ink-soft)",
                                }}
                              >
                                No photo
                              </div>
                            )}
                            <div>
                              <strong style={{ display: "block", fontSize: 13.5 }}>
                                {animal.name}
                              </strong>
                              <span style={{ fontSize: 12, color: "var(--pc-ink-soft)" }}>
                                {animal.species} · {animal.breed || "Mixed"}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>

                      {!isLoggedIn ? (
                        <div className="ed-empty">
                          <h3>Sign in to reserve a time slot</h3>
                          <p>
                            Log in to submit your shelter visit request and track
                            confirmation status.
                          </p>
                          <Link
                            to="/login"
                            state={{
                              from: selectedShelterId
                                ? `/visits?shelterId=${selectedShelterId}${
                                    selectedAnimalId ? `&animalId=${selectedAnimalId}` : ""
                                  }`
                                : "/visits",
                            }}
                            className="ed-btn ed-btn-primary"
                          >
                            Sign In to Book
                          </Link>
                        </div>
                      ) : user?.role === "shelter" ? (
                        <div className="ed-alert ed-alert-error">
                          Shelter accounts manage incoming visits from the{" "}
                          <Link to="/shelter-dashboard" style={{ textDecoration: "underline" }}>
                            Shelter Portal
                          </Link>
                          .
                        </div>
                      ) : (
                        <form onSubmit={handleBookVisit}>
                          <span className="ed-eyebrow">STEP 03</span>
                          <h3 style={{ fontSize: 16, margin: "0 0 12px" }}>
                            Select Date &amp; Available Time Slot
                          </h3>

                          <div className="ed-field" style={{ maxWidth: 260, marginBottom: 16 }}>
                            <label htmlFor="visit-date">Preferred Date *</label>
                            <input
                              id="visit-date"
                              type="date"
                              min={TODAY_DATE}
                              value={visitDate}
                              onChange={(e) => {
                                setSlotsLoading(true);
                                setVisitDate(e.target.value);
                              }}
                              required
                            />
                          </div>

                          <div style={{ marginBottom: 24 }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: 12.5,
                                fontWeight: 700,
                                color: "var(--pc-dark-brown)",
                                marginBottom: 6,
                              }}
                            >
                              Available Visiting Windows *
                            </label>
                            {slotsLoading ? (
                              <p style={{ fontSize: 13, color: "var(--pc-ink-soft)" }}>
                                Checking live slot availability...
                              </p>
                            ) : (
                              <div className="vs-slots">
                                {slots.map((slotObj) => (
                                  <button
                                    type="button"
                                    key={slotObj.timeSlot}
                                    disabled={!slotObj.available}
                                    className={`vs-slot ${
                                      selectedSlot === slotObj.timeSlot ? "selected" : ""
                                    }`}
                                    onClick={() => setSelectedSlot(slotObj.timeSlot)}
                                  >
                                    {slotObj.timeSlot}
                                    {!slotObj.available ? " (Booked)" : ""}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <span className="ed-eyebrow">STEP 04</span>
                          <h3 style={{ fontSize: 16, margin: "0 0 12px" }}>
                            Visitor Information
                          </h3>

                          <div className="vs-visitor-grid">
                            <div className="ed-field">
                              <label htmlFor="visitor-name">Full Name *</label>
                              <input
                                id="visitor-name"
                                type="text"
                                value={visitorForm.visitorName}
                                onChange={(e) =>
                                  setVisitorForm({
                                    ...visitorForm,
                                    visitorName: e.target.value,
                                  })
                                }
                                required
                              />
                            </div>

                            <div className="ed-field">
                              <label htmlFor="visitor-phone">Phone Number *</label>
                              <input
                                id="visitor-phone"
                                type="tel"
                                value={visitorForm.visitorPhone}
                                onChange={(e) =>
                                  setVisitorForm({
                                    ...visitorForm,
                                    visitorPhone: e.target.value,
                                  })
                                }
                                required
                              />
                            </div>

                            <div className="ed-field">
                              <label htmlFor="visitor-email">Email</label>
                              <input
                                id="visitor-email"
                                type="email"
                                value={visitorForm.visitorEmail}
                                onChange={(e) =>
                                  setVisitorForm({
                                    ...visitorForm,
                                    visitorEmail: e.target.value,
                                  })
                                }
                              />
                            </div>

                            <div className="ed-field">
                              <label htmlFor="visitors-count">Visitors</label>
                              <select
                                id="visitors-count"
                                value={visitorForm.visitorsCount}
                                onChange={(e) =>
                                  setVisitorForm({
                                    ...visitorForm,
                                    visitorsCount: Number(e.target.value),
                                  })
                                }
                              >
                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                  <option key={n} value={n}>
                                    {n} {n === 1 ? "Person" : "People"}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="ed-field" style={{ marginTop: 16 }}>
                            <label htmlFor="visit-notes">Notes for the Shelter</label>
                            <textarea
                              id="visit-notes"
                              rows={3}
                              placeholder="Questions or preferences for your appointment..."
                              value={visitorForm.notes}
                              onChange={(e) =>
                                setVisitorForm({
                                  ...visitorForm,
                                  notes: e.target.value,
                                })
                              }
                            />
                          </div>

                          <button
                            type="submit"
                            className="ed-btn ed-btn-primary"
                            style={{ width: "100%", height: 48, marginTop: 20 }}
                            disabled={submitting}
                          >
                            <CalendarIcon size={16} />
                            <span>
                              {submitting
                                ? "Submitting Request..."
                                : "Submit Visit Booking Request"}
                            </span>
                          </button>
                        </form>
                      )}
                    </>
                  )}
                </section>
              </div>
            )}
          </>
        )}

        {activeTab === "my-visits" && (
          <>
            {!isLoggedIn ? (
              <div className="ed-empty" style={{ marginBottom: 64 }}>
                <h3>Sign in to view your bookings</h3>
                <p>Track shelter confirmations and manage your upcoming visits.</p>
                <Link to="/login" className="ed-btn ed-btn-primary">
                  Sign In
                </Link>
              </div>
            ) : visitsLoading ? (
              <div className="ed-empty" style={{ marginBottom: 64 }}>
                Loading your visit bookings...
              </div>
            ) : myVisits.length === 0 ? (
              <div className="ed-empty" style={{ marginBottom: 64 }}>
                <h3>No shelter visits booked yet</h3>
                <p>Choose a shelter and reserve an open time slot to get started.</p>
                <button
                  type="button"
                  className="ed-btn ed-btn-primary"
                  onClick={() => setActiveTab("book")}
                >
                  Schedule a Visit
                </button>
              </div>
            ) : (
              <div className="vs-bookings-grid">
                {myVisits.map((visit) => (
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
                      }}
                    >
                      <div>
                        <h3 className="ed-serif" style={{ fontSize: 21, margin: "0 0 2px" }}>
                          {visit.shelter?.name || "Animal Shelter"}
                        </h3>
                        <p style={{ margin: 0, fontSize: 13, color: "var(--pc-ink-soft)" }}>
                          {visit.shelter?.address || "Shelter location"}
                        </p>
                      </div>
                      <span className={`ed-badge ${getVisitBadgeClass(visit.status)}`}>
                        {visit.status}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 12,
                        fontSize: 13,
                        marginBottom: 14,
                      }}
                    >
                      <div>
                        <span style={{ color: "var(--pc-ink-soft)", display: "block" }}>
                          Date
                        </span>
                        <strong>{visit.visitDate}</strong>
                      </div>
                      <div>
                        <span style={{ color: "var(--pc-ink-soft)", display: "block" }}>
                          Time Slot
                        </span>
                        <strong>{visit.timeSlot}</strong>
                      </div>
                      <div>
                        <span style={{ color: "var(--pc-ink-soft)", display: "block" }}>
                          Pet Selected
                        </span>
                        <strong>
                          {visit.animal?.name
                            ? `${visit.animal.name} (${visit.animal.species})`
                            : "General Shelter Visit"}
                        </strong>
                      </div>
                      <div>
                        <span style={{ color: "var(--pc-ink-soft)", display: "block" }}>
                          Visitors
                        </span>
                        <strong>{visit.visitorsCount}</strong>
                      </div>
                    </div>

                    {visit.shelterNote && (
                      <div className="ed-alert ed-alert-success" style={{ marginBottom: 14 }}>
                        <strong>Shelter Note:</strong> {visit.shelterNote}
                      </div>
                    )}

                    {["Pending", "Approved"].includes(visit.status) && (
                      <button
                        type="button"
                        className="ed-btn ed-btn-danger"
                        onClick={() => handleCancelVisit(visit._id)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default ShelterVisits;
