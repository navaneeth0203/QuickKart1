import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import ProductImage from "../components/ProductImage.jsx";
import { STATUS_META } from "../utils/orderStatus.js";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/mine")
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="mx-auto max-w-3xl px-4 py-10 text-center text-gray-500">Loading…</main>;

  if (orders.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="mb-4 text-5xl">📦</p>
        <p className="mb-1 text-lg font-medium text-gray-900">No orders yet</p>
        <p className="mb-6 text-sm text-gray-500">You haven't placed any orders yet.</p>
        <Link to="/" className="rounded-md bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700">
          Start shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-baseline gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Your Orders</h1>
        <span className="text-sm text-gray-500">
          {orders.length} order{orders.length > 1 ? "s" : ""}
        </span>
      </div>
      <div className="flex flex-col gap-4">
        {orders.map((order) => {
          const status = STATUS_META[order.status] ?? STATUS_META.placed;
          const previewItems = order.items.slice(0, 4);
          const extraCount = order.items.length - previewItems.length;

          return (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="flex shrink-0 -space-x-3">
                  {previewItems.map((item) => (
                    <div
                      key={item.product}
                      className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border-2 border-white bg-gray-50 p-1.5 text-xl shadow"
                    >
                      <ProductImage src={item.image} />
                    </div>
                  ))}
                  {extraCount > 0 && (
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg border-2 border-white bg-gray-100 text-xs font-semibold text-gray-600 shadow">
                      +{extraCount}
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</p>
                  <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                  <p className="text-sm text-gray-500">
                    {order.items.length} item{order.items.length > 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                <p className="text-lg font-bold text-gray-900">₹{order.total}</p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.badge}`}>{status.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
