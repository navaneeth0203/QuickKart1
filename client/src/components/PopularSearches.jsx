import { Link } from "react-router-dom";

export default function PopularSearches({ products, categories }) {
  if (products.length === 0 && categories.length === 0) return null;

  return (
    <section className="mb-10 text-sm">
      <h2 className="mb-3 text-lg font-bold text-gray-900">Popular Searches</h2>

      <p className="mb-2">
        <span className="font-semibold text-gray-800">Products: </span>
        {products.map((p, i) => (
          <span key={p._id}>
            <Link to={`/products/${p._id}`} className="text-gray-500 hover:text-emerald-700 hover:underline">
              {p.name}
            </Link>
            {i < products.length - 1 && <span className="text-gray-400"> | </span>}
          </span>
        ))}
      </p>

      <p>
        <span className="font-semibold text-gray-800">Categories: </span>
        {categories.map((c, i) => (
          <span key={c._id}>
            <Link to={`/category/${c._id}`} className="text-gray-500 hover:text-emerald-700 hover:underline">
              {c.name}
            </Link>
            {i < categories.length - 1 && <span className="text-gray-400"> | </span>}
          </span>
        ))}
      </p>
    </section>
  );
}
