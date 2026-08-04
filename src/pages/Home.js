import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import "../styles/Home.css";

function Home() {
  const navigate = useNavigate();

  // The latest products loaded from MySQL through Node.js.
  const [newArrivals, setNewArrivals] =
    useState([]);

  // Loading and error messages for the New Arrivals section.
  const [loading, setLoading] =
    useState(true);

  const [message, setMessage] =
    useState("");

  /*
    Load all products from the backend.

    The backend already returns products ordered by
    created_at DESC, so the first four are the newest.
  */
  useEffect(() => {
    async function loadNewArrivals() {
      try {
        const response = await fetch(
          "https://generous-warmth-production-0ce9.up.railway.app/api/products"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Could not load new arrivals"
          );
        }

        // Keep only the four newest products.
        setNewArrivals(
          data.products.slice(0, 4)
        );
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadNewArrivals();
  }, []);

  /*
    Open the Catalog and include the selected product type
    in the URL.

    Example:
    /catalog?type=Handbags
  */
  function openProductType(type) {
    navigate(
      `/catalog?type=${encodeURIComponent(type)}`
    );
  }

  /*
    Hide a broken image and show a small text fallback.
  */
  function handleImageError(event) {
    event.currentTarget.style.display = "none";

    const fallback =
      event.currentTarget.nextElementSibling;

    if (fallback) {
      fallback.style.display = "flex";
    }
  }

  return (
    <main className="home-page">
      {/* Simple text-only introduction */}
      <section className="home-intro">
        <p className="home-small-title">
          RealLebse
        </p>

        <h1>
          Authentic pre-owned luxury,
          carefully selected.
        </h1>

        <p className="home-intro-text">
          Discover designer pieces chosen with care,
          experience and attention to condition.
        </p>

        <Link
          to="/catalog"
          className="home-main-button"
        >
          Shop All Products
        </Link>
      </section>

      {/* Clickable product type buttons */}
      <section className="home-section home-types-section">
        <div className="home-section-heading">
          <p>Browse</p>
          <h2>Shop by Type</h2>
        </div>

        <div className="home-type-buttons">
          <button
            type="button"
            onClick={() =>
              openProductType("Handbags")
            }
          >
            Handbags
          </button>

          <button
            type="button"
            onClick={() =>
              openProductType("Shoes")
            }
          >
            Shoes
          </button>

          <button
            type="button"
            onClick={() =>
              openProductType("Accessories")
            }
          >
            Accessories
          </button>

          <button
            type="button"
            onClick={() =>
              openProductType("Clothing")
            }
          >
            Clothing
          </button>
        </div>
      </section>

      {/* Four newest products from the database */}
      <section className="home-section home-arrivals-section">
        <div className="home-section-heading home-arrivals-heading">
          <div>
            <p>Recently Added</p>
            <h2>New Arrivals</h2>
          </div>

          <Link
            to="/catalog"
            className="home-text-link"
          >
            View All Products
          </Link>
        </div>

        {loading ? (
          <p className="home-status-message">
            Loading new arrivals...
          </p>
        ) : message ? (
          <p className="home-status-message error">
            {message}
          </p>
        ) : newArrivals.length === 0 ? (
          <p className="home-status-message">
            No products have been added yet.
          </p>
        ) : (
          <div className="home-products-grid">
            {newArrivals.map((product) => (
              <Link
                to={`/product/${product.product_id}`}
                className="home-product-card"
                key={product.product_id}
              >
                <div className="home-product-image-wrapper">
                  <img
                    src={product.main_image}
                    alt={product.name}
                    onError={handleImageError}
                  />

                  <span className="home-image-fallback">
                    Image unavailable
                  </span>

                  {product.status ===
                    "sold_out" && (
                    <span className="home-sold-label">
                      Sold Out
                    </span>
                  )}
                </div>

                <div className="home-product-info">
                  <p className="home-product-type">
                    {product.type || "Other"}
                  </p>

                  <h3>{product.name}</h3>

                  <p className="home-product-condition">
                    {product.condition_text}
                  </p>

                  <strong>
                    $
                    {Number(
                      product.price
                    ).toFixed(2)}
                  </strong>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Text-only information buttons */}
      <section className="home-section home-info-section">
        <div className="home-section-heading">
          <p>Learn More</p>
          <h2>RealLebse</h2>
        </div>

        <div className="home-info-buttons">
          <Link to="/about">
            About RealLebse
          </Link>

          <Link to="/faq">
            Authenticity &amp; Condition
          </Link>

          <a
            href="https://wa.me/96181680198"
            target="_blank"
            rel="noreferrer"
          >
            Sell or Consign With Us
          </a>
        </div>
      </section>
    </main>
  );
}

export default Home;