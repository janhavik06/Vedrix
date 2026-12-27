import { Link } from "react-router-dom";
import brand from "../../config/brand";
import "./ClotheslineHero.css";

const Clothespins = ({ gradient }) => (
  <g className="clothesline-pins">
    <path className="clothesline-pin-body" fill={`url(#${gradient})`} d="M94 0h12v34H94zM174 0h12v34h-12z" />
    <path className="clothesline-pin-grain" d="M97 3v27m80-27v27" />
    <path className="clothesline-pin-spring" d="M95 17h10m70 0h10" />
  </g>
);

const TShirt = () => (
  <svg viewBox="0 0 280 360" aria-hidden="true">
    <defs>
      <linearGradient id="tee-fabric" x1="0" x2="1">
        <stop stopColor="#101214" />
        <stop offset=".48" stopColor="#292c2f" />
        <stop offset="1" stopColor="#141618" />
      </linearGradient>
      <linearGradient id="tee-pin" x1="0" x2="1">
        <stop stopColor="#98704b" />
        <stop offset=".5" stopColor="#c79a69" />
        <stop offset="1" stopColor="#89613f" />
      </linearGradient>
    </defs>
    <path className="garment-shape" fill="url(#tee-fabric)" d="M94 36c-16 4-31 13-46 25L20 88l26 34 26-18-3 166q71 20 142 0l-3-166 26 18 26-34-28-27c-15-12-30-21-46-25-7 21-23 34-45 34S101 57 94 36Z" />
    <path className="garment-detail" d="M100 40c7 24 21 38 40 38s33-14 40-38M68 144l-4 93m148-93 4 93" />
    <path className="garment-fold" d="m88 145 13 17-7 65m98-82-13 17 7 65m-51-45 6 47m-28 34q27 8 54 0" />
    <path className="garment-stitch garment-stitch-light" d="M74 264q66 18 132 0M101 43q13 34 39 34t39-34M47 116l19 25m167-25-19 25" />
    <Clothespins gradient="tee-pin" />
  </svg>
);

const Hoodie = () => (
  <svg viewBox="0 0 280 360" aria-hidden="true">
    <defs>
      <linearGradient id="hoodie-fabric" x1="0" x2="1">
        <stop stopColor="#b7bbc0" />
        <stop offset=".48" stopColor="#e0e2e3" />
        <stop offset="1" stopColor="#c2c6c9" />
      </linearGradient>
      <linearGradient id="hoodie-pin" x1="0" x2="1">
        <stop stopColor="#98704b" />
        <stop offset=".5" stopColor="#c79a69" />
        <stop offset="1" stopColor="#89613f" />
      </linearGradient>
    </defs>
    <path className="hood-shape" fill="url(#hoodie-fabric)" d="M94 83c-12-28-8-61 17-69 17-6 41-6 58 0 25 8 29 41 17 69l-18 20h-56L94 83Z" />
    <path className="hood-interior" d="M112 29c2 22 12 35 28 35s26-13 28-35" />
    <path className="garment-shape" fill="url(#hoodie-fabric)" d="M94 36c-16 5-30 13-45 25L20 88l26 35 26-18-3 161q71 21 142 0l-3-161 26 18 26-35-29-27c-15-12-29-20-45-25-8 20-23 32-45 32S102 56 94 36Z" />
    <path className="garment-detail" d="M109 55c8 19 18 28 31 28s23-9 31-28m-42 25-2 46m22-46 2 46" />
    <path className="garment-fold" d="m78 137 13 18-5 55m116-73-13 18 5 55m-89 41q44 13 90 0" />
    <path className="hood-pocket" d="M91 166q49 16 98 0l-8 45q-41 17-82 0l-8-45Z" />
    <path className="garment-stitch garment-stitch-dark" d="M75 261q65 18 130 0M95 48c9 23 25 36 45 36s36-13 45-36M99 173q41 14 82 0" />
    <path className="garment-rib" d="m45 123 24 15m-21-10 19 12m-16-7 14 9m166-19-24 15m21-10-19 12m16-7-14 9M74 252q66 18 132 0m-131 5q65 18 130 0m-129 5q64 18 128 0" />
    <Clothespins gradient="hoodie-pin" />
  </svg>
);

const Trackpant = () => (
  <svg viewBox="0 0 280 360" aria-hidden="true">
    <defs>
      <linearGradient id="pant-fabric" x1="0" x2="1">
        <stop stopColor="#101b2d" />
        <stop offset=".48" stopColor="#213652" />
        <stop offset="1" stopColor="#14243a" />
      </linearGradient>
      <linearGradient id="pant-pin" x1="0" x2="1">
        <stop stopColor="#98704b" />
        <stop offset=".5" stopColor="#c79a69" />
        <stop offset="1" stopColor="#89613f" />
      </linearGradient>
    </defs>
    <path className="garment-shape" fill="url(#pant-fabric)" d="M72 35q68 18 136 0l11 68-14 169q-22 9-46 4l-19-104-19 104q-24 5-46-4L61 103l11-68Z" />
    <path className="pant-waistband" d="M72 35q68 18 136 0l3 21q-71 18-142 0l3-21Z" />
    <path className="garment-detail" d="M75 58q65 17 130 0m-87 6-2 28m38-28 2 28m-26 19v58" />
    <path className="pant-drawstring" d="M133 57v20m14-20v17" />
    <path className="pant-stripe" d="m69 111 11 147m131-147-11 147" />
    <path className="pant-accent" d="m69 111 11 147m131-147-11 147" />
    <path className="garment-fold" d="m97 174 17 13-15 49m84-62-17 13 15 49" />
    <path className="garment-stitch garment-stitch-light" d="M81 263q18 7 39 3m40 0q21 4 39-3M75 54q65 17 130 0" />
    <path className="pant-cuff" d="M80 262q20 9 42 4m36 0q22 5 42-4m-120 11q20 9 42 4m36 0q22 5 42-4" />
    <Clothespins gradient="pant-pin" />
  </svg>
);

const GARMENTS = [
  { name: "T-Shirts", slug: "t-shirts", Component: TShirt },
  { name: "Hoodies", slug: "hoodies", Component: Hoodie },
  { name: "Trackpants", slug: "trackpants", Component: Trackpant },
];

const Garment = ({ item, index }) => {
  const { Component } = item;
  return (
    <div className="clothesline-motion">
      <Link
        to={`/shop?category=${item.slug}`}
        className="clothesline-garment-link"
        aria-label={`Shop ${item.name}`}
        style={{
          "--drop-delay": `${0.35 + index * 0.15}s`,
          "--sway-delay": `${-0.7 - index * 0.8}s`,
          "--sway-duration": `${3.6 + index * 0.45}s`,
        }}
      >
        <span className="clothesline-garment">
          <Component />
        </span>
        <span className="clothesline-tooltip">{item.name}</span>
      </Link>
    </div>
  );
};

const ClotheslineHero = () => (
  <section className="clothesline-hero">
    <div className="clothesline-copy">
      <p className="clothesline-eyebrow">Premium Streetwear</p>
      <h1>{brand.tagline}</h1>
      <p className="clothesline-positioning">{brand.positioning}</p>
      <div className="clothesline-actions">
        <Link to="/shop" className="clothesline-button clothesline-button-primary">Shop Now</Link>
        <Link to="/new-arrivals" className="clothesline-button clothesline-button-secondary">New Arrivals</Link>
      </div>
    </div>

    <svg className="clothesline-rope" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
      <path className="clothesline-rope-shadow" d="M0 0c360 100 1080 100 1440 0" />
      <path className="clothesline-rope-draw" d="M0 0c360 100 1080 100 1440 0" />
      <path className="clothesline-rope-highlight" d="M0 0c360 100 1080 100 1440 0" />
      <path className="clothesline-pole" d="M18 0v32m1404-32v32" />
    </svg>

    <div className="clothesline-track-window">
      {GARMENTS.map((item, index) => (
        <Garment key={item.slug} item={item} index={index} />
      ))}
    </div>
  </section>
);

export default ClotheslineHero;
