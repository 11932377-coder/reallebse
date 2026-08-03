import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import reallebseLogo from "../assets/reallebseLogo.png";
import "../styles/Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="announcement-bar">
        Authentic pre-owned designer pieces · International shipping available
      </div>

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

        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <img src={reallebseLogo} alt="RealLebse logo" />
        </Link>

        <div className="navbar-side navbar-side-right" />
      </div>

      <nav className={`navbar-links ${menuOpen ? "menu-open" : ""}`}>
        <NavLink
          to="/"
          end
          onClick={closeMenu}
          className={({ isActive }) => (isActive ? "active-link" : "")}
        >
          Home
        </NavLink>

        <NavLink
          to="/catalog"
          onClick={closeMenu}
          className={({ isActive }) => (isActive ? "active-link" : "")}
        >
          Catalog
        </NavLink>

        <NavLink
          to="/about"
          onClick={closeMenu}
          className={({ isActive }) => (isActive ? "active-link" : "")}
        >
          About
        </NavLink>

        <NavLink
          to="/faq"
          onClick={closeMenu}
          className={({ isActive }) => (isActive ? "active-link" : "")}
        >
          FAQ
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;