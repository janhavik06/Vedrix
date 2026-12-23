import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Navbar, Footer }  from "../../components/layout";
import ProductCard          from "../../components/shop/ProductCard/ProductCard";
import { productAPI }       from "../../services/api";
import {
  FiChevronDown, FiChevronUp, FiX, FiSliders, FiArrowUp,
} from "react-icons/fi";

/* ── constants ─────────────────────────────────────── */
const CATS  = ["T-Shirts", "Hoodies", "Trackpants"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const DISC  = [
  { l: "10% and above",  v: 10  },
  { l: "20% and above",  v: 20  },
  { l: "30% and above",  v: 30  },
  { l: "50% and above",  v: 50  },
];
const PRICE_RANGES = [
  { l: "Under ₹999",         min: 0,    max: 999  },
  { l: "₹999 – ₹1,999",      min: 999,  max: 1999 },
  { l: "₹1,999 – ₹2,999",    min: 1999, max: 2999 },
  { l: "Above ₹2,999",        min: 2999, max: 99999},
];
const SORT_OPTS = [
  { v: "recommended",  l: "Recommended"           },
  { v: "newest",       l: "What's New"             },
  { v: "price-asc",    l: "Price: Low to High"     },
  { v: "price-desc",   l: "Price: High to Low"     },
  { v: "discount",     l: "Better Discount"        },
];
const PAGE_SIZE = 20;

/* ── normalize ──────────────────────────────────────── */
const norm = (p) => ({
  ...p,
  category:  p.category?.name || p.category || "",
  size:      (() => { try { return JSON.parse(p.sizes  || "[]"); } catch { return []; } })(),
  stock:     (p.stock ?? 0),
  badge:     p.badge || "",
  reviewCount: p.reviewCount || 0,
});

/* ── skeleton card ───────────────────────────────────── */
const SkeletonCard = () => (
  <div className="animate-pulse">
    <div className="bg-[#f5f5f6]" style={{ aspectRatio: "3/4" }} />
    <div className="p-2.5 space-y-2">
      <div className="h-3.5 bg-[#eaeaec] rounded w-3/4" />
      <div className="h-3 bg-[#eaeaec] rounded w-1/2" />
      <div className="h-3.5 bg-[#eaeaec] rounded w-1/3" />
    </div>
  </div>
);

/* ── collapsible filter section ──────────────────────── */
const FilterSection = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#eaeaec] py-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-[13px] font-semibold text-[#282c3f] mb-1"
      >
        {title}
        {open ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
};

/* ── sidebar ─────────────────────────────────────────── */
const Sidebar = ({ filters, onChange, onClear, allProducts }) => {
  const toggle = (key, val) => {
    const cur = filters[key] || [];
    onChange(key, cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val]);
  };

  const hasAny = filters.categories?.length || filters.sizes?.length
    || filters.prices?.length || filters.discounts?.length || filters.inStock;

  return (
    <aside className="w-[260px] shrink-0 self-start sticky top-[72px]">
      {/* Header */}
      <div className="flex items-center justify-between py-3 border-b border-[#eaeaec]">
        <span className="text-[14px] font-bold text-[#282c3f] flex items-center gap-2">
          <FiSliders size={15} /> FILTERS
        </span>
        {hasAny && (
          <button onClick={onClear} className="text-[12px] font-semibold text-[#ff3f6c] hover:underline">
            CLEAR ALL
          </button>
        )}
      </div>

      {/* Categories */}
      <FilterSection title="Category">
        {CATS.map((c) => (
          <label key={c} className="flex items-center gap-2.5 cursor-pointer group">
            <input type="checkbox" checked={(filters.categories || []).includes(c)}
              onChange={() => toggle("categories", c)}
              className="accent-[#ff3f6c] h-4 w-4" />
            <span className="text-[13px] text-[#282c3f] group-hover:text-[#ff3f6c] transition">{c}</span>
          </label>
        ))}
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price Range">
        {PRICE_RANGES.map((r) => (
          <label key={r.l} className="flex items-center gap-2.5 cursor-pointer group">
            <input type="checkbox"
              checked={(filters.prices || []).some((x) => x.min === r.min)}
              onChange={() => {
                const cur = filters.prices || [];
                onChange("prices", cur.some((x) => x.min === r.min) ? cur.filter((x) => x.min !== r.min) : [...cur, r]);
              }}
              className="accent-[#ff3f6c] h-4 w-4" />
            <span className="text-[13px] text-[#282c3f] group-hover:text-[#ff3f6c] transition">{r.l}</span>
          </label>
        ))}
      </FilterSection>

      {/* Sizes */}
      <FilterSection title="Size">
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => {
            const on = (filters.sizes || []).includes(s);
            return (
              <button key={s} onClick={() => toggle("sizes", s)}
                className={`h-9 w-9 text-[12px] font-semibold border transition ${on ? "border-[#282c3f] bg-[#282c3f] text-white" : "border-[#eaeaec] text-[#282c3f] hover:border-[#282c3f]"}`}>
                {s}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Discount */}
      <FilterSection title="Discount Range" defaultOpen={false}>
        {DISC.map((d) => (
          <label key={d.v} className="flex items-center gap-2.5 cursor-pointer group">
            <input type="checkbox"
              checked={(filters.discounts || []).includes(d.v)}
              onChange={() => toggle("discounts", d.v)}
              className="accent-[#ff3f6c] h-4 w-4" />
            <span className="text-[13px] text-[#282c3f] group-hover:text-[#ff3f6c] transition">{d.l}</span>
          </label>
        ))}
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability" defaultOpen={false}>
        <label className="flex items-center gap-2.5 cursor-pointer group">
          <input type="checkbox" checked={!!filters.inStock}
            onChange={() => onChange("inStock", !filters.inStock)}
            className="accent-[#ff3f6c] h-4 w-4" />
          <span className="text-[13px] text-[#282c3f] group-hover:text-[#ff3f6c] transition">In Stock only</span>
        </label>
      </FilterSection>
    </aside>
  );
};

/* ── Main Shop page ──────────────────────────────────── */
const Shop = () => {
  const location = useLocation();

  const urlCat = useMemo(() => new URLSearchParams(location.search).get("category") || "", [location.search]);
  const urlQ   = useMemo(() => new URLSearchParams(location.search).get("q") || "",        [location.search]);

  const [allProducts, setAll]   = useState([]);
  const [loading,     setLoad]  = useState(true);
  const [sort,        setSort]  = useState("recommended");
  const [page,        setPage]  = useState(1);
  const [filters,     setFilters] = useState({
    categories: urlCat ? [urlCat] : [],
    sizes: [], prices: [], discounts: [], inStock: false,
  });
  const [drawerOpen, setDrawer] = useState(false); // mobile filter drawer
  const [sortOpen,   setSortOpen] = useState(false);

  /* sync URL category to filter state */
  useEffect(() => {
    setFilters((f) => ({ ...f, categories: urlCat ? [urlCat] : [] }));
    setPage(1);
  }, [urlCat]);

  useEffect(() => {
    productAPI.getAll({ limit: 200 })
      .then((r) => setAll((r.products || []).map(norm)))
      .catch(console.error)
      .finally(() => setLoad(false));
  }, []);

  const setFilter = useCallback((key, val) => {
    setFilters((f) => ({ ...f, [key]: val }));
    setPage(1);
  }, []);

  const clearAll = useCallback(() => {
    setFilters({ categories: [], sizes: [], prices: [], discounts: [], inStock: false });
    setPage(1);
  }, []);

  /* ── Filtered + sorted list ── */
  const filtered = useMemo(() => {
    let list = [...allProducts];

    if (urlQ) {
      const q = urlQ.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    if (filters.categories?.length)
      list = list.filter((p) => filters.categories.includes(p.category));
    if (filters.inStock)
      list = list.filter((p) => p.stock > 0);
    if (filters.sizes?.length)
      list = list.filter((p) => p.size?.some((s) => filters.sizes.includes(s)));
    if (filters.prices?.length) {
      list = list.filter((p) => filters.prices.some((r) => p.price >= r.min && p.price < r.max));
    }
    if (filters.discounts?.length) {
      list = list.filter((p) => {
        if (!p.oldPrice) return false;
        const d = Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
        return filters.discounts.some((min) => d >= min);
      });
    }

    switch (sort) {
      case "newest":    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc":list.sort((a, b) => b.price - a.price); break;
      case "discount":
        list.sort((a, b) => {
          const dA = a.oldPrice ? (a.oldPrice - a.price) / a.oldPrice : 0;
          const dB = b.oldPrice ? (b.oldPrice - b.price) / b.oldPrice : 0;
          return dB - dA;
        }); break;
      default: break;
    }
    return list;
  }, [allProducts, urlQ, filters, sort]);

  const paginated  = filtered.slice(0, page * PAGE_SIZE);
  const hasMore    = paginated.length < filtered.length;

  /* Active filter chips */
  const chips = [
    ...(filters.categories || []).map((c) => ({ label: c, remove: () => setFilter("categories", (filters.categories || []).filter((x) => x !== c)) })),
    ...(filters.sizes || []).map((s) => ({ label: `Size: ${s}`, remove: () => setFilter("sizes", (filters.sizes || []).filter((x) => x !== s)) })),
    ...(filters.prices || []).map((r) => ({ label: r.l, remove: () => setFilter("prices", (filters.prices || []).filter((x) => x.min !== r.min)) })),
    ...(filters.discounts || []).map((d) => ({ label: `${d}%+ OFF`, remove: () => setFilter("discounts", (filters.discounts || []).filter((x) => x !== d)) })),
    ...(filters.inStock ? [{ label: "In Stock", remove: () => setFilter("inStock", false) }] : []),
  ];

  const title = filters.categories?.length === 1 ? filters.categories[0]
    : urlQ ? `Search: "${urlQ}"` : "All Products";

  return (
    <>
      <Navbar />

      {/* ── Breadcrumb + heading ── */}
      <div className="bg-white border-b border-[#eaeaec]">
        <div className="mn-container py-3">
          <nav className="flex items-center gap-1.5 text-[12px] text-[#7e818c] mb-2">
            <Link to="/" className="hover:text-[#ff3f6c] transition">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-[#ff3f6c] transition">Shop</Link>
            {filters.categories?.length === 1 && (
              <><span>/</span><span className="text-[#282c3f]">{filters.categories[0]}</span></>
            )}
          </nav>
          <h1 className="text-[22px] font-bold text-[#282c3f]">
            {title}
            {!loading && (
              <span className="ml-2 text-[14px] font-normal text-[#7e818c]">
                — {filtered.length} items
              </span>
            )}
          </h1>
        </div>
      </div>

      <div className="bg-[#f5f5f6] min-h-[60vh]">
        <div className="mn-container py-5">
          <div className="flex gap-6 items-start">

            {/* ── Sidebar — desktop ── */}
            <div className="hidden lg:block">
              <Sidebar filters={filters} onChange={setFilter} onClear={clearAll} allProducts={allProducts} />
            </div>

            {/* ── Right: toolbar + grid ── */}
            <div className="flex-1 min-w-0">

              {/* Toolbar */}
              <div className="flex items-center justify-between mb-4 bg-white px-4 py-2.5 border border-[#eaeaec]">
                {/* Active chips */}
                <div className="flex flex-wrap gap-2 flex-1">
                  {chips.map((c, i) => (
                    <span key={i}
                      className="flex items-center gap-1 border border-[#eaeaec] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#282c3f] rounded-sm">
                      {c.label}
                      <button onClick={c.remove} className="ml-0.5 text-[#7e818c] hover:text-[#ff3f6c] transition"><FiX size={11} /></button>
                    </span>
                  ))}
                </div>

                {/* Sort dropdown */}
                <div className="relative shrink-0 ml-4">
                  <button onClick={() => setSortOpen(!sortOpen)}
                    className="flex items-center gap-2 text-[13px] font-semibold text-[#282c3f] border border-[#eaeaec] px-3 py-2 bg-white hover:border-[#282c3f] transition">
                    {SORT_OPTS.find((o) => o.v === sort)?.l || "Sort"}
                    <FiChevronDown size={14} />
                  </button>
                  {sortOpen && (
                    <div className="absolute right-0 top-full mt-1 w-52 bg-white border border-[#eaeaec] shadow-lg z-30">
                      {SORT_OPTS.map((o) => (
                        <button key={o.v} onClick={() => { setSort(o.v); setSortOpen(false); setPage(1); }}
                          className={`block w-full text-left px-4 py-2.5 text-[13px] transition hover:bg-[#f5f5f6]
                            ${sort === o.v ? "font-semibold text-[#ff3f6c]" : "text-[#282c3f]"}`}>
                          {o.l}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Grid */}
              {loading ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-[#eaeaec]">
                  <p className="text-[48px] mb-4">🔍</p>
                  <p className="text-[18px] font-bold text-[#282c3f] mb-2">No products found</p>
                  <p className="text-[13px] text-[#7e818c] mb-6">Try adjusting your filters or check back later.</p>
                  <button onClick={clearAll}
                    className="btn-brand px-8">Clear Filters</button>
                  <Link to="/" className="mt-3 text-[13px] text-[#ff3f6c] hover:underline">Go to Home</Link>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {paginated.map((p, i) => (
                      <ProductCard key={p.id} product={p} priority={i < 4} />
                    ))}
                  </div>

                  {/* Load more */}
                  {hasMore && (
                    <div className="mt-8 flex justify-center">
                      <button onClick={() => setPage((n) => n + 1)}
                        className="border border-[#282c3f] px-10 py-3 text-[13px] font-semibold text-[#282c3f] hover:bg-[#282c3f] hover:text-white transition">
                        LOAD MORE ({filtered.length - paginated.length} more)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky filter bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 flex border-t border-[#eaeaec] bg-white lg:hidden">
        <button onClick={() => setSortOpen(true)}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 text-[13px] font-semibold text-[#282c3f] border-r border-[#eaeaec]">
          <FiArrowUp size={15} /> SORT
        </button>
        <button onClick={() => setDrawer(true)}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 text-[13px] font-semibold text-[#282c3f]">
          <FiSliders size={15} /> FILTER {chips.length > 0 && `(${chips.length})`}
        </button>
      </div>

      {/* Mobile Sort bottom sheet */}
      {sortOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden" onClick={() => setSortOpen(false)}>
          <div className="w-full bg-white border-t border-[#eaeaec] rounded-t-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#eaeaec]">
              <span className="font-bold text-[#282c3f]">Sort By</span>
              <button onClick={() => setSortOpen(false)}><FiX size={20} /></button>
            </div>
            {SORT_OPTS.map((o) => (
              <button key={o.v} onClick={() => { setSort(o.v); setSortOpen(false); setPage(1); }}
                className={`block w-full text-left px-5 py-3.5 text-[14px] border-b border-[#eaeaec] transition
                  ${sort === o.v ? "font-semibold text-[#ff3f6c]" : "text-[#282c3f]"}`}>
                {o.l}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Filter drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden" onClick={() => setDrawer(false)}>
          <div className="w-full max-h-[80vh] overflow-y-auto bg-white rounded-t-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#eaeaec] sticky top-0 bg-white">
              <span className="font-bold text-[#282c3f]">Filters</span>
              <div className="flex gap-4">
                {chips.length > 0 && (
                  <button onClick={clearAll} className="text-[12px] font-semibold text-[#ff3f6c]">CLEAR ALL</button>
                )}
                <button onClick={() => setDrawer(false)}><FiX size={20} /></button>
              </div>
            </div>
            <div className="px-5">
              <Sidebar filters={filters} onChange={setFilter} onClear={clearAll} allProducts={allProducts} />
            </div>
            <div className="sticky bottom-0 bg-white border-t border-[#eaeaec] p-4">
              <button onClick={() => setDrawer(false)} className="btn-brand w-full">
                APPLY ({filtered.length} items)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add padding at bottom for mobile sticky bar */}
      <div className="h-[56px] lg:hidden" />

      <Footer />
    </>
  );
};

export default Shop;
