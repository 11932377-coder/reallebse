// Import the packages needed by the backend
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Import the MySQL connection pool
const db = require("./config/db");

// Create the Express application
const app = express();

// Node.js backend port
const PORT = 5000;

// Secret key used to create and verify login tokens
// We will move this to an .env file before deployment
const JWT_SECRET = "reallebse-secret-key";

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