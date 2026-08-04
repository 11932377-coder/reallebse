import "./App.css";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import { CartProvider } from "./context/CartContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";

import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import About from "./pages/About";
import Faq from "./pages/Faq";
import Returnpolicy from "./pages/Returnpolicy";
import ProductDetails from "./pages/ProductDetails";
import Profile from "./pages/Profile";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <div className="App">
          <Navbar />

          <CartDrawer />

          <main className="page-content">
            <Routes>
              <Route
                path="/"
                element={<Home />}
              />

              <Route
                path="/catalog"
                element={<Catalog />}
              />

              <Route
                path="/about"
                element={<About />}
              />

              <Route
                path="/faq"
                element={<Faq />}
              />

              <Route
                path="/return-policy"
                element={<Returnpolicy />}
              />

              <Route
                path="/product/:id"
                element={<ProductDetails />}
              />

              <Route
                path="/profile"
                element={<Profile />}
              />

              <Route
                path="/checkout"
                element={<Checkout />}
              />

              <Route
                path="/order-confirmation"
                element={<OrderConfirmation />}
              />
            </Routes>
          </main>

          <Footer />
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;