import { useEffect, useState } from "react";
import api from "../../api/client.js";
import ProductImage from "../../components/ProductImage.jsx";

const emptyForm = { name: "", price: "", unit: "", image: "", category: "", description: "", deliveryEta: "10 mins", tags: "" };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  function load() {
    api.get("/products", { params: { limit: 100 } }).then((res) => setProducts(res.data.items));
    api.get("/categories").then((res) => setCategories(res.data));
  }

  useEffect(load, []);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      price: product.price,
      unit: product.unit,
      image: product.image,
      category: product.category?._id || "",
      description: product.description,
      deliveryEta: product.deliveryEta,
      tags: (product.tags || []).join(", "),
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      resetForm();
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product");
    }
  }

  async function handleDelete(id) {
    await api.delete(`/products/${id}`);
    load();
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="mb-8 grid grid-cols-2 gap-3 rounded-lg border border-gray-200 p-4 sm:grid-cols-3">
        <input name="name" required value={form.name} onChange={handleChange} placeholder="Product name" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input name="price" type="number" min="0" required value={form.price} onChange={handleChange} placeholder="Price" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input name="unit" value={form.unit} onChange={handleChange} placeholder="Unit (e.g. 500 g)" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input name="image" value={form.image} onChange={handleChange} placeholder="Image URL or emoji" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <select name="category" required value={form.category} onChange={handleChange} className="rounded-md border border-gray-300 px-3 py-2 text-sm">
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <input name="deliveryEta" value={form.deliveryEta} onChange={handleChange} placeholder="Delivery ETA" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input name="tags" value={form.tags} onChange={handleChange} placeholder="Tags (comma-separated, e.g. Fresh, Organic)" className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
        <input name="description" value={form.description} onChange={handleChange} placeholder="Description" className="col-span-2 rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-3" />

        {error && <p className="col-span-full text-sm text-red-600">{error}</p>}

        <div className="col-span-full flex gap-2">
          <button className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            {editingId ? "Update product" : "Add product"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th className="py-2 pr-4">Product</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Price</th>
              <th className="py-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b border-gray-100">
                <td className="py-2 pr-4 font-medium text-gray-900">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-50 text-base">
                      <ProductImage src={p.image} />
                    </div>
                    {p.name}
                  </div>
                </td>
                <td className="py-2 pr-4 text-gray-700">{p.category?.name}</td>
                <td className="py-2 pr-4 text-gray-900">₹{p.price}</td>
                <td className="py-2 pr-4">
                  <button onClick={() => startEdit(p)} className="mr-3 text-xs font-medium text-emerald-700 hover:underline">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="text-xs font-medium text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
