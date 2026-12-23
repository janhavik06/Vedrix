import { Link } from "react-router-dom";
import { Navbar, Footer } from "../../components/layout";
import brand from "../../config/brand";
import { FiHeart, FiStar, FiZap, FiUser } from "react-icons/fi";

/* The four brand values — no fake stats, no invented data */
const VALUES = [
  { icon: <FiStar size={26} />,  title: "Confidence",     desc: "Wear clothes that make you stand tall and feel unstoppable in every room." },
  { icon: <FiHeart size={26} />, title: "Creativity",     desc: "Express who you are through bold, thoughtful design that tells your story." },
  { icon: <FiUser size={26} />,  title: "Individuality",  desc: "No two people are the same. Your style should reflect your unique identity." },
  { icon: <FiZap size={26} />,   title: "Self-Expression",desc: "Fashion is a language. Speak it loudly, honestly, and without apology." },
];

const About = () => (
  <>
    <Navbar />

    <main className="pt-[70px]">

      {/* ── Hero ── */}
      <section className="bg-[#111] text-white px-6 py-20 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#ff3f6c] mb-4">Our Story</p>
        <h1 className="text-[clamp(2.2rem,6vw,4rem)] font-extrabold leading-tight mb-4 max-w-3xl mx-auto">
          {brand.intro}
        </h1>
        <p className="text-[15px] text-white/60 max-w-xl mx-auto leading-relaxed mb-8">
          {brand.positioning}
        </p>
        <Link to="/shop" className="btn-brand inline-flex">SHOP THE COLLECTION</Link>
      </section>

      {/* ── Our Story ── */}
      <section className="bg-white px-6 py-16 max-w-3xl mx-auto">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#7e818c] mb-3">Philosophy</p>
        <h2 className="text-[24px] font-bold text-[#282c3f] mb-5">What We Believe</h2>
        <p className="text-[15px] text-[#7e818c] leading-relaxed mb-5">{brand.philosophy}</p>
        <p className="text-[15px] text-[#7e818c] leading-relaxed">{brand.about}</p>
      </section>

      {/* ── Mission ── */}
      <section className="bg-[#f5f5f6] px-6 py-16">
        <div className="max-w-3xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#7e818c] mb-3">Mission</p>
          <h2 className="text-[24px] font-bold text-[#282c3f] mb-5">Our Mission</h2>
          <p className="text-[15px] text-[#7e818c] leading-relaxed">{brand.mission}</p>
        </div>
      </section>

      {/* ── What We Stand For ── */}
      <section className="bg-white px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#7e818c] mb-3 text-center">Identity</p>
          <h2 className="text-[24px] font-bold text-[#282c3f] mb-3 text-center">What We Stand For</h2>
          <p className="text-[15px] text-[#7e818c] leading-relaxed mb-10 text-center max-w-xl mx-auto">
            {brand.identity}
          </p>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="border border-[#eaeaec] rounded-lg p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#f5f5f6] text-[#ff3f6c] mb-4">
                  {v.icon}
                </div>
                <h3 className="text-[14px] font-bold text-[#282c3f] mb-2">{v.title}</h3>
                <p className="text-[13px] text-[#7e818c] leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Founders ── */}
      <section className="bg-[#f5f5f6] px-6 py-16">
        <div className="max-w-3xl mx-auto">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#7e818c] mb-3 text-center">People</p>
          <h2 className="text-[24px] font-bold text-[#282c3f] mb-10 text-center">Meet the Founders</h2>

          <div className="grid gap-6 sm:grid-cols-2">
            {brand.owners.map((name) => {
              const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase();
              return (
                <div key={name} className="flex items-center gap-4 border border-[#eaeaec] rounded-lg bg-white p-6">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#282c3f] text-[18px] font-bold text-white">
                    {initials}
                  </div>
                  <div>
                    <p className="text-[15px] font-bold text-[#282c3f]">{name}</p>
                    <p className="text-[13px] text-[#7e818c]">Co-Founder</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Signoff ── */}
      <section className="bg-[#111] px-6 py-16 text-center text-white">
        <p className="text-[22px] font-extrabold tracking-widest text-[#ff3f6c]">{brand.signoff}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Link to="/shop" className="btn-brand">SHOP NOW</Link>
        </div>
      </section>

    </main>
    <Footer />
  </>
);

export default About;
