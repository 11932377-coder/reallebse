import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import "../styles/AdminProducts.css";

/*
  Empty values used for the Add Product form.

  The type is stored directly inside the products table.
*/
const emptyForm = {
  name: "",
  type: "Handbags",
  price: "",
  condition_text: "Excellent",
  details: "",
  main_image: "",
  additional_images_text: "",
  status: "available",
};

function AdminProducts() {
  const navigate = useNavigate();

  // Products returned from the protected backend route.
  const [products, setProducts] = useState([]);

  // Current values inside the add/edit form.
  const [formData, setFormData] =
    useState(emptyForm);

  /*
    null means Add Product mode.
    A product ID means Edit Product mode.
  */
  const [
    editingProductId,
    setEditingProductId,
  ] = useState(null);

  // Search products by name or type.
  const [searchText, setSearchText] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState("");

  /*
    Load all products for the administrator.
  */
  async function loadProducts() {
    const token =
      localStorage.getItem("token");

    try {
      setLoading(true);

      const response = await fetch(
        "https://generous-warmth-production-0ce9.up.railway.app/api/admin/products",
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
            "Could not load products"
        );
      }

      setProducts(data.products);
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  // Load products once when the page opens.
  useEffect(() => {
    loadProducts();
  }, []);

  /*
    Filter the inventory by product name or type.
  */
  const filteredProducts = useMemo(() => {
    const search = searchText
      .trim()
      .toLowerCase();

    if (!search) {
      return products;
    }

    return products.filter((product) => {
      const searchableText = [
        product.name,
        product.type,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(search);
    });
  }, [products, searchText]);

  /*
    Update an input or select value.
  */
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  /*
    Clear the form and return to Add Product mode.
  */
  function resetForm() {
    setFormData(emptyForm);
    setEditingProductId(null);
  }

  /*
    Place the selected product information inside the form.
  */
  function startEditing(product) {
    setEditingProductId(product.product_id);

    setFormData({
      name: product.name || "",
      type: product.type || "Other",
      price: product.price || "",
      condition_text:
        product.condition_text || "Excellent",
      details: product.details || "",
      main_image: product.main_image || "",

      // Display one additional image path per line.
      additional_images_text: Array.isArray(
        product.additional_images
      )
        ? product.additional_images.join("\n")
        : "",

      status: product.status || "available",
    });

    setMessage("");
    setMessageType("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /*
    Add a new product or update an existing product.
  */
  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setMessageType("");
    setSubmitting(true);

    const token =
      localStorage.getItem("token");

    /*
      Convert the additional-image textarea into an array.
    */
    const additionalImages =
      formData.additional_images_text
        .split("\n")
        .map((image) => image.trim())
        .filter(Boolean);

    const isEditing =
      editingProductId !== null;

    const url = isEditing
      ? `https://generous-warmth-production-0ce9.up.railway.app/api/admin/products/${editingProductId}`
      : "https://generous-warmth-production-0ce9.up.railway.app/api/admin/products";

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          name: formData.name,
          type: formData.type,
          price: formData.price,
          condition_text:
            formData.condition_text,
          details: formData.details,
          main_image: formData.main_image,
          additional_images: additionalImages,
          status: formData.status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Could not save the product"
        );
      }

      setMessage(data.message);
      setMessageType("success");

      resetForm();
      await loadProducts();
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  }

  /*
    Delete a product after asking for confirmation.
  */
  async function handleDelete(product) {
    const shouldDelete = window.confirm(
      `Delete "${product.name}" permanently?`
    );

    if (!shouldDelete) {
      return;
    }

    const token =
      localStorage.getItem("token");

    try {
      const response = await fetch(
        `https://generous-warmth-production-0ce9.up.railway.app/api/admin/products/${product.product_id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Could not delete the product"
        );
      }

      setMessage(data.message);
      setMessageType("success");

      if (
        editingProductId === product.product_id
      ) {
        resetForm();
      }

      await loadProducts();
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    }
  }

  return (
    <main className="admin-products-page">
      {/* Page heading */}
      <header className="admin-products-header">
        <div>
          <p>RealLebse Administration</p>
          <h1>Manage Products</h1>
        </div>

        <div className="admin-products-header-actions">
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
            className="admin-products-store-button"
            onClick={() =>
              navigate("/catalog")
            }
          >
            View Store
          </button>
        </div>
      </header>

      {/* Add/Edit Product form */}
      <section className="admin-product-form-section">
        <div className="admin-product-form-heading">
          <div>
            <p>
              {editingProductId
                ? "Edit Product"
                : "New Product"}
            </p>

            <h2>
              {editingProductId
                ? "Update product details"
                : "Add a product to the catalog"}
            </h2>
          </div>

          {editingProductId && (
            <button
              type="button"
              onClick={resetForm}
              className="admin-product-cancel-button"
            >
              Cancel Editing
            </button>
          )}
        </div>

        <form
          className="admin-product-form"
          onSubmit={handleSubmit}
        >
          {/* Product name */}
          <div className="admin-product-field">
            <label htmlFor="admin-product-name">
              Product Name
            </label>

            <input
              id="admin-product-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Example: Chanel Classic Flap"
              maxLength="150"
              required
            />
          </div>

          {/* Simple product classification */}
          <div className="admin-product-field">
            <label htmlFor="admin-product-type">
              Product Type
            </label>

            <select
              id="admin-product-type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="Handbags">
                Handbags
              </option>

              <option value="Shoes">
                Shoes
              </option>

              <option value="Accessories">
                Accessories
              </option>

              <option value="Clothing">
                Clothing
              </option>

              <option value="Other">
                Other
              </option>
            </select>
          </div>

          {/* Price */}
          <div className="admin-product-field">
            <label htmlFor="admin-product-price">
              Price
            </label>

            <input
              id="admin-product-price"
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              placeholder="650"
              required
            />
          </div>

          {/* Condition */}
          <div className="admin-product-field">
            <label htmlFor="admin-product-condition">
              Condition
            </label>

            <select
              id="admin-product-condition"
              name="condition_text"
              value={formData.condition_text}
              onChange={handleChange}
              required
            >
              <option value="Like New">
                Like New
              </option>

              <option value="Excellent">
                Excellent
              </option>

              <option value="Very Good">
                Very Good
              </option>

              <option value="Good">
                Good
              </option>

              <option value="Fair">
                Fair
              </option>
            </select>
          </div>

          {/* Availability status */}
          <div className="admin-product-field">
            <label htmlFor="admin-product-status">
              Status
            </label>

            <select
              id="admin-product-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="available">
                Available
              </option>

              <option value="sold_out">
                Sold Out
              </option>
            </select>
          </div>

          {/* Product description */}
          <div className="admin-product-field admin-product-full-field">
            <label htmlFor="admin-product-details">
              Product Details
            </label>

            <textarea
              id="admin-product-details"
              name="details"
              value={formData.details}
              onChange={handleChange}
              placeholder="Describe the item, size, material, wear, accessories and visible flaws."
              rows="5"
              maxLength="2000"
              required
            />
          </div>

          {/* Main image */}
          <div className="admin-product-field admin-product-full-field">
            <label htmlFor="admin-product-main-image">
              Main Image Path
            </label>

            <input
              id="admin-product-main-image"
              name="main_image"
              type="text"
              value={formData.main_image}
              onChange={handleChange}
              placeholder="/images/chanel-bag.jpg"
              required
            />
          </div>

          {/* Gallery images */}
          <div className="admin-product-field admin-product-full-field">
            <label htmlFor="admin-product-additional-images">
              Additional Image Paths
            </label>

            <textarea
              id="admin-product-additional-images"
              name="additional_images_text"
              value={
                formData.additional_images_text
              }
              onChange={handleChange}
              placeholder={
                "/images/chanel-2.jpg\n/images/chanel-3.jpg"
              }
              rows="4"
            />

            <small>
              Enter one image path on each line.
            </small>
          </div>

          {/* Form message */}
          {message && (
            <p
              className={`admin-product-message ${messageType}`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            className="admin-product-submit-button"
            disabled={submitting}
          >
            {submitting
              ? "Saving..."
              : editingProductId
              ? "Update Product"
              : "Add Product"}
          </button>
        </form>
      </section>

      {/* Inventory table */}
      <section className="admin-product-list-section">
        <div className="admin-product-list-heading">
          <div>
            <p>Inventory</p>
            <h2>All Products</h2>
          </div>

          <input
            type="search"
            value={searchText}
            onChange={(event) =>
              setSearchText(event.target.value)
            }
            placeholder="Search by name or type"
          />
        </div>

        {loading ? (
          <p className="admin-products-loading">
            Loading products...
          </p>
        ) : filteredProducts.length === 0 ? (
          <p className="admin-products-empty">
            No products were found.
          </p>
        ) : (
          <div className="admin-products-table-wrapper">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Condition</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map(
                  (product) => (
                    <tr key={product.product_id}>
                      <td>
                        <div className="admin-product-cell">
                          <img
                            src={product.main_image}
                            alt={product.name}
                          />

                          <div>
                            <strong>
                              {product.name}
                            </strong>

                            <span>
                              ID: {product.product_id}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        {product.type || "Other"}
                      </td>

                      <td>
                        {product.condition_text}
                      </td>

                      <td>
                        $
                        {Number(
                          product.price
                        ).toFixed(2)}
                      </td>

                      <td>
                        <span
                          className={`admin-product-status ${product.status}`}
                        >
                          {product.status ===
                          "available"
                            ? "Available"
                            : "Sold Out"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-product-actions">
                          <button
                            type="button"
                            onClick={() =>
                              startEditing(product)
                            }
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete"
                            onClick={() =>
                              handleDelete(product)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminProducts;