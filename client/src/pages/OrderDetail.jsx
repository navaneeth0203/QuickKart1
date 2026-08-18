import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/client.js";
import ProductImage from "../components/ProductImage.jsx";
import AddressForm from "../components/AddressForm.jsx";
import { STATUS_META } from "../utils/orderStatus.js";
import { useToast } from "../context/ToastContext.jsx";

const STEPS = [
  { key: "placed", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

export default function OrderDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [editingAddress, setEditingAddress] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    setOrder(null);
    setError(false);
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data))
      .catch(() => setError(true));
  }, [id, retryCount]);

  if (error) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="mb-4 text-5xl">⚠️</p>
        <p className="mb-1 text-lg font-medium text-gray-900">Couldn't load this order</p>
        <p className="mb-6 text-sm text-gray-500">The server might be waking up or briefly unreachable. Try again in a moment.</p>
        <button
          onClick={() => setRetryCount((c) => c + 1)}
          className="rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          Retry
        </button>
      </main>
    );
  }

  if (!order) return <main className="mx-auto max-w-2xl px-4 py-10 text-center text-gray-500">Loading…</main>;

  const status = STATUS_META[order.status] ?? STATUS_META.placed;
  const stepIndex = STEPS.findIndex((s) => s.key === order.status);
  const isCancelled = order.status === "cancelled";
  const canChangeAddress = order.status === "placed";

  async function handleAddressSubmit(address) {
    setSavingAddress(true);
    try {
      const res = await api.put(`/orders/${id}/address`, { address });
      setOrder(res.data);
      setEditingAddress(false);
      showToast("Delivery address updated");
    } finally {
      setSavingAddress(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/orders" className="mb-4 inline-block text-sm text-emerald-700 hover:underline">
        ← Back to orders
      </Link>

      <div className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-start justify-between bg-emerald-50 px-5 py-4">
          <div>
            <h1 className="mb-1 text-xl font-bold text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</h1>
            <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm font-medium ${status.badge}`}>{status.label}</span>
        </div>

        <div className="px-5 py-5">
          {isCancelled ? (
            <div className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              This order was cancelled.
            </div>
          ) : (
            <div className="flex items-center">
              {STEPS.map((step, i) => (
                <div key={step.key} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                        i <= stepIndex ? "bg-emerald-600 text-white" : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {i < stepIndex ? "✓" : i + 1}
                    </div>
                    <span
                      className={`mt-1 w-16 text-center text-[11px] leading-tight ${
                        i <= stepIndex ? "font-medium text-gray-900" : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`mx-1 h-0.5 flex-1 transition-colors ${i < stepIndex ? "bg-emerald-600" : "bg-gray-200"}`} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="divide-y divide-gray-100">
          {order.items.map((item) => (
            <div key={item.product} className="flex items-center gap-4 px-5 py-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50 p-1.5 text-2xl">
                <ProductImage src={item.image} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-medium text-gray-900">{item.name}</p>
                <p className="text-xs text-gray-500">
                  {item.unit ? `${item.unit} · ` : ""}Qty {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-semibold text-gray-900">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between bg-gray-50 px-5 py-4 font-semibold text-gray-900">
          <span>Total</span>
          <span>₹{order.total}</span>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-700 shadow-sm">
        <div className="mb-1 flex items-center justify-between">
          <p className="font-semibold text-gray-900">📍 Delivery address</p>
          {canChangeAddress && !editingAddress && (
            <button
              onClick={() => setEditingAddress(true)}
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              Change address
            </button>
          )}
        </div>

        {editingAddress ? (
          <div className="mt-3">
            <AddressForm
              initial={order.address}
              onSubmit={handleAddressSubmit}
              onCancel={() => setEditingAddress(false)}
              loading={savingAddress}
              submitLabel="Update address"
            />
          </div>
        ) : (
          <>
            <p>{order.address.label}</p>
            <p>{order.address.line1}</p>
            <p>
              {order.address.city}, {order.address.state} - {order.address.pincode}
            </p>
            {!canChangeAddress && (
              <p className="mt-2 text-xs text-gray-400">
                Address can only be changed while the order is still in "Placed" status.
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
