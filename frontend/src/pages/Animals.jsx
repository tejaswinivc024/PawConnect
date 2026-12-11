import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ArrowLeftIcon, HeartIcon, MapPinIcon, SearchIcon, ShieldCheckIcon } from "../components/Icons";
import api, {
  getApiErrorMessage,
  getDashboardPath,
  getImageUrl,
  getStoredUser,
  getToken,
} from "../api/axios";

function Animals() {
  const [animals, setAnimals] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [togglingId, setTogglingId] = useState("");

  const [search, setSearch] = useState("");
  const [species, setSpecies] = useState("All");
  const [gender, setGender] = useState("All");
  const [location, setLocation] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const navigate = useNavigate();
  const token = getToken();
  const user = getStoredUser();
  const isLoggedIn = Boolean(token && user);

  useEffect(() => {
    let active = true;
    const requests = [api.get("/animals")];
    if (token) {
      requests.push(api.get("/wishlist").catch(() => ({ data: [] })));
    }

    Promise.all(requests)
      .then(([animalsRes, wishlistRes]) => {
        if (!active) return;
        setAnimals(animalsRes.data || []);
        if (wishlistRes && Array.isArray(wishlistRes.data)) {
          setWishlistIds(
            new Set(wishlistRes.data.map((item) => item.animal?._id).filter(Boolean))
          );
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Unable to load animals. Please try again later."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const toggleWishlist = async (animalId) => {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: "/animals" } });
      return;
    }

    setTogglingId(animalId);
    setNotice("");

    try {
      const isSaved = wishlistIds.has(animalId);
      if (isSaved) {
        await api.delete(`/wishlist/${animalId}`);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(animalId);
          return next;
        });
        setNotice("Removed pet from your wishlist.");
      } else {
        await api.post(`/wishlist/${animalId}`);
        setWishlistIds((prev) => new Set(prev).add(animalId));
        setNotice("Saved pet to your wishlist.");
      }
    } catch (err) {
      setNotice(getApiErrorMessage(err, "Could not update wishlist."));
    } finally {
      setTogglingId("");
    }
  };

  const handleApplyClick = (e, animalId) => {
    if (!isLoggedIn) {
      e.preventDefault();
      navigate("/login", { state: { from: `/apply/${animalId}` } });
    }
  };

  const filteredAnimals = animals
    .filter((animal) => {
      const q = search.toLowerCase();
      const animalName = (animal.name || "").toLowerCase();
      const animalBreed = (animal.breed || "").toLowerCase();
      const animalHealth = (animal.healthStatus || "").toLowerCase();
      const animalLocation = (animal.location || "").toLowerCase();

      const searchMatch =
        animalName.includes(q) ||
        animalBreed.includes(q) ||
        animalHealth.includes(q);
      const speciesMatch = species === "All" || animal.species === species;
      const genderMatch = gender === "All" || animal.gender === gender;
      const locationMatch = animalLocation.includes(location.toLowerCase());

      return searchMatch && speciesMatch && genderMatch && locationMatch;
    })
    .sort((a, b) => {
      if (sortBy === "age-asc") return (Number(a.age) || 0) - (Number(b.age) || 0);
      if (sortBy === "age-desc") return (Number(b.age) || 0) - (Number(a.age) || 0);
      if (sortBy === "name-asc") return (a.name || "").localeCompare(b.name || "");
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

  const resetFilters = () => {
    setSearch("");
    setSpecies("All");
    setGender("All");
    setLocation("");
    setSortBy("newest");
  };

  return (
    <div className="ed-page">
      <Navbar />

      <style>{`
        .ex-filter-bar {
          background: var(--pc-surface);
          border: 1px solid var(--pc-border);
          border-radius: 10px;
          padding: 18px 22px;
          margin: 28px 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .ex-species-tabs {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--pc-border-subtle);
        }

        .ex-pill-group {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .ex-pill {
          padding: 7px 15px;
          border-radius: 6px;
          border: 1px solid var(--pc-border);
          background: var(--pc-warm-white);
          color: var(--pc-ink-muted);
          font-size: 13px;
          font-weight: 700;
          transition: all 0.2s ease;
        }

        .ex-pill.active {
          background: var(--pc-brown);
          color: var(--pc-warm-white);
          border-color: var(--pc-brown);
        }

        .ex-filter-inputs {
          display: grid;
          grid-template-columns: 1.6fr 0.95fr 1.1fr 1.05fr auto;
          gap: 12px;
          align-items: end;
        }

        .ex-search-wrap {
          position: relative;
        }

        .ex-search-icon {
          position: absolute;
          left: 13px;
          bottom: 13px;
          color: var(--pc-ink-soft);
          pointer-events: none;
        }

        .ex-search-wrap input {
          padding-left: 38px;
        }

        .ex-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 26px;
          padding-bottom: 64px;
        }

        .ex-card {
          background: var(--pc-surface);
          border: 1px solid var(--pc-border);
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: transform 0.25s ease, border-color 0.25s ease;
        }

        .ex-card:hover {
          transform: translateY(-4px);
          border-color: var(--pc-medium-brown);
        }

        .ex-photo-box {
          position: relative;
          height: 270px;
          background: var(--pc-beige);
          overflow: hidden;
        }

        .ex-photo-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 22%;
          display: block;
          transition: transform 0.35s ease;
        }

        .ex-card:hover .ex-photo-box img {
          transform: scale(1.04);
        }

        .ex-wish-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid var(--pc-border);
          background: rgba(255, 250, 245, 0.94);
          color: var(--pc-medium-brown);
          display: grid;
          place-items: center;
          transition: all 0.2s ease;
        }

        .ex-wish-btn:hover {
          background: var(--pc-warm-white);
          color: var(--pc-brown);
        }

        .ex-wish-btn.saved {
          background: var(--pc-muted-red);
          border-color: var(--pc-muted-red);
          color: #ffffff;
        }

        .ex-card-body {
          padding: 20px 22px 22px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .ex-card-title {
          font-family: var(--font-display);
          font-size: 22px;
          margin: 0 0 4px;
          color: var(--pc-brown);
        }

        .ex-card-sub {
          font-size: 13px;
          color: var(--pc-medium-brown);
          font-weight: 600;
          margin: 0 0 10px;
        }

        .ex-health-line {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: #3c6549;
          background: rgba(113, 155, 126, 0.13);
          padding: 4px 10px;
          border-radius: 4px;
          margin-bottom: 12px;
          align-self: flex-start;
        }

        .ex-card-desc {
          font-size: 13.5px;
          color: var(--pc-ink-muted);
          margin: 0 0 16px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .ex-card-foot {
          margin-top: auto;
          padding-top: 14px;
          border-top: 1px solid var(--pc-border-subtle);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .ex-location-line {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12.5px;
          color: var(--pc-ink-soft);
          font-weight: 600;
        }

        @media (max-width: 1080px) {
          .ex-filter-inputs {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .ex-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .ex-filter-inputs,
          .ex-grid {
            grid-template-columns: 1fr;
          }
          .ex-photo-box {
            height: 250px;
          }
        }
      `}</style>

      <header className="ed-page-header">
        <div className="ed-wrap ed-page-header-row">
          <div>
            <span className="ed-eyebrow">ADOPTION &amp; FOSTER DIRECTORY</span>
            <h1 className="ed-page-title">Explore Pets</h1>
            <p className="ed-page-lead">
              Browse dogs, cats, rabbits, and companion animals currently cared
              for by registered shelters. Sign in whenever you are ready to save
              favourites, book a visit, or apply.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {isLoggedIn && (
              <Link
                to={getDashboardPath(user?.role)}
                className="ed-btn ed-btn-outline"
              >
                <ArrowLeftIcon size={15} />
                <span>Back to Dashboard</span>
              </Link>
            )}
            <Link
              to={isLoggedIn ? "/wishlist" : "/login"}
              state={isLoggedIn ? undefined : { from: "/wishlist" }}
              className="ed-btn ed-btn-secondary"
            >
              <HeartIcon filled={wishlistIds.size > 0} size={16} />
              <span>Wishlist {isLoggedIn ? `(${wishlistIds.size})` : ""}</span>
            </Link>
            <Link to="/visits" className="ed-btn ed-btn-outline">
              Book Shelter Visit
            </Link>
          </div>
        </div>
      </header>

      <main className="ed-main ed-wrap">
        {notice && (
          <div className="ed-alert ed-alert-success" style={{ marginTop: 22 }}>
            {notice}{" "}
            <Link to="/wishlist" style={{ textDecoration: "underline", fontWeight: 700 }}>
              Open Wishlist →
            </Link>
          </div>
        )}

        <section className="ex-filter-bar" aria-label="Filter Animals">
          <div className="ex-species-tabs">
            <div className="ex-pill-group">
              {["All", "Dog", "Cat", "Rabbit", "Other"].map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`ex-pill ${species === item ? "active" : ""}`}
                  onClick={() => setSpecies(item)}
                >
                  {item === "All"
                    ? "All Pets"
                    : item === "Other"
                    ? "Other Animals"
                    : `${item}s`}
                </button>
              ))}
            </div>

            <span className="ed-badge ed-badge-beige">
              {filteredAnimals.length}{" "}
              {filteredAnimals.length === 1 ? "companion" : "companions"} available
            </span>
          </div>

          <div className="ex-filter-inputs">
            <div className="ed-field ex-search-wrap">
              <label htmlFor="animal-search">Search Name or Breed</label>
              <span className="ex-search-icon">
                <SearchIcon size={16} />
              </span>
              <input
                id="animal-search"
                type="text"
                placeholder="e.g., Beagle, Luna, Rabbit..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="ed-field">
              <label htmlFor="animal-gender">Gender</label>
              <select
                id="animal-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="All">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="ed-field">
              <label htmlFor="animal-location">City or Area</label>
              <input
                id="animal-location"
                type="text"
                placeholder="Filter by location..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="ed-field">
              <label htmlFor="animal-sort">Sort By</label>
              <select
                id="animal-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest Listed</option>
                <option value="age-asc">Age: Youngest First</option>
                <option value="age-desc">Age: Oldest First</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>

            <button
              type="button"
              className="ed-btn ed-btn-outline"
              style={{ height: 44 }}
              onClick={resetFilters}
            >
              Reset
            </button>
          </div>
        </section>

        {loading ? (
          <div className="ed-empty" style={{ marginBottom: 60 }}>
            Loading available pets...
          </div>
        ) : error ? (
          <div className="ed-alert ed-alert-error">{error}</div>
        ) : filteredAnimals.length === 0 ? (
          <div className="ed-empty" style={{ marginBottom: 60 }}>
            <h3>No matching animals found</h3>
            <p>Try adjusting your filters or clearing the search terms.</p>
            <button
              type="button"
              className="ed-btn ed-btn-primary"
              onClick={resetFilters}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="ex-grid">
            {filteredAnimals.map((animal) => {
              const isSaved = wishlistIds.has(animal._id);
              return (
                <article className="ex-card" key={animal._id}>
                  <div className="ex-photo-box">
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

                    <button
                      type="button"
                      className={`ex-wish-btn ${isSaved ? "saved" : ""}`}
                      onClick={() => toggleWishlist(animal._id)}
                      disabled={togglingId === animal._id}
                      title={
                        isLoggedIn
                          ? isSaved
                            ? "Remove from Wishlist"
                            : "Save to Wishlist"
                          : "Login to Save to Wishlist"
                      }
                      aria-label={isSaved ? "Remove from Wishlist" : "Save to Wishlist"}
                    >
                      <HeartIcon filled={isSaved} size={17} />
                    </button>
                  </div>

                  <div className="ex-card-body">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
                      }}
                    >
                      <span className="ed-badge ed-badge-beige">{animal.species}</span>
                      <span style={{ fontSize: 12.5, color: "var(--pc-ink-soft)", fontWeight: 600 }}>
                        {animal.gender} · {animal.age}{" "}
                        {Number(animal.age) === 1 ? "yr" : "yrs"}
                      </span>
                    </div>

                    <h2 className="ex-card-title">{animal.name}</h2>
                    <p className="ex-card-sub">
                      {animal.breed || "Mixed Breed"}
                      {animal.shelter?.name ? ` · ${animal.shelter.name}` : ""}
                    </p>

                    <div className="ex-health-line">
                      <ShieldCheckIcon size={13} />
                      <span>{animal.healthStatus || "Vaccinated & Healthy"}</span>
                    </div>

                    <p className="ex-card-desc">
                      {animal.description || "Waiting for a loving home."}
                    </p>

                    <div className="ex-card-foot">
                      <div className="ex-location-line">
                        <MapPinIcon size={14} />
                        <span>{animal.location || "Location not specified"}</span>
                      </div>

                      <div style={{ display: "flex", gap: 10 }}>
                        <Link
                          to={`/animals/${animal._id}`}
                          className="ed-btn ed-btn-outline"
                          style={{ flex: 1 }}
                        >
                          Pet Profile
                        </Link>
                        <Link
                          to={`/apply/${animal._id}`}
                          onClick={(e) => handleApplyClick(e, animal._id)}
                          className="ed-btn ed-btn-primary"
                          style={{ flex: 1.15 }}
                        >
                          Apply
                        </Link>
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

export default Animals;
