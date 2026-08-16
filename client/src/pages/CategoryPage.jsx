import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client.js";
import ProductCard from "../components/ProductCard.jsx";
import { ProductCardSkeleton } from "../components/Skeleton.jsx";

const SORT_OPTIONS = [
  { value: "popular", label: "Popular" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

export default function CategoryPage() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [activeTag, setActiveTag] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setActiveTag("All");
    setSortBy("popular");
    Promise.all([
      api.get(`/categories/${id}`),
      api.get("/products", { params: { category: id, limit: 100 } }),
    ])
      .then(([categoryRes, productsRes]) => {
        setCategory(categoryRes.data);
        setProducts(productsRes.data.items);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const tags = useMemo(() => {
    const set = new Set();
    products.forEach((p) => p.tags?.forEach((t) => set.add(t)));
    return ["All", ...Array.from(set).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const filtered = activeTag === "All" ? products : products.filter((p) => p.tags?.includes(activeTag));
    const sorted = [...filtered];
    if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === "name-asc") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [products, activeTag, sortBy]);

  if (loading) {
    return (
      <main className="mx-auto flex max-w-[1280px] gap-6 px-6 py-6">
        <aside className="hidden w-40 shrink-0 sm:block" />
        <div className="flex-1">
          <div className="mb-4 h-6 w-40 animate-skeleton rounded-md bg-gray-200" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!category) {
    return <main className="mx-auto max-w-[1280px] px-6 py-10 text-center text-gray-500">Category not found.</main>;
  }

  return (
    <main className="mx-auto flex max-w-[1280px] gap-6 px-6 py-6">
      <aside className="w-40 shrink-0">
        <nav className="flex flex-col gap-1">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`rounded-md px-3 py-2 text-left text-sm font-medium transition ${
                activeTag === tag ? "bg-violet-100 text-violet-900" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {tag}
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex-1">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold uppercase text-gray-900">{category.name}</h1>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Sort by
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-md border border-gray-300 px-2 py-1.5 text-sm outline-none focus:border-emerald-500"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {filteredProducts.length === 0 ? (
          <p className="py-10 text-center text-gray-500">No products found.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filteredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
