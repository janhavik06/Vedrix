import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiX, FiChevronRight } from "react-icons/fi";
import { useAuth } from "../../../context/AuthContext";

const LINKS = [
  { label: "T-Shirts",    to: "/shop?category=T-Shirts"   },
  { label: "Hoodies",     to: "/shop?category=Hoodies"    },
  { label: "Trackpants",  to: "/shop?category=Trackpants" },
  { label: "New Arrivals",to: "/new-arrivals"              },
  { label: "Shop All",    to: "/shop"                      },
];

const MobileMenu = ({ isOpen, onClose }) => {
  const { user, logout }  = useAuth();
  const { pathname }      = useLocation();

  useEffect(() => { onClose(); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <>
      <div onClick={onClose}
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-200 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      <aside className={`fixed left-0 top-0 z-[70] h-full w-[300px] bg-white transition-transform duration-300 ease-out flex flex-col
        ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#eaeaec] px-5 py-4">
          <span className="text-[18px] font-extrabold text-[#282c3f]">Vedrix</span>
          <button onClick={onClose} className="text-[#7e818c] hover:text-[#282c3f] transition">
            <FiX size={22} />
          </button>
        </div>

        {/* Auth state */}
        <div className="border-b border-[#eaeaec] px-5 py-4 bg-[#f5f5f6]">
          {user ? (
            <div>
              <p className="text-[14px] font-semibold text-[#282c3f]">Hello, {user.name?.split(" ")[0]}</p>
              <p className="text-[12px] text-[#7e818c]">{user.email}</p>
            </div>
          ) : (
            <div className="flex gap-3">
              <Link to="/login"
                className="flex-1 text-center border border-[#ff3f6c] text-[#ff3f6c] text-[13px] font-semibold py-2.5 hover:bg-[#fff0f3] transition">
                Login
              </Link>
              <Link to="/register"
                className="flex-1 text-center bg-[#ff3f6c] text-white text-[13px] font-semibold py-2.5 hover:bg-[#ff2255] transition">
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto">
          <p className="px-5 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-widest text-[#7e818c]">Categories</p>
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to}
              className="flex items-center justify-between px-5 py-3.5 text-[14px] text-[#282c3f] font-medium border-b border-[#eaeaec] hover:text-[#ff3f6c] hover:bg-[#f5f5f6] transition">
              {l.label}
              <FiChevronRight size={16} className="text-[#7e818c]" />
            </Link>
          ))}

          {user && (
            <>
              <p className="px-5 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-widest text-[#7e818c]">My Account</p>
              {[
                { label: "My Profile",  to: "/profile"  },
                { label: "My Orders",   to: "/orders"   },
                { label: "Wishlist",    to: "/wishlist"  },
                ...(user.role === "ADMIN" ? [{ label: "Admin Panel", to: "/admin" }] : []),
              ].map((l) => (
                <Link key={l.to} to={l.to}
                  className="flex items-center justify-between px-5 py-3.5 text-[14px] text-[#282c3f] font-medium border-b border-[#eaeaec] hover:text-[#ff3f6c] hover:bg-[#f5f5f6] transition">
                  {l.label}
                  <FiChevronRight size={16} className="text-[#7e818c]" />
                </Link>
              ))}
              <button onClick={() => { logout(); onClose(); }}
                className="w-full text-left px-5 py-3.5 text-[14px] text-[#ff3f6c] font-medium border-b border-[#eaeaec] hover:bg-[#fff0f3] transition">
                Logout
              </button>
            </>
          )}
        </nav>
      </aside>
    </>
  );
};

export default MobileMenu;
