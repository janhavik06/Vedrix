import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import heroImg  from "../../../assets/images/hero/hero1.jpg";
import heroImg2 from "../../../assets/images/hero/hero2.jpg";
import brand    from "../../../config/brand";

const SLIDES = [
  {
    img:     heroImg,
    eyebrow: "New Season Drop",
    headline: brand.tagline.toUpperCase(),
    sub:     brand.positioning,
    cta:     { label: "SHOP NOW", to: "/shop" },
  },
  {
    img:     heroImg2,
    eyebrow: "Now Live",
    headline: brand.signoff,
    sub:     brand.about,
    cta:     { label: "EXPLORE", to: "/new-arrivals" },
  },
];

const Hero = () => {
  const [idx,    setIdx]    = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 4500);
    return () => clearInterval(t);
  }, [paused]);

  const prev = () => { setPaused(true); setIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length); };
  const next = () => { setPaused(true); setIdx((i) => (i + 1) % SLIDES.length); };

  const s = SLIDES[idx];

  return (
    <div className="relative overflow-hidden bg-[#282c3f]" style={{ aspectRatio: "16/6" }}>
      {/* Slide images */}
      {SLIDES.map((sl, i) => (
        <img
          key={i}
          src={sl.img}
          alt={sl.headline}
          loading={i === 0 ? "eager" : "lazy"}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-700 ${i === idx ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />

      {/* Content */}
      <div className="relative z-10 mn-container h-full flex flex-col justify-center">
        <p className="text-[12px] font-semibold uppercase tracking-widest text-[#ff3f6c] mb-2">{s.eyebrow}</p>
        <h1 className="text-[clamp(1.8rem,5vw,3.5rem)] font-extrabold text-white leading-tight mb-3 max-w-xl">
          {s.headline}
        </h1>
        <p className="text-[14px] text-white/70 mb-5 max-w-sm">{s.sub}</p>
        <Link to={s.cta.to} className="btn-brand w-fit text-[13px]">{s.cta.label}</Link>
      </div>

      {/* Arrows */}
      <button onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-white hover:bg-white/40 transition">
        <FiChevronLeft size={20} />
      </button>
      <button onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-white hover:bg-white/40 transition">
        <FiChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-1.5">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => { setPaused(true); setIdx(i); }}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === idx ? "w-6 bg-white" : "w-1.5 bg-white/40"}`}
          />
        ))}
      </div>
    </div>
  );
};

export default Hero;
