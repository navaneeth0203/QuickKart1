import { useState } from "react";

const EMPTY = { label: "Home", line1: "", city: "", state: "", pincode: "" };

export default function AddressForm({ initial, onSubmit, onCancel, submitLabel = "Save address", loading = false }) {
  const [address, setAddress] = useState(initial || EMPTY);
  const [error, setError] = useState("");

  function handleChange(e) {
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await onSubmit(address);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save address");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        name="label"
        value={address.label}
        onChange={handleChange}
        placeholder="Label (e.g. Home, Work)"
        className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
      />
      <input
        name="line1"
        required
        value={address.line1}
        onChange={handleChange}
        placeholder="Address line"
        className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
      />
      <div className="grid grid-cols-3 gap-2">
        <input
          name="city"
          required
          value={address.city}
          onChange={handleChange}
          placeholder="City"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />
        <input
          name="state"
          required
          value={address.state}
          onChange={handleChange}
          placeholder="State"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />
        <input
          name="pincode"
          required
          value={address.pincode}
          onChange={handleChange}
          placeholder="Pincode"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {loading ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
