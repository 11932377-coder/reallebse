import { useState } from "react";
import "../styles/AuthForm.css";

function SignupForm({ onSuccess, onSwitch }) {
  // Store the form values
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Store error messages and loading state
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Submit the signup form
  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");

    // Remove unnecessary spaces
    const cleanFullName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhoneNumber = phoneNumber.trim();

    // Check that all required fields are filled
    if (
      !cleanFullName ||
      !cleanEmail ||
      !cleanPhoneNumber ||
      !password ||
      !confirmPassword
    ) {
      setMessage("Please fill in all fields");
      return;
    }

    // Check whether the phone number has a reasonable length
    if (
      cleanPhoneNumber.length < 7 ||
      cleanPhoneNumber.length > 30
    ) {
      setMessage("Please enter a valid phone number");
      return;
    }

    // Check whether both passwords match
    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    // Check the password length
    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "https://generous-warmth-production-0ce9.up.railway.app/api/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },

          // Send the signup information to Node.js
          body: JSON.stringify({
            full_name: cleanFullName,
            email: cleanEmail,
            phone_number: cleanPhoneNumber,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not create the account"
        );
      }

      // Save the login token and user information
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // Inform ProfileMenu that signup succeeded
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
      <h2>Create Account</h2>

      <p className="auth-subtitle">Join RealLebse</p>

      {/* Full name */}
      <label htmlFor="signup-name">Full Name</label>

      <input
        id="signup-name"
        type="text"
        value={fullName}
        onChange={(event) =>
          setFullName(event.target.value)
        }
        placeholder="Enter your full name"
        autoComplete="name"
        required
      />

      {/* Email */}
      <label htmlFor="signup-email">Email</label>

      <input
        id="signup-email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter your email"
        autoComplete="email"
        required
      />

      {/* Phone number */}
      <label htmlFor="signup-phone">Phone Number</label>

      <input
        id="signup-phone"
        type="tel"
        value={phoneNumber}
        onChange={(event) =>
          setPhoneNumber(event.target.value)
        }
        placeholder="Example: +961 70 123 456"
        autoComplete="tel"
        maxLength="30"
        required
      />

      {/* Password */}
      <label htmlFor="signup-password">Password</label>

      <input
        id="signup-password"
        type="password"
        value={password}
        onChange={(event) =>
          setPassword(event.target.value)
        }
        placeholder="At least 6 characters"
        autoComplete="new-password"
        minLength="6"
        required
      />

      {/* Confirm password */}
      <label htmlFor="confirm-password">
        Confirm Password
      </label>

      <input
        id="confirm-password"
        type="password"
        value={confirmPassword}
        onChange={(event) =>
          setConfirmPassword(event.target.value)
        }
        placeholder="Repeat your password"
        autoComplete="new-password"
        minLength="6"
        required
      />

      {/* Error message */}
      {message && (
        <p className="auth-message">{message}</p>
      )}

      {/* Submit button */}
      <button
        type="submit"
        className="auth-submit-button"
        disabled={loading}
      >
        {loading
          ? "Creating Account..."
          : "Create Account"}
      </button>

      {/* Switch to login */}
      <p className="auth-switch-text">
        Already have an account?

        <button
          type="button"
          className="auth-switch-button"
          onClick={() => onSwitch("login")}
        >
          Login
        </button>
      </p>
    </form>
  );
}

export default SignupForm;