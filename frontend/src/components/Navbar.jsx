import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { getStoredUser, getToken } from "../api/axios";
import { PawLogoIcon } from "./Icons";

const PORTAL_NAV_PATHS = [
  "/dashboard",
  "/shelter-dashboard",
  "/admin-dashboard",
  "/profile",
  "/add-animal",
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const token = getToken();
  const user = getStoredUser();
  const isLoggedIn = Boolean(token && user);

  const isPortalRoute =
    PORTAL_NAV_PATHS.includes(location.pathname) ||
    location.pathname.startsWith("/edit-animal/");

  const showPortalNav = isLoggedIn && isPortalRoute;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  const linkClass = ({ isActive }) =>
    `ed-nav-link ${isActive ? "active" : ""}`;

  return (
    <header className="ed-navbar-wrap">
      <nav className="ed-navbar" aria-label="Main Navigation">
        <Link to="/" className="ed-brand" onClick={closeMenu}>
          <span className="ed-brand-mark">
            <PawLogoIcon size={20} />
          </span>
          <span className="ed-brand-word">PawConnect</span>
        </Link>

        <button
          type="button"
          className="ed-nav-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <div className={`ed-nav-drawer ${menuOpen ? "open" : ""}`}>
          {showPortalNav ? (
            <div className="ed-nav-right ed-nav-right-end">
              <NavLink to="/" end className={linkClass} onClick={closeMenu}>
                Home
              </NavLink>
              <NavLink
                to="/profile"
                className="ed-nav-profile-pill"
                onClick={closeMenu}
              >
                Profile
              </NavLink>
              <button
                type="button"
                className="ed-nav-signout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="ed-nav-center" style={{ marginLeft: "auto" }}>
              <NavLink to="/" end className={linkClass} onClick={closeMenu}>
                Home
              </NavLink>
              <NavLink to="/animals" className={linkClass} onClick={closeMenu}>
                Explore Pets
              </NavLink>
              <NavLink to="/lost-and-found" className={linkClass} onClick={closeMenu}>
                Lost &amp; Found
              </NavLink>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
