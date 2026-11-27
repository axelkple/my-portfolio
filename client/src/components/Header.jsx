import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { profile } from "../data/portfolio";

const links = [
  ["Home", "/"],
  ["About", "/about"],
  ["Education", "/education"],
  ["Projects", "/projects"],
  ["Contact", "/contact"],
];

const adminLinks = [
  ["Manage contacts", "/contacts-admin"],
  ["Manage education", "/education-admin"],
];

export default function Header() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="site-header">
      <Link to="/" className="logo">{profile.name}</Link>
      <nav aria-label="Main">
        {links.map(([label, to]) => (
          <NavLink key={to} to={to} end={to === "/"}>
            {label}
          </NavLink>
        ))}

        {user ? (
          <>
            {!isAdmin && <NavLink to="/contacts-admin">Contacts</NavLink>}
            <span>{user.name}{isAdmin && " (admin)"}</span>
            <button type="button" className="btn btn-sm" onClick={handleSignOut}>
              Sign Out
            </button>
          </>
        ) : (
          <NavLink to="/signin">Sign In</NavLink>
        )}

        <a className="btn btn-sm" href={`${import.meta.env.BASE_URL}axel_resume.pdf`} download>
          Download my Resume
        </a>
      </nav>

      {isAdmin && (
        <nav className="admin-nav" aria-label="Admin">
          <strong>Admin</strong>
          {adminLinks.map(([label, to]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}