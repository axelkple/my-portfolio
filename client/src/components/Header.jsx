import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { profile } from "../data/portfolio";

export default function Header() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  const links = [
    ["Home", "/"],
    ["About", "/about"],
    // ["Education", "/education"],
    ["Projects", "/projects"],
    // Si admin, "Contact" pointe directement vers /contacts-admin
    ["Contact", isAdmin ? "/contacts-admin" : "/contact"],
    ["Education", isAdmin ? "/education-admin" : "/education"],

  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="site-header">
      <Link to="/" className="logo">{profile.name}</Link>
      <nav aria-label="Main">
        {links.map(([label, to]) => (
          <NavLink key={label} to={to} end={to === "/"}>
            {label}
          </NavLink>
        ))}

        {user ? (
          <>
            <span>{user.name}</span>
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
    </header>
  );
}