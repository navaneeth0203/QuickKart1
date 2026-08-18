import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ProductImage from "../components/ProductImage.jsx";
import Skeleton from "../components/Skeleton.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const { items, addItem, updateQuantity } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    setProduct(null);
    setError(false);
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => setError(true));
  }, [id, retryCount]);

  if (error) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="mb-4 text-5xl">⚠️</p>
        <p className="mb-1 text-lg font-medium text-gray-900">Couldn't load this product</p>
        <p className="mb-6 text-sm text-gray-500">The server might be waking up or briefly unreachable. Try again in a moment.</p>
        <button
          onClick={() => setRetryCount((c) => c + 1)}
          className="rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          Retry
        </button>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Skeleton className="mb-4 h-4 w-32" />
        <div className="grid gap-8 sm:grid-cols-2">
          <Skeleton className="h-64 w-full rounded-xl" />
          <div>
            <Skeleton className="mb-2 h-4 w-20" />
            <Skeleton className="mb-2 h-7 w-3/4" />
            <Skeleton className="mb-4 h-4 w-24" />
            <Skeleton className="mb-6 h-8 w-28" />
            <Skeleton className="mb-6 h-16 w-full" />
            <Skeleton className="h-11 w-40 rounded-md" />
          </div>
        </div>
      </main>
    );
  }

  const cartItem = items.find((item) => item.product === product._id);

  function handleAdd() {
    if (!user) {
      showToast("Please log in to add items to your cart", "error");
      navigate("/login");
      return;
    }
    addItem(product);
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link to="/" className="mb-4 inline-block text-sm text-emerald-700 hover:underline">
        ← Back to shopping
      </Link>
      <div className="grid gap-8 sm:grid-cols-2">
        <div className="flex h-64 items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-4 text-7xl">
          <ProductImage src={product.image} />
        </div>
        <div>
          <p className="mb-1 text-sm font-medium text-emerald-600">{product.deliveryEta}</p>
          <h1 className="mb-1 text-2xl font-bold text-gray-900">{product.name}</h1>
          <p className="mb-4 text-gray-500">{product.unit}</p>
          <p className="mb-6 text-3xl font-bold text-gray-900">₹{product.price}</p>
          <p className="mb-6 text-gray-600">{product.description}</p>

          {isAdmin ? (
            <p className="text-sm text-gray-500">Admin accounts can't place orders. Manage this product from the Admin dashboard instead.</p>
          ) : cartItem ? (
            <div className="flex w-40 items-center justify-between rounded-md border border-emerald-600 text-emerald-700">
              <button
                className="px-4 py-2 font-bold transition-transform active:scale-90"
                onClick={() => updateQuantity(product._id, cartItem.quantity - 1)}
              >
                −
              </button>
              <span className="font-semibold">{cartItem.quantity}</span>
              <button
                className="px-4 py-2 font-bold transition-transform active:scale-90"
                onClick={() => updateQuantity(product._id, cartItem.quantity + 1)}
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="rounded-md bg-emerald-600 px-6 py-3 font-semibold text-white transition-transform hover:bg-emerald-700 active:scale-95"
            >
              Add to cart
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
