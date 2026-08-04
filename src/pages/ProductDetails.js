import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import ProductGallery from "../components/ProductGallery";
import { useCart } from "../context/CartContext";

import "../styles/ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  // Access the cart functions
  const {
    addToCart,
    isInCart,
  } = useCart();

  // Store the selected product
  const [product, setProduct] = useState(null);

  // Store page states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Store the Add to Cart message
  const [cartMessage, setCartMessage] = useState("");
  const [cartMessageType, setCartMessageType] =
    useState("");

  /*
    Load the selected product from the backend
  */
  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");
        setCartMessage("");

        const response = await fetch(
          `https://generous-warmth-production-0ce9.up.railway.app/api/products/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Could not load this product."
          );
        }

        setProduct(data.product);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  /*
    Add the product to the shopping cart
  */
  function handleAddToCart() {
    const result = addToCart(product);

    setCartMessage(result.message);

    setCartMessageType(
      result.success ? "success" : "error"
    );
  }

  // Display while loading
  if (loading) {
    return (
      <section className="product-status-page">
        Loading product...
      </section>
    );
  }

  // Display when the product cannot be loaded
  if (error || !product) {
    return (
      <section className="product-status-page">
        {error || "Product not found."}
      </section>
    );
  }

  /*
    Convert the additional image objects
    into an array of image URLs
  */
  const additionalImages = Array.isArray(
    product.additional_images
  )
    ? product.additional_images.map(
        (image) => image.image_url
      )
    : [];

  // Combine the main image with additional images
  const productImages = [
    product.main_image,
    ...additionalImages,
  ].filter(Boolean);

  // Check the product availability
  const isSoldOut = product.status === "sold_out";

  // Check whether the product is already in the cart
  const productIsInCart = isInCart(
    product.product_id
  );

  // Decide what the cart button should display
  let cartButtonText = "Add to Cart";

  if (isSoldOut) {
    cartButtonText = "Sold Out";
  } else if (productIsInCart) {
    cartButtonText = "Already in Cart";
  }

  return (
    <section className="product-details-page">
      {/* Product image gallery */}
      <ProductGallery
        images={productImages}
        productName={product.name}
      />

      {/* Product information */}
      <section className="product-details-information">
        {/* Availability label */}
        <p
          className={`product-availability ${
            isSoldOut ? "sold-out" : "available"
          }`}
        >
          {isSoldOut ? "Sold Out" : "Available"}
        </p>

        <h1>{product.name}</h1>

        <p className="product-details-price">
          ${Number(product.price).toFixed(2)}
        </p>

        <div className="product-details-section">
          <h2>Condition</h2>
          <p>{product.condition_text}</p>
        </div>

        <div className="product-details-section">
          <h2>Details</h2>
          <p>{product.details}</p>
        </div>

        {/* Add to Cart button */}
        <button
          type="button"
          className="add-to-cart-button"
          onClick={handleAddToCart}
          disabled={isSoldOut || productIsInCart}
        >
          {cartButtonText}
        </button>

        {/* Cart success or error message */}
        {cartMessage && (
          <p
            className={`cart-action-message ${cartMessageType}`}
          >
            {cartMessage}
          </p>
        )}

        {/* Final-sale information */}
        <p className="product-final-sale-note">
          All sales are final. Please review the item
          photos, condition and details carefully before
          checkout.
        </p>
      </section>
    </section>
  );
}

export default ProductDetails;