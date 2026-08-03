const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

/* Test the Node.js server */
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "RealLebse backend is working",
  });
});

/* Test the MySQL connection */
app.get("/api/db-test", async (req, res) => {
  try {
    const [tables] = await db.query("SHOW TABLES");

    res.json({
      success: true,
      message: "Database connected successfully",
      tables,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      success: false,
      message: "Could not connect to the database",
    });
  }
});

/* Get all products for the Catalog page */
app.get("/api/products", async (req, res) => {
  try {
    const [products] = await db.query(`
      SELECT
        product_id,
        name,
        price,
        condition_text,
        details,
        main_image,
        created_at
      FROM products
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Error loading products:", error);

    res.status(500).json({
      success: false,
      message: "Could not load products",
    });
  }
});

/* Get one product and all its additional images */
app.get("/api/products/:id", async (req, res) => {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const [products] = await db.execute(
      `
        SELECT
          product_id,
          name,
          price,
          condition_text,
          details,
          main_image,
          created_at
        FROM products
        WHERE product_id = ?
      `,
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const [images] = await db.execute(
      `
        SELECT image_id, image_url
        FROM product_images
        WHERE product_id = ?
        ORDER BY image_id
      `,
      [productId]
    );

    res.json({
      success: true,
      product: {
        ...products[0],
        additional_images: images,
      },
    });
  } catch (error) {
    console.error("Error loading product:", error);

    res.status(500).json({
      success: false,
      message: "Could not load the product",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});