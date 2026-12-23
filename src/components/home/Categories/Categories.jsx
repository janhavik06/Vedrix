import { Link } from "react-router-dom";
import hoodieImage from "../../../assets/images/hero/hoodie.jpeg";
import trackpantImage from "../../../assets/images/hero/trackpant.jpeg";
import tshirtImage from "../../../assets/images/hero/tshirt.jpeg";

const CATS = [
  { name: "T-Shirts",   to: "/shop?category=T-Shirts",   image: tshirtImage },
  { name: "Hoodies",    to: "/shop?category=Hoodies",    image: hoodieImage },
  { name: "Trackpants", to: "/shop?category=Trackpants", image: trackpantImage },
];

const CategoryRow = () => (
  <section className="bg-[#f5f5f6] py-6">
    <div className="mn-container">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">SHOP BY CATEGORY</h2>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {CATS.map((c) => (
          <Link key={c.name} to={c.to}
            className="group relative overflow-hidden flex flex-col items-center justify-end text-white"
            style={{ aspectRatio: "1/1" }}>
            <img
              src={c.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            {/* Label */}
            <div className="relative z-10 w-full bg-black/50 py-3 text-center group-hover:bg-[#ff3f6c] transition-colors duration-200">
              <p className="text-[13px] font-bold tracking-wide uppercase">{c.name}</p>
              <p className="text-[11px] text-white/70 group-hover:text-white transition mt-0.5">Shop Now →</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default CategoryRow;
