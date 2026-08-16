import { NavLink, Outlet } from "react-router-dom";

const tabs = [
  { to: "/admin", label: "Orders", end: true },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/categories", label: "Categories" },
];

export default function AdminLayout() {
  return (
    <main className="mx-auto max-w-[1280px] px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      <nav className="mb-6 flex gap-2 border-b border-gray-200">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `px-4 py-2 text-sm font-medium ${
                isActive ? "border-b-2 border-emerald-600 text-emerald-700" : "text-gray-500 hover:text-gray-800"
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </main>
  );
}
