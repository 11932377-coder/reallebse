import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ProductGallery from "../components/ProductGallery";
import "../styles/ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `http://localhost:5000/api/products/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load this product.");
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

  if (loading) {
    return (
      <main className="product-status-page">
        Loading product...
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-status-page">
        {error || "Product not found."}
      </main>
    );
  }

  const additionalImages = Array.isArray(product.additional_images)
    ? product.additional_images.map((image) => image.image_url)
    : [];

  const productImages = [
    product.main_image,
    ...additionalImages,
  ].filter(Boolean);

  return (
    <main className="product-details-page">
      <ProductGallery
        images={productImages}
        productName={product.name}
      />

      <section className="product-details-information">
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
      </section>
    </main>
  );
}

export default ProductDetails;