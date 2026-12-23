import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import bannerImg from "../../../assets/images/banner/banner-model.jpg";
import { productAPI } from "../../../services/api";

const FeaturedBanner = () => {
  const [featured, setFeatured] = useState(null);

  useEffect(() => {
    productAPI.getAll({ sort: "rating", order: "desc", limit: 1 })
      .then((r) => setFeatured(r.products?.[0] || null))
      .catch(() => {});
  }, []);

  return (
    <section className="bg-[#0a0a0a]">
      <div className="grid lg:grid-cols-2 min-h-[520px]">
        {/* Text side */}
        <div className="flex flex-col justify-center px-8 py-16 md:px-16 lg:py-24">
          <p className="text-[9px] font-semibold uppercase tracking-[0.4em] text-[#c8ff2e] mb-4">
            Vedrix Exclusive
          </p>
          <h2 className="font-heading text-[clamp(2.5rem,6vw,5rem)] font-black leading-[0.9] tracking-[-0.03em] text-white">
            DESIGNED
            <br />FOR EVERY
            <br />DAY.
          </h2>
          <p className="mt-6 max-w-xs text-[14px] leading-7 text-white/40">
            Premium 400 GSM+ fabrics, minimal silhouettes, crafted in Bangalore.
          </p>

          {featured && (
            <div className="mt-6 inline-flex items-center gap-3 border border-white/10 px-4 py-3">
              {featured.image && (
                <img src={featured.image} alt={featured.name} className="h-10 w-10 object-cover" />
              )}
              <div>
                <p className="text-[11px] font-bold text-white">{featured.name}</p>
                <p className="text-[10px] text-white/40">₹{featured.price?.toLocaleString("en-IN")}</p>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop"
              className="bg-white px-7 py-3.5 font-heading text-[11px] font-black uppercase tracking-[0.2em] text-[#0a0a0a] transition hover:bg-[#c8ff2e] active:scale-[0.98]">
              Shop Now
            </Link>
            <Link to="/collections"
              className="border border-white/20 px-7 py-3.5 font-heading text-[11px] font-black uppercase tracking-[0.2em] text-white/60 transition hover:border-white/50 hover:text-white active:scale-[0.98]">
              Collections
            </Link>
          </div>
        </div>

        {/* Image side */}
        <div className="hidden lg:block relative overflow-hidden">
          <img src={bannerImg} alt="Vedrix Model" className="absolute inset-0 h-full w-full object-cover object-top" />
        </div>
      </div>
    </section>
  );
};

export default FeaturedBanner;
