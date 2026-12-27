import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar, Footer } from "../../components/layout";
import { useCart }  from "../../context/CartContext";
import { useAuth }  from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { FiMinus, FiPlus, FiTrash2, FiHeart, FiTag, FiTruck } from "react-icons/fi";

const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_FEE             = 99;

/* ── Cart item row ── */
const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();
  const { toast }                          = useToast();
  const p = item.product;

  const remove = async () => {
    try {
      await removeFromCart(item.id);
      toast("Item removed from bag");
    } catch (err) {
      toast(err.message || "Could not remove item", "error");
    }
  };

  if (!p) return null;

  // Stock for this size/color lives on the variant row
  const variantStock = item.variant?.stock ?? p.stock ?? Infinity;
  const changeQty = async (qty) => {
    try {
      await updateQuantity(item.id, qty);
    } catch (err) {
      toast(err.message || "Could not update quantity", "error");
    }
  };

  return (
    <div className="flex gap-4 py-5 border-b border-[#eaeaec]">
      {/* Image */}
      <Link to={`/product/${p.id}`} className="shrink-0">
        <img
          src={p.image || ""}
          alt={p.name}
          className="h-[120px] w-[90px] object-cover object-top bg-[#f5f5f6]"
          loading="lazy"
        />
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <Link to={`/product/${p.id}`}>
          <p className="text-[14px] font-semibold text-[#282c3f] truncate">{p.name}</p>
        </Link>
        {item.size  && <p className="text-[12px] text-[#7e818c] mt-0.5">Size: {item.size}</p>}
        {item.color && <p className="text-[12px] text-[#7e818c]">Color: {item.color}</p>}

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-[16px] font-bold text-[#282c3f]">₹{p.price?.toLocaleString("en-IN")}</span>
          {p.oldPrice && p.oldPrice > p.price && (
            <>
              <span className="text-[13px] text-[#7e818c] line-through">₹{p.oldPrice?.toLocaleString("en-IN")}</span>
              <span className="text-[12px] font-semibold text-[#ff905a]">
                ({Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)}% OFF)
              </span>
            </>
          )}
        </div>

        {/* Quantity */}
        <div className="flex items-center gap-3 mt-3">
          <div className="flex items-center border border-[#eaeaec]">
            <button
              onClick={() => item.quantity > 1 && changeQty(item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="h-8 w-8 flex items-center justify-center text-[#282c3f] hover:bg-[#f5f5f6] transition disabled:opacity-30"
            >
              <FiMinus size={13} />
            </button>
            <span className="h-8 w-10 flex items-center justify-center text-[14px] font-semibold text-[#282c3f] border-x border-[#eaeaec]">
              {item.quantity}
            </span>
            <button
              onClick={() => changeQty(item.quantity + 1)}
              disabled={item.quantity >= variantStock}
              title={item.quantity >= variantStock ? `Only ${variantStock} in stock` : ""}
              className="h-8 w-8 flex items-center justify-center text-[#282c3f] hover:bg-[#f5f5f6] transition disabled:opacity-30"
            >
              <FiPlus size={13} />
            </button>
          </div>

          <button onClick={remove}
            className="flex items-center gap-1.5 text-[12px] text-[#7e818c] hover:text-[#ff3f6c] transition">
            <FiTrash2 size={13} /> REMOVE
          </button>

          <Link to="/wishlist"
            className="flex items-center gap-1.5 text-[12px] text-[#7e818c] hover:text-[#ff3f6c] transition">
            <FiHeart size={13} /> MOVE TO WISHLIST
          </Link>
        </div>
      </div>
    </div>
  );
};

/* ── Main Cart page ── */
const Cart = () => {
  const navigate                        = useNavigate();
  const { cartItems, cartTotal, loading } = useCart();
  const { user }                        = useAuth();
  const { toast }                       = useToast();

  const [couponInput, setCouponInput]   = useState("");
  const [coupon,      setCoupon]        = useState(() => {
    const saved = sessionStorage.getItem("vedrix_coupon");
    return saved === "VEDRIX10" || saved === "FIRST500" ? saved : "";
  });
  const [couponErr,   setCouponErr]     = useState("");

  const subtotal = cartItems.reduce((s, item) => s + (item.product?.price || 0) * item.quantity, 0);
  const mrp      = cartItems.reduce((s, item) => s + ((item.product?.oldPrice || item.product?.price || 0)) * item.quantity, 0);
  const discMRP  = mrp - subtotal;

  // These rules mirror orderController.createOrder exactly, so the number on
  // this page is the number the customer ends up paying.
  const COUPONS = { VEDRIX10: 0.10, FIRST500: 500 };
  let couponDisc = 0;
  if (coupon) {
    const v = COUPONS[coupon];
    couponDisc = Math.min(v < 1 ? Math.round(subtotal * v) : v, subtotal);
  }

  const shipping     = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const needForFree  = FREE_SHIPPING_THRESHOLD - subtotal;
  const total        = subtotal - couponDisc + shipping;
  const itemCount    = cartItems.reduce((s, i) => s + i.quantity, 0);

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!COUPONS[code]) { setCouponErr("Invalid coupon code"); return; }
    setCoupon(code); setCouponErr(""); setCouponInput("");
    sessionStorage.setItem("vedrix_coupon", code); // checkout reads this
    toast(`Coupon ${code} applied!`);
  };

  const removeCoupon = () => {
    setCoupon("");
    sessionStorage.removeItem("vedrix_coupon");
    toast("Coupon removed");
  };

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="mn-container py-24 text-center">
          <p className="text-[48px] mb-4">🛍️</p>
          <p className="text-[20px] font-bold text-[#282c3f] mb-2">Please log in to view your bag</p>
          <Link to="/login" className="btn-brand mt-4 inline-block">LOGIN</Link>
        </div>
        <Footer />
      </>
    );
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="mn-container py-24 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#ff3f6c] border-t-transparent" />
        </div>
        <Footer />
      </>
    );
  }

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />
        <div className="mn-container py-24 text-center">
          <p className="text-[64px] mb-4">🛒</p>
          <p className="text-[22px] font-bold text-[#282c3f] mb-2">Your bag is empty</p>
          <p className="text-[14px] text-[#7e818c] mb-6">Add items to it now.</p>
          <Link to="/shop" className="btn-brand">SHOP NOW</Link>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="bg-[#f5f5f6] min-h-screen">
        <div className="mn-container py-6">
          <div className="grid gap-5 lg:grid-cols-[1fr_380px] items-start">

            {/* ── Left: items ── */}
            <div className="bg-white border border-[#eaeaec] px-5 py-2">
              {/* Free delivery progress */}
              {needForFree > 0 && (
                <div className="py-3 border-b border-[#eaeaec] flex items-center gap-2">
                  <FiTruck size={16} className="text-[#ff905a] shrink-0" />
                  <p className="text-[13px] text-[#282c3f]">
                    Add <span className="font-bold text-[#ff905a]">₹{needForFree.toLocaleString("en-IN")}</span> more for free delivery
                  </p>
                </div>
              )}
              {needForFree <= 0 && (
                <div className="py-3 border-b border-[#eaeaec] flex items-center gap-2">
                  <FiTruck size={16} className="text-[#14958f] shrink-0" />
                  <p className="text-[13px] font-semibold text-[#14958f]">🎉 You've unlocked FREE delivery!</p>
                </div>
              )}

              {/* Items */}
              {cartItems.map((item) => <CartItem key={item.id} item={item} />)}
            </div>

            {/* ── Right: price details ── */}
            <div className="space-y-4">
              {/* Coupon */}
              <div className="bg-white border border-[#eaeaec] p-4">
                <p className="text-[13px] font-semibold text-[#282c3f] mb-3 flex items-center gap-2">
                  <FiTag size={15} /> APPLY COUPON
                </p>
                {coupon ? (
                  <div className="flex items-center justify-between bg-[#f5f5f6] border border-[#eaeaec] px-3 py-2.5">
                    <span className="text-[13px] font-semibold text-[#14958f]">✓ {coupon} applied — ₹{couponDisc.toLocaleString("en-IN")} off</span>
                    <button onClick={removeCoupon} className="text-[12px] text-[#ff3f6c] font-semibold">REMOVE</button>
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponErr(""); }}
                        onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
                        placeholder="Enter coupon code"
                        className="flex-1 border border-[#eaeaec] px-3 py-2 text-[13px] outline-none focus:border-[#ff3f6c] transition"
                      />
                      <button onClick={applyCoupon} className="btn-brand px-5 text-[12px]">APPLY</button>
                    </div>
                    {couponErr && <p className="text-[11px] text-[#ff3f6c] mt-1">{couponErr}</p>}
                    <p className="text-[11px] text-[#7e818c] mt-1.5">Try: VEDRIX10, FIRST500</p>
                  </div>
                )}
              </div>

              {/* Price summary */}
              <div className="bg-white border border-[#eaeaec] p-5">
                <p className="text-[12px] font-semibold uppercase tracking-widest text-[#7e818c] mb-4">
                  PRICE DETAILS ({itemCount} {itemCount === 1 ? "item" : "items"})
                </p>

                <div className="space-y-3 text-[14px]">
                  <div className="flex justify-between">
                    <span className="text-[#282c3f]">Total MRP</span>
                    <span className="text-[#282c3f]">₹{mrp.toLocaleString("en-IN")}</span>
                  </div>
                  {discMRP > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#282c3f]">Discount on MRP</span>
                      <span className="text-[#14958f] font-semibold">− ₹{discMRP.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  {couponDisc > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#282c3f]">Coupon ({coupon})</span>
                      <span className="text-[#14958f] font-semibold">− ₹{couponDisc.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#282c3f]">Delivery Charges</span>
                    {shipping === 0
                      ? <span className="text-[#14958f] font-semibold">FREE</span>
                      : <span className="text-[#282c3f]">₹{shipping}</span>
                    }
                  </div>

                  <div className="border-t border-[#eaeaec] pt-3 flex justify-between items-center">
                    <span className="font-bold text-[#282c3f] text-[16px]">Total Amount</span>
                    <span className="font-bold text-[#282c3f] text-[16px]">₹{total.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {discMRP + couponDisc > 0 && (
                  <p className="mt-3 text-[13px] font-semibold text-[#14958f]">
                    You will SAVE ₹{(discMRP + couponDisc).toLocaleString("en-IN")} on this order
                  </p>
                )}

                <button onClick={() => navigate("/checkout")} className="btn-brand w-full mt-5 text-[14px]">
                  PLACE ORDER
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Cart;
