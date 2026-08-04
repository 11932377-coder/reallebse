import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useCart } from "../context/CartContext";
import "../styles/Checkout.css";

function Checkout() {
  const navigate = useNavigate();

  const {
    cartItems,
    subtotal,
    clearCart,
    removeFromCart,
  } = useCart();

  // Customer and delivery information
  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    phone_number: "",
    delivery_address: "",
  });

  // Final-sale agreement
  const [salesFinalAccepted, setSalesFinalAccepted] =
    useState(false);

  // Page states
  const [loadingProfile, setLoadingProfile] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] =
    useState("");

  /*
    Load the saved information for a logged-in customer.
    Guest customers will see empty fields.
  */
  useEffect(() => {
    async function loadCustomerInformation() {
      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");

      // Use the information already saved in the browser
      if (savedUser) {
        try {
          const user = JSON.parse(savedUser);

          setFormData({
            customer_name: user.full_name || "",
            customer_email: user.email || "",
            phone_number: user.phone_number || "",
            delivery_address: user.address || "",
          });
        } catch (error) {
          console.error(
            "Could not read saved customer information:",
            error
          );
        }
      }

      // Load the latest profile information from MySQL
      if (token) {
        try {
          const response = await fetch(
            "https://generous-warmth-production-0ce9.up.railway.app/api/profile",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          const data = await response.json();

          if (response.ok && data.user) {
            setFormData({
              customer_name:
                data.user.full_name || "",
              customer_email:
                data.user.email || "",
              phone_number:
                data.user.phone_number || "",
              delivery_address:
                data.user.address || "",
            });
          }
        } catch (error) {
          console.error(
            "Could not load customer profile:",
            error
          );
        }
      }

      setLoadingProfile(false);
    }

    loadCustomerInformation();
  }, []);

  // Update an input value
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  // Create the order in MySQL
  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    const cleanName =
      formData.customer_name.trim();

    const cleanEmail =
      formData.customer_email.trim();

    const cleanPhone =
      formData.phone_number.trim();

    const cleanAddress =
      formData.delivery_address.trim();

    // Validate required fields
    if (
      !cleanName ||
      !cleanEmail ||
      !cleanPhone ||
      !cleanAddress
    ) {
      setMessage(
        "Please complete all delivery information."
      );

      setMessageType("error");
      return;
    }

    if (cleanPhone.length < 7) {
      setMessage(
        "Please enter a valid phone number."
      );

      setMessageType("error");
      return;
    }

    if (!salesFinalAccepted) {
      setMessage(
        "You must accept the final-sale policy before confirming your order."
      );

      setMessageType("error");
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");

      const headers = {
        "Content-Type": "application/json",
      };

      // Add the token only when the customer is logged in
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        "https://generous-warmth-production-0ce9.up.railway.app/api/orders",
        {
          method: "POST",
          headers,

          body: JSON.stringify({
            customer_name: cleanName,
            customer_email: cleanEmail,
            phone_number: cleanPhone,
            delivery_address: cleanAddress,
            sales_final_accepted: true,

            product_ids: cartItems.map(
              (item) => item.product_id
            ),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        /*
          Remove products that are no longer available
          from the customer's local cart.
        */
        if (
          Array.isArray(
            data.unavailable_product_ids
          )
        ) {
          data.unavailable_product_ids.forEach(
            (productId) => {
              removeFromCart(productId);
            }
          );
        }

        throw new Error(
          data.message ||
            "Could not complete your order."
        );
      }

      // Empty the shopping bag
      clearCart();

      // Open the confirmation page
      navigate("/order-confirmation", {
        state: {
          order: data.order,
        },
      });
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  }

  // Prevent checkout when the shopping bag is empty
  if (cartItems.length === 0) {
    return (
      <section className="checkout-page">
        <div className="checkout-empty">
          <h1>Your shopping bag is empty</h1>

          <p>
            Add an available item before proceeding to
            checkout.
          </p>

          <Link
            to="/catalog"
            className="checkout-catalog-button"
          >
            Browse Catalog
          </Link>
        </div>
      </section>
    );
  }

  // Display while loading profile information
  if (loadingProfile) {
    return (
      <section className="checkout-page">
        <p className="checkout-loading">
          Preparing checkout...
        </p>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-heading">
          <p>RealLebse</p>

          <h1>Checkout</h1>

          <span>
            Complete your delivery information and
            review your order.
          </span>
        </div>

        <div className="checkout-layout">
          {/* Delivery information form */}
          <form
            className="checkout-form"
            onSubmit={handleSubmit}
          >
            <h2>Delivery Information</h2>

            <label htmlFor="checkout-name">
              Full Name
            </label>

            <input
              id="checkout-name"
              name="customer_name"
              type="text"
              value={formData.customer_name}
              onChange={handleChange}
              placeholder="Enter your full name"
              autoComplete="name"
              maxLength="100"
              required
            />

            <label htmlFor="checkout-email">
              Email
            </label>

            <input
              id="checkout-email"
              name="customer_email"
              type="email"
              value={formData.customer_email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              maxLength="150"
              required
            />

            <label htmlFor="checkout-phone">
              Phone Number
            </label>

            <input
              id="checkout-phone"
              name="phone_number"
              type="tel"
              value={formData.phone_number}
              onChange={handleChange}
              placeholder="+961 70 123 456"
              autoComplete="tel"
              maxLength="30"
              required
            />

            <label htmlFor="checkout-address">
              Delivery Address
            </label>

            <textarea
              id="checkout-address"
              name="delivery_address"
              value={formData.delivery_address}
              onChange={handleChange}
              placeholder="Building, street, city and delivery details"
              autoComplete="street-address"
              rows="5"
              maxLength="500"
              required
            />

            {/* Final-sale agreement */}
            <label className="checkout-policy">
              <input
                type="checkbox"
                checked={salesFinalAccepted}
                onChange={(event) =>
                  setSalesFinalAccepted(
                    event.target.checked
                  )
                }
              />

              <span>
                I have reviewed the item photos,
                condition and details. I understand that
                all sales are final and returns,
                exchanges and cancellations are not
                accepted after checkout.
              </span>
            </label>

            {/* Error message */}
            {message && (
              <p
                className={`checkout-message ${messageType}`}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="checkout-confirm-button"
              disabled={submitting}
            >
              {submitting
                ? "Confirming Order..."
                : "Confirm Order"}
            </button>
          </form>

          {/* Order summary */}
          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            <div className="checkout-products">
              {cartItems.map((item) => (
                <article
                  className="checkout-product"
                  key={item.product_id}
                >
                  <img
                    src={item.main_image}
                    alt={item.name}
                  />

                  <div>
                    <p className="checkout-product-name">
                      {item.name}
                    </p>

                    <p className="checkout-product-condition">
                      {item.condition_text}
                    </p>

                    <p className="checkout-product-price">
                      $
                      {Number(item.price).toFixed(2)}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="checkout-summary-row">
              <span>Subtotal</span>

              <strong>
                ${Number(subtotal).toFixed(2)}
              </strong>
            </div>

            <div className="checkout-summary-row">
              <span>Shipping</span>
              <span>To be confirmed</span>
            </div>

            <div className="checkout-summary-total">
              <span>Current Total</span>

              <strong>
                ${Number(subtotal).toFixed(2)}
              </strong>
            </div>

            <p className="checkout-shipping-note">
              Shipping cost will be confirmed according
              to the delivery destination.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Checkout;