
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Animals() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [species, setSpecies] = useState("All");
  const [gender, setGender] = useState("All");
  const [location, setLocation] = useState("");

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/animals");

        if (!response.ok) {
          throw new Error("Unable to fetch animals");
        }

        const data = await response.json();
        setAnimals(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load animals. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnimals();
  }, []);

  const filteredAnimals = animals.filter((animal) => {
    const animalName = (animal.name || "").toLowerCase();
    const animalBreed = (animal.breed || "").toLowerCase();
    const animalLocation = (animal.location || "").toLowerCase();

    const searchMatch =
      animalName.includes(search.toLowerCase()) ||
      animalBreed.includes(search.toLowerCase());

    const speciesMatch =
      species === "All" || animal.species === species;

    const genderMatch =
      gender === "All" || animal.gender === gender;

    const locationMatch = animalLocation.includes(location.toLowerCase());

    return searchMatch && speciesMatch && genderMatch && locationMatch;
  });

  const resetFilters = () => {
    setSearch("");
    setSpecies("All");
    setGender("All");
    setLocation("");
  };

  const getImageUrl = (image) => {
    if (!image) return "";
    return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
  };

  return (
    <div className="paw-animals">
      <style>{`
        .paw-animals {
          background: #fff9f2;
          min-height: 100vh;
          padding-bottom: 60px;
          color: #3e3028;
          font-family: inherit;
        }

        .paw-animals * {
          box-sizing: border-box;
        }

        .paw-animals .animals-hero {
          background: linear-gradient(120deg, #795548, #5f4035);
          padding: 65px 7%;
          text-align: center;
        }

        .paw-animals .hero-label {
          display: inline-block;
          background: #f5e6d8;
          color: #704c37;
          padding: 8px 18px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 1px;
          margin-bottom: 18px;
        }

        .paw-animals .animals-hero h1 {
          font-size: clamp(30px, 5vw, 46px);
          margin: 0 0 15px;
          color: #ffffff;
          font-weight: 800;
        }

        .paw-animals .animals-hero p {
          color: #f5e9df;
          font-size: 17px;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.7;
        }

        .paw-animals .animals-container {
          max-width: 1250px;
          margin: 0 auto;
          padding: 40px 25px;
        }

        .paw-animals .filter-heading {
          margin-bottom: 20px;
        }

        .paw-animals .filter-heading h2 {
          font-size: 25px;
          margin: 0 0 7px;
          color: #49352a;
        }

        .paw-animals .filter-heading p {
          color: #88776c;
          margin: 0;
          font-size: 14px;
        }

        .paw-animals .filter-panel {
          background: white;
          border: 1px solid #eee2d8;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 5px 20px rgba(75, 49, 32, 0.05);
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1.3fr auto;
          gap: 14px;
          align-items: end;
        }

        .paw-animals .filter-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .paw-animals .filter-field label {
          font-size: 13px;
          font-weight: 700;
          color: #574337;
        }

        .paw-animals .filter-field input,
        .paw-animals .filter-field select {
          width: 100%;
          height: 46px;
          border: 1px solid #e5d8cd;
          border-radius: 9px;
          padding: 0 12px;
          background: #fffdfb;
          color: #49352a;
          font-size: 14px;
          outline: none;
          transition: border 0.2s, box-shadow 0.2s;
        }

        .paw-animals .filter-field input:focus,
        .paw-animals .filter-field select:focus {
          border-color: #a77b5c;
          box-shadow: 0 0 0 3px rgba(167, 123, 92, 0.12);
        }

        .paw-animals .reset-button {
          height: 46px;
          padding: 0 17px;
          border: 1px solid #d8c3b2;
          background: #f8eee6;
          color: #704c37;
          border-radius: 9px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
          white-space: nowrap;
        }

        .paw-animals .reset-button:hover {
          background: #ead8c9;
        }

        .paw-animals .results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin: 40px 0 22px;
        }

        .paw-animals .results-heading h2 {
          font-size: 25px;
          margin: 0;
          color: #49352a;
        }

        .paw-animals .results-count {
          color: #886b57;
          font-size: 14px;
          font-weight: 600;
        }

        .paw-animals .animal-list {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 25px;
        }

        .paw-animals .animal-card {
          background: white;
          border: 1px solid #eee3da;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 5px 18px rgba(75, 49, 32, 0.06);
          transition: transform 0.25s, box-shadow 0.25s;
          display: flex;
          flex-direction: column;
        }

        .paw-animals .animal-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 28px rgba(75, 49, 32, 0.12);
        }

        .paw-animals .animal-image {
          width: 100%;
          height: 235px;
          object-fit: cover;
          display: block;
          background: #f1e7de;
        }

        .paw-animals .image-placeholder {
          height: 235px;
          background: linear-gradient(135deg, #f1e3d7, #e8d4c2);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #886b57;
          font-size: 15px;
          font-weight: 600;
        }

        .paw-animals .animal-content {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .paw-animals .animal-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }

        .paw-animals .animal-species {
          background: #f6e9df;
          color: #805b43;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .paw-animals .animal-gender {
          color: #88776c;
          font-size: 12px;
          font-weight: 600;
        }

        .paw-animals .animal-content h3 {
          font-size: 23px;
          color: #49352a;
          margin: 0 0 8px;
        }

        .paw-animals .animal-breed {
          color: #92735f;
          font-size: 14px;
          margin: 0 0 16px;
        }

        .paw-animals .animal-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          border-top: 1px solid #f0e7e0;
          border-bottom: 1px solid #f0e7e0;
          padding: 14px 0;
          margin-bottom: 14px;
        }

        .paw-animals .detail-item {
          font-size: 13px;
          color: #766257;
        }

        .paw-animals .detail-item strong {
          display: block;
          color: #49352a;
          margin-top: 4px;
          font-size: 14px;
        }

        .paw-animals .animal-description {
          color: #806f64;
          font-size: 13px;
          line-height: 1.6;
          margin: 0 0 18px;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .paw-animals .apply-link {
          display: block;
          width: 100%;
          text-align: center;
          text-decoration: none;
          background: #795548;
          color: white;
          padding: 13px 12px;
          border-radius: 9px;
          font-weight: 700;
          font-size: 14px;
          margin-top: auto;
          transition: background 0.2s;
        }

        .paw-animals .apply-link:hover {
          background: #5e4035;
        }

        .paw-animals .empty-state,
        .paw-animals .loading-state {
          background: white;
          border: 1px solid #eee3da;
          border-radius: 15px;
          text-align: center;
          padding: 55px 20px;
          color: #806f64;
          grid-column: 1 / -1;
        }

        .paw-animals .empty-state h3 {
          color: #49352a;
          font-size: 21px;
          margin: 0 0 10px;
        }

        .paw-animals .empty-state p {
          margin: 0 0 20px;
          font-size: 14px;
        }

        .paw-animals .error-message {
          color: #a33c32;
          background: #fff0ed;
          padding: 18px;
          border-radius: 10px;
          text-align: center;
        }

        @media (max-width: 1000px) {
          .paw-animals .filter-panel {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .paw-animals .animal-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .paw-animals .animals-hero {
            padding: 45px 20px;
          }

          .paw-animals .animals-hero p {
            font-size: 15px;
          }

          .paw-animals .animals-container {
            padding: 30px 16px;
          }

          .paw-animals .filter-panel {
            grid-template-columns: 1fr;
            padding: 18px;
          }

          .paw-animals .animal-list {
            grid-template-columns: 1fr;
          }

          .paw-animals .results-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .paw-animals .animal-image,
          .paw-animals .image-placeholder {
            height: 250px;
          }
        }
      `}</style>

      <section className="animals-hero">
        <span className="hero-label">PAWCONNECT ADOPTION CENTER</span>
        <h1>Find Your New Best Friend</h1>
        <p>
          Every animal deserves a loving home. Explore our adorable
          companions and find the one who makes your family complete.
        </p>
      </section>

      <main className="animals-container">
        <div className="filter-heading">
          <h2>Find Your Perfect Companion</h2>
          <p>Use the filters below to discover animals waiting for a home.</p>
        </div>

        <div className="filter-panel">
          <div className="filter-field">
            <label htmlFor="animal-search">Search</label>
            <input
              id="animal-search"
              type="text"
              placeholder="Search by animal name or breed"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="animal-species">Species</label>
            <select
              id="animal-species"
              value={species}
              onChange={(e) => setSpecies(e.target.value)}
            >
              <option value="All">All Species</option>
              <option value="Dog">Dogs</option>
              <option value="Cat">Cats</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="filter-field">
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

          <div className="filter-field">
            <label htmlFor="animal-location">Location</label>
            <input
              id="animal-location"
              type="text"
              placeholder="Enter location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="reset-button"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>

        <div className="results-heading">
          <h2>Meet Our Animals</h2>
          <span className="results-count">
            {filteredAnimals.length} {filteredAnimals.length === 1 ? "animal" : "animals"} found
          </span>
        </div>

        {loading ? (
          <div className="loading-state">Loading animals...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : filteredAnimals.length === 0 ? (
          <div className="empty-state">
            <h3>No matching animals found</h3>
            <p>Try changing your search or resetting the filters.</p>
            <button
              type="button"
              className="reset-button"
              onClick={resetFilters}
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="animal-list">
            {filteredAnimals.map((animal) => (
              <article className="animal-card" key={animal._id}>
                {animal.image ? (
                  <img
                    className="animal-image"
                    src={getImageUrl(animal.image)}
                    alt={animal.name}
                  />
                ) : (
                  <div className="image-placeholder">
                    Image not available
                  </div>
                )}

                <div className="animal-content">
                  <div className="animal-top">
                    <span className="animal-species">{animal.species}</span>
                    <span className="animal-gender">{animal.gender}</span>
                  </div>

                  <h3>{animal.name}</h3>
                  <p className="animal-breed">
                    {animal.breed || "Breed not specified"}
                  </p>

                  <div className="animal-details">
                    <div className="detail-item">
                      Age
                      <strong>
                        {animal.age} {Number(animal.age) === 1 ? "year" : "years"}
                      </strong>
                    </div>

                    <div className="detail-item">
                      Location
                      <strong>{animal.location || "Not specified"}</strong>
                    </div>
                  </div>

                  <p className="animal-description">
                    {animal.description || "Waiting for a loving home."}
                  </p>

                  <Link to={`/apply/${animal._id}`} className="apply-link">
                    Apply for Adoption / Foster
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Animals;
