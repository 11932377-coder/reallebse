import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import reallebseLogo from "../assets/reallebseLogo.png";
import ProfileMenu from "./ProfileMenu";
import "../styles/Navbar.css";

function Navbar() {
  // Control the mobile navigation menu
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      {/* Top announcement */}
      <div className="announcement-bar">
        Authentic pre-owned designer pieces · International shipping available
      </div>

      {/* Main navbar containing menu button, logo and profile */}
      <div className="navbar-main">
        <div className="navbar-side">
          <button
            type="button"
            className="menu-button"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* RealLebse logo */}
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <img src={reallebseLogo} alt="RealLebse logo" />
        </Link>

        {/* Profile icon */}
        <div className="navbar-side navbar-side-right">
          <ProfileMenu />
        </div>
      </div>

      {/* Navigation links */}
      <nav className={`navbar-links ${menuOpen ? "menu-open" : ""}`}>
        <NavLink
          to="/"
          end
          onClick={closeMenu}
          className={({ isActive }) =>
            isActive ? "active-link" : ""
          }
        >
          Home
        </NavLink>

        <NavLink
          to="/catalog"
          onClick={closeMenu}
          className={({ isActive }) =>
            isActive ? "active-link" : ""
          }
        >
          Catalog
        </NavLink>

        <NavLink
          to="/about"
          onClick={closeMenu}
          className={({ isActive }) =>
            isActive ? "active-link" : ""
          }
        >
          About
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;