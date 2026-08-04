import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import "../styles/Admin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] =
    useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch(
        "https://generous-warmth-production-0ce9.up.railway.app/api/login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not log in"
        );
      }

      if (data.user.role !== "admin") {
        throw new Error(
          "This account does not have administrator access."
        );
      }

      localStorage.setItem(
        "token",
        data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      window.dispatchEvent(
        new Event("userUpdated")
      );

      navigate("/admin/dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <p className="admin-label">
          RealLebse Administration
        </p>

        <h1>Admin Login</h1>

        <p className="admin-login-description">
          Enter your administrator email and password.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="admin-email">
            Email
          </label>

          <input
            id="admin-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Admin email"
            required
          />

          <label htmlFor="admin-password">
            Password
          </label>

          <input
            id="admin-password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Admin password"
            required
          />

          {message && (
            <p className="admin-error">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Logging In..."
              : "Login to Dashboard"}
          </button>
        </form>

        <Link
          to="/"
          className="admin-back-link"
        >
          Return to Store
        </Link>
      </div>
    </main>
  );
}

export default AdminLogin;