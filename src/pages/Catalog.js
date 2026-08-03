import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import "../styles/Catalog.css";

function Catalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load products");
        }

        return response.json();
      })
      .then((data) => {
        setProducts(data.products);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <main className="catalog-page">Loading products...</main>;
  }

  if (error) {
    return <main className="catalog-page">{error}</main>;
  }

  return (
    <main className="catalog-page">
      {products.length === 0 ? (
        <p className="catalog-message">No products available.</p>
      ) : (
        <div className="catalog-grid">
          {products.map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default Catalog;