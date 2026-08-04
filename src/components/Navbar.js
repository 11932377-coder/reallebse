import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import reallebseLogo from "../assets/reallebseLogo.png";
import ProfileMenu from "./ProfileMenu";
import { useCart } from "../context/CartContext";

import "../styles/Navbar.css";

function Navbar() {
  // Control the mobile navigation menu
  const [menuOpen, setMenuOpen] = useState(false);

  // Get the cart count and drawer-opening function
  const { cartCount, openCart } = useCart();

  function closeMenu() {
    setMenuOpen(false);
  }

  // Open the sliding shopping bag
  function handleOpenCart() {
    closeMenu();
    openCart();
  }

  return (
    <header className="site-header">
      {/* Announcement bar */}
      <div className="announcement-bar">
        Authentic pre-owned designer pieces · International
        shipping available
      </div>

      {/* Main navbar */}
      <div className="navbar-main">
        {/* Mobile menu button */}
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

        {/* Logo */}
        <Link
          to="/"
          className="navbar-logo"
          onClick={closeMenu}
        >
          <img
            src={reallebseLogo}
            alt="RealLebse logo"
          />
        </Link>

        {/* Profile and cart */}
        <div className="navbar-side navbar-side-right">
          <ProfileMenu />

          <button
            type="button"
            className="navbar-cart-button"
            aria-label={`Open shopping bag with ${cartCount} items`}
            onClick={handleOpenCart}
          >
            {/* Shopping bag icon */}
            <svg
              className="navbar-cart-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M6 8h12l-1 13H7L6 8Z" />
              <path d="M9 9V6a3 3 0 0 1 6 0v3" />
            </svg>

            {/* Item count */}
            {cartCount > 0 && (
              <span className="navbar-cart-count">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Navigation links */}
      <nav
        className={`navbar-links ${
          menuOpen ? "menu-open" : ""
        }`}
      >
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