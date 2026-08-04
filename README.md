# RealLebse

RealLebse is a full-stack e-commerce website for authentic pre-owned
designer fashion pieces.

Customers can browse products, search the catalog, create an account,
add products to their shopping bag, and place an order.

## Features

### Customer Features

- Responsive homepage
- Product catalog
- Product search
- Product details page
- Multiple product images
- Customer signup and login
- Customer profile
- Shopping bag
- Checkout
- Order confirmation number
- Available and sold-out product statuses
- Sold-out overlay on product images

### Admin Features

- Secure admin login
- Admin dashboard
- Add new products
- Edit products
- Delete products
- Change product availability
- View customer accounts
- View and manage orders

## Technologies Used

### Frontend

- React.js
- React Router
- JavaScript
- HTML
- CSS

### Backend

- Node.js
- Express.js
- JSON Web Tokens
- bcryptjs

### Database

- MySQL
- phpMyAdmin
- XAMPP

## Project Structure

```text
reallebse/
├── public/
├── server/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   └── styles/
├── package.json
└── README.md
```
## Setup Instructions

1. Clone the repository:

```bash
git clone https://github.com/11932377-coder/reallebse.git
```

2. Open the project folder:

```bash
cd reallebse
```

3. Install the frontend dependencies:

```bash
npm install
```

4. Install the backend dependencies:

```bash
cd server
npm install
```

5. Start MySQL from XAMPP.

6. Import the database file into phpMyAdmin.

7. Start the backend:

```bash
npm run dev
```

8. Open another terminal and start the frontend:

```bash
cd C:\finalproject\reallebse
npm start
```

9. Open the website in the browser:

```text
http://localhost:3000
```
Admin login:

```text
http://localhost:3000/admin/login

## UI Screenshots

### Home Page
![Home Page](screenshots/home.png)

### Catalog Page
![Catalog Page](screenshots/catalog.png)

### Product Details
![Product Details](screenshots/product.png)

### Shopping Cart
![Shopping Cart](screenshots/cart.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin.png)