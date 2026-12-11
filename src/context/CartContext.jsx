
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getItem, setItem } from "../utils/storage";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => getItem("cart"));

  // Save cart whenever it changes
  useEffect(() => {
    setItem("cart", cart);
  }, [cart]);

  // Add product to cart
  function addToCart(product, quantity = 1) {
    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return previousCart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                qty: Math.min(
                  item.qty + quantity,
                  product.stock
                ),
              }
            : item
        );
      }

      return [
        ...previousCart,
        {
          ...product,
          qty: Math.min(quantity, product.stock),
        },
      ];
    });
  }

  // Update product quantity
  function updateQuantity(id, quantity) {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? {
                ...item,
                qty: Math.max(
                  1,
                  Math.min(quantity, item.stock)
                ),
              }
            : item
        )
    );
  }

  // Remove product from cart
  function removeFromCart(id) {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  }

  // Clear entire cart
  function clearCart() {
    setCart([]);
  }

  // Calculate cart totals in INR
  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + Math.round(item.price * 85) * item.qty,
        0
      ),
    [cart]
  );

  const deliveryFee = subtotal === 0 || subtotal > 999 ? 0 : 49;

  const total = subtotal + deliveryFee;

  // Total number of products
  const cartCount = cart.reduce(
    (count, item) => count + item.qty,
    0
  );

  const value = {
    cart,
    cartCount,
    subtotal,
    deliveryFee,
    total,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to access cart anywhere
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
