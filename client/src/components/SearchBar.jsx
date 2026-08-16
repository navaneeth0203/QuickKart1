import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import ProductImage from "./ProductImage.jsx";

export default function SearchBar({ className = "" }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      api
        .get("/products", { params: { search: trimmed, limit: 6 } })
        .then((res) => setSuggestions(res.data.items))
        .catch(() => setSuggestions([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function goToSearch(value) {
    setOpen(false);
    navigate(value ? `/?search=${encodeURIComponent(value)}` : "/");
  }

  function handleSubmit(e) {
    e.preventDefault();
    goToSearch(query.trim());
  }

  function handleSelect(product) {
    setOpen(false);
    setQuery("");
    navigate(`/products/${product._id}`);
  }

  const trimmed = query.trim();
  const showDropdown = open && trimmed.length > 0;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Search groceries..."
          className="w-full rounded-full border-2 border-white bg-transparent px-4 py-2 text-sm text-white outline-none placeholder:text-white/80 focus:ring-2 focus:ring-white"
        />
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-lg bg-white text-gray-900 shadow-lg">
          {suggestions.length > 0 && (
            <div className="max-h-96 overflow-y-auto">
              {suggestions.map((p) => (
                <button
                  key={p._id}
                  type="button"
                  onClick={() => handleSelect(p)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gray-50"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-50 text-lg">
                    <ProductImage src={p.image} />
                  </div>
                  <span className="flex-1 truncate text-sm">{p.name}</span>
                  <span className="text-sm font-semibold text-emerald-700">₹{p.price}</span>
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => goToSearch(trimmed)}
            className="block w-full border-t border-gray-100 px-3 py-2 text-left text-sm font-medium text-emerald-700 hover:bg-gray-50"
          >
            See all results for "{trimmed}"
          </button>
        </div>
      )}
    </div>
  );
}
