import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import SearchBar from "./SearchBar.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const isAdmin = user?.role === "admin";
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 bg-emerald-500 text-white shadow-sm">
      <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-6 py-3">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="shrink-0 rounded-md p-1 hover:bg-emerald-600 active:scale-90 sm:hidden"
          aria-label="Menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
            )}
          </svg>
        </button>

        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          QuickKart
        </Link>

        <SearchBar className="mx-auto hidden w-full max-w-md flex-1 sm:block" />

        <div className="ml-auto flex items-center gap-5 text-sm font-medium">
          <Link to="/" className="hidden hover:text-emerald-100 sm:block">
            Home
          </Link>
          {isAdmin && (
            <Link to="/admin" className="hidden hover:text-emerald-100 sm:block">
              Admin
            </Link>
          )}
          {user && !isAdmin && (
            <Link to="/orders" className="hidden hover:text-emerald-100 sm:block">
              Orders
            </Link>
          )}
          {user ? (
            <button onClick={logout} className="hover:text-emerald-100">
              Logout
            </button>
          ) : (
            <Link to="/login" className="hover:text-emerald-100">
              Login
            </Link>
          )}
          {!isAdmin && (
            <Link to="/cart" className="relative active:scale-90">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                <path d="M2.25 3a.75.75 0 0 0 0 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3 3 0 0 0 2.905 2.23h6.83a3 3 0 0 0 2.905-2.23l1.664-6.24a.75.75 0 0 0-.724-.94H6.163L5.56 5.24A1.5 1.5 0 0 0 4.135 4.5H2.25ZM6.75 20.25a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.25 20.25a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
              </svg>
              {count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
          )}
        </div>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-1 border-t border-emerald-400 px-6 py-3 text-sm font-medium sm:hidden">
          <Link to="/" onClick={() => setMenuOpen(false)} className="rounded-md px-2 py-2 hover:bg-emerald-600">
            Home
          </Link>
          {isAdmin && (
            <Link to="/admin" onClick={() => setMenuOpen(false)} className="rounded-md px-2 py-2 hover:bg-emerald-600">
              Admin
            </Link>
          )}
          {user && !isAdmin && (
            <Link to="/orders" onClick={() => setMenuOpen(false)} className="rounded-md px-2 py-2 hover:bg-emerald-600">
              Orders
            </Link>
          )}
        </div>
      )}

      <div className="px-4 pb-3 sm:hidden">
        <SearchBar className="w-full" />
      </div>
    </header>
  );
}
