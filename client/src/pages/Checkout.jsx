import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getSelectedAddress } from "../utils/selectedAddress.js";
import { useToast } from "../context/ToastContext.jsx";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [address, setAddress] = useState(
    () => getSelectedAddress() || { label: "Home", line1: "", city: "", state: "", pincode: "" }
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/orders", { items, address });
      clearCart();
      showToast("Order placed successfully! 🎉");
      navigate(`/orders/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not place order");
    } finally {
      setLoading(false);
    }
  }

  if (user?.role === "admin") {
    return <main className="mx-auto max-w-2xl px-4 py-16 text-center text-gray-600">Admin accounts can't place orders.</main>;
  }

  if (items.length === 0) {
    return <main className="mx-auto max-w-2xl px-4 py-16 text-center text-gray-600">Your cart is empty.</main>;
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="flex flex-col gap-4">
        <h2 className="font-semibold text-gray-900">Delivery address</h2>
        <input
          name="label"
          value={address.label}
          onChange={handleChange}
          placeholder="Label (e.g. Home, Work)"
          className="rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-emerald-500"
        />
        <input
          name="line1"
          required
          value={address.line1}
          onChange={handleChange}
          placeholder="Address line"
          className="rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-emerald-500"
        />
        <div className="grid grid-cols-3 gap-3">
          <input
            name="city"
            required
            value={address.city}
            onChange={handleChange}
            placeholder="City"
            className="rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-emerald-500"
          />
          <input
            name="state"
            required
            value={address.state}
            onChange={handleChange}
            placeholder="State"
            className="rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-emerald-500"
          />
          <input
            name="pincode"
            required
            value={address.pincode}
            onChange={handleChange}
            placeholder="Pincode"
            className="rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-emerald-500"
          />
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-4">
          <span className="font-semibold text-gray-900">Order total</span>
          <span className="font-bold text-gray-900">₹{total}</span>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          disabled={loading}
          className="rounded-md bg-emerald-600 py-3 font-semibold text-white transition-transform hover:bg-emerald-700 active:scale-95 disabled:opacity-60"
        >
          {loading ? "Placing order…" : "Place order (Cash on delivery)"}
        </button>
      </form>
    </main>
  );
}
