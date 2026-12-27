import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../../shop/ProductCard/ProductCard";
import { productAPI } from "../../../services/api";

const norm = (p) => ({ ...p, category: p.category?.name || p.category || "" });

const NewArrivals = () => {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    productAPI.getAll({ limit: 10, sort: "createdAt", order: "desc" })
      .then((r) => setProducts((r.products || []).map(norm)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (!loading && products.length === 0) return null;

  return (
    <section className="bg-white py-6 border-b border-[#eaeaec]">
      <div className="mn-container">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">NEW ARRIVALS</h2>
          <Link to="/new-arrivals" className="text-[13px] font-semibold text-[#ff3f6c] hover:underline">
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-[#f5f5f6]" style={{ aspectRatio: "3/4" }} />
                <div className="p-2 space-y-2">
                  <div className="h-3 bg-[#eaeaec] rounded w-3/4" />
                  <div className="h-3 bg-[#eaeaec] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {products.slice(0, 10).map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 2} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default NewArrivals;
