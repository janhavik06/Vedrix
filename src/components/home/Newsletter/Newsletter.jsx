import { useState } from "react";
import brand from "../../../config/brand";

const Newsletter = () => {
  const [email, setEmail]       = useState("");
  const [done,  setDone]        = useState(false);
  const [busy,  setBusy]        = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!email) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); setDone(true); }, 800);
  };

  return (
    <section className="bg-[#282c3f] py-10">
      <div className="mn-container text-center">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#ff3f6c] mb-2">Stay in the loop</p>
        <h2 className="text-[22px] font-bold text-white mb-1">Join the {brand.name} community. Be first to know about new drops.</h2>
        <p className="text-[13px] text-[#9ca3af] mb-5">No spam. Unsubscribe anytime.</p>

        {done ? (
          <p className="text-[15px] font-semibold text-[#14958f]">🎉 You're subscribed! Check your inbox.</p>
        ) : (
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
            <input
              type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 text-[13px] text-[#282c3f] bg-white border border-transparent outline-none focus:border-[#ff3f6c] transition"
            />
            <button type="submit" disabled={busy} className="btn-brand px-7 text-[13px] shrink-0">
              {busy ? "…" : "SUBSCRIBE"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

export default Newsletter;
