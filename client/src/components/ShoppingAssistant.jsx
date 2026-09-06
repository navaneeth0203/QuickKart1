import { useEffect, useRef, useState } from "react";
import api from "../api/client.js";
import ProductImage from "./ProductImage.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useLocation, useNavigate } from "react-router-dom";

const WELCOME = {
  role: "assistant",
  content: "Hi! I'm your QuickKart shopping assistant. Tell me what you're cooking or looking for, and I'll find it for you.",
  products: [],
};

export default function ShoppingAssistant() {
  const location = useLocation();
  const navigate = useNavigate();
  const { items: cartItems, addItem } = useCart();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [interactionId, setInteractionId] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open, loading]);

  if (location.pathname.startsWith("/admin")) return null;

  async function sendMessage(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text, products: [] }]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/assistant/chat", { message: text, interactionId, cart: cartItems });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.reply, products: res.data.products || [] },
      ]);
      setInteractionId(res.data.interactionId || null);
      for (const action of res.data.actions || []) {
        if (action.type === "add_to_cart") addItem(action.product, action.quantity);
        if (action.type === "navigate") navigate(action.path);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I'm having trouble right now. Please try again in a moment.", products: [] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-2xl text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
        aria-label="Open shopping assistant"
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[32rem] w-[22rem] max-w-[90vw] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">
          <div className="bg-rose-600 px-4 py-3 text-white">
            <p className="font-semibold">QuickKart Assistant</p>
            <p className="text-xs text-rose-100">Ask me to find anything in the catalog</p>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((m, i) => (
              <ChatBubble key={i} message={m} />
            ))}
            {loading && (
              <div className="flex items-center gap-1 text-sm text-gray-400">
                <span className="animate-pulse">Thinking…</span>
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-gray-200 p-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. ingredients for pasta"
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-md bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function ChatBubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
          isUser ? "bg-rose-600 text-white" : "bg-gray-100 text-gray-800"
        }`}
      >
        {message.content}
      </div>
      {message.products?.length > 0 && (
        <div className="mt-2 flex w-full flex-col gap-2">
          {message.products.map((p) => (
            <AssistantProductRow key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function AssistantProductRow({ product }) {
  const { items, addItem, updateQuantity } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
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
    <div className="flex items-center gap-2 rounded-md border border-gray-200 p-2">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-50 text-xl">
        <ProductImage src={product.image} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-gray-800">{product.name}</p>
        <p className="text-xs text-emerald-700">₹{product.price} · {product.unit}</p>
      </div>
      {cartItem ? (
        <div className="flex items-center gap-1 rounded border border-rose-500 px-1 text-rose-600">
          <button className="px-1 font-bold" onClick={() => updateQuantity(product._id, cartItem.quantity - 1)}>
            −
          </button>
          <span className="text-xs font-semibold">{cartItem.quantity}</span>
          <button className="px-1 font-bold" onClick={() => updateQuantity(product._id, cartItem.quantity + 1)}>
            +
          </button>
        </div>
      ) : (
        <button
          onClick={handleAdd}
          className="shrink-0 rounded border border-rose-500 px-2 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50"
        >
          ADD
        </button>
      )}
    </div>
  );
}
