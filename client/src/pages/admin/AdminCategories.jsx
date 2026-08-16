import { useEffect, useState } from "react";
import api from "../../api/client.js";
import ProductImage from "../../components/ProductImage.jsx";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [group, setGroup] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.get("/categories").then((res) => setCategories(res.data));
  }

  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("/categories", { name, icon, group });
      setName("");
      setIcon("");
      setGroup("");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create category");
    }
  }

  async function handleDelete(id) {
    await api.delete(`/categories/${id}`);
    load();
  }

  return (
    <div>
      <form onSubmit={handleCreate} className="mb-6 flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Icon (image URL or emoji)</label>
          <input
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-40 rounded-md border border-gray-300 px-2 py-2 text-sm"
            placeholder="🥦 or https://..."
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Category name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="e.g. Frozen Foods"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Browse group</label>
          <input
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="e.g. Grocery & Kitchen"
          />
        </div>
        <button className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
          Add category
        </button>
      </form>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {categories.map((c) => (
          <div key={c._id} className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-50 text-lg">
                <ProductImage src={c.icon} />
              </div>
              <span className="text-sm font-medium text-gray-900">
                {c.name}
                {c.group && <span className="block text-xs font-normal text-gray-400">{c.group}</span>}
              </span>
            </div>
            <button onClick={() => handleDelete(c._id)} className="text-xs text-red-600 hover:underline">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
