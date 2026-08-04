import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "../styles/AdminOrders.css";

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] =
    useState(true);

  const [searchText, setSearchText] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("");

  const [updatingOrderId, setUpdatingOrderId] =
    useState(null);

  async function loadOrders() {
    const token = localStorage.getItem("token");

    try {
      setLoading(true);

      const response = await fetch(
        "https://generous-warmth-production-0ce9.up.railway.app/api/admin/orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not load orders"
        );
      }

      setOrders(data.orders);
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const search = searchText
      .trim()
      .toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" ||
        order.order_status === statusFilter;

      const searchableText = [
        order.order_number,
        order.customer_name,
        order.customer_email,
        order.phone_number,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search || searchableText.includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [orders, searchText, statusFilter]);

  async function updateOrderStatus(
    orderId,
    newStatus
  ) {
    const token = localStorage.getItem("token");

    setUpdatingOrderId(orderId);
    setMessage("");
    setMessageType("");

    try {
      const response = await fetch(
        `https://generous-warmth-production-0ce9.up.railway.app/api/admin/orders/${orderId}/status`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            order_status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Could not update order status"
        );
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.order_id === orderId
            ? {
                ...order,
                order_status: newStatus,
              }
            : order
        )
      );

      setMessage(data.message);
      setMessageType("success");
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  function formatDate(dateValue) {
    return new Date(dateValue).toLocaleString();
  }

  return (
    <main className="admin-orders-page">
      <header className="admin-orders-header">
        <div>
          <p>RealLebse Administration</p>
          <h1>Orders</h1>
        </div>

        <div className="admin-orders-header-actions">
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
            className="admin-orders-store-button"
            onClick={() => navigate("/")}
          >
            View Store
          </button>
        </div>
      </header>

      <section className="admin-orders-controls">
        <input
          type="search"
          value={searchText}
          onChange={(event) =>
            setSearchText(event.target.value)
          }
          placeholder="Search order, customer, email or phone"
        />

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
        >
          <option value="all">
            All Statuses
          </option>

          <option value="new">
            New
          </option>

          <option value="confirmed">
            Confirmed
          </option>

          <option value="shipped">
            Shipped
          </option>

          <option value="completed">
            Completed
          </option>
        </select>
      </section>

      {message && (
        <p
          className={`admin-orders-message ${messageType}`}
        >
          {message}
        </p>
      )}

      {loading ? (
        <p className="admin-orders-loading">
          Loading orders...
        </p>
      ) : filteredOrders.length === 0 ? (
        <p className="admin-orders-empty">
          No orders were found.
        </p>
      ) : (
        <section className="admin-orders-list">
          {filteredOrders.map((order) => (
            <article
              className="admin-order-card"
              key={order.order_id}
            >
              <div className="admin-order-top">
                <div>
                  <p className="admin-order-label">
                    Order
                  </p>

                  <h2>{order.order_number}</h2>

                  <span>
                    {formatDate(order.created_at)}
                  </span>
                </div>

                <div className="admin-order-status-control">
                  <label
                    htmlFor={`status-${order.order_id}`}
                  >
                    Order Status
                  </label>

                  <select
                    id={`status-${order.order_id}`}
                    value={order.order_status}
                    disabled={
                      updatingOrderId ===
                      order.order_id
                    }
                    onChange={(event) =>
                      updateOrderStatus(
                        order.order_id,
                        event.target.value
                      )
                    }
                  >
                    <option value="new">
                      New
                    </option>

                    <option value="confirmed">
                      Confirmed
                    </option>

                    <option value="shipped">
                      Shipped
                    </option>

                    <option value="completed">
                      Completed
                    </option>
                  </select>
                </div>
              </div>

              <div className="admin-order-details-grid">
                <div>
                  <span>Customer</span>
                  <strong>
                    {order.customer_name}
                  </strong>
                </div>

                <div>
                  <span>Email</span>
                  <strong>
                    {order.customer_email}
                  </strong>
                </div>

                <div>
                  <span>Phone</span>
                  <strong>
                    {order.phone_number}
                  </strong>
                </div>

                <div>
                  <span>Total</span>
                  <strong>
                    $
                    {Number(
                      order.total_amount
                    ).toFixed(2)}
                  </strong>
                </div>

                <div className="admin-order-address">
                  <span>Delivery Address</span>
                  <strong>
                    {order.delivery_address}
                  </strong>
                </div>
              </div>

              <div className="admin-order-items">
                <h3>Ordered Items</h3>

                {order.items.map((item) => (
                  <div
                    className="admin-order-item"
                    key={item.order_item_id}
                  >
                    <img
                      src={item.product_image}
                      alt={item.product_name}
                    />

                    <div>
                      <strong>
                        {item.product_name}
                      </strong>

                      <span>
                        {item.condition_text}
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

              <div className="admin-order-totals">
                <p>
                  <span>Subtotal</span>
                  <strong>
                    $
                    {Number(
                      order.subtotal
                    ).toFixed(2)}
                  </strong>
                </p>

                <p>
                  <span>Shipping</span>
                  <strong>
                    {Number(
                      order.shipping_cost
                    ) === 0
                      ? "To be confirmed"
                      : `$${Number(
                          order.shipping_cost
                        ).toFixed(2)}`}
                  </strong>
                </p>

                <p className="admin-order-total">
                  <span>Total</span>
                  <strong>
                    $
                    {Number(
                      order.total_amount
                    ).toFixed(2)}
                  </strong>
                </p>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default AdminOrders;