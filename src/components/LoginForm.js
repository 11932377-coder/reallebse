import { useState } from "react";
import "../styles/AuthForm.css";

function LoginForm({ onSuccess, onSwitch }) {
  // Store the form values
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Store error messages and loading state
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Submit the login form
  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("https://generous-warmth-production-0ce9.up.railway.app/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not log in");
      }

      // Save the login information in the browser
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Inform ProfileMenu that login succeeded
      if (onSuccess) {
        onSuccess(data.user);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2>Login</h2>

      <p className="auth-subtitle">
        Welcome back to RealLebse
      </p>

      <label htmlFor="login-email">Email</label>

      <input
        id="login-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter your email"
        required
      />

      <label htmlFor="login-password">Password</label>

      <input
        id="login-password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Enter your password"
        required
      />

      {message && <p className="auth-message">{message}</p>}

      <button
        type="submit"
        className="auth-submit-button"
        disabled={loading}
      >
        {loading ? "Logging in..." : "Login"}
      </button>

      <p className="auth-switch-text">
        Don&apos;t have an account?

        <button
          type="button"
          className="auth-switch-button"
          onClick={() => onSwitch("signup")}
        >
          Create Account
        </button>
      </p>
    </form>
  );
}

export default LoginForm;