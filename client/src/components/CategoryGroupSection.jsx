import { Link } from "react-router-dom";
import ProductImage from "./ProductImage.jsx";

export default function CategoryGroupSection({ group, categories }) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-bold text-gray-900">{group}</h2>
      <div className="flex flex-wrap gap-4">
        {categories.map((c) => (
          <Link
            key={c._id}
            to={`/category/${c._id}`}
            className="flex w-24 flex-col items-center gap-2 rounded-lg border border-gray-200 bg-white p-3 text-center hover:border-emerald-400"
          >
            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-md bg-gray-50 p-1 text-2xl">
              <ProductImage src={c.icon} />
            </div>
            <span className="text-xs font-medium text-gray-700">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
