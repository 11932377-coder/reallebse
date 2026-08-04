import { Link } from "react-router-dom";
import "../styles/Returnpolicy.css";

function Returnpolicy() {
  return (
    <main className="policy-page">
      {/* Page introduction */}
      <section className="policy-hero">
        <p className="policy-eyebrow">
          RealLebse Policies
        </p>

        <h1>Return & Purchase Policy</h1>

        <p>
          Please review the item photos, condition,
          measurements and details carefully before
          confirming your order.
        </p>
      </section>

      {/* Main policy content */}
      <section className="policy-container">
        <aside className="policy-summary">
          <p>Important</p>

          <h2>All confirmed sales are final.</h2>

          <span>
            Returns, exchanges and cancellations are not
            accepted after checkout.
          </span>
        </aside>

        <div className="policy-content">
          <article className="policy-section">
            <span>01</span>

            <div>
              <h3>Pre-Owned Items</h3>

              <p>
                Most items available on RealLebse are
                pre-owned and may show normal signs of use,
                age or storage.
              </p>

              <p>
                Each product page includes photos,
                condition information and details to help
                you understand the item before purchasing.
              </p>
            </div>
          </article>

          <article className="policy-section">
            <span>02</span>

            <div>
              <h3>All Sales Are Final</h3>

              <p>
                Once an order is confirmed through
                checkout, it cannot be cancelled,
                returned or exchanged.
              </p>

              <p>
                By completing checkout, the customer
                confirms that they have reviewed and
                accepted the item’s photos, condition,
                description and price.
              </p>
            </div>
          </article>

          <article className="policy-section">
            <span>03</span>

            <div>
              <h3>Condition & Measurements</h3>

              <p>
                Condition descriptions are provided as
                clearly and honestly as possible.
              </p>

              <p>
                Customers are responsible for reviewing
                the listed measurements and asking any
                necessary questions before placing an
                order.
              </p>
            </div>
          </article>

          <article className="policy-section">
            <span>04</span>

            <div>
              <h3>One-of-a-Kind Availability</h3>

              <p>
                Most RealLebse products are unique pieces
                with only one item available.
              </p>

              <p>
                After successful checkout, the product is
                marked as sold out and is no longer
                available to other customers.
              </p>
            </div>
          </article>

          <article className="policy-section">
            <span>05</span>

            <div>
              <h3>Delivery & Shipping</h3>

              <p>
                The product price displayed during
                checkout does not include delivery or
                shipping unless clearly stated.
              </p>

              <p>
                Delivery fees and shipping arrangements
                will be confirmed according to the
                customer’s location.
              </p>
            </div>
          </article>

          <article className="policy-section">
            <span>06</span>

            <div>
              <h3>Order Problems</h3>

              <p>
                In the rare case that you receive an
                incorrect item or notice a delivery issue,
                contact RealLebse as soon as possible with
                clear photos and your order number.
              </p>

              <p>
                Each situation will be reviewed based on
                the order and delivery information.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Final reminder */}
      <section className="policy-reminder">
        <div>
          <p className="policy-eyebrow">
            Before Checkout
          </p>

          <h2>
            Still unsure about an item?
          </h2>

          <p>
            Review the complete product details before
            purchasing. You can also contact RealLebse for
            additional information before confirming your
            order.
          </p>
        </div>

        <Link
          to="/catalog"
          className="policy-catalog-button"
        >
          Browse the Collection
        </Link>
      </section>
    </main>
  );
}

export default Returnpolicy;