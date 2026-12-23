import { useState } from "react";
import { Link, useNavigate }     from "react-router-dom";
import { FiHeart }  from "react-icons/fi";
import { useCart }     from "../../../context/CartContext";
import { useWishlist } from "../../../context/WishlistContext";
import { useAuth }     from "../../../context/AuthContext";
import { useToast }    from "../../../context/ToastContext";

/**
 * Myntra-style product card.
 * Props: product (normalized), priority (bool)
 */
const ProductCard = ({ product, priority = false }) => {
  const { addToCart }                                       = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { user }  = useAuth();
  const { toast } = useToast();
  const navigate  = useNavigate();

  const [hovered, setHovered] = useState(false);
  const [adding,  setAdding]  = useState(false);
  const [added,   setAdded]   = useState(false);

  const inWishlist = isInWishlist(product.id);

  /* Variants — preferred source; the JSON lists are the fallback for
     endpoints that do not include variants (e.g. category pages). */
  const variants = Array.isArray(product.variants) && product.variants.length
    ? product.variants
    : null;
  const sizes = variants
    ? [...new Set(variants.map((v) => v.size).filter(Boolean))]
    : (() => { try { return JSON.parse(product.sizes || "[]"); } catch { return []; } })();

  const isOutOfStock = variants
    ? variants.every((v) => v.stock <= 0)
    : product.stock === 0 || product.stock === false;

  /* Parse images */
  const extra = (() => { try { return JSON.parse(product.images || "[]"); } catch { return []; } })();
  const img1  = product.image || extra[0] || "";
  const img2  = extra[1] || extra[0] || "";

  /* Discount */
  const disc = product.oldPrice && product.oldPrice > product.price
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : null;

  /* Rating display */
  const hasRating = product.rating > 0 && product.reviewCount > 0;
  const ratingStr = hasRating
    ? `${product.rating} ★  |  ${product.reviewCount >= 1000
        ? `${(product.reviewCount / 1000).toFixed(1)}k`
        : product.reviewCount}`
    : null;

  /* Add to cart — only possible without choices when exactly one variant is
     buyable. Otherwise the customer picks size/color on the product page. */
  const inStockVariants = variants ? variants.filter((v) => v.stock > 0) : null;
  const needsChoice = variants ? inStockVariants.length !== 1 : sizes.length > 1;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!user) { toast("Sign in to add items to your bag", "warn"); return; }
    if (isOutOfStock || needsChoice) { navigate(`/product/${product.id}`); return; }
    setAdding(true);
    try {
      const v = variants ? inStockVariants[0] : null;
      await addToCart(product.id, 1, v?.size || sizes[0] || null, v?.color || null);
      setAdded(true);
      toast(`${product.name} added to bag`);
      setTimeout(() => setAdded(false), 2500);
    } catch (err) {
      toast(err.message || "Could not add to bag", "error");
    } finally {
      setAdding(false);
    }
  };

  /* Wishlist */
  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) { toast("Sign in to save items", "warn"); return; }
    try {
      if (inWishlist) {
        await removeFromWishlist(product.id);
        toast("Removed from wishlist");
      } else {
        await addToWishlist(product.id);
        toast("Saved to wishlist");
      }
    } catch (err) {
      toast(err.message || "Error", "error");
    }
  };

  return (
    <article
      className="group relative flex flex-col bg-white cursor-pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Image block (3:4) ── */}
      <div className="relative overflow-hidden bg-[#f5f5f6]" style={{ aspectRatio: "3/4" }}>
        <Link to={`/product/${product.id}`} tabIndex={-1} aria-label={product.name}>
          {/* Primary */}
          <img
            src={img1}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${hovered && img2 ? "opacity-0" : "opacity-100"}`}
          />
          {/* Secondary (on hover) */}
          {img2 && (
            <img
              src={img2}
              alt={`${product.name} alt view`}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${hovered ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </Link>

        {/* Badge top-left */}
        {product.badge && !isOutOfStock && (
          <span className="absolute left-0 top-3 bg-[#14958f] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {product.badge}
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute left-0 top-3 bg-[#7e818c] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            Sold Out
          </span>
        )}

        {/* Wishlist — top right */}
        <button
          onClick={handleWishlist}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm border border-[#eaeaec] transition hover:border-[#ff3f6c]"
        >
          <FiHeart
            size={16}
            className={inWishlist ? "fill-[#ff3f6c] text-[#ff3f6c]" : "text-[#7e818c]"}
          />
        </button>

        {/* Rating pill — bottom left */}
        {ratingStr && (
          <span className="absolute bottom-2 left-2 rounded-sm bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-[#282c3f] shadow-sm">
            {ratingStr}
          </span>
        )}

        {/* Wishlist + Quick Add bar — slides up on hover */}
        {!isOutOfStock && (
          <div
            className={`absolute inset-x-0 bottom-0 bg-white border-t border-[#eaeaec] transition-transform duration-300 ease-out
              ${hovered ? "translate-y-0" : "translate-y-full"}`}
          >
            {/* Sizes row */}
            {sizes.length > 0 && (
              <div className="flex items-center gap-1 px-3 pt-2 pb-1">
                <span className="text-[10px] text-[#7e818c] font-medium mr-1">Sizes:</span>
                {sizes.slice(0, 5).map((s) => (
                  <span key={s} className="text-[10px] font-semibold text-[#282c3f] border border-[#eaeaec] px-1.5 py-0.5">{s}</span>
                ))}
              </div>
            )}

            {/* Add to bag / WISHLIST row */}
            <div className="flex border-t border-[#eaeaec]">
              <button
                onClick={handleQuickAdd}
                disabled={adding}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-[#ff3f6c] hover:bg-[#fff0f3] transition disabled:opacity-50"
              >
                {added ? "✓ ADDED" : adding ? "ADDING…" : needsChoice ? "SELECT OPTIONS" : "ADD TO BAG"}
              </button>
              <div className="w-px bg-[#eaeaec]" />
              <button
                onClick={handleWishlist}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-[#282c3f] hover:bg-[#f5f5f6] transition"
              >
                {inWishlist ? "♥ WISHLISTED" : "♡ WISHLIST"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Info ── */}
      <Link to={`/product/${product.id}`} className="flex flex-col gap-0.5 p-2.5 pb-3 flex-1">
        <p className="text-[13px] font-semibold text-[#282c3f] truncate leading-snug">
          {product.name}
        </p>
        <p className="text-[12px] text-[#7e818c] truncate">
          {product.category || "Vedrix"}
        </p>
        {/* Price row */}
        <div className="flex items-baseline flex-wrap gap-1.5 mt-1">
          <span className="text-[14px] font-bold text-[#282c3f]">
            ₹{product.price?.toLocaleString("en-IN")}
          </span>
          {product.oldPrice && product.oldPrice > product.price && (
            <>
              <span className="text-[12px] text-[#7e818c] line-through">
                ₹{product.oldPrice?.toLocaleString("en-IN")}
              </span>
              <span className="text-[12px] font-semibold text-[#ff905a]">
                ({disc}% OFF)
              </span>
            </>
          )}
        </div>
      </Link>
    </article>
  );
};

export default ProductCard;
