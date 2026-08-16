import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client.js";
import ProductCard from "../components/ProductCard.jsx";
import CategorySection from "../components/CategorySection.jsx";
import CategoryGroupSection from "../components/CategoryGroupSection.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import PopularSearches from "../components/PopularSearches.jsx";
import ProductImage from "../components/ProductImage.jsx";
import Skeleton, { ProductCardSkeleton } from "../components/Skeleton.jsx";

export default function Home() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";

  const [categories, setCategories] = useState([]);
  const [sections, setSections] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (search) {
      setLoading(true);
      api
        .get("/products", { params: { search } })
        .then((res) => setSearchResults(res.data.items))
        .finally(() => setLoading(false));
      return;
    }
    if (categories.length === 0) return;

    setLoading(true);
    Promise.all(
      categories.map((c) =>
        api.get("/products", { params: { category: c._id, limit: 12 } }).then((res) => ({
          category: c,
          products: res.data.items,
        }))
      )
    )
      .then(setSections)
      .finally(() => setLoading(false));
  }, [search, categories]);

  const groupedCategories = useMemo(() => {
    const groups = new Map();
    for (const c of categories) {
      const key = c.group || "More Categories";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(c);
    }
    return Array.from(groups.entries());
  }, [categories]);

  const popularProducts = useMemo(
    () => sections.flatMap(({ products }) => products.slice(0, 2)).slice(0, 10),
    [sections]
  );

  if (loading) {
    return (
      <main className="mx-auto max-w-[1280px] px-6 py-6">
        <div className="mb-8 flex gap-5 overflow-hidden">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex shrink-0 flex-col items-center gap-2">
              <Skeleton className="h-16 w-16 rounded-lg" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
        {Array.from({ length: 3 }).map((_, section) => (
          <div key={section} className="mb-8">
            <Skeleton className="mb-3 h-5 w-40" />
            <div className="flex gap-4 overflow-hidden">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-44 shrink-0 sm:w-52">
                  <ProductCardSkeleton />
                </div>
              ))}
            </div>
          </div>
        ))}
      </main>
    );
  }

  if (search) {
    return (
      <main className="mx-auto max-w-[1280px] px-6 py-6">
        <p className="mb-4 text-sm text-gray-600">Results for "{search}"</p>
        {searchResults.length === 0 ? (
          <p className="py-10 text-center text-gray-500">No products found.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {searchResults.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-6 py-6">
      <section className="scrollbar-hide mb-8 flex gap-5 overflow-x-auto pb-2">
        {categories.map((c) => (
          <Link key={c._id} to={`/category/${c._id}`} className="flex shrink-0 flex-col items-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg bg-gray-50 p-1 text-3xl">
              <ProductImage src={c.icon} />
            </div>
            <span className="w-20 text-center text-xs font-medium text-gray-700">{c.name}</span>
          </Link>
        ))}
      </section>

      {sections.map(({ category, products }) => (
        <CategorySection key={category._id} category={category} products={products} />
      ))}

      {groupedCategories.map(([group, cats]) => (
        <CategoryGroupSection key={group} group={group} categories={cats} />
      ))}

      <HowItWorks />

      <PopularSearches products={popularProducts} categories={categories} />
    </main>
  );
}
