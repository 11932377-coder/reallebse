import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";

function Profile() {
  const navigate = useNavigate();

  // Store the profile form information
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    address: "",
  });

  // Store loading, saving and message states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  /*
    Load the logged-in user's profile
    when the Profile page opens
  */
  useEffect(() => {
    async function loadProfile() {
      const token = localStorage.getItem("token");

      // Redirect users who are not logged in
      if (!token) {
        navigate("/");
        return;
      }

      try {
        const response = await fetch(
          "https://generous-warmth-production-0ce9.up.railway.app/api/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Could not load your profile"
          );
        }

        // Fill the form with information from MySQL
        setFormData({
          full_name: data.user.full_name || "",
          email: data.user.email || "",
          phone_number: data.user.phone_number || "",
          address: data.user.address || "",
        });
      } catch (error) {
        setMessage(error.message);
        setMessageType("error");

        // Remove an expired or invalid login
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setTimeout(() => {
          navigate("/");
        }, 1500);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  // Update the value of an input
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  // Save the edited profile
  async function handleSubmit(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/");
      return;
    }

    setMessage("");
    setMessageType("");
    setSaving(true);

    try {
      const response = await fetch(
        "https://generous-warmth-production-0ce9.up.railway.app/api/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            full_name: formData.full_name.trim(),
            email: formData.email.trim(),
            phone_number: formData.phone_number.trim(),
            address: formData.address.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update your profile"
        );
      }

      // Save the updated information in the browser
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // Save the refreshed token
      localStorage.setItem("token", data.token);

      // Update the "Hey, name" text in ProfileMenu
      window.dispatchEvent(new Event("userUpdated"));

      // Update the form with the saved values
      setFormData({
        full_name: data.user.full_name || "",
        email: data.user.email || "",
        phone_number: data.user.phone_number || "",
        address: data.user.address || "",
      });

      setMessage("Profile updated successfully");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  // Display while the profile is loading
  if (loading) {
    return (
      <section className="profile-page">
        <p className="profile-loading">
          Loading your profile...
        </p>
      </section>
    );
  }

  return (
    <section className="profile-page">
      <div className="profile-container">
        <div className="profile-heading">
          <p>My Account</p>

          <h1>Edit Profile</h1>

          <span>
            Update your personal and delivery information.
          </span>
        </div>

        <form
          className="profile-form"
          onSubmit={handleSubmit}
        >
          {/* Full name */}
          <label htmlFor="profile-name">
            Full Name
          </label>

          <input
            id="profile-name"
            name="full_name"
            type="text"
            value={formData.full_name}
            onChange={handleChange}
            placeholder="Enter your full name"
            autoComplete="name"
            maxLength="100"
            required
          />

          {/* Email */}
          <label htmlFor="profile-email">
            Email
          </label>

          <input
            id="profile-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            autoComplete="email"
            maxLength="150"
            required
          />

          {/* Phone number */}
          <label htmlFor="profile-phone">
            Phone Number
          </label>

          <input
            id="profile-phone"
            name="phone_number"
            type="tel"
            value={formData.phone_number}
            onChange={handleChange}
            placeholder="+961 70 123 456"
            autoComplete="tel"
            maxLength="30"
            required
          />

          {/* Saved delivery address */}
          <label htmlFor="profile-address">
            Delivery Address
          </label>

          <textarea
            id="profile-address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Building, street, city and delivery details"
            autoComplete="street-address"
            rows="4"
            maxLength="500"
          />

          {/* Success or error message */}
          {message && (
            <p
              className={`profile-message ${messageType}`}
            >
              {message}
            </p>
          )}

          {/* Save button */}
          <button
            type="submit"
            className="profile-save-button"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Profile;