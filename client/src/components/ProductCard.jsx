import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ProductImage from "./ProductImage.jsx";

export default function ProductCard({ product }) {
  const { items, addItem, updateQuantity } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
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
    <div className="flex h-full w-full flex-col rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition hover:shadow-md">
      <div className="relative mb-2">
        <Link
          to={`/products/${product._id}`}
          className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-gray-50 p-2 text-5xl"
        >
          <ProductImage src={product.image} />
        </Link>

        {isAdmin ? null : cartItem ? (
          <div className="absolute -bottom-2 right-2 flex items-center gap-2 rounded-md border border-rose-500 bg-white px-1 text-rose-600 shadow animate-toast-in">
            <button
              className="px-1 py-1 font-bold transition-transform active:scale-90"
              onClick={() => updateQuantity(product._id, cartItem.quantity - 1)}
            >
              −
            </button>
            <span className="text-xs font-semibold">{cartItem.quantity}</span>
            <button
              className="px-1 py-1 font-bold transition-transform active:scale-90"
              onClick={() => updateQuantity(product._id, cartItem.quantity + 1)}
            >
              +
            </button>
          </div>
        ) : (
          <button
            onClick={handleAdd}
            className="absolute -bottom-2 right-2 rounded-md border border-rose-500 bg-white px-3 py-1 text-xs font-bold tracking-wide text-rose-600 shadow transition-transform hover:bg-rose-50 active:scale-90"
          >
            ADD
          </button>
        )}
      </div>

      <span className="font-semibold text-emerald-700">₹{product.price}</span>
      <Link to={`/products/${product._id}`} className="line-clamp-2 min-h-[2.5rem] text-sm text-gray-800">
        {product.name}
      </Link>
      <span className="text-xs text-gray-400">{product.unit}</span>
    </div>
  );
}
