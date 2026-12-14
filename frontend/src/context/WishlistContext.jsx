import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../services/api";

const WishlistContext = createContext(null);

function normalizeWishlist(items) {
  return items.map((item) => ({
    ...item.product,
    price: Number(item.product.price),
    wishlistItemId: item.id,
  }));
}

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistError, setWishlistError] = useState("");

  async function refreshWishlist() {
    if (!localStorage.getItem("access")) {
      setWishlistItems([]);
      setWishlistError("");
      setWishlistLoading(false);
      return;
    }

    try {
      setWishlistLoading(true);
      setWishlistError("");
      const data = await apiFetch("/api/wishlist/");
      setWishlistItems(normalizeWishlist(data));
    } catch (error) {
      setWishlistError(error.message);
    } finally {
      setWishlistLoading(false);
    }
  }

  useEffect(() => {
    refreshWishlist();
    window.addEventListener("auth-changed", refreshWishlist);

    return () => {
      window.removeEventListener("auth-changed", refreshWishlist);
    };
  }, []);

  async function addToWishlist(product) {
    if (!localStorage.getItem("access")) {
      throw new Error("Please sign in to use your wishlist.");
    }

    const data = await apiFetch("/api/wishlist/", {
      method: "POST",
      body: { product_id: product.id },
    });

    setWishlistItems(normalizeWishlist(data));
    setWishlistError("");
  }

  async function removeFromWishlist(productId) {
    const item = wishlistItems.find(
      (wishlistItem) => wishlistItem.id === productId
    );

    if (!item) {
      return;
    }

    const data = await apiFetch(`/api/wishlist/${item.wishlistItemId}/`, {
      method: "DELETE",
    });

    setWishlistItems(normalizeWishlist(data));
    setWishlistError("");
  }

  function isInWishlist(productId) {
    return wishlistItems.some((item) => item.id === productId);
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistLoading,
        wishlistError,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }

  return context;
}
