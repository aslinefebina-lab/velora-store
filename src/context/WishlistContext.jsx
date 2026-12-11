
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { getItem, setItem } from "../utils/storage";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(
    () => getItem("wishlist")
  );

  // Save wishlist whenever it changes
  useEffect(() => {
    setItem("wishlist", wishlist);
  }, [wishlist]);

  // Add or remove a product from wishlist
  function toggleWishlist(productId) {
    setWishlist((previousWishlist) =>
      previousWishlist.includes(productId)
        ? previousWishlist.filter((id) => id !== productId)
        : [...previousWishlist, productId]
    );
  }

  // Check whether a product is wishlisted
  function isWishlisted(productId) {
    return wishlist.includes(productId);
  }

  // Remove a product from wishlist
  function removeFromWishlist(productId) {
    setWishlist((previousWishlist) =>
      previousWishlist.filter((id) => id !== productId)
    );
  }

  // Clear wishlist
  function clearWishlist() {
    setWishlist([]);
  }

  const value = {
    wishlist,
    wishlistCount: wishlist.length,
    toggleWishlist,
    isWishlisted,
    removeFromWishlist,
    clearWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

// Custom hook to access wishlist
export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}
