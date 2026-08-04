import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "../styles/AdminCustomers.css";

function AdminCustomers() {
  const navigate = useNavigate();

  // Customers returned from the Node.js backend
  const [customers, setCustomers] = useState([]);

  // Search input used to filter customers
  const [searchText, setSearchText] =
    useState("");

  // Stores which customer's order history is open
  const [
    expandedCustomerId,
    setExpandedCustomerId,
  ] = useState(null);

  // Page states
  const [loading, setLoading] =
    useState(true);

  const [message, setMessage] =
    useState("");

  /*
    Load all registered customers from the protected
    admin backend route.
  */
  useEffect(() => {
    async function loadCustomers() {
      const token =
        localStorage.getItem("token");

      try {
        const response = await fetch(
          "https://generous-warmth-production-0ce9.up.railway.app/api/admin/customers",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Could not load customers"
          );
        }

        setCustomers(data.customers);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadCustomers();
  }, []);

  /*
    Search customers by name, email, or phone number.
  */
  const filteredCustomers = useMemo(() => {
    const search = searchText
      .trim()
      .toLowerCase();

    if (!search) {
      return customers;
    }

    return customers.filter((customer) => {
      const searchableText = [
        customer.full_name,
        customer.email,
        customer.phone_number,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }, [customers, searchText]);

  /*
    Open or close one customer's order history.
  */
  function toggleOrderHistory(customerId) {
    setExpandedCustomerId((currentId) =>
      currentId === customerId
        ? null
        : customerId
    );
  }

  /*
    Display MySQL date values in the user's
    local date and time format.
  */
  function formatDate(dateValue) {
    return new Date(dateValue).toLocaleString();
  }

  /*
    Display database order status with a readable label.
  */
  function formatStatus(status) {
    if (status === "new") {
      return "New";
    }

    if (status === "confirmed") {
      return "Confirmed";
    }

    if (status === "shipped") {
      return "Shipped";
    }

    if (status === "completed") {
      return "Completed";
    }

    return status;
  }

  return (
    <main className="admin-customers-page">
      {/* Page header */}
      <header className="admin-customers-header">
        <div>
          <p>RealLebse Administration</p>
          <h1>Customers</h1>
        </div>

        <div className="admin-customers-header-actions">
          <button
            type="button"
            onClick={() =>
              navigate("/admin/dashboard")
            }
          >
            Dashboard
          </button>

          <button
            type="button"
            className="admin-customers-store-button"
            onClick={() => navigate("/")}
          >
            View Store
          </button>
        </div>
      </header>

      {/* Search section */}
      <section className="admin-customers-controls">
        <div>
          <p>Registered Accounts</p>

          <h2>
            {customers.length} Customer
            {customers.length === 1 ? "" : "s"}
          </h2>
        </div>

        <input
          type="search"
          value={searchText}
          onChange={(event) =>
            setSearchText(event.target.value)
          }
          placeholder="Search by name, email or phone"
        />
      </section>

      {/* Backend error message */}
      {message && (
        <p className="admin-customers-error">
          {message}
        </p>
      )}

      {/* Loading and empty states */}
      {loading ? (
        <p className="admin-customers-loading">
          Loading customers...
        </p>
      ) : filteredCustomers.length === 0 ? (
        <p className="admin-customers-empty">
          No customers were found.
        </p>
      ) : (
        <section className="admin-customers-list">
          {filteredCustomers.map((customer) => {
            const isExpanded =
              expandedCustomerId ===
              customer.user_id;

            return (
              <article
                className="admin-customer-card"
                key={customer.user_id}
              >
                {/* Customer heading */}
                <div className="admin-customer-top">
                  <div>
                    <p className="admin-customer-label">
                      Customer
                    </p>

                    <h2>{customer.full_name}</h2>

                    <span>
                      Customer ID: {customer.user_id}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="admin-history-button"
                    onClick={() =>
                      toggleOrderHistory(
                        customer.user_id
                      )
                    }
                  >
                    {isExpanded
                      ? "Hide Order History"
                      : "View Order History"}
                  </button>
                </div>

                {/* Customer information */}
                <div className="admin-customer-details">
                  <div>
                    <span>Email</span>

                    <strong>
                      {customer.email}
                    </strong>
                  </div>

                  <div>
                    <span>Phone</span>

                    <strong>
                      {customer.phone_number}
                    </strong>
                  </div>

                  <div>
                    <span>Address</span>

                    <strong>
                      {customer.address ||
                        "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <span>Registered</span>

                    <strong>
                      {formatDate(
                        customer.created_at
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Total Orders</span>

                    <strong>
                      {customer.total_orders}
                    </strong>
                  </div>

                  <div>
                    <span>Total Spent</span>

                    <strong>
                      $
                      {Number(
                        customer.total_spent
                      ).toFixed(2)}
                    </strong>
                  </div>
                </div>

                {/* Expandable customer order history */}
                {isExpanded && (
                  <div className="admin-customer-history">
                    <h3>Order History</h3>

                    {customer.orders.length === 0 ? (
                      <p className="admin-no-orders">
                        This customer has not placed an
                        order yet.
                      </p>
                    ) : (
                      <div className="admin-history-orders">
                        {customer.orders.map((order) => (
                          <article
                            className="admin-history-order"
                            key={order.order_id}
                          >
                            <div className="admin-history-order-heading">
                              <div>
                                <strong>
                                  {order.order_number}
                                </strong>

                                <span>
                                  {formatDate(
                                    order.created_at
                                  )}
                                </span>
                              </div>

                              <span
                                className={`admin-history-status ${order.order_status}`}
                              >
                                {formatStatus(
                                  order.order_status
                                )}
                              </span>
                            </div>

                            {/* Products saved inside this order */}
                            <div className="admin-history-items">
                              {order.items.map((item) => (
                                <div
                                  className="admin-history-item"
                                  key={item.order_item_id}
                                >
                                  <img
                                    src={
                                      item.product_image
                                    }
                                    alt={
                                      item.product_name
                                    }
                                  />

                                  <div>
                                    <strong>
                                      {
                                        item.product_name
                                      }
                                    </strong>

                                    <span>
                                      {
                                        item.condition_text
                                      }
                                    </span>
                                  </div>

                                  <p>
                                    $
                                    {Number(
                                      item.product_price
                                    ).toFixed(2)}
                                  </p>
                                </div>
                              ))}
                            </div>

                            <div className="admin-history-total">
                              <span>Order Total</span>

                              <strong>
                                $
                                {Number(
                                  order.total_amount
                                ).toFixed(2)}
                              </strong>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default AdminCustomers;