import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeftIcon, CalendarIcon, HeartIcon, MapPinIcon } from "../components/Icons";
import api, {
  getApiErrorMessage,
  getDashboardPath,
  getImageUrl,
  getStoredUser,
} from "../api/axios";

function Wishlist() {
  const user = getStoredUser();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [removingId, setRemovingId] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/wishlist")
      .then(({ data }) => {
        if (active) setItems(data || []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load your wishlist."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRemove = async (animalId, animalName) => {
    setRemovingId(animalId);
    setNotice("");
    try {
      await api.delete(`/wishlist/${animalId}`);
      setItems((prev) => prev.filter((item) => item.animal?._id !== animalId));
      setNotice(`Removed ${animalName || "pet"} from your wishlist.`);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to remove pet from wishlist."));
    } finally {
      setRemovingId("");
    }
  };

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .wl-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 26px;
          padding: 34px 0 72px;
        }

        .wl-card {
          background: var(--pc-surface);
          border: 1px solid var(--pc-border);
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .wl-media {
          height: 255px;
          background: var(--pc-beige);
          overflow: hidden;
        }

        .wl-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 22%;
          display: block;
        }

        .wl-body {
          padding: 20px 22px 22px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        @media (max-width: 980px) {
          .wl-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 620px) {
          .wl-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header className="ed-page-header">
        <div className="ed-wrap ed-page-header-row">
          <div>
            <span className="ed-eyebrow">SAVED GALLERY</span>
            <h1 className="ed-page-title">My Wishlist</h1>
            <p className="ed-page-lead">
              Your personally curated collection of pets. Compare profiles,
              book an in-person shelter visit, or proceed with an application.
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="ed-badge ed-badge-beige">
              <HeartIcon filled={items.length > 0} size={14} />
              <span>{items.length} Saved</span>
            </span>
            <Link to={getDashboardPath(user?.role)} className="ed-btn ed-btn-outline">
              <ArrowLeftIcon size={15} />
              <span>Back to Dashboard</span>
            </Link>
            <Link to="/animals" className="ed-btn ed-btn-primary">
              Explore More Pets
            </Link>
          </div>
        </div>
      </header>

      <main className="ed-main ed-wrap">
        {notice && (
          <div className="ed-alert ed-alert-success" style={{ marginTop: 24 }}>
            {notice}
          </div>
        )}
        {error && (
          <div className="ed-alert ed-alert-error" style={{ marginTop: 24 }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="ed-empty" style={{ margin: "34px 0 72px" }}>
            Loading your saved pets...
          </div>
        ) : items.length === 0 ? (
          <div className="ed-empty" style={{ margin: "34px 0 72px" }}>
            <h3>Your wishlist is empty</h3>
            <p>
              Select the heart icon while browsing Explore Pets to save
              companions you want to revisit.
            </p>
            <Link to="/animals" className="ed-btn ed-btn-primary">
              Browse Available Pets
            </Link>
          </div>
        ) : (
          <div className="wl-grid">
            {items.map((item) => {
              const animal = item.animal;
              if (!animal) return null;

              return (
                <article className="wl-card" key={item._id}>
                  <div className="wl-media">
                    <Link to={`/animals/${animal._id}`}>
                      {animal.image ? (
                        <img src={getImageUrl(animal.image)} alt={animal.name} />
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
                          Image unavailable
                        </div>
                      )}
                    </Link>
                  </div>

                  <div className="wl-body">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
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

                    <h2 className="ed-serif" style={{ fontSize: 22, margin: "0 0 4px" }}>
                      {animal.name}
                    </h2>
                    <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--pc-medium-brown)", fontWeight: 600 }}>
                      {animal.breed || "Mixed Breed"} · {animal.age}{" "}
                      {Number(animal.age) === 1 ? "yr" : "yrs"}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        fontSize: 12.5,
                        color: "var(--pc-ink-soft)",
                        marginBottom: 16,
                      }}
                    >
                      <MapPinIcon size={14} />
                      <span>
                        {animal.location}
                        {animal.shelter?.name ? ` · ${animal.shelter.name}` : ""}
                      </span>
                    </div>

                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Link
                          to={`/animals/${animal._id}`}
                          className="ed-btn ed-btn-outline"
                          style={{ flex: 1 }}
                        >
                          View Details
                        </Link>
                        {animal.status === "Available" && (
                          <Link
                            to={`/apply/${animal._id}`}
                            className="ed-btn ed-btn-primary"
                            style={{ flex: 1 }}
                          >
                            Apply
                          </Link>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        {animal.status === "Available" && animal.shelter?._id && (
                          <Link
                            to={`/visits?shelterId=${animal.shelter._id}&animalId=${animal._id}`}
                            className="ed-btn ed-btn-secondary"
                            style={{ flex: 1 }}
                          >
                            <CalendarIcon size={14} />
                            <span>Visit</span>
                          </Link>
                        )}
                        <button
                          type="button"
                          className="ed-btn ed-btn-danger"
                          style={{ flex: 1 }}
                          onClick={() => handleRemove(animal._id, animal.name)}
                          disabled={removingId === animal._id}
                        >
                          {removingId === animal._id ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Wishlist;
