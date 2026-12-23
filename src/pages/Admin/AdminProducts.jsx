import { useEffect, useRef, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { adminAPI } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import {
  FiPlus, FiEdit2, FiTrash2, FiX, FiCheck,
  FiUpload, FiSearch, FiPackage, FiAlertTriangle,
  FiImage, FiToggleLeft, FiToggleRight,
} from "react-icons/fi";

/* ── constants ───────────────────────────────────────────── */
const BADGES = ["", "New", "Best Seller", "Sale", "Limited"];
const SIZES  = ["XS", "S", "M", "L", "XL", "XXL"];

/* ── empty form ──────────────────────────────────────────── */
const emptyForm = () => ({
  name:        "",
  description: "",
  price:       "",
  oldPrice:    "",
  badge:       "",
  categoryId:  "",
  sizes:       [],
  colors:      [],       // [{ name, hex }]
  stocks:      {},       // "size|color" -> stock for that combination
  image:       "",       // main image path
  extraImages: [],       // up to 4 extra image paths
  isActive:    true,
});

/* ── seed form from API product ──────────────────────────── */
const toForm = (p) => ({
  name:        p.name        || "",
  description: p.description || "",
  price:       p.price       ?? "",
  oldPrice:    p.oldPrice    ?? "",
  badge:       p.badge       || "",
  categoryId:  p.categoryId  ?? "",
  sizes:       (() => {
    if (Array.isArray(p.variants) && p.variants.length)
      return [...new Set(p.variants.map((v) => v.size).filter(Boolean))];
    try { return JSON.parse(p.sizes || "[]"); } catch { return []; }
  })(),
  colors:      (() => {
    let names;
    if (Array.isArray(p.variants) && p.variants.length) {
      names = [...new Set(p.variants.map((v) => v.color).filter(Boolean))];
    } else {
      try {
        const raw = JSON.parse(p.colors || "[]");
        names = raw.map((c) => (typeof c === "string" ? c : c?.name)).filter(Boolean);
      } catch { names = []; }
    }
    return names.map((name) => ({ name, hex: "#000000" }));
  })(),
  stocks:      (() => {
    const map = {};
    // Stock lives per size/color combination; products from before the
    // variant migration only have the single cached total left.
    const variants = Array.isArray(p.variants) && p.variants.length
      ? p.variants
      : [{ size: "", color: "", stock: p.stock ?? 0 }];
    for (const v of variants) map[`${v.size || ""}|${v.color || ""}`] = v.stock ?? 0;
    return map;
  })(),
  image:       p.image || "",
  extraImages: (() => { try { return JSON.parse(p.images || "[]"); } catch { return []; } })(),
  isActive:    p.isActive !== false,
});

/* ── build API payload from form ─────────────────────────── */
const toPayload = (f) => {
  const sizeList  = f.sizes.length ? f.sizes : [""];
  const colorList = f.colors.length ? f.colors.map((c) => c.name) : [""];
  const variants  = sizeList.flatMap((size) =>
    colorList.map((color) => ({
      size,
      color,
      stock: parseInt(f.stocks[`${size}|${color}`], 10) || 0,
    }))
  );
  return {
    name:        f.name.trim(),
    description: f.description.trim(),
    price:       parseFloat(f.price),
    oldPrice:    f.oldPrice ? parseFloat(f.oldPrice) : null,
    badge:       f.badge || null,
    categoryId:  parseInt(f.categoryId),
    // The backend derives sizes/colors and the cached stock total from this
    image:       f.image || null,
    images:      JSON.stringify(f.extraImages),
    isActive:    f.isActive,
    variants,
  };
};

/* ── small helper components ─────────────────────────────── */
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 py-10">
    <div className="absolute inset-0 bg-black/50" onClick={onClose} />
    <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h3 className="text-lg font-black text-gray-900">{title}</h3>
        <button onClick={onClose} className="text-gray-400 transition hover:text-black">
          <FiX size={20} />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const ConfirmDelete = ({ name, onConfirm, onCancel }) => (
  <Modal title="Delete Product" onClose={onCancel}>
    <div className="py-4 text-center">
      <FiAlertTriangle size={40} className="mx-auto text-red-500" />
      <p className="mt-4 text-lg font-semibold text-gray-900">Delete "{name}"?</p>
      <p className="mt-2 text-sm text-gray-500">This action cannot be undone.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={onCancel} className="rounded-xl border border-gray-200 px-6 py-2.5 text-sm font-semibold transition hover:border-gray-900">Cancel</button>
        <button onClick={onConfirm} className="rounded-xl bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700">Delete</button>
      </div>
    </div>
  </Modal>
);

/* ── image upload button (single) ────────────────────────── */
const ImageUploadBtn = ({ label, onUploaded, disabled }) => {
  const ref = useRef();
  const [busy, setBusy] = useState(false);

  const handle = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const res = await adminAPI.uploadImage(file);
      onUploaded(res.path);
    } catch (err) {
      alert("Upload failed: " + err.message);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <>
      <button type="button" disabled={disabled || busy}
        onClick={() => ref.current?.click()}
        className="flex items-center gap-2 border-2 border-dashed border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-500 transition hover:border-black hover:text-black disabled:opacity-40">
        {busy ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <FiUpload size={14} />}
        {busy ? "Uploading…" : label}
      </button>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handle} />
    </>
  );
};

/* ── Product Form ─────────────────────────────────────────── */
const ProductForm = ({ initial, categories, onSave, onClose }) => {
  const { toast } = useToast();
  const [form,    setForm]    = useState(initial ? toForm(initial) : emptyForm());
  const [saving,  setSaving]  = useState(false);
  const [errors,  setErrors]  = useState({});

  /* Color being added */
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex,  setNewColorHex]  = useState("#000000");

  const ch = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const toggleSize = (s) =>
    setForm((f) => ({
      ...f,
      sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s],
    }));

  const addColor = () => {
    const name = newColorName.trim();
    if (!name) return;
    if (form.colors.some((c) => c.name.toLowerCase() === name.toLowerCase())) return;
    setForm((f) => ({ ...f, colors: [...f.colors, { name, hex: newColorHex }] }));
    setNewColorName(""); setNewColorHex("#000000");
  };

  const removeColor = (name) =>
    setForm((f) => ({ ...f, colors: f.colors.filter((c) => c.name !== name) }));

  /* ── variant combinations implied by the chosen sizes/colors ── */
  const comboList = () => {
    const sizeList  = form.sizes.length ? form.sizes : [""];
    const colorList = form.colors.length ? form.colors.map((c) => c.name) : [""];
    return sizeList.flatMap((size) => colorList.map((color) => ({ size, color })));
  };

  const setComboStock = (size, color, value) =>
    setForm((f) => ({ ...f, stocks: { ...f.stocks, [`${size}|${color}`]: value } }));

  const setAllStocks = (value) =>
    setForm((f) => {
      const stocks = {};
      for (const { size, color } of comboList()) stocks[`${size}|${color}`] = value;
      return { ...f, stocks };
    });

  const setMainImg = (path) => setForm((f) => ({ ...f, image: path }));

  const addExtraImg = (path) => {
    if (form.extraImages.length >= 4) { toast("Max 4 extra images", "warn"); return; }
    setForm((f) => ({ ...f, extraImages: [...f.extraImages, path] }));
  };

  const removeExtraImg = (i) =>
    setForm((f) => ({ ...f, extraImages: f.extraImages.filter((_, idx) => idx !== i) }));

  /* Validation */
  const combos = comboList();
  const totalStock = combos.reduce(
    (s, { size, color }) => s + (parseInt(form.stocks[`${size}|${color}`], 10) || 0), 0
  );

  const validate = () => {
    const e = {};
    if (!form.name.trim())         e.name = "Name is required";
    if (!form.price || isNaN(parseFloat(form.price))) e.price = "Valid price is required";
    if (!form.categoryId)          e.categoryId = "Category is required";
    const badStock = comboList().some(({ size, color }) => {
      const raw = form.stocks[`${size}|${color}`];
      return raw === undefined || raw === "" || !Number.isInteger(parseInt(raw, 10)) || parseInt(raw, 10) < 0;
    });
    if (badStock) e.stocks = "Enter a stock number (0 or more) for every combination";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) { toast("Please fix the errors below", "error"); return; }
    setSaving(true);
    try {
      const payload = toPayload(form);
      if (initial?.id) {
        await adminAPI.updateProduct(initial.id, payload);
        toast(`"${form.name}" updated`);
      } else {
        await adminAPI.createProduct(payload);
        toast(`"${form.name}" added to catalogue`);
      }
      onSave();
    } catch (err) {
      toast(err.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const field = (label, name, type = "text", placeholder = "", required = false, extraCls = "") => (
    <div>
      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-gray-500">
        {label}{required && " *"}
      </label>
      <input
        name={name} type={type} value={form[name]} onChange={ch(name)}
        placeholder={placeholder}
        className={`w-full border px-4 py-2.5 text-sm outline-none transition focus:border-black ${errors[name] ? "border-red-400 bg-red-50" : "border-gray-200"} ${extraCls}`}
      />
      {errors[name] && <p className="mt-1 text-[10px] text-red-500">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* ── Active toggle ── */}
      <div className="flex items-center justify-between rounded-xl border border-gray-200 px-5 py-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {form.isActive ? "Active — visible in shop" : "Inactive — hidden from shop"}
          </p>
          <p className="text-xs text-gray-400">Toggle to show or hide this product.</p>
        </div>
        <button type="button" onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
          className={`text-3xl transition-colors ${form.isActive ? "text-green-500" : "text-gray-300"}`}>
          {form.isActive ? <FiToggleRight /> : <FiToggleLeft />}
        </button>
      </div>

      {/* ── Main image ── */}
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-500">Main Image</p>
        <div className="flex flex-wrap items-center gap-3">
          {form.image ? (
            <div className="relative">
              <img src={form.image} alt="main" className="h-24 w-24 object-cover border border-gray-200" />
              <button type="button" onClick={() => setForm((f) => ({ ...f, image: "" }))}
                className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-white text-[10px]">
                <FiX size={10} />
              </button>
            </div>
          ) : (
            <div className="flex h-24 w-24 items-center justify-center border-2 border-dashed border-gray-200 text-gray-300">
              <FiImage size={22} />
            </div>
          )}
          <ImageUploadBtn label="Upload main image" onUploaded={setMainImg} disabled={false} />
        </div>
        {/* or paste URL */}
        <input name="image" value={form.image} onChange={ch("image")}
          placeholder="Or paste URL: /images/products/hoodie-1.jpg"
          className="mt-2 w-full border border-gray-200 px-3 py-2 text-xs outline-none focus:border-black" />
      </div>

      {/* ── Extra images ── */}
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-500">
          Extra Images <span className="font-normal normal-case text-gray-400">(up to 4 — shown on product hover & gallery)</span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {form.extraImages.map((src, i) => (
            <div key={i} className="relative">
              <img src={src} alt={`extra-${i}`} className="h-20 w-20 object-cover border border-gray-200" />
              <button type="button" onClick={() => removeExtraImg(i)}
                className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-white">
                <FiX size={10} />
              </button>
            </div>
          ))}
          {form.extraImages.length < 4 && (
            <ImageUploadBtn label="Add image" onUploaded={addExtraImg} disabled={false} />
          )}
        </div>
      </div>

      {/* ── Name + Category ── */}
      <div className="grid gap-4 sm:grid-cols-2">
        {field("Name", "name", "text", "Vedrix Classic Tee", true)}
        <div>
          <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-gray-500">
            Category *
          </label>
          <select name="categoryId" value={form.categoryId} onChange={ch("categoryId")}
            className={`w-full border px-4 py-2.5 text-sm outline-none transition focus:border-black bg-white ${errors.categoryId ? "border-red-400 bg-red-50" : "border-gray-200"}`}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {errors.categoryId && <p className="mt-1 text-[10px] text-red-500">{errors.categoryId}</p>}
        </div>
      </div>

      {/* ── Description ── */}
      <div>
        <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Description</label>
        <textarea name="description" value={form.description} onChange={ch("description")} rows={3}
          className="w-full resize-none border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-black"
          placeholder="400 GSM fleece, oversized fit, ribbed cuffs…" />
      </div>

      {/* ── Price / OldPrice / Badge ── */}
      <div className="grid gap-4 sm:grid-cols-3">
        {field("Price ₹", "price", "number", "1799", true)}
        {field("Old Price ₹", "oldPrice", "number", "2299")}
        <div>
          <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Badge</label>
          <select name="badge" value={form.badge} onChange={ch("badge")}
            className="w-full border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-black">
            {BADGES.map((b) => <option key={b} value={b}>{b || "None"}</option>)}
          </select>
        </div>
      </div>

      {/* ── Sizes ── */}
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-500">Sizes</p>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => {
            const on = form.sizes.includes(s);
            return (
              <button key={s} type="button" onClick={() => toggleSize(s)}
                className={`min-w-[42px] border px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition ${on ? "border-black bg-black text-white" : "border-gray-200 text-gray-500 hover:border-gray-800"}`}>
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Colors ── */}
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-500">Colors</p>

        {/* Added colors */}
        {form.colors.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {form.colors.map((c) => (
              <div key={c.name}
                className="flex items-center gap-2 border border-gray-200 bg-white px-3 py-1.5">
                <span className="h-4 w-4 rounded-full border border-gray-200" style={{ background: c.hex }} />
                <span className="text-xs font-semibold text-gray-800">{c.name}</span>
                <button type="button" onClick={() => removeColor(c.name)}
                  className="text-gray-400 hover:text-black transition">
                  <FiX size={11} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add new color */}
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="mb-1 block text-[9px] text-gray-400 uppercase tracking-wider">Color name</label>
            <input value={newColorName} onChange={(e) => setNewColorName(e.target.value)}
              placeholder="e.g. Forest Green"
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addColor(); } }}
              className="border border-gray-200 px-3 py-2 text-xs outline-none focus:border-black w-36" />
          </div>
          <div>
            <label className="mb-1 block text-[9px] text-gray-400 uppercase tracking-wider">Hex</label>
            <input type="color" value={newColorHex} onChange={(e) => setNewColorHex(e.target.value)}
              className="h-9 w-12 cursor-pointer border border-gray-200 p-0.5" />
          </div>
          <button type="button" onClick={addColor}
            disabled={!newColorName.trim()}
            className="flex items-center gap-1.5 border border-gray-800 bg-gray-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-black disabled:opacity-40">
            <FiPlus size={12} /> Add Color
          </button>
        </div>
      </div>

      {/* ── Stock per size/color combination ── */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
            Stock per combination
          </p>
          {combos.length > 1 && (
            <div className="flex items-center gap-1.5">
              <input
                type="number" min="0" placeholder="All"
                onChange={(e) => e.target.value !== "" && setAllStocks(e.target.value)}
                className="w-20 border border-gray-200 px-2 py-1 text-xs outline-none focus:border-black"
              />
              <span className="text-[10px] text-gray-400">set all</span>
            </div>
          )}
        </div>
        {errors.stocks && <p className="mb-2 text-[10px] text-red-500">{errors.stocks}</p>}

        <div className="max-h-64 space-y-1.5 overflow-y-auto border border-gray-200 p-3">
          {combos.map(({ size, color }) => {
            const key   = `${size}|${color}`;
            const hex   = form.colors.find((c) => c.name === color)?.hex;
            return (
              <div key={key} className="flex items-center gap-3">
                {color && (
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-gray-200"
                    style={{ background: hex || "#000000" }}
                  />
                )}
                <span className="flex-1 text-xs font-semibold text-gray-800">
                  {size || "One size"}
                  {color && <span className="text-gray-400"> / {color}</span>}
                </span>
                <input
                  type="number" min="0"
                  value={form.stocks[key] ?? 0}
                  onChange={(e) => setComboStock(size, color, e.target.value)}
                  className="w-24 border border-gray-200 px-2.5 py-1.5 text-xs outline-none focus:border-black"
                />
              </div>
            );
          })}
        </div>
        <p className="mt-1.5 text-[10px] text-gray-400">
          Total stock {totalStock} — the shop shows this total; each combination sells separately on the product page.
        </p>
      </div>

      {/* ── Submit ── */}
      <div className="flex justify-end gap-3 border-t pt-5">
        <button type="button" onClick={onClose}
          className="border border-gray-200 px-6 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-gray-900">
          Cancel
        </button>
        <button type="submit" disabled={saving}
          className="flex items-center gap-2 bg-black px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c8ff2e] hover:text-black disabled:opacity-60">
          {saving
            ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            : <FiCheck size={15} />
          }
          {saving ? "Saving…" : initial?.id ? "Update Product" : "Add Product"}
        </button>
      </div>
    </form>
  );
};

/* ── Main page ───────────────────────────────────────────── */
const AdminProducts = () => {
  const { toast } = useToast();
  const [products,     setProducts]     = useState([]);
  const [categories,   setCategories]   = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState("");
  const [modal,        setModal]        = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([adminAPI.getProducts({ limit: 100 }), adminAPI.getCategories()])
      .then(([pRes, cRes]) => {
        setProducts(pRes.products || []);
        setCategories(cRes.categories || []);
      })
      .catch((err) => toast(err.message || "Failed to load", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    try {
      await adminAPI.deleteProduct(deleteTarget.id);
      toast(`"${deleteTarget.name}" deleted`);
      load();
    } catch (err) {
      toast(err.message || "Delete failed", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.category?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-black text-gray-900">Products</h2>
            <p className="mt-1 text-sm text-gray-500">{products.length} in catalogue</p>
          </div>
          <button onClick={() => setModal("add")}
            className="flex items-center gap-2 bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#c8ff2e] hover:text-black">
            <FiPlus size={16} /> Add Product
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <FiSearch size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-black" />
        </div>

        {/* Table */}
        <div className="overflow-hidden border border-gray-100 bg-white shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-black border-t-transparent" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <FiPackage size={40} className="text-gray-200" />
              <p className="mt-4 text-lg font-black text-gray-700">
                {search ? "No products match your search" : "No products yet"}
              </p>
              {!search && (
                <>
                  <p className="mt-2 text-sm text-gray-400 max-w-xs">
                    Add your first product to get started. It will appear in your store immediately.
                  </p>
                  <button onClick={() => setModal("add")}
                    className="mt-5 flex items-center gap-2 bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#c8ff2e] hover:text-black">
                    <FiPlus size={15} /> Add First Product
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    {["Product", "Category", "Price", "Stock", "Badge", "Active", "Actions"].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((p) => (
                    <tr key={p.id} className={`transition hover:bg-gray-50 ${!p.isActive ? "opacity-50" : ""}`}>
                      {/* Product */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden border border-gray-100 bg-gray-50">
                            {p.image
                              ? <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                              : <div className="flex h-full w-full items-center justify-center text-gray-300"><FiImage size={18} /></div>
                            }
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 leading-snug">{p.name}</p>
                            <p className="text-xs text-gray-400">ID {p.id}</p>
                          </div>
                        </div>
                      </td>
                      {/* Category */}
                      <td className="px-5 py-4 text-gray-600">{p.category?.name || "—"}</td>
                      {/* Price */}
                      <td className="px-5 py-4">
                        <p className="font-bold text-gray-900">₹{p.price?.toLocaleString("en-IN")}</p>
                        {p.oldPrice && <p className="text-xs text-gray-400 line-through">₹{p.oldPrice?.toLocaleString("en-IN")}</p>}
                      </td>
                      {/* Stock */}
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          p.stock === 0 ? "bg-red-100 text-red-600"
                          : p.stock <= 5 ? "bg-orange-100 text-orange-600"
                          : "bg-green-100 text-green-700"
                        }`}>
                          {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                        </span>
                      </td>
                      {/* Badge */}
                      <td className="px-5 py-4">
                        {p.badge
                          ? <span className="bg-gray-100 px-2.5 py-1 text-[10px] font-semibold text-gray-700">{p.badge}</span>
                          : <span className="text-gray-300">—</span>
                        }
                      </td>
                      {/* Active */}
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${p.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {p.isActive ? "Live" : "Hidden"}
                        </span>
                      </td>
                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setModal(p)}
                            className="flex h-8 w-8 items-center justify-center border border-gray-200 text-gray-500 transition hover:border-black hover:bg-black hover:text-white">
                            <FiEdit2 size={13} />
                          </button>
                          <button onClick={() => setDeleteTarget(p)}
                            className="flex h-8 w-8 items-center justify-center border border-gray-200 text-gray-500 transition hover:border-red-500 hover:text-red-500">
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit modal */}
      {modal && (
        <Modal
          title={modal === "add" ? "Add New Product" : `Edit: ${modal.name}`}
          onClose={() => setModal(null)}
        >
          <ProductForm
            initial={modal === "add" ? null : modal}
            categories={categories}
            onSave={() => { setModal(null); load(); }}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmDelete
          name={deleteTarget.name}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </AdminLayout>
  );
};

export default AdminProducts;
