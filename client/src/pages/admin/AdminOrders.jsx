import { useEffect, useState } from "react";
import api from "../../api/client.js";
import { STATUS_META } from "../../utils/orderStatus.js";

const STATUSES = ["placed", "confirmed", "out_for_delivery", "delivered", "cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api
      .get("/orders/all")
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function updateStatus(id, status) {
    await api.put(`/orders/${id}/status`, { status });
    load();
  }

  if (loading) return <p className="text-gray-500">Loading…</p>;
  if (orders.length === 0) return <p className="text-gray-500">No orders yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th className="py-2 pr-4">Order</th>
            <th className="py-2 pr-4">Customer</th>
            <th className="py-2 pr-4">Delivery Address</th>
            <th className="py-2 pr-4">Total</th>
            <th className="py-2 pr-4">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id} className="border-b border-gray-100">
              <td className="py-2 pr-4 font-medium text-gray-900">#{order._id.slice(-6).toUpperCase()}</td>
              <td className="py-2 pr-4 text-gray-700">
                {order.customer?.name}
                <br />
                <span className="text-xs text-gray-400">{order.customer?.email}</span>
              </td>
              <td className="py-2 pr-4 text-gray-700">
                {order.address?.line1}, {order.address?.city}, {order.address?.state} - {order.address?.pincode}
              </td>
              <td className="py-2 pr-4 font-medium text-gray-900">₹{order.total}</td>
              <td className="py-2 pr-4">
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_META[order.status]?.badge}`}>
                    {STATUS_META[order.status]?.label}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                    className="rounded-md border border-gray-300 px-2 py-1 text-sm"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
