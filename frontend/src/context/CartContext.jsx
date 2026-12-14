
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiFetch } from "../services/api";

const CartContext = createContext(null);

async function cartRequest(endpoint = "", options = {}) {
  if (!localStorage.getItem("access")) {
    throw new Error("Please login to use your shopping cart.");
  }

  return apiFetch(`/api/cart/${endpoint}`, options);
}

function normalizeCart(data) {
  const items = (data.items || []).map((item) => ({
    id: item.id,
    productId: item.product.id,
    name: item.product.name,
    price: Number(item.product.price),
    stock: item.product.stock,
    image: item.product.image || "",
    quantity: item.quantity,
    itemTotal: Number(item.item_total),
  }));

  return {
    items,
    totalItems: Number(data.total_items || 0),
    totalPrice: Number(data.subtotal || 0),
  };
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState("");

  function updateCartState(data) {
    const cart = normalizeCart(data);

    setCartItems(cart.items);
    setTotalItems(cart.totalItems);
    setTotalPrice(cart.totalPrice);
  }

  async function refreshCart() {
    const token = localStorage.getItem("access");

    if (!token) {
      setCartItems([]);
      setTotalItems(0);
      setTotalPrice(0);
      return;
    }

    try {
      setCartLoading(true);
      setCartError("");

      const data = await cartRequest();
      updateCartState(data);
    } catch (error) {
      setCartError(error.message);
    } finally {
      setCartLoading(false);
    }
  }

  useEffect(() => {
    refreshCart();

    function handleAuthChange() {
      refreshCart();
    }

    window.addEventListener("auth-changed", handleAuthChange);

    return () => {
      window.removeEventListener("auth-changed", handleAuthChange);
    };
  }, []);

  async function addToCart(product) {
    try {
      setCartError("");

      const data = await cartRequest("items/", {
        method: "POST",
        body: {
          product_id: product.id,
          quantity: 1,
        },
      });

      updateCartState(data);
      return true;
    } catch (error) {
      setCartError(error.message);
      throw error;
    }
  }

  async function removeFromCart(cartItemId) {
    try {
      setCartError("");

      const data = await cartRequest(
        `items/${cartItemId}/remove/`,
        { method: "DELETE" }
      );

      updateCartState(data);
    } catch (error) {
      setCartError(error.message);
      throw error;
    }
  }

  async function updateQuantity(cartItemId, quantity) {
    if (quantity < 1) return;

    try {
      setCartError("");

      const data = await cartRequest(`items/${cartItemId}/`, {
        method: "PATCH",
        body: { quantity },
      });

      updateCartState(data);
    } catch (error) {
      setCartError(error.message);
      throw error;
    }
  }

  async function clearCart() {
    try {
      setCartError("");

      const data = await cartRequest("clear/", {
        method: "DELETE",
      });

      updateCartState(data);
    } catch (error) {
      setCartError(error.message);
      throw error;
    }
  }

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        cartLoading,
        cartError,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
