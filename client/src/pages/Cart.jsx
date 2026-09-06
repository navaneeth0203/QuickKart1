import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/client.js";
import ProductImage from "../components/ProductImage.jsx";
import AddressForm from "../components/AddressForm.jsx";
import { getSelectedAddress, setSelectedAddress as persistSelectedAddress } from "../utils/selectedAddress.js";
import { useToast } from "../context/ToastContext.jsx";

export default function Cart() {
  const { items, updateQuantity, removeItem, total } = useCart();
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    if (searchParams.get("address") === "change") setShowPicker(true);
  }, [searchParams]);

  useEffect(() => {
    const stored = getSelectedAddress();
    if (stored) {
      setSelectedAddress(stored);
      return;
    }
    if (user?.addresses?.length > 0) {
      const latest = user.addresses[user.addresses.length - 1];
      setSelectedAddress(latest);
      persistSelectedAddress(latest);
    }
  }, [user]);

  function handleSelectAddress(addr) {
    setSelectedAddress(addr);
    persistSelectedAddress(addr);
    setShowPicker(false);
    showToast("Delivery address updated");
  }

  async function handleAddAddress(address) {
    setSavingAddress(true);
    try {
      const res = await api.post("/auth/addresses", address);
      setUser(res.data.user);
      const newAddr = res.data.user.addresses[res.data.user.addresses.length - 1];
      setSelectedAddress(newAddr);
      persistSelectedAddress(newAddr);
      setShowAddForm(false);
      setShowPicker(false);
      showToast("Address saved");
    } finally {
      setSavingAddress(false);
    }
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="mb-4 text-6xl">🔒</p>
        <p className="mb-1 text-lg font-medium text-gray-900">Log in to view your cart</p>
        <p className="mb-6 text-sm text-gray-500">You need an account to add items, save a delivery address, and check out.</p>
        <Link to="/login" className="rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white shadow-sm hover:bg-emerald-700">
          Log in
        </Link>
      </main>
    );
  }

  if (user?.role === "admin") {
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="mb-4 text-6xl">🛠️</p>
        <p className="mb-4 text-lg text-gray-600">Admin accounts can't place orders.</p>
        <Link to="/" className="rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white shadow-sm hover:bg-emerald-700">
          Back to home
        </Link>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="mb-4 text-6xl">🛒</p>
        <p className="mb-1 text-lg font-medium text-gray-900">Your cart is empty</p>
        <p className="mb-6 text-sm text-gray-500">Add some groceries to get started.</p>
        <Link to="/" className="rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white shadow-sm hover:bg-emerald-700">
          Start shopping
        </Link>
      </main>
    );
  }

  function handleCheckout() {
    navigate("/checkout");
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="mx-auto max-w-[1280px] px-6 py-8">
      <div className="mb-6 flex items-baseline gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Your Cart</h1>
        <span className="text-sm text-gray-500">
          {itemCount} item{itemCount > 1 ? "s" : ""}
        </span>
      </div>

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Delivery Address</p>
            {selectedAddress ? (
              <p className="mt-1 text-sm text-gray-800">
                <span className="font-medium">{selectedAddress.label || "Address"}: </span>
                {selectedAddress.line1}, {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
              </p>
            ) : (
              <p className="mt-1 text-sm text-gray-500">No address selected — add one to speed up checkout.</p>
            )}
          </div>
          <button
            onClick={() => setShowPicker((v) => !v)}
            className="shrink-0 text-sm font-semibold text-emerald-700 hover:underline"
          >
            {showPicker ? "Close" : "Change"}
          </button>
        </div>

        {showPicker && (
          <div className="mt-4 border-t border-gray-100 pt-4">
            {user?.addresses?.length > 0 && (
              <div className="mb-4 flex flex-col gap-2">
                {user.addresses.map((addr) => (
                  <label
                    key={addr._id}
                    className="flex cursor-pointer items-start gap-2 rounded-md border border-gray-200 p-3 text-sm hover:border-emerald-400"
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      checked={selectedAddress?._id === addr._id}
                      onChange={() => handleSelectAddress(addr)}
                      className="mt-1"
                    />
                    <span>
                      <span className="font-medium text-gray-900">{addr.label || "Address"}</span>
                      <br />
                      <span className="text-gray-500">
                        {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}

            {showAddForm ? (
              <AddressForm
                onSubmit={handleAddAddress}
                onCancel={() => setShowAddForm(false)}
                loading={savingAddress}
                submitLabel="Save & use this address"
              />
            ) : (
              <button
                onClick={() => setShowAddForm(true)}
                className="text-sm font-semibold text-emerald-700 hover:underline"
              >
                + Add new address
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex flex-1 flex-col gap-3">
          {items.map((item) => (
            <div
              key={item.product}
              className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <Link
                to={`/products/${item.product}`}
                className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50 p-2 text-3xl"
              >
                <ProductImage src={item.image} />
              </Link>

              <div className="min-w-0 flex-1">
                <Link to={`/products/${item.product}`} className="line-clamp-1 font-medium text-gray-900 hover:underline">
                  {item.name}
                </Link>
                <p className="text-sm text-gray-500">{item.unit}</p>
                <p className="mt-1 font-semibold text-emerald-700">₹{item.price}</p>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-3 rounded-full border border-emerald-600 px-1 text-emerald-700">
                  <button
                    className="px-2 py-1.5 text-lg font-bold leading-none transition-transform active:scale-90"
                    onClick={() => updateQuantity(item.product, item.quantity - 1)}
                  >
                    −
                  </button>
                  <span className="text-sm font-semibold">{item.quantity}</span>
                  <button
                    className="px-2 py-1.5 text-lg font-bold leading-none transition-transform active:scale-90"
                    onClick={() => updateQuantity(item.product, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <span className="text-sm font-semibold text-gray-900">₹{item.price * item.quantity}</span>
                <button onClick={() => removeItem(item.product)} className="text-xs text-red-600 hover:underline">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="w-full shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm lg:sticky lg:top-20 lg:w-80">
          <div className="border-b border-gray-100 bg-emerald-50 px-5 py-3">
            <h2 className="font-semibold text-emerald-800">Order Summary</h2>
          </div>
          <div className="p-5">
            <div className="flex flex-col gap-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal ({itemCount} items)</span>
                <span className="font-medium text-gray-900">₹{total}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="font-medium text-emerald-700">Free</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-dashed border-gray-200 pt-4">
              <span className="text-lg font-semibold text-gray-900">Total</span>
              <span className="text-lg font-bold text-gray-900">₹{total}</span>
            </div>

            <button
              onClick={handleCheckout}
              className="mt-6 w-full rounded-full bg-emerald-600 py-3 font-semibold text-white shadow-sm transition-transform hover:bg-emerald-700 active:scale-95"
            >
              Proceed to checkout
            </button>
            <p className="mt-3 text-center text-xs text-gray-400">⚡ Delivered in as little as 10 minutes</p>
          </div>
        </div>
      </div>
    </main>
  );
}
