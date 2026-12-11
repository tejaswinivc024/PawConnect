import { Link } from "react-router-dom";
import { getDashboardPath, getStoredUser, getToken } from "../api/axios";
import { ArrowRightIcon, PawLogoIcon } from "./Icons";

const CURRENT_YEAR = new Date().getFullYear();

function Footer() {
  const token = getToken();
  const user = getStoredUser();
  const isLoggedIn = Boolean(token && user);

  return (
    <footer className="ed-footer">
      <div className="ed-footer-top">
        <div className="ed-footer-brand-col">
          <Link to="/" className="ed-footer-brand">
            <span className="ed-footer-mark">
              <PawLogoIcon size={18} />
            </span>
            <span>PawConnect</span>
          </Link>
          <p className="ed-footer-lead">
            A dedicated adoption, foster care, and pet community platform
            connecting verified local shelters with compassionate homes.
          </p>
          <div className="ed-footer-pillars">
            <span>Adoption &amp; Foster</span>
            <span>Lost &amp; Found Board</span>
            <span>Shelter Visits</span>
          </div>
        </div>

        <div className="ed-footer-col">
          <h4>Discover</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/animals">Explore Pets</Link></li>
            <li><Link to="/wishlist">Saved Wishlist</Link></li>
            <li><Link to="/lost-and-found">Lost &amp; Found</Link></li>
            <li><Link to="/visits">Shelter Visits</Link></li>
          </ul>
        </div>

        <div className="ed-footer-col">
          <h4>Portal</h4>
          <ul>
            {isLoggedIn ? (
              <>
                <li><Link to={getDashboardPath(user?.role)}>My Dashboard</Link></li>
                <li><Link to="/profile">Account Profile</Link></li>
                {user?.role === "shelter" && (
                  <li><Link to="/add-animal">List an Animal</Link></li>
                )}
              </>
            ) : (
              <>
                <li><Link to="/login">Member Login</Link></li>
                <li><Link to="/register">Adopter Registration</Link></li>
                <li><Link to="/register">Partner Shelter Signup</Link></li>
              </>
            )}
          </ul>
        </div>

        <div className="ed-footer-col ed-footer-cta-col">
          <h4>Community Support</h4>
          <p className="ed-footer-note">
            Spotted a stray or missing companion in your neighbourhood? Publish
            a photographic report to notify nearby owners immediately.
          </p>
          <Link to="/lost-and-found" className="ed-footer-action">
            <span>Open Lost &amp; Found</span>
            <ArrowRightIcon size={15} />
          </Link>
        </div>
      </div>

      <div className="ed-footer-bottom">
        <p>© {CURRENT_YEAR} PawConnect. All rights reserved.</p>
        <p>Warmth, transparency, and lifelong matches for every animal.</p>
      </div>
    </footer>
  );
}

export default Footer;
