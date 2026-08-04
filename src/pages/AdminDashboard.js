import {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "../styles/Admin.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] =
    useState(true);

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    async function loadDashboard() {
      const token =
        localStorage.getItem("token");

      try {
        const response = await fetch(
          "http://localhost:5000/api/admin/stats",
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
              "Could not load dashboard"
          );
        }

        setStats(data.stats);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.dispatchEvent(
      new Event("userUpdated")
    );

    navigate("/admin/login");
  }

  function openProducts() {
    navigate("/admin/products");
  }

  function openOrders() {
    navigate("/admin/orders");
  }

  function openCustomers() {
    alert(
      "Customers management will be added later."
    );
  }

  if (loading) {
    return (
      <main className="admin-dashboard-page">
        <p className="admin-loading">
          Loading dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="admin-dashboard-page">
      <header className="admin-header">
        <div>
          <p className="admin-label">
            RealLebse Administration
          </p>

          <h1>Dashboard</h1>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="admin-store-button"
            onClick={() => navigate("/")}
          >
            View Store
          </button>

          <button
            type="button"
            className="admin-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      {message && (
        <p className="admin-error">
          {message}
        </p>
      )}

      {stats && (
        <section className="admin-stats-grid">
          <article className="admin-stat-card">
            <span>Customers</span>

            <strong>
              {stats.total_customers}
            </strong>
          </article>

          <article className="admin-stat-card">
            <span>Total Products</span>

            <strong>
              {stats.total_products}
            </strong>
          </article>

          <article className="admin-stat-card">
            <span>Available Products</span>

            <strong>
              {stats.available_products}
            </strong>
          </article>

          <article className="admin-stat-card">
            <span>Sold Products</span>

            <strong>
              {stats.sold_products}
            </strong>
          </article>

          <article className="admin-stat-card">
            <span>Total Orders</span>

            <strong>
              {stats.total_orders}
            </strong>
          </article>

          <article className="admin-stat-card admin-new-orders">
            <span>New Orders</span>

            <strong>
              {stats.new_orders}
            </strong>
          </article>
        </section>
      )}

      <section className="admin-management-section">
        <h2>Store Management</h2>

        <div className="admin-management-buttons">
          <button
            type="button"
            onClick={openProducts}
          >
            Manage Products
          </button>

          <button
            type="button"
            onClick={openOrders}
          >
            View Orders
          </button>

          <button
            type="button"
            onClick={openCustomers}
          >
            View Customers
          </button>
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;