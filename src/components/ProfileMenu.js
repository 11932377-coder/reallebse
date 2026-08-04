import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";

import "../styles/ProfileMenu.css";

function ProfileMenu() {
  const navigate = useNavigate();
  const profileMenuRef = useRef(null);

  // Read the saved user from localStorage
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");

      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      console.error("Could not read saved user:", error);
      return null;
    }
  });

  // Control the small profile dropdown
  const [menuOpen, setMenuOpen] = useState(false);

  // Possible values: null, "login", or "signup"
  const [authForm, setAuthForm] = useState(null);

  // Display only the first name
  const firstName = user?.full_name
    ? user.full_name.trim().split(/\s+/)[0]
    : "";

  // Close the dropdown when clicking outside
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // Close popup with Escape
  useEffect(() => {
    function handleEscapeKey(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setAuthForm(null);
      }
    }

    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscapeKey
      );
    };
  }, []);

  // Refresh the navbar greeting after editing the profile
  useEffect(() => {
    function handleUserUpdated() {
      try {
        const savedUser = localStorage.getItem("user");

        setUser(savedUser ? JSON.parse(savedUser) : null);
      } catch (error) {
        console.error("Could not refresh user:", error);
      }
    }

    window.addEventListener("userUpdated", handleUserUpdated);

    return () => {
      window.removeEventListener(
        "userUpdated",
        handleUserUpdated
      );
    };
  }, []);

  // Called after successful login or signup
  function handleAuthSuccess(loggedInUser) {
    setUser(loggedInUser);
    setAuthForm(null);
    setMenuOpen(false);
  }

  // Log the user out
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setMenuOpen(false);

    navigate("/");
  }

  // Open the Edit Profile page
  function handleEditProfile() {
    setMenuOpen(false);
    navigate("/profile");
  }

  return (
    <>
      <div
        className="profile-menu-wrapper"
        ref={profileMenuRef}
      >
        {/* Profile icon */}
        <button
          type="button"
          className="profile-button"
          aria-label="Open profile menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg
            className="profile-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
          </svg>

          {user && (
            <span className="profile-button-greeting">
              Hey, {firstName}
            </span>
          )}
        </button>

        {/* Profile dropdown */}
        {menuOpen && (
          <div className="profile-dropdown">
            {!user ? (
              <>
                <p className="profile-dropdown-title">
                  Welcome to RealLebse
                </p>

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() => {
                    setAuthForm("login");
                    setMenuOpen(false);
                  }}
                >
                  Login
                </button>

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() => {
                    setAuthForm("signup");
                    setMenuOpen(false);
                  }}
                >
                  Create Account
                </button>
              </>
            ) : (
              <>
                <p className="profile-dropdown-title">
                  Hey, {firstName}
                </p>

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={handleEditProfile}
                >
                  Edit Profile
                </button>

                <button
                  type="button"
                  className="profile-menu-item profile-logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Login and Signup modal */}
      {authForm && (
        <div
          className="auth-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setAuthForm(null);
            }
          }}
        >
          <div className="auth-modal">
            <button
              type="button"
              className="auth-modal-close"
              aria-label="Close"
              onClick={() => setAuthForm(null)}
            >
              ×
            </button>

            {authForm === "login" && (
              <LoginForm
                onSuccess={handleAuthSuccess}
                onSwitch={setAuthForm}
              />
            )}

            {authForm === "signup" && (
              <SignupForm
                onSuccess={handleAuthSuccess}
                onSwitch={setAuthForm}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default ProfileMenu;