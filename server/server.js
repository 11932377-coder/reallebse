require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Import the MySQL connection pool
const db = require("./config/db");

// Create the Express application
const app = express();

// Use Railway's assigned port when hosted, or port 5000 locally
const PORT = process.env.PORT || 5000;

// Use a private Railway environment variable when hosted
// The fallback keeps local development working
const JWT_SECRET =
  process.env.JWT_SECRET || "reallebse-secret-key";

/* ======================================================
   MIDDLEWARE
====================================================== */

// Allow the React frontend to access the backend
app.use(cors());

// Allow the server to receive JSON data
app.use(express.json());

/* ======================================================
   VALIDATION HELPERS
====================================================== */

// Check whether an email has a valid format
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailPattern.test(email);
}

// Check whether the phone number contains valid characters
function isValidPhoneNumber(phoneNumber) {
  const phonePattern = /^[0-9+\s()-]+$/;

  return (
    phoneNumber.length >= 7 &&
    phoneNumber.length <= 30 &&
    phonePattern.test(phoneNumber)
  );
}

/* ======================================================
   TOKEN HELPER
====================================================== */

// Create a login token for a user
function createToken(user) {
  return jwt.sign(
    {
      user_id: user.user_id,
      full_name: user.full_name,
      email: user.email,
      phone_number: user.phone_number,
      role: user.role,
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

/* ======================================================
   LOGIN TOKEN MIDDLEWARE
====================================================== */

// Protect routes that require a logged-in user
function authenticateToken(req, res, next) {
  const authorizationHeader = req.headers.authorization;

  // Check whether the token was sent
  if (
    !authorizationHeader ||
    !authorizationHeader.startsWith("Bearer ")
  ) {
    return res.status(401).json({
      success: false,
      message: "Please log in to continue",
    });
  }

  // Get the token after the word Bearer
  const token = authorizationHeader.split(" ")[1];

  try {
    // Verify the token
    const decodedUser = jwt.verify(token, JWT_SECRET);

    // Make the logged-in user available to the next route
    req.user = decodedUser;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Your login has expired. Please log in again.",
    });
  }
}


/* Protect routes that require an administrator */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Administrator access is required",
    });
  }

  next();
}


/* Validate and clean product information submitted by an admin */
function validateAdminProductInput(body) {
  const {
    name,
    type,
    price,
    condition_text,
    details,
    main_image,
    status = "available",
    additional_images = [],
  } = body;

  if (
    typeof name !== "string" ||
    typeof type !== "string" ||
    typeof condition_text !== "string" ||
    typeof details !== "string" ||
    typeof main_image !== "string" ||
    typeof status !== "string"
  ) {
    return { error: "Please provide valid product information" };
  }

  const cleanName = name.trim();
  const cleanType = type.trim();
  const cleanCondition = condition_text.trim();
  const cleanDetails = details.trim();
  const cleanMainImage = main_image.trim();
  const numericPrice = Number(price);

  if (
    !cleanName ||
    !cleanType ||
    !cleanCondition ||
    !cleanDetails ||
    !cleanMainImage
  ) {
    return {
      error: "Please complete all product fields",
    };
  }

  // Product types allowed by the admin dropdown.
  const allowedTypes = [
    "Handbags",
    "Shoes",
    "Accessories",
    "Clothing",
    "Other",
  ];

  if (!allowedTypes.includes(cleanType)) {
    return {
      error: "Please select a valid product type",
    };
  }

  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return { error: "Please enter a valid product price" };
  }

  if (!["available", "sold_out"].includes(status)) {
    return { error: "Please select a valid product status" };
  }

  if (
    !Array.isArray(additional_images) ||
    additional_images.some((image) => typeof image !== "string")
  ) {
    return { error: "Additional images must be a list of image paths" };
  }

  return {
    product: {
      name: cleanName,
      type: cleanType,
      price: numericPrice,
      condition_text: cleanCondition,
      details: cleanDetails,
      main_image: cleanMainImage,
      status,
      additional_images: additional_images
        .map((image) => image.trim())
        .filter(Boolean),
    },
  };
}

/* ======================================================
   TEST ROUTES
====================================================== */

/* Test whether the Node.js server is running */
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "RealLebse backend is working",
  });
});

/* Test whether Node.js is connected to MySQL */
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

/* ======================================================
   PRODUCT ROUTES
====================================================== */

/* Get all products for the Catalog page */
app.get("/api/products", async (req, res) => {
  try {
    const [products] = await db.query(`
      SELECT
        product_id,
        name,
        type,
        price,
        condition_text,
        details,
        main_image,
        status,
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
    // Convert the product ID from the URL into a number
    const productId = Number(req.params.id);

    // Validate the product ID
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Get the selected product
    const [products] = await db.execute(
      `
        SELECT
          product_id,
          name,
          type,
          price,
          condition_text,
          details,
          main_image,
          status,
          created_at
        FROM products
        WHERE product_id = ?
      `,
      [productId]
    );

    // Check whether the product exists
    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Get the product's additional images
    const [images] = await db.execute(
      `
        SELECT
          image_id,
          image_url
        FROM product_images
        WHERE product_id = ?
        ORDER BY image_id
      `,
      [productId]
    );

    // Return the product and its additional images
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

/* ======================================================
   USER SIGNUP
====================================================== */

/* Create a new customer account */
app.post("/api/signup", async (req, res) => {
  try {
    const {
      full_name,
      email,
      phone_number,
      password,
    } = req.body;

    // Make sure the submitted values are strings
    if (
      typeof full_name !== "string" ||
      typeof email !== "string" ||
      typeof phone_number !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid account information",
      });
    }

    // Clean the submitted values
    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhoneNumber = phone_number.trim();

    // Check for empty fields
    if (
      !cleanName ||
      !cleanEmail ||
      !cleanPhoneNumber ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all fields",
      });
    }

    // Validate the name
    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message:
          "Full name must contain between 2 and 100 characters",
      });
    }

    // Validate the email
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // Validate the phone number
    if (!isValidPhoneNumber(cleanPhoneNumber)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number",
      });
    }

    // Validate the password
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 6 characters",
      });
    }

    // Check whether the email is already registered
    const [existingUsers] = await db.execute(
      `
        SELECT user_id
        FROM users
        WHERE email = ?
      `,
      [cleanEmail]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists",
      });
    }

    // Encrypt the password before saving it
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert the new customer into the users table
    const [result] = await db.execute(
      `
        INSERT INTO users (
          full_name,
          email,
          phone_number,
          password,
          role
        )
        VALUES (?, ?, ?, ?, 'customer')
      `,
      [
        cleanName,
        cleanEmail,
        cleanPhoneNumber,
        hashedPassword,
      ]
    );

    // User information returned to React
    // The password is never returned
    const user = {
      user_id: result.insertId,
      full_name: cleanName,
      email: cleanEmail,
      phone_number: cleanPhoneNumber,
      address: null,
      role: "customer",
    };

    // Create a login token
    const token = createToken(user);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user,
    });
  } catch (error) {
    console.error("Signup error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Could not create the account",
    });
  }
});

/* ======================================================
   USER LOGIN
====================================================== */

/* Log in using email and password */
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate the submitted data types
    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password",
      });
    }

    // Normalize the email
    const cleanEmail = email.trim().toLowerCase();

    // Check for empty fields
    if (!cleanEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password",
      });
    }

    // Search for the user by email
    const [users] = await db.execute(
      `
        SELECT
          user_id,
          full_name,
          email,
          phone_number,
          address,
          password,
          role
        FROM users
        WHERE email = ?
      `,
      [cleanEmail]
    );

    // Use the same error for an incorrect email or password
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password",
      });
    }

    const userRecord = users[0];

    // Compare the entered password with the encrypted password
    const passwordMatches = await bcrypt.compare(
      password,
      userRecord.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password",
      });
    }

    // Return the user without the encrypted password
    const user = {
      user_id: userRecord.user_id,
      full_name: userRecord.full_name,
      email: userRecord.email,
      phone_number: userRecord.phone_number,
      address: userRecord.address,
      role: userRecord.role,
    };

    // Create a new login token
    const token = createToken(user);

    res.json({
      success: true,
      message: "Logged in successfully",
      token,
      user,
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Could not log in",
    });
  }
});

/* ======================================================
   USER PROFILE
====================================================== */

/* Get the logged-in user's profile */
app.get(
  "/api/profile",
  authenticateToken,
  async (req, res) => {
    try {
      const [users] = await db.execute(
        `
          SELECT
            user_id,
            full_name,
            email,
            phone_number,
            address,
            role,
            created_at
          FROM users
          WHERE user_id = ?
        `,
        [req.user.user_id]
      );

      // Check whether the user still exists
      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "User account not found",
        });
      }

      res.json({
        success: true,
        user: users[0],
      });
    } catch (error) {
      console.error("Profile loading error:", error);

      res.status(500).json({
        success: false,
        message: "Could not load your profile",
      });
    }
  }
);

/* Update the logged-in user's profile */
app.put(
  "/api/profile",
  authenticateToken,
  async (req, res) => {
    try {
      const {
        full_name,
        email,
        phone_number,
        address,
      } = req.body;

      // Check the submitted value types
      if (
        typeof full_name !== "string" ||
        typeof email !== "string" ||
        typeof phone_number !== "string" ||
        typeof address !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Please provide valid profile information",
        });
      }

      // Clean the submitted values
      const cleanName = full_name.trim();
      const cleanEmail = email.trim().toLowerCase();
      const cleanPhoneNumber = phone_number.trim();
      const cleanAddress = address.trim();

      // Name, email and phone are required
      if (
        !cleanName ||
        !cleanEmail ||
        !cleanPhoneNumber
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Name, email and phone number are required",
        });
      }

      // Validate the name
      if (
        cleanName.length < 2 ||
        cleanName.length > 100
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Full name must contain between 2 and 100 characters",
        });
      }

      // Validate the email
      if (!isValidEmail(cleanEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address",
        });
      }

      // Validate the phone number
      if (!isValidPhoneNumber(cleanPhoneNumber)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid phone number",
        });
      }

      // Limit the address length
      if (cleanAddress.length > 500) {
        return res.status(400).json({
          success: false,
          message:
            "Address cannot contain more than 500 characters",
        });
      }

      // Check whether another user already uses this email
      const [existingUsers] = await db.execute(
        `
          SELECT user_id
          FROM users
          WHERE email = ?
            AND user_id != ?
        `,
        [cleanEmail, req.user.user_id]
      );

      if (existingUsers.length > 0) {
        return res.status(409).json({
          success: false,
          message:
            "Another account already uses this email",
        });
      }

      // Update the user's profile
      const [updateResult] = await db.execute(
        `
          UPDATE users
          SET
            full_name = ?,
            email = ?,
            phone_number = ?,
            address = ?
          WHERE user_id = ?
        `,
        [
          cleanName,
          cleanEmail,
          cleanPhoneNumber,
          cleanAddress || null,
          req.user.user_id,
        ]
      );

      // Check whether the account still exists
      if (updateResult.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "User account not found",
        });
      }

      // Get the updated user information
      const [updatedUsers] = await db.execute(
        `
          SELECT
            user_id,
            full_name,
            email,
            phone_number,
            address,
            role
          FROM users
          WHERE user_id = ?
        `,
        [req.user.user_id]
      );

      const updatedUserRecord = updatedUsers[0];

      const updatedUser = {
        user_id: updatedUserRecord.user_id,
        full_name: updatedUserRecord.full_name,
        email: updatedUserRecord.email,
        phone_number: updatedUserRecord.phone_number,
        address: updatedUserRecord.address,
        role: updatedUserRecord.role,
      };

      // Create a refreshed token with the updated information
      const token = createToken(updatedUser);

      res.json({
        success: true,
        message: "Profile updated successfully",
        token,
        user: updatedUser,
      });
    } catch (error) {
      console.error("Profile update error:", error);

      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          success: false,
          message:
            "Another account already uses this email",
        });
      }

      res.status(500).json({
        success: false,
        message: "Could not update your profile",
      });
    }
  }
);
/* ======================================================
   CREATE ORDER
====================================================== */

/*
  Create an order for either:
  - a guest customer
  - a logged-in customer
*/
app.post("/api/orders", async (req, res) => {
  let connection;

  try {
    const {
      customer_name,
      customer_email,
      phone_number,
      delivery_address,
      sales_final_accepted,
      product_ids,
    } = req.body;

    /* -----------------------------------------------
       VALIDATE CUSTOMER INFORMATION
    ------------------------------------------------ */

    if (
      typeof customer_name !== "string" ||
      typeof customer_email !== "string" ||
      typeof phone_number !== "string" ||
      typeof delivery_address !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid delivery information",
      });
    }

    const cleanName = customer_name.trim();
    const cleanEmail = customer_email.trim().toLowerCase();
    const cleanPhoneNumber = phone_number.trim();
    const cleanAddress = delivery_address.trim();

    if (
      !cleanName ||
      !cleanEmail ||
      !cleanPhoneNumber ||
      !cleanAddress
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all delivery information",
      });
    }

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid full name",
      });
    }

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (!isValidPhoneNumber(cleanPhoneNumber)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number",
      });
    }

    if (cleanAddress.length > 500) {
      return res.status(400).json({
        success: false,
        message:
          "Delivery address cannot contain more than 500 characters",
      });
    }

    // Customer must accept the final-sale policy
    if (sales_final_accepted !== true) {
      return res.status(400).json({
        success: false,
        message:
          "You must accept the final-sale policy before checkout",
      });
    }

    /* -----------------------------------------------
       VALIDATE PRODUCT IDs
    ------------------------------------------------ */

    if (!Array.isArray(product_ids) || product_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your shopping bag is empty",
      });
    }

    // Convert IDs to numbers and remove duplicates
    const uniqueProductIds = [
      ...new Set(product_ids.map((id) => Number(id))),
    ];

    const invalidProductId = uniqueProductIds.some(
      (id) => !Number.isInteger(id) || id <= 0
    );

    if (invalidProductId) {
      return res.status(400).json({
        success: false,
        message: "One or more products are invalid",
      });
    }

    /* -----------------------------------------------
       OPTIONAL LOGGED-IN USER
    ------------------------------------------------ */

    let userId = null;

    const authorizationHeader = req.headers.authorization;

    if (
      authorizationHeader &&
      authorizationHeader.startsWith("Bearer ")
    ) {
      const token = authorizationHeader.split(" ")[1];

      try {
        const decodedUser = jwt.verify(token, JWT_SECRET);
        userId = decodedUser.user_id;
      } catch (error) {
        return res.status(401).json({
          success: false,
          message:
            "Your login has expired. Please log in again or continue as a guest.",
        });
      }
    }

    /* -----------------------------------------------
       START DATABASE TRANSACTION
    ------------------------------------------------ */

    connection = await db.getConnection();

    await connection.beginTransaction();

    const placeholders = uniqueProductIds
      .map(() => "?")
      .join(", ");

    /*
      Lock the selected products until checkout finishes.
      This prevents two customers from purchasing the
      same one-of-a-kind product at the same time.
    */
    const [products] = await connection.execute(
      `
        SELECT
          product_id,
          name,
          price,
          condition_text,
          main_image,
          status
        FROM products
        WHERE product_id IN (${placeholders})
        FOR UPDATE
      `,
      uniqueProductIds
    );

    // Make sure every cart product still exists
    if (products.length !== uniqueProductIds.length) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message:
          "One or more products could not be found. Please refresh your shopping bag.",
      });
    }

    // Check whether any item has already sold
    const unavailableProducts = products.filter(
      (product) => product.status !== "available"
    );

    if (unavailableProducts.length > 0) {
      await connection.rollback();

      return res.status(409).json({
        success: false,
        message:
          "One or more items are no longer available. Please remove them from your shopping bag.",
        unavailable_product_ids: unavailableProducts.map(
          (product) => product.product_id
        ),
      });
    }

    /*
      Calculate the subtotal using prices from MySQL.
      Never trust prices sent from the browser.
    */
    const subtotal = products.reduce(
      (total, product) =>
        total + Number(product.price),
      0
    );

    const shippingCost = 0;
    const totalAmount = subtotal + shippingCost;

    /* -----------------------------------------------
       CREATE THE ORDER
    ------------------------------------------------ */

    const [orderResult] = await connection.execute(
      `
        INSERT INTO orders (
          order_number,
          user_id,
          customer_name,
          customer_email,
          phone_number,
          delivery_address,
          subtotal,
          shipping_cost,
          total_amount,
          order_status,
          sales_final_accepted
        )
        VALUES (
          NULL,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          ?,
          'new',
          TRUE
        )
      `,
      [
        userId,
        cleanName,
        cleanEmail,
        cleanPhoneNumber,
        cleanAddress,
        subtotal,
        shippingCost,
        totalAmount,
      ]
    );

    const orderId = orderResult.insertId;

    // Create an order number such as RL-000001
    const orderNumber = `RL-${String(orderId).padStart(
      6,
      "0"
    )}`;

    await connection.execute(
      `
        UPDATE orders
        SET order_number = ?
        WHERE order_id = ?
      `,
      [orderNumber, orderId]
    );

    /* -----------------------------------------------
       SAVE ORDER ITEMS
    ------------------------------------------------ */

    for (const product of products) {
      await connection.execute(
        `
          INSERT INTO order_items (
            order_id,
            product_id,
            product_name,
            product_price,
            product_image,
            condition_text
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          orderId,
          product.product_id,
          product.name,
          product.price,
          product.main_image,
          product.condition_text,
        ]
      );
    }

    /* -----------------------------------------------
       MARK PRODUCTS AS SOLD OUT
    ------------------------------------------------ */

    const [soldOutResult] = await connection.execute(
      `
        UPDATE products
        SET status = 'sold_out'
        WHERE product_id IN (${placeholders})
          AND status = 'available'
      `,
      uniqueProductIds
    );

    if (soldOutResult.affectedRows !== products.length) {
      throw new Error(
        "Could not mark every product as sold out"
      );
    }

    // Save every database operation together
    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Order created successfully",

      order: {
        order_id: orderId,
        order_number: orderNumber,
        customer_name: cleanName,
        customer_email: cleanEmail,
        subtotal,
        shipping_cost: shippingCost,
        total_amount: totalAmount,
        order_status: "new",

        items: products.map((product) => ({
          product_id: product.product_id,
          product_name: product.name,
          product_price: Number(product.price),
          product_image: product.main_image,
        })),
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Order creation error:", error);

    res.status(500).json({
      success: false,
      message:
        "Could not complete your order. Please try again.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});


/* ======================================================
   ADMIN DASHBOARD
====================================================== */

/* Get statistics for the protected admin dashboard */
app.get(
  "/api/admin/stats",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const [customers] = await db.query(`
        SELECT COUNT(*) AS total
        FROM users
        WHERE role = 'customer'
      `);

      const [products] = await db.query(`
        SELECT COUNT(*) AS total
        FROM products
      `);

      const [availableProducts] = await db.query(`
        SELECT COUNT(*) AS total
        FROM products
        WHERE status = 'available'
      `);

      const [soldProducts] = await db.query(`
        SELECT COUNT(*) AS total
        FROM products
        WHERE status = 'sold_out'
      `);

      const [orders] = await db.query(`
        SELECT COUNT(*) AS total
        FROM orders
      `);

      const [newOrders] = await db.query(`
        SELECT COUNT(*) AS total
        FROM orders
        WHERE order_status = 'new'
      `);

      res.json({
        success: true,
        stats: {
          total_customers: Number(customers[0].total),
          total_products: Number(products[0].total),
          available_products: Number(
            availableProducts[0].total
          ),
          sold_products: Number(
            soldProducts[0].total
          ),
          total_orders: Number(orders[0].total),
          new_orders: Number(newOrders[0].total),
        },
      });
    } catch (error) {
      console.error("Admin dashboard error:", error);

      res.status(500).json({
        success: false,
        message:
          "Could not load admin dashboard information",
      });
    }
  }
);


/* ======================================================
   ADMIN PRODUCT MANAGEMENT
====================================================== */

/* Get every product for the admin products page */
app.get(
  "/api/admin/products",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const [products] = await db.query(`
        SELECT
          product_id,
          name,
          type,
          price,
          condition_text,
          details,
          main_image,
          status,
          created_at
        FROM products
        ORDER BY created_at DESC
      `);

      const [images] = await db.query(`
        SELECT image_id, product_id, image_url
        FROM product_images
        ORDER BY image_id
      `);

      const productsWithImages = products.map((product) => ({
        ...product,
        additional_images: images
          .filter((image) => image.product_id === product.product_id)
          .map((image) => image.image_url),
      }));

      res.json({ success: true, products: productsWithImages });
    } catch (error) {
      console.error("Admin product loading error:", error);
      res.status(500).json({
        success: false,
        message: "Could not load products",
      });
    }
  }
);

/* Add a new product */
app.post(
  "/api/admin/products",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    let connection;

    try {
      const validation = validateAdminProductInput(req.body);

      if (validation.error) {
        return res.status(400).json({
          success: false,
          message: validation.error,
        });
      }

      const product = validation.product;
      connection = await db.getConnection();
      await connection.beginTransaction();

      const [result] = await connection.execute(
        `
          INSERT INTO products (
            name,
            type,
            price,
            condition_text,
            details,
            main_image,
            status
          )
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
          product.name,
          product.type,
          product.price,
          product.condition_text,
          product.details,
          product.main_image,
          product.status,
        ]
      );

      for (const imageUrl of product.additional_images) {
        await connection.execute(
          `
            INSERT INTO product_images (product_id, image_url)
            VALUES (?, ?)
          `,
          [result.insertId, imageUrl]
        );
      }

      await connection.commit();

      res.status(201).json({
        success: true,
        message: "Product added successfully",
        product_id: result.insertId,
      });
    } catch (error) {
      if (connection) await connection.rollback();
      console.error("Admin add product error:", error);
      res.status(500).json({
        success: false,
        message: "Could not add the product",
      });
    } finally {
      if (connection) connection.release();
    }
  }
);

/* Edit an existing product */
app.put(
  "/api/admin/products/:id",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    let connection;

    try {
      const productId = Number(req.params.id);

      if (!Number.isInteger(productId) || productId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }

      const validation = validateAdminProductInput(req.body);

      if (validation.error) {
        return res.status(400).json({
          success: false,
          message: validation.error,
        });
      }

      const product = validation.product;
      connection = await db.getConnection();
      await connection.beginTransaction();

      const [updateResult] = await connection.execute(
        `
          UPDATE products
          SET
            name = ?,
            type = ?,
            price = ?,
            condition_text = ?,
            details = ?,
            main_image = ?,
            status = ?
          WHERE product_id = ?
        `,
        [
          product.name,
          product.type,
          product.price,
          product.condition_text,
          product.details,
          product.main_image,
          product.status,
          productId,
        ]
      );

      if (updateResult.affectedRows === 0) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      await connection.execute(
        `DELETE FROM product_images WHERE product_id = ?`,
        [productId]
      );

      for (const imageUrl of product.additional_images) {
        await connection.execute(
          `
            INSERT INTO product_images (product_id, image_url)
            VALUES (?, ?)
          `,
          [productId, imageUrl]
        );
      }

      await connection.commit();

      res.json({
        success: true,
        message: "Product updated successfully",
      });
    } catch (error) {
      if (connection) await connection.rollback();
      console.error("Admin update product error:", error);
      res.status(500).json({
        success: false,
        message: "Could not update the product",
      });
    } finally {
      if (connection) connection.release();
    }
  }
);

/* Delete a product */
app.delete(
  "/api/admin/products/:id",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    let connection;

    try {
      const productId = Number(req.params.id);

      if (!Number.isInteger(productId) || productId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }

      connection = await db.getConnection();
      await connection.beginTransaction();

      await connection.execute(
        `UPDATE order_items SET product_id = NULL WHERE product_id = ?`,
        [productId]
      );

      await connection.execute(
        `DELETE FROM product_images WHERE product_id = ?`,
        [productId]
      );

      const [deleteResult] = await connection.execute(
        `DELETE FROM products WHERE product_id = ?`,
        [productId]
      );

      if (deleteResult.affectedRows === 0) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      await connection.commit();

      res.json({
        success: true,
        message: "Product deleted successfully",
      });
    } catch (error) {
      if (connection) await connection.rollback();
      console.error("Admin delete product error:", error);
      res.status(500).json({
        success: false,
        message: "Could not delete the product",
      });
    } finally {
      if (connection) connection.release();
    }
  }
);


/* ======================================================
   ADMIN ORDER MANAGEMENT
====================================================== */

/* Get all orders and their saved order items */
app.get(
  "/api/admin/orders",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const [orders] = await db.query(`
        SELECT
          order_id,
          order_number,
          user_id,
          customer_name,
          customer_email,
          phone_number,
          delivery_address,
          subtotal,
          shipping_cost,
          total_amount,
          order_status,
          sales_final_accepted,
          created_at
        FROM orders
        ORDER BY created_at DESC
      `);

      const [items] = await db.query(`
        SELECT
          order_item_id,
          order_id,
          product_id,
          product_name,
          product_price,
          product_image,
          condition_text
        FROM order_items
        ORDER BY order_item_id
      `);

      const ordersWithItems = orders.map((order) => ({
        ...order,
        items: items.filter(
          (item) => item.order_id === order.order_id
        ),
      }));

      res.json({
        success: true,
        orders: ordersWithItems,
      });
    } catch (error) {
      console.error(
        "Admin order loading error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Could not load orders",
      });
    }
  }
);

/* Update an order's progress status */
app.put(
  "/api/admin/orders/:id/status",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      const orderId = Number(req.params.id);
      const { order_status } = req.body;

      if (
        !Number.isInteger(orderId) ||
        orderId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid order ID",
        });
      }

      const allowedStatuses = [
        "new",
        "confirmed",
        "shipped",
        "completed",
      ];

      if (
        typeof order_status !== "string" ||
        !allowedStatuses.includes(order_status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid order status",
        });
      }

      const [result] = await db.execute(
        `
          UPDATE orders
          SET order_status = ?
          WHERE order_id = ?
        `,
        [order_status, orderId]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      res.json({
        success: true,
        message: "Order status updated successfully",
      });
    } catch (error) {
      console.error(
        "Admin order status error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Could not update the order status",
      });
    }
  }
);


/* ======================================================
   ADMIN CUSTOMER MANAGEMENT
====================================================== */

/*
  Get all registered customers with:
  - account information
  - total number of orders
  - total amount spent
  - complete order history
*/
app.get(
  "/api/admin/customers",
  authenticateToken,
  requireAdmin,
  async (req, res) => {
    try {
      /*
        Load registered customer accounts only.
        Admin accounts are not included.
      */
      const [customers] = await db.query(`
        SELECT
          user_id,
          full_name,
          email,
          phone_number,
          address,
          created_at
        FROM users
        WHERE role = 'customer'
        ORDER BY created_at DESC
      `);

      /*
        Load orders connected to registered users.
        Guest orders have user_id = NULL, so they are not
        shown on the registered customers page.
      */
      const [orders] = await db.query(`
        SELECT
          order_id,
          order_number,
          user_id,
          subtotal,
          shipping_cost,
          total_amount,
          order_status,
          created_at
        FROM orders
        WHERE user_id IS NOT NULL
        ORDER BY created_at DESC
      `);

      /*
        Load the saved products from every order.
        These copied values remain available even when a
        product is later edited or removed from inventory.
      */
      const [orderItems] = await db.query(`
        SELECT
          order_item_id,
          order_id,
          product_id,
          product_name,
          product_price,
          product_image,
          condition_text
        FROM order_items
        ORDER BY order_item_id
      `);

      /*
        Attach each order's products to the correct order.
      */
      const ordersWithItems = orders.map((order) => ({
        ...order,

        items: orderItems.filter(
          (item) => item.order_id === order.order_id
        ),
      }));

      /*
        Attach each customer's orders and calculate
        customer statistics.
      */
      const customersWithHistory = customers.map(
        (customer) => {
          const customerOrders = ordersWithItems.filter(
            (order) =>
              order.user_id === customer.user_id
          );

          const totalSpent = customerOrders.reduce(
            (total, order) =>
              total + Number(order.total_amount),
            0
          );

          return {
            ...customer,
            total_orders: customerOrders.length,
            total_spent: totalSpent,
            orders: customerOrders,
          };
        }
      );

      res.json({
        success: true,
        customers: customersWithHistory,
      });
    } catch (error) {
      console.error(
        "Admin customer loading error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Could not load customers",
      });
    }
  }
);

/* ======================================================
   UNKNOWN ROUTE
====================================================== */

/* Return an error when an API route does not exist */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

/* ======================================================
   START SERVER
====================================================== */

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});