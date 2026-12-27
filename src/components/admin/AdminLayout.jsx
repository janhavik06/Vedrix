import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import brand from "../../config/brand";
import {
  FiGrid, FiPackage, FiShoppingBag, FiUsers,
  FiLogOut, FiMenu, FiX, FiExternalLink,
} from "react-icons/fi";

const NAV = [
  { label: "Dashboard", icon: <FiGrid size={18} />,        path: "/admin"           },
  { label: "Products",  icon: <FiPackage size={18} />,     path: "/admin/products"  },
  { label: "Orders",    icon: <FiShoppingBag size={18} />, path: "/admin/orders"    },
  { label: "Customers", icon: <FiUsers size={18} />,       path: "/admin/customers" },
];

const SIDEBAR_W = 260; // px — single source of truth

/* ── Sidebar inner content (shared between fixed desktop + mobile drawer) ── */
const SidebarContent = ({ onClose }) => {
  const { user, logout } = useAuth();
  const location         = useLocation();
  const navigate         = useNavigate();

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="flex h-full flex-col bg-[#111111] text-white" style={{ width: SIDEBAR_W }}>

      {/* Logo row */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2">
          <Link to="/" className="text-[17px] font-extrabold tracking-widest text-white hover:text-orange-400 transition">
            {brand.name}
          </Link>
          <span className="rounded-sm bg-orange-500 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
            Admin
          </span>
        </div>
        {/* Close button — mobile only */}
        {onClose && (
          <button onClick={onClose} className="text-white/50 hover:text-white transition lg:hidden">
            <FiX size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {NAV.map((item) => {
          const active = item.path === "/admin"
            ? location.pathname === "/admin"
            : location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-all
                ${active
                  /* ── BUG 1 FIX: dark bg + white text so label is always readable ── */
                  ? "bg-[#1f1f1f] text-white border-l-[3px] border-orange-500 pl-[9px]"
                  : "text-white/60 hover:bg-white/8 hover:text-white border-l-[3px] border-transparent pl-[9px]"
                }`}
            >
              <span className={active ? "text-orange-400" : "text-white/50"}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-3 space-y-1">
        <Link to="/" target="_blank"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-white/40 hover:text-white/80 transition">
          <FiExternalLink size={13} /> View Store
        </Link>
        <div className="flex items-center gap-2.5 px-3 py-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-[12px] font-bold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-[12px] font-semibold text-white/80">{user?.name}</p>
            <p className="truncate text-[10px] text-white/35">{user?.email}</p>
          </div>
          <button onClick={handleLogout} title="Logout"
            className="text-white/30 hover:text-red-400 transition">
            <FiLogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── AdminLayout ── */
const AdminLayout = ({ children }) => {
  const { user }        = useAuth();
  const location        = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const pageLabel = NAV.find((n) =>
    n.path === "/admin"
      ? location.pathname === "/admin"
      : location.pathname.startsWith(n.path)
  )?.label || "Admin";

  return (
    <div className="min-h-screen bg-[#f4f4f5]">

      {/* ── BUG 2 FIX: sidebar is FIXED, never in flow — no double offset ── */}

      {/* Desktop sidebar — always fixed */}
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden lg:block"
        style={{ width: SIDEBAR_W }}
      >
        <SidebarContent onClose={null} />
      </aside>

      {/* Mobile sidebar — fixed drawer, hidden by default */}
      {drawerOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-50 bg-black/50 lg:hidden"
            onClick={() => setDrawerOpen(false)}
          />
          {/* Drawer */}
          <aside className="fixed inset-y-0 left-0 z-[60] lg:hidden" style={{ width: SIDEBAR_W }}>
            <SidebarContent onClose={() => setDrawerOpen(false)} />
          </aside>
        </>
      )}

      {/* ── Main area: margin-left exactly equals sidebar width on lg ── */}
      <div className="flex min-h-screen flex-col" style={{ marginLeft: 0 }}>
        <div className="lg:ml-[260px] flex flex-col min-h-screen">

          {/* Top bar */}
          <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-[#eaeaec] bg-white px-5">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="text-[#282c3f] hover:text-black transition lg:hidden"
              aria-label="Open menu"
            >
              <FiMenu size={21} />
            </button>

            {/* Page label — desktop */}
            <p className="hidden lg:block text-[14px] font-semibold text-[#7e818c]">
              {pageLabel}
            </p>

            {/* Right: user */}
            <div className="flex items-center gap-2 text-[13px] text-[#7e818c]">
              Welcome,{" "}
              <span className="font-semibold text-[#282c3f]">{user?.name}</span>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 p-5 lg:p-7">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
