import { createContext, useCallback, useContext, useState } from "react";
import { FiCheck, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";

const ToastContext = createContext();
let _id = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((msg, type = "success") => {
    const id = ++_id;
    setToasts((t) => [...t.slice(-3), { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  const dismiss = (id) => setToasts((t) => t.filter((x) => x.id !== id));

  return (
    <ToastContext.Provider value={{ toast: push }}>
      {children}

      {/* Toast stack — top right */}
      <div className="fixed top-[90px] right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id}
            className={`pointer-events-auto flex items-start gap-3 min-w-[260px] max-w-[340px] border px-4 py-3 shadow-lg bg-white text-[13px] font-medium text-[#282c3f] animate-fade-up
              ${t.type === "error" ? "border-l-4 border-l-[#ff3f6c]"
                : t.type === "warn" ? "border-l-4 border-l-[#ff905a]"
                : "border-l-4 border-l-[#14958f]"}`}>
            <span className="mt-0.5 shrink-0">
              {t.type === "error" ? <FiAlertCircle size={15} className="text-[#ff3f6c]" />
                : t.type === "warn" ? <FiInfo size={15} className="text-[#ff905a]" />
                : <FiCheck size={15} className="text-[#14958f]" />}
            </span>
            <span className="flex-1 leading-snug">{t.msg}</span>
            <button onClick={() => dismiss(t.id)} className="shrink-0 text-[#7e818c] hover:text-[#282c3f] transition">
              <FiX size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
