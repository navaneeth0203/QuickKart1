import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard.jsx";

function imageLoads(src) {
  return new Promise((resolve) => {
    if (!src || !/^https?:\/\//.test(src)) {
      resolve(true);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

export default function CategorySection({ category, products }) {
  const [visibleProducts, setVisibleProducts] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setVisibleProducts(null);
    Promise.all(products.map((p) => imageLoads(p.image).then((ok) => (ok ? p : null)))).then((results) => {
      if (!cancelled) setVisibleProducts(results.filter(Boolean));
    });
    return () => {
      cancelled = true;
    };
  }, [products]);

  if (!products || products.length === 0) return null;
  if (visibleProducts !== null && visibleProducts.length === 0) return null;

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">{category.name}</h2>
        <Link to={`/category/${category._id}`} className="text-sm font-semibold text-rose-600 hover:underline">
          See All →
        </Link>
      </div>
      <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-2">
        {(visibleProducts ?? []).map((p) => (
          <div key={p._id} className="w-44 shrink-0 sm:w-52">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
