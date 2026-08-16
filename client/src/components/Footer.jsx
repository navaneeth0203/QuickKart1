import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/client.js";

export default function Footer() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-50 px-6 py-10 text-sm text-gray-500">
      <div className="mx-auto grid max-w-[1280px] gap-8 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-1">
          <p className="mb-2 text-lg font-bold text-emerald-600">QuickKart</p>
          <p className="mb-3 text-xs leading-relaxed text-gray-400">
            Groceries and everyday essentials, delivered in minutes. Fresh produce, snacks, personal care and
            household needs — all in one place.
          </p>
          <p className="text-xs text-gray-400">⚡ Average delivery time: 10 minutes</p>
        </div>

        <div>
          <p className="mb-3 font-semibold text-gray-700">Shop by Category</p>
          <ul className="space-y-1.5">
            {categories.slice(0, 6).map((c) => (
              <li key={c._id}>
                <Link to={`/category/${c._id}`} className="hover:text-emerald-700 hover:underline">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 font-semibold text-gray-700">Company</p>
          <ul className="space-y-1.5">
            <li>
              <Link to="/" className="hover:text-emerald-700 hover:underline">
                Home
              </Link>
            </li>
            <li>About Us</li>
            <li>Careers</li>
            <li>Press</li>
            <li>Blog</li>
          </ul>
        </div>

        <div>
          <p className="mb-3 font-semibold text-gray-700">Customer Care</p>
          <ul className="space-y-1.5">
            <li>Help Center</li>
            {!isAdmin && (
              <li>
                <Link to="/orders" className="hover:text-emerald-700 hover:underline">
                  Track Your Order
                </Link>
              </li>
            )}
            <li>Returns &amp; Refunds</li>
            <li>Contact Us</li>
            <li>FAQs</li>
          </ul>
        </div>

        <div>
          <p className="mb-3 font-semibold text-gray-700">Legal</p>
          <ul className="space-y-1.5">
            <li>Privacy Policy</li>
            <li>Terms of Use</li>
            <li>Refund Policy</li>
            <li>Cookie Policy</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-[1280px] flex-col items-center justify-between gap-2 border-t border-gray-200 pt-6 text-xs text-gray-400 sm:flex-row">
        <p>© {new Date().getFullYear()} QuickKart. All rights reserved.</p>
        <p>Built with React, Node.js &amp; MongoDB.</p>
      </div>
    </footer>
  );
}
