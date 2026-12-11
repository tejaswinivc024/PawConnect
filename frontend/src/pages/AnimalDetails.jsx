import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ArrowLeftIcon,
  CalendarIcon,
  HeartIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from "../components/Icons";
import api, {
  getApiErrorMessage,
  getDashboardPath,
  getImageUrl,
  getStoredUser,
  getToken,
} from "../api/axios";

function AnimalDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [animal, setAnimal] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingWishlist, setSavingWishlist] = useState(false);

  const token = getToken();
  const user = getStoredUser();
  const isLoggedIn = Boolean(token && user);

  useEffect(() => {
    let active = true;
    const requests = [api.get(`/animals/${id}`)];
    if (token) {
      requests.push(api.get("/wishlist").catch(() => ({ data: [] })));
    }

    Promise.all(requests)
      .then(([animalRes, wishlistRes]) => {
        if (!active) return;
        setAnimal(animalRes.data);
        if (wishlistRes && Array.isArray(wishlistRes.data)) {
          setIsSaved(wishlistRes.data.some((item) => item.animal?._id === id));
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load animal details."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, token]);

  const handleToggleWishlist = async () => {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: `/animals/${id}` } });
      return;
    }

    setSavingWishlist(true);
    setNotice("");
    try {
      if (isSaved) {
        await api.delete(`/wishlist/${id}`);
        setIsSaved(false);
        setNotice("Removed from your wishlist.");
      } else {
        await api.post(`/wishlist/${id}`);
        setIsSaved(true);
        setNotice("Saved to your wishlist.");
      }
    } catch (err) {
      setNotice(getApiErrorMessage(err, "Failed to update wishlist."));
    } finally {
      setSavingWishlist(false);
    }
  };

  const handleRestrictedLink = (e, targetPath) => {
    if (!isLoggedIn) {
      e.preventDefault();
      navigate("/login", { state: { from: targetPath } });
    }
  };

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .pd-layout {
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          gap: 44px;
          align-items: start;
          padding: 36px 0 72px;
        }

        .pd-photo-frame {
          background: var(--pc-beige);
          border: 1px solid var(--pc-border);
          border-radius: 10px;
          overflow: hidden;
        }

        .pd-photo-frame img {
          width: 100%;
          height: 510px;
          object-fit: cover;
          object-position: center 22%;
          display: block;
        }

        .pd-dossier {
          background: var(--pc-surface);
          border: 1px solid var(--pc-border);
          border-radius: 10px;
          padding: 34px;
        }

        .pd-name {
          font-family: var(--font-display);
          font-size: clamp(30px, 3.5vw, 40px);
          margin: 10px 0 4px;
        }

        .pd-facts {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          border-top: 1px solid var(--pc-border);
          border-bottom: 1px solid var(--pc-border);
          margin: 22px 0;
        }

        .pd-fact {
          padding: 14px 0;
          border-bottom: 1px solid var(--pc-border-subtle);
        }

        .pd-fact.full {
          grid-column: 1 / -1;
          border-bottom: none;
        }

        .pd-fact span {
          display: block;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--pc-ink-soft);
          margin-bottom: 4px;
        }

        .pd-fact strong {
          font-size: 14.5px;
          color: var(--pc-brown);
        }

        .pd-shelter-panel {
          background: var(--pc-warm-white);
          border: 1px solid var(--pc-border);
          border-radius: 8px;
          padding: 18px 20px;
          margin: 22px 0;
        }

        @media (max-width: 900px) {
          .pd-layout {
            grid-template-columns: 1fr;
            gap: 28px;
          }
          .pd-photo-frame img {
            height: 360px;
          }
        }
      `}</style>

      <main className="ed-main ed-wrap">
        <div style={{ paddingTop: 28, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link to="/animals" className="ed-btn ed-btn-outline">
            <ArrowLeftIcon size={15} />
            <span>Back to Explore Pets</span>
          </Link>
          {isLoggedIn && (
            <Link to={getDashboardPath(user?.role)} className="ed-btn ed-btn-secondary">
              Back to Dashboard
            </Link>
          )}
        </div>

        {loading ? (
          <div className="ed-empty" style={{ margin: "32px 0 64px" }}>
            Loading animal dossier...
          </div>
        ) : error ? (
          <div className="ed-alert ed-alert-error" style={{ marginTop: 24 }}>
            {error}
          </div>
        ) : !animal ? (
          <div className="ed-empty" style={{ margin: "32px 0 64px" }}>
            Animal not found.
          </div>
        ) : (
          <div className="pd-layout">
            <div className="pd-photo-frame">
              {animal.image ? (
                <img src={getImageUrl(animal.image)} alt={animal.name} />
              ) : (
                <div
                  style={{
                    height: 460,
                    display: "grid",
                    placeItems: "center",
                    color: "var(--pc-ink-muted)",
                    fontSize: 14,
                  }}
                >
                  Photograph not available
                </div>
              )}
            </div>

            <section className="pd-dossier">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span className="ed-badge ed-badge-beige">{animal.species}</span>
                <span
                  className={`ed-badge ${
                    animal.status === "Available" ? "ed-badge-sage" : "ed-badge-gold"
                  }`}
                >
                  {animal.status}
                </span>
              </div>

              <h1 className="pd-name">{animal.name}</h1>
              <p style={{ margin: 0, color: "var(--pc-medium-brown)", fontWeight: 600 }}>
                {animal.breed || "Mixed Breed"}
              </p>

              <div className="pd-facts">
                <div className="pd-fact">
                  <span>Age</span>
                  <strong>
                    {animal.age} {Number(animal.age) === 1 ? "year" : "years"}
                  </strong>
                </div>
                <div className="pd-fact">
                  <span>Gender</span>
                  <strong>{animal.gender}</strong>
                </div>
                <div className="pd-fact">
                  <span>Location</span>
                  <strong style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <MapPinIcon size={14} />
                    {animal.location}
                  </strong>
                </div>
                <div className="pd-fact">
                  <span>Caring Shelter</span>
                  <strong>{animal.shelter?.name || "Partner Shelter"}</strong>
                </div>
                <div className="pd-fact full">
                  <span>Health Status</span>
                  <strong style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#3c6549" }}>
                    <ShieldCheckIcon size={15} />
                    {animal.healthStatus || "Vaccinated & Healthy"}
                  </strong>
                </div>
              </div>

              <h3 style={{ fontSize: 14, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                Biography &amp; Temperament
              </h3>
              <p style={{ color: "var(--pc-ink-muted)", margin: 0 }}>
                {animal.description}
              </p>

              {animal.shelter && (
                <div className="pd-shelter-panel">
                  <span className="ed-eyebrow" style={{ marginBottom: 6 }}>
                    LISTING SHELTER
                  </span>
                  <strong style={{ display: "block", fontSize: 15, marginBottom: 6 }}>
                    {animal.shelter.name}
                  </strong>
                  {animal.shelter.address && (
                    <div style={{ fontSize: 13, color: "var(--pc-ink-muted)" }}>
                      Address: {animal.shelter.address}
                    </div>
                  )}
                  {animal.shelter.phone && (
                    <div style={{ fontSize: 13, color: "var(--pc-ink-muted)" }}>
                      Phone: {animal.shelter.phone}
                    </div>
                  )}
                  {animal.shelter.email && (
                    <div style={{ fontSize: 13, color: "var(--pc-ink-muted)" }}>
                      Email: {animal.shelter.email}
                    </div>
                  )}
                </div>
              )}

              {notice && <div className="ed-alert ed-alert-success">{notice}</div>}

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {animal.status === "Available" && (
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <Link
                      to={`/apply/${animal._id}`}
                      onClick={(e) => handleRestrictedLink(e, `/apply/${animal._id}`)}
                      className="ed-btn ed-btn-primary"
                      style={{ flex: 1.2, height: 46 }}
                    >
                      Apply for Adoption / Foster
                    </Link>

                    {animal.shelter?._id && (
                      <Link
                        to={`/visits?shelterId=${animal.shelter._id}&animalId=${animal._id}`}
                        onClick={(e) =>
                          handleRestrictedLink(
                            e,
                            `/visits?shelterId=${animal.shelter._id}&animalId=${animal._id}`
                          )
                        }
                        className="ed-btn ed-btn-secondary"
                        style={{ flex: 1, height: 46 }}
                      >
                        <CalendarIcon size={16} />
                        <span>Book Visit</span>
                      </Link>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  className={`ed-btn ${isSaved ? "ed-btn-dark" : "ed-btn-outline"}`}
                  style={{ width: "100%", height: 44 }}
                  onClick={handleToggleWishlist}
                  disabled={savingWishlist}
                >
                  <HeartIcon filled={isSaved} size={16} />
                  <span>
                    {isSaved
                      ? "Saved in Wishlist"
                      : isLoggedIn
                      ? "Save to Wishlist"
                      : "Sign In to Save to Wishlist"}
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default AnimalDetails;
