import { Link } from "react-router-dom";
import { useEffect } from "react";
import { useCart } from "../context/CartContext";
import "../styles/CartDrawer.css";

function CartDrawer() {
  const {
    cartItems,
    subtotal,
    cartOpen,
    closeCart,
    removeFromCart,
  } = useCart();

  // Close the cart using the Escape key
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        closeCart();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [closeCart]);

  // Prevent the page behind the drawer from scrolling
  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen]);

  return (
    <>
      {/* Dark background behind the drawer */}
      <div
        className={`cart-drawer-overlay ${
          cartOpen ? "cart-drawer-visible" : ""
        }`}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Sliding cart */}
      <aside
        className={`cart-drawer ${
          cartOpen ? "cart-drawer-open" : ""
        }`}
        aria-hidden={!cartOpen}
      >
        <div className="cart-drawer-header">
          <div>
            <h2>Shopping Bag</h2>

            <p>
              {cartItems.length}{" "}
              {cartItems.length === 1 ? "item" : "items"}
            </p>
          </div>

          <button
            type="button"
            className="cart-drawer-close"
            aria-label="Close shopping bag"
            onClick={closeCart}
          >
            ×
          </button>
        </div>

        {/* Empty cart */}
        {cartItems.length === 0 ? (
          <div className="cart-drawer-empty">
            <p>Your shopping bag is empty.</p>

            <Link
              to="/catalog"
              className="cart-drawer-shopping-button"
              onClick={closeCart}
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <>
            {/* Cart products */}
            <div className="cart-drawer-items">
              {cartItems.map((item) => (
                <article
                  className="cart-drawer-item"
                  key={item.product_id}
                >
                  <Link
                    to={`/product/${item.product_id}`}
                    onClick={closeCart}
                  >
                    <img
                      src={item.main_image}
                      alt={item.name}
                      className="cart-drawer-item-image"
                    />
                  </Link>

                  <div className="cart-drawer-item-info">
                    <Link
                      to={`/product/${item.product_id}`}
                      className="cart-drawer-item-name"
                      onClick={closeCart}
                    >
                      {item.name}
                    </Link>

                    <p className="cart-drawer-condition">
                      {item.condition_text}
                    </p>

                    <p className="cart-drawer-price">
                      ${Number(item.price).toFixed(2)}
                    </p>

                    <button
                      type="button"
                      className="cart-drawer-remove"
                      onClick={() =>
                        removeFromCart(item.product_id)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Cart summary */}
            <div className="cart-drawer-footer">
              <div className="cart-drawer-subtotal">
                <span>Subtotal</span>

                <strong>
                  ${Number(subtotal).toFixed(2)}
                </strong>
              </div>

              <p className="cart-drawer-shipping">
                Shipping will be confirmed according to the
                delivery destination.
              </p>

              <Link
                to="/checkout"
                className="cart-drawer-checkout"
                onClick={closeCart}
              >
                Proceed to Checkout
              </Link>

              <button
                type="button"
                className="cart-drawer-continue"
                onClick={closeCart}
              >
                Continue Shopping
              </button>

              <p className="cart-drawer-final-sale">
                All sales are final. Returns, exchanges and
                cancellations are not accepted after checkout.
              </p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

export default CartDrawer;