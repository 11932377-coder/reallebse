import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

// Create the cart context
const CartContext = createContext(null);

function CartProvider({ children }) {
  /*
    Load the cart from localStorage.
    This allows guests to keep their cart after refreshing.
  */
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem(
        "reallebse_cart"
      );

      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Could not load cart:", error);
      return [];
    }
  });

  // Control the sliding cart drawer
  const [cartOpen, setCartOpen] = useState(false);

  // Save cart items whenever the cart changes
  useEffect(() => {
    localStorage.setItem(
      "reallebse_cart",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  // Open the sliding cart
  function openCart() {
    setCartOpen(true);
  }

  // Close the sliding cart
  function closeCart() {
    setCartOpen(false);
  }

  // Add one unique product to the cart
  function addToCart(product) {
    if (!product || !product.product_id) {
      return {
        success: false,
        message: "Invalid product",
      };
    }

    // Prevent sold-out products from being added
    if (product.status === "sold_out") {
      return {
        success: false,
        message: "This item is sold out",
      };
    }

    // Check whether the item already exists
    const alreadyInCart = cartItems.some(
      (item) => item.product_id === product.product_id
    );

    if (alreadyInCart) {
      openCart();

      return {
        success: false,
        message: "This item is already in your cart",
      };
    }

    // Store only the information needed by the cart
    const cartProduct = {
      product_id: product.product_id,
      name: product.name,
      price: Number(product.price),
      condition_text: product.condition_text,
      main_image: product.main_image,
      status: product.status,
    };

    setCartItems((currentItems) => [
      ...currentItems,
      cartProduct,
    ]);

    // Open the drawer after adding the item
    openCart();

    return {
      success: true,
      message: "Item added to cart",
    };
  }

  // Remove one item
  function removeFromCart(productId) {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => item.product_id !== productId
      )
    );
  }

  // Empty the entire cart
  function clearCart() {
    setCartItems([]);
  }

  // Check whether an item is already in the cart
  function isInCart(productId) {
    return cartItems.some(
      (item) => item.product_id === productId
    );
  }

  // Number displayed beside the cart icon
  const cartCount = cartItems.length;

  // Calculate the total before shipping
  const subtotal = cartItems.reduce(
    (total, item) => total + Number(item.price),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        cartOpen,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Hook used by cart components
function useCart() {
  const cart = useContext(CartContext);

  if (!cart) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return cart;
}

export { CartProvider, useCart };