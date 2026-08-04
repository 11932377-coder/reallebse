import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import "../styles/Catalog.css";

function Catalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /*
    Read the search value sent from the navbar.

    Example:
    /catalog?search=Dior
  */
  const [searchParams] = useSearchParams();

  const searchText =
    searchParams.get("search") || "";

  // Load every product from the backend.
  useEffect(() => {
    fetch("https://generous-warmth-production-0ce9.up.railway.app/api/products")
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "Could not load products"
          );
        }

        return response.json();
      })
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });
  }, []);

  /*
    Filter products only when the navbar contains
    a search value.

    With no search value, every product is displayed.
  */
  const filteredProducts = useMemo(() => {
    const search =
      searchText.trim().toLowerCase();

    if (!search) {
      return products;
    }

    return products.filter((product) => {
      const searchableInformation = [
        product.name,
        product.type,
        product.condition_text,
        product.details,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableInformation.includes(
        search
      );
    });
  }, [products, searchText]);

  if (loading) {
    return (
      <main className="catalog-page">
        Loading products...
      </main>
    );
  }

  if (error) {
    return (
      <main className="catalog-page">
        {error}
      </main>
    );
  }

  return (
    <main className="catalog-page">
      {/* Show the current search above the products */}
      {searchText && (
        <div className="catalog-search-result">
          <p>
            Search results for:
            <strong> “{searchText}”</strong>
          </p>

          <span>
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1
              ? "product"
              : "products"}{" "}
            found
          </span>
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <p className="catalog-message">
          No products matched your search.
        </p>
      ) : (
        <div className="catalog-grid">
          {filteredProducts.map((product) => (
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