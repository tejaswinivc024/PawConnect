import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { getStoredUser } from "../api/axios";

function DashboardLayout({
  roleLabel,
  title,
  subtitle,
  navItems = [],
  activeSection,
  onSelectSection,
  headerAction,
  showQuickLinks = false,
  children,
}) {
  const user = getStoredUser() || {};

  const initials = (user.name || "P")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="ed-page">
      <Navbar />

      <div className="ed-dash-shell">
        <aside className="ed-dash-sidebar" aria-label="Dashboard Navigation">
          <div className="ed-dash-user">
            <div className="ed-dash-avatar">{initials}</div>
            <div>
              <span className="ed-dash-role">{roleLabel}</span>
              <strong className="ed-dash-name">{user.name || "Member"}</strong>
              <span className="ed-dash-email">{user.email || ""}</span>
            </div>
          </div>

          {navItems.length > 0 && (
            <div className="ed-dash-group">
              <span className="ed-dash-group-label">Workspace</span>
              <nav className="ed-dash-nav">
                {navItems.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`ed-dash-nav-item ${
                      activeSection === item.id ? "active" : ""
                    }`}
                    onClick={() => onSelectSection(item.id)}
                  >
                    <span>{item.label}</span>
                    {item.count !== undefined && (
                      <span className="ed-dash-count">{item.count}</span>
                    )}
                  </button>
                ))}
              </nav>
            </div>
          )}

          {showQuickLinks && (
            <div className="ed-dash-group">
              <span className="ed-dash-group-label">Quick Links</span>
              <nav className="ed-dash-nav">
                <Link to="/animals" className="ed-dash-nav-link">
                  Explore Pets
                </Link>
                <Link to="/wishlist" className="ed-dash-nav-link">
                  Saved Wishlist
                </Link>
                <Link to="/visits" className="ed-dash-nav-link">
                  Shelter Visits
                </Link>
                <Link to="/lost-and-found" className="ed-dash-nav-link">
                  Lost &amp; Found
                </Link>
              </nav>
            </div>
          )}
        </aside>

        <main className="ed-dash-main">
          <header className="ed-dash-header">
            <div>
              <span className="ed-eyebrow">{roleLabel}</span>
              <h1 className="ed-dash-title">{title}</h1>
              {subtitle && <p className="ed-dash-subtitle">{subtitle}</p>}
            </div>
            {headerAction && <div className="ed-dash-header-action">{headerAction}</div>}
          </header>

          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}

export default DashboardLayout;
