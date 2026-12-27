import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiShoppingBag } from "react-icons/fi";
import { productAPI } from "../../../services/api";

/* Large feature card — left, spans 2 rows */
const LargeCard = ({ product }) => (
  <div className="group relative overflow-hidden bg-[#eceae6] lg:row-span-2">
    <div className="aspect-[3/4] overflow-hidden">
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
      />
    </div>
    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/80 via-[#0a0a0a]/20 to-transparent" />
    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
      <span className="inline-block border border-white/20 bg-white/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] backdrop-blur-sm">
        {product.category || "Featured"}
      </span>
      <h3 className="mt-3 font-heading text-2xl font-black leading-snug">{product.name}</h3>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-xl font-black">₹{product.price?.toLocaleString("en-IN")}</span>
        {product.oldPrice && (
          <span className="text-sm text-white/50 line-through">₹{product.oldPrice?.toLocaleString("en-IN")}</span>
        )}
      </div>
      <Link
        to={`/product/${product.id}`}
        className="mt-4 inline-flex items-center gap-2 bg-white px-5 py-2.5 font-heading text-[11px] font-black uppercase tracking-[0.15em] text-[#0a0a0a] transition hover:bg-[#c8ff2e] active:scale-[0.98]"
      >
        <FiShoppingBag size={12} /> Shop Now
      </Link>
    </div>
  </div>
);

/* Small card — right column */
const SmallCard = ({ product }) => (
  <div className="group relative overflow-hidden bg-[#eceae6]">
    <div className="aspect-[4/3] overflow-hidden">
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
      />
    </div>
    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/75 via-[#0a0a0a]/10 to-transparent" />
    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">{product.category}</p>
      <h3 className="mt-1 font-heading text-[15px] font-black leading-snug line-clamp-1">{product.name}</h3>
      <div className="mt-1 flex items-center justify-between">
        <span className="text-sm font-black">₹{product.price?.toLocaleString("en-IN")}</span>
        <Link
          to={`/product/${product.id}`}
          className="flex h-7 w-7 items-center justify-center bg-white/20 backdrop-blur-sm transition hover:bg-[#c8ff2e] hover:text-[#0a0a0a]"
        >
          <FiArrowRight size={12} />
        </Link>
      </div>
    </div>
  </div>
);

const FeaturedCollection = () => {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    productAPI.getAll({ sort: "rating", order: "desc", limit: 5 })
      .then((r) => setProducts(
        (r.products || []).slice(0, 5).map((p) => ({
          ...p, category: p.category?.name || p.category || "",
        }))
      ))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  /* Hide entirely when no products */
  if (!loading && products.length === 0) return null;

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="vx-container">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.35em] text-[#8a8a8a]">Handpicked For You</p>
            <h2 className="font-heading mt-2 text-4xl font-black tracking-tight text-[#0a0a0a] md:text-5xl">Featured</h2>
          </div>
          <Link to="/shop" className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a8a8a] underline underline-offset-4 transition hover:text-[#0a0a0a]">
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="aspect-[3/4] animate-pulse bg-[#eceae6] lg:row-span-2" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse bg-[#eceae6]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 lg:grid-cols-3 lg:grid-rows-2">
            {products[0] && <LargeCard product={products[0]} />}
            {products.slice(1, 5).map((p) => (
              <SmallCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedCollection;
