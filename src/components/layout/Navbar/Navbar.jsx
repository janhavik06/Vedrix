import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiSearch, FiHeart, FiShoppingBag, FiUser, FiMenu,
  FiX, FiChevronDown, FiLogOut, FiPackage, FiSettings,
} from "react-icons/fi";
import { useCart }     from "../../../context/CartContext";
import { useWishlist } from "../../../context/WishlistContext";
import { useAuth }     from "../../../context/AuthContext";
import AnnouncementBar from "../AnnouncementBar/AnnouncementBar";
import MobileMenu      from "../MobileMenu/MobileMenu";

const NAV = [
  { label: "T-SHIRTS",    to: "/shop?category=T-Shirts"   },
  { label: "HOODIES",     to: "/shop?category=Hoodies"    },
  { label: "TRACKPANTS",  to: "/shop?category=Trackpants" },
  { label: "NEW ARRIVALS",to: "/new-arrivals"              },
];

/* ── Profile dropdown ── */
const ProfileMenu = ({ user, logout }) => {
  const [open, setOpen] = useState(false);
  const ref             = useRef(null);
  const navigate        = useNavigate();

  useEffect(() => {
    const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const close = () => setOpen(false);

  if (!user) {
    return (
      <Link to="/login" className="flex flex-col items-center gap-0.5 group" title="Profile">
        <FiUser size={22} className="text-[#282c3f] group-hover:text-[#ff3f6c] transition" />
        <span className="text-[10px] text-[#7e818c] group-hover:text-[#ff3f6c] transition">Profile</span>
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex flex-col items-center gap-0.5 group">
        <FiUser size={22} className="text-[#282c3f] group-hover:text-[#ff3f6c] transition" />
        <span className="text-[10px] text-[#7e818c] group-hover:text-[#ff3f6c] transition flex items-center gap-0.5">
          {user.name?.split(" ")[0]}
          <FiChevronDown size={10} className={`transition ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+12px)] w-52 border border-[#eaeaec] bg-white shadow-lg z-50">
          <div className="border-b border-[#eaeaec] px-4 py-3">
            <p className="text-xs font-semibold text-[#282c3f]">{user.name}</p>
            <p className="text-[11px] text-[#7e818c] truncate">{user.email}</p>
          </div>
          {[
            { icon: <FiUser size={14} />,    label: "My Profile",  to: "/profile"  },
            { icon: <FiPackage size={14} />, label: "My Orders",   to: "/orders"   },
            { icon: <FiHeart size={14} />,   label: "Wishlist",    to: "/wishlist" },
            ...(user.role === "ADMIN" ? [{ icon: <FiSettings size={14} />, label: "Admin Panel", to: "/admin" }] : []),
          ].map((item) => (
            <Link key={item.to} to={item.to} onClick={close}
              className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[#282c3f] hover:bg-[#f5f5f6] transition">
              {item.icon}{item.label}
            </Link>
          ))}
          <div className="border-t border-[#eaeaec]">
            <button onClick={() => { logout(); close(); navigate("/"); }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-[13px] text-[#ff3f6c] hover:bg-[#f5f5f6] transition">
              <FiLogOut size={14} />Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Main Navbar ── */
const Navbar = () => {
  const { pathname }              = useLocation();
  const navigate                  = useNavigate();
  const { user, logout }          = useAuth();
  const { cartCount }             = useCart();
  const { wishlistItems }         = useWishlist();
  const wishCount                 = wishlistItems.length;
  const [menuOpen, setMenuOpen]   = useState(false);
  const [search,   setSearch]     = useState("");

  /* close menu on route change */
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/shop?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <>
      <AnnouncementBar />

      <header className="sticky top-0 z-50 bg-white border-b border-[#eaeaec]">
        <div className="mn-container">
          <div className="flex h-[70px] items-center gap-6">

            {/* Logo */}
            <Link to="/" className="shrink-0 text-[22px] font-extrabold tracking-tighter text-[#282c3f] hover:text-[#ff3f6c] transition">
              VEDRIX
            </Link>

            {/* Category nav — desktop */}
            <nav className="hidden lg:flex items-center gap-1 ml-2">
              {NAV.map((l) => {
                const active = pathname + (typeof window !== "undefined" ? window.location.search : "") === l.to
                  || (l.to.startsWith("/shop?") && pathname === "/shop" && typeof window !== "undefined" && window.location.search === l.to.replace("/shop", ""))
                  || (l.to === "/new-arrivals" && pathname === "/new-arrivals");
                return (
                  <Link key={l.to} to={l.to}
                    className={`relative px-3.5 py-1.5 text-[12px] font-semibold tracking-wide transition-colors
                      after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-[#ff3f6c] after:transition-transform after:duration-200
                      hover:text-[#ff3f6c] hover:after:scale-x-100
                      ${active ? "text-[#ff3f6c] after:scale-x-100" : "text-[#282c3f]"}`}>
                    {l.label}
                  </Link>
                );
              })}
            </nav>

            {/* Search box — desktop */}
            <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-sm">
              <div className="relative w-full">
                <FiSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7e818c]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search for products, brands…"
                  className="w-full rounded-sm bg-[#f5f5f6] border border-[#eaeaec] py-2.5 pl-9 pr-4 text-[13px] text-[#282c3f] placeholder:text-[#7e818c] outline-none focus:border-[#ff3f6c] transition"
                />
              </div>
            </form>

            {/* Right icons */}
            <div className="ml-auto flex items-center gap-5">

              {/* Profile */}
              <div className="hidden lg:block">
                <ProfileMenu user={user} logout={logout} />
              </div>

              {/* Wishlist */}
              <Link to="/wishlist" className="hidden lg:flex flex-col items-center gap-0.5 relative group" title="Wishlist">
                <div className="relative">
                  <FiHeart size={22} className="text-[#282c3f] group-hover:text-[#ff3f6c] transition" />
                  {wishCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-[16px] w-[16px] items-center justify-center rounded-full bg-[#ff3f6c] text-[9px] font-bold text-white">
                      {wishCount > 9 ? "9+" : wishCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[#7e818c] group-hover:text-[#ff3f6c] transition">Wishlist</span>
              </Link>

              {/* Bag */}
              <Link to="/cart" className="flex flex-col items-center gap-0.5 relative group" title="Bag">
                <div className="relative">
                  <FiShoppingBag size={22} className="text-[#282c3f] group-hover:text-[#ff3f6c] transition" />
                  {cartCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-[16px] w-[16px] items-center justify-center rounded-full bg-[#ff3f6c] text-[9px] font-bold text-white">
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[#7e818c] group-hover:text-[#ff3f6c] transition">Bag</span>
              </Link>

              {/* Mobile hamburger */}
              <button onClick={() => setMenuOpen(true)} aria-label="Open menu" className="lg:hidden text-[#282c3f] hover:text-[#ff3f6c] transition">
                <FiMenu size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
};

export default Navbar;
