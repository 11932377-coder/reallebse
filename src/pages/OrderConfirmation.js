import {
  Link,
  useLocation,
} from "react-router-dom";

import "../styles/OrderConfirmation.css";

function OrderConfirmation() {
  const location = useLocation();

  const order = location.state?.order;

  if (!order) {
    return (
      <section className="order-confirmation-page">
        <div className="order-confirmation-card">
          <h1>Order Confirmation</h1>

          <p>
            No recent order information was found.
          </p>

          <Link
            to="/catalog"
            className="order-confirmation-button"
          >
            Browse Catalog
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="order-confirmation-page">
      <div className="order-confirmation-card">
        <p className="order-confirmation-label">
          Thank You
        </p>

        <h1>Your order has been received</h1>

        <p className="order-confirmation-text">
          We will contact you to confirm the delivery
          information and shipping cost.
        </p>

        <div className="order-confirmation-number">
          <span>Order Number</span>
          <strong>{order.order_number}</strong>
        </div>

        <div className="order-confirmation-details">
          <p>
            <span>Customer</span>
            <strong>{order.customer_name}</strong>
          </p>

          <p>
            <span>Email</span>
            <strong>{order.customer_email}</strong>
          </p>

          <p>
            <span>Subtotal</span>
            <strong>
              ${Number(order.subtotal).toFixed(2)}
            </strong>
          </p>

          <p>
            <span>Shipping</span>
            <strong>To be confirmed</strong>
          </p>
        </div>

        <p className="order-confirmation-policy">
          All sales are final. Returns, exchanges and
          cancellations are not accepted after checkout.
        </p>

        <Link
          to="/catalog"
          className="order-confirmation-button"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}

export default OrderConfirmation;