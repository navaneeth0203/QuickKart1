import { createContext, useContext, useEffect, useState } from "react";
import { useToast } from "./ToastContext.jsx";
import api from "../api/client.js";

const CartContext = createContext(null);
const STORAGE_KEY = "quickkart_cart";

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // One-time check on load: drop cart items whose product no longer exists
  // (e.g. deleted by an admin, or a stale reference from before a data reset).
  useEffect(() => {
    if (items.length === 0) return;
    const ids = items.map((item) => item.product).join(",");
    api
      .get("/products", { params: { ids, limit: items.length } })
      .then((res) => {
        const validIds = new Set(res.data.items.map((p) => p._id));
        const stale = items.filter((item) => !validIds.has(item.product));
        if (stale.length === 0) return;
        setItems((prev) => prev.filter((item) => validIds.has(item.product)));
        showToast(
          stale.length === 1
            ? `${stale[0].name} is no longer available and was removed from your cart`
            : `${stale.length} items are no longer available and were removed from your cart`,
          "error"
        );
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addItem(product, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find((item) => item.product === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product === product._id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          product: product._id,
          name: product.name,
          price: product.price,
          unit: product.unit,
          image: product.image,
          quantity,
        },
      ];
    });
    showToast(`${product.name} added to cart`);
  }

  function updateQuantity(productId, quantity) {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) => prev.map((item) => (item.product === productId ? { ...item, quantity } : item)));
  }

  function removeItem(productId) {
    const removed = items.find((item) => item.product === productId);
    setItems((prev) => prev.filter((item) => item.product !== productId));
    if (removed) showToast(`${removed.name} removed from cart`);
  }

  function clearCart() {
    setItems([]);
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
