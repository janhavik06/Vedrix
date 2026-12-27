import { Link } from "react-router-dom";
import {
  FiInstagram, FiTwitter, FiFacebook, FiYoutube,
  FiTruck, FiRefreshCw, FiShield, FiCheckCircle,
} from "react-icons/fi";
import brand from "../../../config/brand";

const COL = {
  shop: [
    { l: "New Arrivals",  to: "/new-arrivals"              },
    { l: "T-Shirts",      to: "/shop?category=T-Shirts"   },
    { l: "Hoodies",       to: "/shop?category=Hoodies"    },
    { l: "Trackpants",    to: "/shop?category=Trackpants" },
  ],
  help: [
    { l: "Contact Us",   to: "/contact"  },
    { l: "My Orders",    to: "/orders"   },
    { l: "Returns",      to: "/returns"  },
    { l: "Shipping",     to: "/shipping" },
    { l: "FAQ",          to: "/contact"  },
  ],
  about: [
    { l: "About Vedrix", to: "/about"   },
    { l: "Privacy Policy",to: "/privacy"},
    { l: "Terms",        to: "/terms"   },
  ],
};

const TRUST = [
  { icon: <FiTruck size={22} />,       label: "Free Shipping",   sub: "On orders above ₹999" },
  { icon: <FiRefreshCw size={22} />,   label: "Easy Returns",    sub: "14-day return policy"  },
  { icon: <FiShield size={22} />,      label: "Secure Payment",  sub: "100% safe checkout"    },
  { icon: <FiCheckCircle size={22} />, label: "100% Original",   sub: "Genuine products"      },
];

const Footer = () => (
  <footer>
    {/* Trust strip */}
    <div className="border-t border-[#eaeaec] bg-[#f5f5f6]">
      <div className="mn-container">
        <div className="grid grid-cols-2 gap-4 py-8 sm:grid-cols-4">
          {TRUST.map((t) => (
            <div key={t.label} className="flex items-start gap-3">
              <span className="mt-0.5 shrink-0 text-[#ff3f6c]">{t.icon}</span>
              <div>
                <p className="text-[13px] font-semibold text-[#282c3f]">{t.label}</p>
                <p className="text-[11px] text-[#7e818c]">{t.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Main footer */}
    <div className="bg-[#282c3f] text-white">
      <div className="mn-container py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <p className="text-[20px] font-extrabold tracking-tighter mb-1">{brand.name}</p>
            <p className="text-[12px] text-[#ff3f6c] mb-3">{brand.tagline}</p>
            <p className="text-[13px] text-[#9ca3af] leading-relaxed mb-2">
              {brand.intro}
            </p>
            <p className="text-[12px] text-[#9ca3af] mb-5">{brand.address}</p>
            {/* Social icons — only shown when link is set */}
            <div className="flex gap-3">
              {brand.social.instagram && (
                <a href={brand.social.instagram} target="_blank" rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/60 hover:border-[#ff3f6c] hover:text-[#ff3f6c] transition">
                  <FiInstagram size={18} />
                </a>
              )}
              {brand.social.facebook && (
                <a href={brand.social.facebook} target="_blank" rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/60 hover:border-[#ff3f6c] hover:text-[#ff3f6c] transition">
                  <FiFacebook size={18} />
                </a>
              )}
              {brand.social.x && (
                <a href={brand.social.x} target="_blank" rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/60 hover:border-[#ff3f6c] hover:text-[#ff3f6c] transition">
                  <FiTwitter size={18} />
                </a>
              )}
              {brand.social.youtube && (
                <a href={brand.social.youtube} target="_blank" rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/60 hover:border-[#ff3f6c] hover:text-[#ff3f6c] transition">
                  <FiYoutube size={18} />
                </a>
              )}
            </div>
          </div>

          {/* Shop */}
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-widest text-white/40 mb-4">Shop</p>
            <ul className="space-y-2.5">
              {COL.shop.map((l) => (
                <li key={l.l}>
                  <Link to={l.to} className="text-[13px] text-[#9ca3af] hover:text-white transition">{l.l}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-widest text-white/40 mb-4">Customer Service</p>
            <ul className="space-y-2.5">
              {COL.help.map((l) => (
                <li key={l.l}>
                  <Link to={l.to} className="text-[13px] text-[#9ca3af] hover:text-white transition">{l.l}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About + Newsletter */}
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-widest text-white/40 mb-4">About</p>
            <ul className="space-y-2.5 mb-6">
              {COL.about.map((l) => (
                <li key={l.l}>
                  <Link to={l.to} className="text-[13px] text-[#9ca3af] hover:text-white transition">{l.l}</Link>
                </li>
              ))}
            </ul>
            <p className="text-[12px] font-semibold uppercase tracking-widest text-white/40 mb-3">Newsletter</p>
            <div className="flex">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 border border-white/20 bg-transparent px-3 py-2 text-[13px] text-white placeholder:text-white/30 outline-none focus:border-[#ff3f6c] transition"
              />
              <button className="bg-[#ff3f6c] px-4 text-[12px] font-semibold text-white hover:bg-[#ff2255] transition shrink-0">
                OK
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mn-container flex flex-col items-center justify-between gap-2 py-4 text-[12px] text-[#9ca3af] sm:flex-row">
          <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
          <div className="flex gap-3">
            {["Visa","Mastercard","UPI","COD"].map((p) => (
              <span key={p} className="border border-white/10 px-2 py-0.5 text-[10px]">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
