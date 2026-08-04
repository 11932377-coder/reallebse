import { Link } from "react-router-dom";
import "../styles/ProductCard.css";

function ProductCard({ product }) {
  const isSoldOut = product.status === "sold_out";

  return (
    <Link
      to={`/product/${product.product_id}`}
      className="product-card"
    >
      <div className="product-card-image-wrapper">
        <img
          src={product.main_image}
          alt={product.name}
          className={`product-card-image ${
            isSoldOut ? "sold-out-image" : ""
          }`}
        />

        {/* Display SOLD OUT over the main image */}
        {isSoldOut && (
          <div className="product-card-sold-out">
            SOLD OUT
          </div>
        )}
      </div>

      <div className="product-card-info">
        <h2>{product.name}</h2>
        <p>${Number(product.price).toFixed(2)}</p>
      </div>
    </Link>
  );
}

export default ProductCard;