import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../JS/cartSlice/cartSlice";
import "./Clothescompanypage.css";
import Navbarr from "./Navbarr"; // adjust path if needed

/* ── constants ── */
const COLOR_OPTIONS = [
  { name: "red",    hex: "#e74c3c" }, { name: "blue",   hex: "#3498db" },
  { name: "green",  hex: "#2ecc71" }, { name: "black",  hex: "#222222" },
  { name: "white",  hex: "#f5f5f5" }, { name: "yellow", hex: "#f1c40f" },
  { name: "pink",   hex: "#fd79a8" }, { name: "purple", hex: "#9b59b6" },
  { name: "orange", hex: "#e67e22" }, { name: "gray",   hex: "#95a5a6" },
  { name: "brown",  hex: "#795548" }, { name: "beige",  hex: "#d7ccc8" },
  { name: "navy",   hex: "#1a237e" }, { name: "teal",   hex: "#00897b" },
];
const COLOR_HEX   = Object.fromEntries(COLOR_OPTIONS.map((c) => [c.name, c.hex]));
const ALL_SIZES   = ["XS", "S", "M", "L", "XL", "XXL"];
const SHOE_SIZES  = Array.from({ length: 26 }, (_, i) => String(i + 20));
const GENDER_ICONS = { male: "♂", female: "♀", boy: "♂", girl: "♀" };
const GENDER_LABELS = { male: "Men", female: "Women", boy: "Boys", girl: "Girls" };

const STANDARD_TYPES = {
  male:   ["Pants", "Tshirt", "Shoes", "Short", "Jacket", "Chemise"],
  female: ["Shoes", "Pants", "Robe", "Tshirt", "Jacket", "Chemise"],
  boy:    ["Pants", "Tshirt", "Shoes", "Short", "Jacket", "Chemise"],
  girl:   ["Robe", "Pants", "Shoes", "Jacket", "Tshirt", "Chemise"],
};

const TYPE_SVG = {
  Pants: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 3h16l-2 11-4 1v6H10v-6l-4-1L4 3z"/>
    </svg>
  ),
  Tshirt: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>
    </svg>
  ),
  Shoes: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 18h20v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-2z"/>
      <path d="M2 18l3-9h5l2 4 4-7h3l3 12"/>
    </svg>
  ),
  Short: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 3h16l-1 8H5L4 3z"/>
      <path d="M5 11l-1 7h5l3-4 3 4h5l-1-7"/>
    </svg>
  ),
  Jacket: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>
      <line x1="12" y1="2" x2="12" y2="10"/>
    </svg>
  ),
  Chemise: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>
      <line x1="12" y1="10" x2="12" y2="20"/>
      <line x1="10" y1="13" x2="14" y2="13"/>
    </svg>
  ),
  Robe: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a5 5 0 1 1 0 10A5 5 0 0 1 12 2z"/>
      <path d="M5.5 14.5S4 17 4 22h16c0-5-1.5-7.5-1.5-7.5"/>
      <path d="M9 14.5c0 3 1.5 5 3 7.5 1.5-2.5 3-4.5 3-7.5"/>
    </svg>
  ),
};

const getSizesForType = (n) => n?.toLowerCase() === "shoes" ? SHOE_SIZES : ALL_SIZES;

/* ── simple helpers ── */
function SimpleModal({ show, onClose, title, children, footer }) {
  if (!show) return null;
  return (
    <div className="ccp2-modal-overlay" onClick={onClose}>
      <div className="ccp2-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="ccp2-modal-header">
          <h5 className="ccp2-modal-title">{title}</h5>
          <button className="ccp2-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ccp2-modal-body">{children}</div>
        {footer && <div className="ccp2-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange, placeholder, children }) {
  return (
    <div className="ccp2-field">
      <label className="ccp2-field-label">{label}</label>
      {children || (
        <input className="ccp2-field-input" type={type} value={value}
          onChange={onChange} placeholder={placeholder} />
      )}
    </div>
  );
}

function GenderSelect({ value, onChange, companyTypes }) {
  const allowed = companyTypes ?? [];
  return (
    <Field label="Gender">
      <select value={value} onChange={(e) => onChange(e.target.value)} className="ccp2-field-input">
        <option value="">Select gender</option>
        {(allowed.length === 0 || allowed.includes("male"))   && <option value="male">Men</option>}
        {(allowed.length === 0 || allowed.includes("female")) && <option value="female">Women</option>}
        {(allowed.length === 0 || allowed.includes("boy"))    && <option value="boy">Boys</option>}
        {(allowed.length === 0 || allowed.includes("girl"))   && <option value="girl">Girls</option>}
      </select>
    </Field>
  );
}

/* ── Color Variant Builder ── */
function ColorVariantBuilder({ variants, onChange, typeName }) {
  const [activeColor, setActiveColor] = useState(variants[0]?.color || null);
  const SIZES = getSizesForType(typeName);
  const usedColors = variants.map((v) => v.color);
  const activeVariant = variants.find((v) => v.color === activeColor) || null;

  const selectColor = (colorName) => {
    if (usedColors.includes(colorName)) { setActiveColor(colorName); return; }
    const updated = [...variants, { color: colorName, img: "", imgFile: null, sizes: [] }];
    onChange(updated); setActiveColor(colorName);
  };
  const removeVariant = (colorName) => {
    const updated = variants.filter((v) => v.color !== colorName);
    onChange(updated);
    if (activeColor === colorName) setActiveColor(updated[0]?.color || null);
  };
  const updateVariant = (field, value) =>
    onChange(variants.map((v) => v.color === activeColor ? { ...v, [field]: value } : v));
  const toggleSize = (s) => {
    if (!activeVariant) return;
    const ex = activeVariant.sizes.find((sz) => sz.size === s);
    updateVariant("sizes", ex
      ? activeVariant.sizes.filter((sz) => sz.size !== s)
      : [...activeVariant.sizes, { size: s, stock: 0 }]);
  };
  const updateStock = (s, val) =>
    updateVariant("sizes", activeVariant.sizes.map((sz) =>
      sz.size === s ? { ...sz, stock: parseInt(val) || 0 } : sz));

  return (
    <div className="ccp2-cvb">
      <label className="ccp2-field-label">Color Variants</label>
      <div className="ccp2-cvb-palette">
        {COLOR_OPTIONS.map((c) => {
          const isUsed = usedColors.includes(c.name);
          const isActive = activeColor === c.name;
          return (
            <div key={c.name} onClick={() => selectColor(c.name)} title={c.name}
              className="ccp2-cvb-dot"
              style={{
                background: c.hex,
                border: isActive ? "3px solid #1a2744" : isUsed ? "3px solid #c9a84c" : "2px solid #ddd",
                transform: isActive ? "scale(1.25)" : "scale(1)",
              }}
            />
          );
        })}
      </div>
      {variants.length > 0 && (
        <div className="ccp2-cvb-tags">
          {variants.map((v) => (
            <div key={v.color} onClick={() => setActiveColor(v.color)} className="ccp2-cvb-tag"
              style={{ background: activeColor === v.color ? "#1a2744" : "#eef0f5", color: activeColor === v.color ? "#fff" : "#1a2744" }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: COLOR_HEX[v.color] || v.color, display: "inline-block", border: "1px solid rgba(0,0,0,.2)" }} />
              <span style={{ textTransform: "capitalize" }}>{v.color}</span>
              <span onClick={(e) => { e.stopPropagation(); removeVariant(v.color); }} style={{ opacity: .6, cursor: "pointer", fontSize: 11, marginLeft: 3 }}>✕</span>
            </div>
          ))}
        </div>
      )}
      {activeVariant && (
        <div className="ccp2-cvb-panel">
          <div className="ccp2-cvb-panel-head">
            <span style={{ width: 14, height: 14, borderRadius: "50%", background: COLOR_HEX[activeVariant.color] || "#ccc", display: "inline-block", border: "1px solid rgba(0,0,0,.15)" }} />
            <span style={{ textTransform: "capitalize", fontWeight: 600, fontSize: 13 }}>{activeVariant.color}</span>
          </div>
          <Field label="Image for this color">
            <input type="file" accept="image/*" className="ccp2-field-file"
              onChange={(e) => updateVariant("imgFile", e.target.files[0])} />
            {(activeVariant.imgFile || activeVariant.img) && (
              <img src={activeVariant.imgFile ? URL.createObjectURL(activeVariant.imgFile) : activeVariant.img}
                alt={activeVariant.color} className="ccp2-field-preview" />
            )}
          </Field>
          <Field label={`Sizes ${typeName?.toLowerCase() === "shoes" ? "(EU)" : ""}`}>
            <div className="ccp2-size-chips">
              {SIZES.map((s) => {
                const active = activeVariant.sizes.some((sz) => sz.size === s);
                return (
                  <div key={s} onClick={() => toggleSize(s)} className="ccp2-size-chip"
                    style={{ background: active ? "#1a2744" : "#f0f2f7", color: active ? "#fff" : "#555",
                      border: active ? "2px solid #1a2744" : "2px solid transparent" }}>
                    {s}
                  </div>
                );
              })}
            </div>
          </Field>
          {activeVariant.sizes.length > 0 && (
            <div className="ccp2-stock-list">
              <label className="ccp2-field-label">Stock per size</label>
              {activeVariant.sizes.map((entry) => (
                <div key={entry.size} className="ccp2-stock-row">
                  <span className="ccp2-stock-size">{entry.size}</span>
                  <input type="number" min="0" value={entry.stock}
                    onChange={(e) => updateStock(entry.size, e.target.value)}
                    className="ccp2-stock-input" />
                  <span className="ccp2-stock-lbl">units</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Product Card ── */
function ProductCard({ product, isOwner, onEdit, onDelete, onAddToCart, addedMap }) {
  const navigate = useNavigate();
  const hasVariants = product.colorVariants?.length > 0;
  const [activeIdx, setActiveIdx] = useState(0);
  const activeVariant = hasVariants ? product.colorVariants[activeIdx] : null;
  const displayImg = activeVariant?.img || product.img || "https://via.placeholder.com/300x220?text=No+Image";
  const isAdded = !!addedMap?.[product._id];
  const hasAnyStock = hasVariants
    ? product.colorVariants.some((v) => v.sizes?.some((s) => s.stock > 0))
    : product.availability;

  return (
    <article className="ccp2-card">
      <div className="ccp2-card-img-wrap">
        <img src={displayImg} alt={product.product_name} className="ccp2-card-img" loading="lazy" />
        {!hasAnyStock && <div className="ccp2-card-sold-out">Sold Out</div>}
        {product.gender && (
          <div className="ccp2-card-gender-badge">
            {GENDER_LABELS[product.gender] || product.gender}
          </div>
        )}
      </div>

      <div className="ccp2-card-body">
        <h3 className="ccp2-card-name">{product.product_name}</h3>

        {hasVariants && (
          <div className="ccp2-card-swatches">
            {product.colorVariants.map((v, idx) => (
              <button key={v.color} onClick={() => setActiveIdx(idx)} title={v.color}
                className="ccp2-swatch"
                style={{
                  background: COLOR_HEX[v.color] || v.color,
                  border: activeIdx === idx ? "3px solid #1a2744" : "2px solid rgba(0,0,0,.1)",
                  transform: activeIdx === idx ? "scale(1.2)" : "scale(1)",
                }} />
            ))}
          </div>
        )}

        {activeVariant?.sizes?.length > 0 && (
          <div className="ccp2-card-sizes">
            {activeVariant.sizes.map((s) => (
              <span key={s.size}
                className="ccp2-card-size"
                style={{
                  background: s.stock === 0 ? "#f5f5f5" : "#eef0f6",
                  color: s.stock === 0 ? "#bbb" : "#1a2744",
                  textDecoration: s.stock === 0 ? "line-through" : "none",
                  opacity: s.stock === 0 ? .55 : 1,
                }}>
                {s.size}
              </span>
            ))}
          </div>
        )}

        <div className="ccp2-card-footer">
          <span className="ccp2-card-price">{product.price} <span className="ccp2-card-currency">TND</span></span>

          {isOwner ? (
            <div className="ccp2-card-owner-btns">
              <button className="ccp2-owner-btn ccp2-owner-btn--view" onClick={() => navigate(`/product/${product._id}`)}>View</button>
              <button className="ccp2-owner-btn ccp2-owner-btn--edit" onClick={() => onEdit(product)}>Edit</button>
              <button className="ccp2-owner-btn ccp2-owner-btn--del" onClick={() => onDelete(product._id)}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/>
                </svg>
              </button>
            </div>
          ) : (
            <button
              className="ccp2-view-product-btn"
              onClick={() => navigate(`/product/${product._id}`)}
            >
              View Product
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

/* ══ MAIN PAGE ══ */
function ClothesCompanyPage() {
  const { companyId }  = useParams();
  const navigate       = useNavigate();
  const dispatch       = useDispatch();
  const loggedUser     = useSelector((s) => s.user.user);
  const isOwner        = loggedUser?._id?.toString() === companyId;

  const [company,        setCompany]        = useState(null);
  const [types,          setTypes]          = useState([]);
  const [products,       setProducts]       = useState([]);
  const [selectedType,   setSelectedType]   = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [mounted,        setMounted]        = useState(false);
  const [selectedGender, setSelectedGender] = useState(null);
  const [addedMap,       setAddedMap]       = useState({});

  /* filters */
  const [filterColor, setFilterColor] = useState("all");
  const [filterAvail, setFilterAvail] = useState("all");
  const [sortPrice,   setSortPrice]   = useState("none");
  const [priceRange,  setPriceRange]  = useState([0, 9999]);
  const [filterOpen,  setFilterOpen]  = useState(false);

  /* modals */
  const [showAddType,    setShowAddType]    = useState(false);
  const [showEditType,   setShowEditType]   = useState(false);
  const [newTypeName,    setNewTypeName]    = useState("");
  const [editingType,    setEditingType]    = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct,setShowEditProduct]= useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const emptyProd = { product_name:"", price:"", img:"", imgFile:null, gender:"", colorVariants:[] };
  const [newProduct, setNewProduct] = useState(emptyProd);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  useEffect(() => {
    axios.get(`http://localhost:5000/user/${companyId}`)
      .then((r) => {
        setCompany(r.data.user);
        const g = (r.data.user?.company_type ?? []).filter((t) => t !== "clothes");
        if (g.length > 0) setSelectedGender(g[0]);
      }).catch(console.log);
  }, [companyId]);

  useEffect(() => {
    axios.get(`http://localhost:5000/type/company/${companyId}`)
      .then((r) => { setTypes(r.data.types); setLoading(false); })
      .catch((e) => { console.log(e); setLoading(false); });
  }, [companyId]);

  const uniqueTypes = useMemo(() => {
    const s = new Set(); return types.filter((t) => { if (s.has(t.type_name)) return false; s.add(t.type_name); return true; });
  }, [types]);

  const visibleTypes = useMemo(() => {
    if (!selectedGender || !STANDARD_TYPES[selectedGender]) return uniqueTypes;
    return uniqueTypes.filter((t) => STANDARD_TYPES[selectedGender].includes(t.type_name));
  }, [uniqueTypes, selectedGender]);

  useEffect(() => {
    if (!selectedGender) return;
    const f = STANDARD_TYPES[selectedGender] ? uniqueTypes.filter((t) => STANDARD_TYPES[selectedGender].includes(t.type_name)) : uniqueTypes;
    if (f.length > 0) setSelectedType(f[0]); else { setSelectedType(null); setProducts([]); }
  }, [selectedGender, uniqueTypes]);

  useEffect(() => {
    if (!company || !selectedType) return;
    axios.get(`http://localhost:5000/product/company/${company.name}/type/${selectedType.type_name}`)
      .then((r) => {
        setProducts(r.data.products);
        if (r.data.products.length > 0) {
          const p = r.data.products.map((x) => x.price);
          setPriceRange([Math.min(...p), Math.max(...p)]);
        }
      }).catch(console.log);
  }, [selectedType, company]);




  const [searchQuery,      setSearchQuery]      = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
};




  const companyTypes = useMemo(() => (company?.company_type ?? []).filter((t) => t !== "clothes"), [company]);
  const maxPrice = useMemo(() => products.length ? Math.max(...products.map((p) => p.price)) : 9999, [products]);
  const minPrice = useMemo(() => products.length ? Math.min(...products.map((p) => p.price)) : 0, [products]);
  const availColors = useMemo(() => { const s = new Set(); products.forEach((p) => p.colorVariants?.forEach((v) => s.add(v.color))); return [...s]; }, [products]);

  const displayed = useMemo(() => {
    let r = [...products];
    if (selectedGender) r = r.filter((p) => p.gender === selectedGender);
    if (filterColor !== "all") r = r.filter((p) => p.colorVariants?.some((v) => v.color === filterColor));
    if (filterAvail === "instock")  r = r.filter((p) => p.colorVariants?.length > 0 ? p.colorVariants.some((v) => v.sizes?.some((s) => s.stock > 0)) : p.availability);
    if (filterAvail === "outstock") r = r.filter((p) => p.colorVariants?.length > 0 ? !p.colorVariants.some((v) => v.sizes?.some((s) => s.stock > 0)) : !p.availability);
    r = r.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (sortPrice === "asc")  r.sort((a,b) => a.price - b.price);
    if (sortPrice === "desc") r.sort((a,b) => b.price - a.price);
    return r;
  }, [products, selectedGender, filterColor, filterAvail, sortPrice, priceRange]);

  const activeFilterCount = [filterColor !== "all", filterAvail !== "all", sortPrice !== "none", priceRange[0] > minPrice || priceRange[1] < maxPrice].filter(Boolean).length;

  const handleAddToCart = (product) => {
    if (!loggedUser) return navigate("/login");
    dispatch(addToCart({ product_id: product._id, product_name: product.product_name, price: product.price, img: product.img, quantity: 1, color: null, size: null, company_name: product.company_name, partner_id: companyId, category: product.category, description: "" }));
    setAddedMap((p) => ({ ...p, [product._id]: true }));
    setTimeout(() => setAddedMap((p) => ({ ...p, [product._id]: false })), 2000);
  };

  const handleAddType = () => {
    axios.post("http://localhost:5000/type/add", { type_name: newTypeName, name_company: company.name, partner_id: companyId })
      .then((r) => { setTypes([...types, r.data.type]); setNewTypeName(""); setShowAddType(false); }).catch(console.log);
  };
  const handleEditType = () => {
    axios.put(`http://localhost:5000/type/${editingType._id}`, { type_name: newTypeName })
      .then(() => { setTypes(types.map((t) => t._id === editingType._id ? { ...t, type_name: newTypeName } : t)); setShowEditType(false); setNewTypeName(""); setEditingType(null); }).catch(console.log);
  };
  const handleDeleteType = (id) => {
    if (!window.confirm("Delete this type and all its products?")) return;
    axios.delete(`http://localhost:5000/type/${id}`).then(() => {
      const u = types.filter((t) => t._id !== id); setTypes(u);
      if (selectedType?._id === id) {
        const nv = u.filter((t) => !selectedGender || !STANDARD_TYPES[selectedGender] || STANDARD_TYPES[selectedGender].includes(t.type_name));
        setSelectedType(nv[0] ?? null); setProducts([]);
      }
    }).catch(console.log);
  };
  const handleAddProduct = () => {
    const f = new FormData();
    f.append("product_name", newProduct.product_name); f.append("price", newProduct.price);
    f.append("gender", newProduct.gender); f.append("company_name", company.name);
    f.append("category", company.category); f.append("type", selectedType.type_name);
    const vj = newProduct.colorVariants.map(({ imgFile, ...rest }) => rest);
    f.append("colorVariants", JSON.stringify(vj));
    newProduct.colorVariants.forEach((v, i) => { if (v.imgFile) f.append(`variantImg_${i}`, v.imgFile); });
    if (newProduct.imgFile) f.append("img", newProduct.imgFile);
    axios.post("http://localhost:5000/product/add", f).then((r) => { setProducts([...products, r.data.product]); setNewProduct(emptyProd); setShowAddProduct(false); }).catch(console.log);
  };
  const handleEditProduct = () => {
    const f = new FormData();
    f.append("product_name", editingProduct.product_name); f.append("price", editingProduct.price); f.append("gender", editingProduct.gender);
    const vj = editingProduct.colorVariants.map(({ imgFile, ...rest }) => rest);
    f.append("colorVariants", JSON.stringify(vj));
    editingProduct.colorVariants.forEach((v, i) => { if (v.imgFile) f.append(`variantImg_${i}`, v.imgFile); });
    if (editingProduct.imgFile) f.append("img", editingProduct.imgFile);
    axios.put(`http://localhost:5000/product/${editingProduct._id}`, f).then(() => {
      const uv = editingProduct.colorVariants.map((v) => ({ ...v, img: v.imgFile ? URL.createObjectURL(v.imgFile) : v.img }));
      setProducts(products.map((p) => p._id === editingProduct._id ? { ...editingProduct, colorVariants: uv } : p));
      setShowEditProduct(false); setEditingProduct(null);
    }).catch(console.log);
  };
  const handleDeleteProduct = (id) => {
    if (!window.confirm("Delete this product?")) return;
    axios.delete(`http://localhost:5000/product/${id}`).then(() => setProducts(products.filter((p) => p._id !== id))).catch(console.log);
  };

  if (loading) return (
    <div className="ccp2-loading">
      <div className="ccp2-loading-ring" />
      <span>Curating collections…</span>
    </div>
  );

  return (
<div className={`ccp2-root ${mounted ? "ccp2-root--in" : ""}`}>
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />

      {/* ══ COVER — fcp structure + cl-hero colors ══ */}
      {company && (
        <section className="ccp2-cover">
          <div className="ccp2-cover-noise" aria-hidden="true" />
          <div className="ccp2-cover-lines" aria-hidden="true" />

          <div className="ccp2-cover-inner">
            <div className="ccp2-avatar-wrap">
              <img src={company.img_company || "https://via.placeholder.com/160"} alt={company.name} className="ccp2-avatar" />
              <div className="ccp2-avatar-ring" />
            </div>

            <div className="ccp2-cover-info">
              <div className="ccp2-cover-eyebrow">
                {companyTypes.map((t) => (
                  <span key={t} className="ccp2-cover-type-chip">
                    <span className="ccp2-cover-type-icon">
                      {t === "male" ? "♂" : t === "female" ? "♀" : t === "boy" ? "♂" : "♀"}
                    </span>
                    {GENDER_LABELS[t] || t}
                  </span>
                ))}
              </div>
              <h1 className="ccp2-cover-name">{company.name}</h1>
              <div className="ccp2-cover-meta">
                <span className="ccp2-cover-meta-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                  {company.adresse}, {company.city}
                </span>
                <span className="ccp2-cover-meta-sep">·</span>
                <span className="ccp2-cover-meta-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.07 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16z"/>
                  </svg>
                  {company.phone_number}
                </span>
              </div>
            </div>
          </div>

          <div className="ccp2-cover-arc" aria-hidden="true" />
        </section>
      )}

      {/* ══ STICKY RAIL — gender tabs + filter toggle ══ */}
      <div className="ccp2-rail">
        <div className="ccp2-rail-inner">
          {/* Gender tabs */}
          {companyTypes.length > 0 && (
            <div className="ccp2-gender-tabs">
              {companyTypes.map((g) => (
                <button key={g}
                  className={`ccp2-gender-tab ${selectedGender === g ? "ccp2-gender-tab--active" : ""}`}
                  onClick={() => { setSelectedGender(g); setFilterColor("all"); setFilterAvail("all"); setSortPrice("none"); }}>
                  <span className="ccp2-gender-tab-icon">
                    {g === "male" ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 7H4l1 13h14L20 7z"/><path d="M16 7V5a4 4 0 0 0-8 0v2"/>
                      </svg>
                    ) : g === "female" ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="8" r="5"/><path d="M5.5 14.5S4 17 4 20h16c0-3-1.5-5.5-1.5-5.5"/>
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="7" r="4"/><path d="M8 11l-2.5 8h13L16 11"/>
                      </svg>
                    )}
                  </span>
                  {GENDER_LABELS[g] || g}
                </button>
              ))}
            </div>
          )}

          {/* Type pills (horizontal scroll) */}
          <div className="ccp2-type-pills">
            {visibleTypes.map((type) => (
              <button key={type._id}
                className={`ccp2-type-pill ${selectedType?._id === type._id ? "ccp2-type-pill--active" : ""}`}
                onClick={() => setSelectedType(type)}>
                {TYPE_SVG[type.type_name] && <span className="ccp2-pill-icon">{TYPE_SVG[type.type_name]}</span>}
                {type.type_name}
                {isOwner && (
                  <span className="ccp2-pill-actions" onClick={(e) => e.stopPropagation()}>
                    <span className="ccp2-pill-act" onClick={() => { setEditingType(type); setNewTypeName(type.type_name); setShowEditType(true); }}>✏️</span>
                    <span className="ccp2-pill-act" onClick={() => handleDeleteType(type._id)}>🗑️</span>
                  </span>
                )}
              </button>
            ))}
            {isOwner && (
              <button className="ccp2-type-pill ccp2-type-pill--add"
                onClick={() => { setNewTypeName(""); setShowAddType(true); }}>
                + New Type
              </button>
            )}
          </div>

          {/* Filter button */}
          <button className={`ccp2-filter-toggle ${filterOpen ? "ccp2-filter-toggle--open" : ""}`}
            onClick={() => setFilterOpen(!filterOpen)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
            </svg>
            Filters
            {activeFilterCount > 0 && <span className="ccp2-filter-badge">{activeFilterCount}</span>}
          </button>
        </div>

        {/* ── Filter drawer ── */}
        <div className={`ccp2-filter-drawer ${filterOpen ? "ccp2-filter-drawer--open" : ""}`}>
          <div className="ccp2-filter-drawer-inner">
            {/* Color filter */}
            {availColors.length > 0 && (
              <div className="ccp2-filter-group">
                <div className="ccp2-filter-group-label">Color</div>
                <div className="ccp2-filter-color-row">
                  <button className={`ccp2-color-all ${filterColor === "all" ? "active" : ""}`}
                    onClick={() => setFilterColor("all")}>All</button>
                  {availColors.map((c) => (
                    <button key={c} title={c} onClick={() => setFilterColor(filterColor === c ? "all" : c)}
                      className="ccp2-color-swatch-btn"
                      style={{ background: COLOR_HEX[c] || c, outline: filterColor === c ? "3px solid #1a2744" : "2px solid rgba(0,0,0,.1)", outlineOffset: 2 }} />
                  ))}
                </div>
              </div>
            )}

            {/* Availability */}
            <div className="ccp2-filter-group">
              <div className="ccp2-filter-group-label">Availability</div>
              <div className="ccp2-avail-seg">
                {[["all","All"],["instock","In Stock"],["outstock","Sold Out"]].map(([v,l]) => (
                  <button key={v} className={`ccp2-seg-btn ${filterAvail === v ? "ccp2-seg-btn--active" : ""}`}
                    onClick={() => setFilterAvail(v)}>{l}</button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="ccp2-filter-group">
              <div className="ccp2-filter-group-label">Sort by Price</div>
              <div className="ccp2-avail-seg">
                {[["none","Default"],["asc","Low → High"],["desc","High → Low"]].map(([v,l]) => (
                  <button key={v} className={`ccp2-seg-btn ${sortPrice === v ? "ccp2-seg-btn--active" : ""}`}
                    onClick={() => setSortPrice(v)}>{l}</button>
                ))}
              </div>
            </div>

            {/* Price range */}
            <div className="ccp2-filter-group ccp2-filter-group--price">
              <div className="ccp2-filter-group-label">Price Range</div>
              <div className="ccp2-price-row">
                <span className="ccp2-price-val">{priceRange[0]} TND</span>
                <div className="ccp2-price-sliders">
                  <input type="range" min={minPrice} max={maxPrice} value={priceRange[0]}
                    onChange={(e) => { const v=parseInt(e.target.value); if(v<priceRange[1]) setPriceRange([v,priceRange[1]]); }}
                    className="ccp2-slider" />
                  <input type="range" min={minPrice} max={maxPrice} value={priceRange[1]}
                    onChange={(e) => { const v=parseInt(e.target.value); if(v>priceRange[0]) setPriceRange([priceRange[0],v]); }}
                    className="ccp2-slider" />
                </div>
                <span className="ccp2-price-val">{priceRange[1]} TND</span>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <button className="ccp2-clear-filters"
                onClick={() => { setFilterColor("all"); setFilterAvail("all"); setSortPrice("none"); setPriceRange([minPrice, maxPrice]); }}>
                Clear all filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ══ MAIN CONTENT ══ */}
      <main className="ccp2-main">
        <div className="ccp2-main-header">
          <div>
            <h2 className="ccp2-section-title">
              {selectedType ? selectedType.type_name : "Select a collection"}
              {selectedGender && <span className="ccp2-section-gender"> · {GENDER_LABELS[selectedGender]}</span>}
            </h2>
            <p className="ccp2-count">{displayed.length} item{displayed.length !== 1 ? "s" : ""}{activeFilterCount > 0 ? " (filtered)" : ""}</p>
          </div>
          {isOwner && selectedType && (
            <button className="ccp2-add-btn" onClick={() => { setNewProduct(emptyProd); setShowAddProduct(true); }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Product
            </button>
          )}
        </div>

        {displayed.length > 0 ? (
          <div className="ccp2-grid">
            {displayed.map((p, i) => (
              <ProductCard key={p._id} product={p} isOwner={isOwner}
                onEdit={(prod) => { setEditingProduct({ ...prod }); setShowEditProduct(true); }}
                onDelete={handleDeleteProduct} onAddToCart={handleAddToCart} addedMap={addedMap} />
            ))}
          </div>
        ) : (
          <div className="ccp2-empty">
            <div className="ccp2-empty-icon">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity=".35">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </div>
            <p>No items found for the selected filters.</p>
            {activeFilterCount > 0 && (
              <button className="ccp2-empty-reset"
                onClick={() => { setFilterColor("all"); setFilterAvail("all"); setSortPrice("none"); setPriceRange([minPrice,maxPrice]); }}>
                Reset Filters
              </button>
            )}
          </div>
        )}
      </main>

      {/* ══ FOOTER ══ */}
      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-dot" />
              MyApp
            </Link>
            <p className="footer-brand-desc">Your all-in-one delivery platform. Food, electronics, and fashion — delivered fast, reliably, every time.</p>
            <div className="footer-socials">
              {["Instagram","Facebook","X","LinkedIn"].map((n) => (
                <a key={n} href="#" className="footer-social-btn" aria-label={n}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {n === "Instagram" && <><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></>}
                    {n === "Facebook" && <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>}
                    {n === "X" && <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
                    {n === "LinkedIn" && <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></>}
                  </svg>
                </a>
              ))}
            </div>
          </div>
          {[["Explore",[["Food & Beverages","/category/Food"],["Electronics","/category/Electronics"],["Fashion & Clothes","/category/Clothes"],["All Products","/search"]]],
            ["Company",[["About Us","#"],["Become a Partner","/partner"],["Become a Driver","/register-driver"],["Careers","#"]]],
            ["Support",[["Help Center","#"],["Track an Order","#"],["Contact Us","#"],["Report an Issue","#"]]]
          ].map(([title, links]) => (
            <div key={title} className="footer-col">
              <div className="footer-col-title">{title}</div>
              <ul className="footer-col-links">
                {links.map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <p className="footer-legal">© {new Date().getFullYear()} MyApp. All rights reserved.</p>
          <div className="footer-legal-links">
            <a href="#">Privacy Policy</a><a href="#">Terms of Service</a><a href="#">Cookie Policy</a>
          </div>
        </div>
      </footer>

      {/* ══ MODALS ══ */}
      <SimpleModal show={showAddType} onClose={() => setShowAddType(false)} title="Add Collection"
        footer={<><button className="ccp2-modal-btn ccp2-modal-btn--ghost" onClick={() => setShowAddType(false)}>Cancel</button><button className="ccp2-modal-btn ccp2-modal-btn--primary" onClick={handleAddType}>Add</button></>}>
        <Field label="Collection Name" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} placeholder="e.g. Summer 2025" />
      </SimpleModal>

      <SimpleModal show={showEditType} onClose={() => setShowEditType(false)} title="Edit Collection"
        footer={<><button className="ccp2-modal-btn ccp2-modal-btn--ghost" onClick={() => setShowEditType(false)}>Cancel</button><button className="ccp2-modal-btn ccp2-modal-btn--primary" onClick={handleEditType}>Save</button></>}>
        <Field label="Collection Name" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} />
      </SimpleModal>

      <SimpleModal show={showAddProduct} onClose={() => setShowAddProduct(false)} title={`Add Product — ${selectedType?.type_name || ""}`}
        footer={<><button className="ccp2-modal-btn ccp2-modal-btn--ghost" onClick={() => setShowAddProduct(false)}>Cancel</button><button className="ccp2-modal-btn ccp2-modal-btn--primary" onClick={handleAddProduct}>Add Product</button></>}>
        <Field label="Product Name" value={newProduct.product_name} onChange={(e) => setNewProduct({...newProduct,product_name:e.target.value})} placeholder="e.g. Classic Oxford Shirt" />
        <Field label="Price (TND)" type="number" value={newProduct.price} onChange={(e) => setNewProduct({...newProduct,price:e.target.value})} />
        <GenderSelect value={newProduct.gender} onChange={(g) => setNewProduct({...newProduct,gender:g})} companyTypes={companyTypes} />
        <ColorVariantBuilder variants={newProduct.colorVariants} onChange={(cv) => setNewProduct({...newProduct,colorVariants:cv})} typeName={selectedType?.type_name} />
        <Field label="Main Image URL (optional)" value={newProduct.img} onChange={(e) => setNewProduct({...newProduct,img:e.target.value})} placeholder="https://…" />
      </SimpleModal>

      <SimpleModal show={showEditProduct} onClose={() => setShowEditProduct(false)} title="Edit Product"
        footer={<><button className="ccp2-modal-btn ccp2-modal-btn--ghost" onClick={() => setShowEditProduct(false)}>Cancel</button><button className="ccp2-modal-btn ccp2-modal-btn--primary" onClick={handleEditProduct}>Save Changes</button></>}>
        <Field label="Product Name" value={editingProduct?.product_name||""} onChange={(e) => setEditingProduct({...editingProduct,product_name:e.target.value})} />
        <Field label="Price (TND)" type="number" value={editingProduct?.price||""} onChange={(e) => setEditingProduct({...editingProduct,price:e.target.value})} />
        <GenderSelect value={editingProduct?.gender||""} onChange={(g) => setEditingProduct({...editingProduct,gender:g})} companyTypes={companyTypes} />
        <ColorVariantBuilder variants={editingProduct?.colorVariants||[]} onChange={(cv) => setEditingProduct({...editingProduct,colorVariants:cv})} typeName={editingProduct?.type||selectedType?.type_name} />
        <Field label="Main Image URL (optional)" value={editingProduct?.img||""} onChange={(e) => setEditingProduct({...editingProduct,img:e.target.value})} />
      </SimpleModal>
    </div>
  );
}

export default ClothesCompanyPage;