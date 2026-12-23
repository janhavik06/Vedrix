import { useEffect, useState } from "react";
import TestimonialCard from "./TestimonialCard";
import { productAPI } from "../../../services/api";

/**
 * Fetches real reviews from the API.
 * Returns [] when there are no reviews — the section hides itself.
 * NO static fallback — if there are no real reviews, the section is not shown.
 */
const useRealReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productAPI.getAll({ limit: 6, sort: "rating", order: "desc" })
      .then(async (res) => {
        const products = res.products || [];
        if (products.length === 0) { setLoading(false); return; }

        const promises = products.slice(0, 4).map((p) =>
          fetch(`http://localhost:5000/api/reviews/${p.id}`)
            .then((r) => r.json())
            .then((d) => (d.reviews || []).slice(0, 1).map((r) => ({ ...r, productName: p.name })))
            .catch(() => [])
        );
        const nested = await Promise.all(promises);
        setReviews(nested.flat().slice(0, 3));
      })
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, []);

  return { reviews, loading };
};

const Testimonials = () => {
  const { reviews, loading } = useRealReviews();

  /* Don't render anything until loaded, then hide if empty */
  if (loading || reviews.length === 0) return null;

  return (
    <section className="bg-[#f5f3ef] py-16 md:py-24">
      <div className="vx-container">
        <div className="mb-10 text-center">
          <p className="text-[9px] font-semibold uppercase tracking-[0.35em] text-[#8a8a8a]">
            Customer Stories
          </p>
          <h2 className="font-heading mt-2 text-4xl font-black tracking-tight text-[#0a0a0a] md:text-5xl">
            What They Say
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((r, i) => (
            <TestimonialCard key={r.id || i} testimonial={r} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
