import { API_URL } from "../config";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import "./Electonicscompanypage.css";
import Navbarr from "./Navbarr"; // adjust path if needed

/* ── constants ── */
const TYPE_META = {
  mobile:          { label: "Mobile & Phones",  svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg> },
  phone:           { label: "Phone",            svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg> },
  laptop:          { label: "Laptops & PCs",    svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg> },
  tv:              { label: "TV & Displays",    svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M7 7V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v2"/><line x1="12" y1="21" x2="12" y2="21.01"/></svg> },
  audio:           { label: "Audio",            svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg> },
  appliances:      { label: "Appliances",       svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="2" y1="9" x2="22" y2="9"/><line x1="9" y1="3" x2="9" y2="9"/></svg> },
  gaming:          { label: "Gaming",           svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="11" r="1" fill="currentColor"/><circle cx="17" cy="13" r="1" fill="currentColor"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.99 7A4 4 0 0 0 5.68 20h12.64a4 4 0 0 0 3.968-4.41l-.99-7A4 4 0 0 0 17.32 5z"/></svg> },
  cameras:         { label: "Cameras",          svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg> },
  tablets:         { label: "Tablets",          svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg> },
  tablet:          { label: "Tablet",           svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg> },
  earphones:       { label: "Earphones",        svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg> },
  headphones:      { label: "Headphones",       svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg> },
  smartwatches:    { label: "Smartwatches",     svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3"/><line x1="12" y1="8" x2="12" y2="12" strokeWidth="2.5"/><line x1="12" y1="12" x2="14" y2="12" strokeWidth="2.5"/></svg> },
  smartwatch:      { label: "Smartwatch",       svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3"/><line x1="12" y1="8" x2="12" y2="12" strokeWidth="2.5"/><line x1="12" y1="12" x2="14" y2="12" strokeWidth="2.5"/></svg> },
  cables:          { label: "Cables",           svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h16M4 15h16"/><path d="M10 3 8 21M14 3l2 18"/></svg> },
  "charge cables": { label: "Charge Cables",    svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 10h10l-2.5 6"/><path d="M12 16v4"/><circle cx="12" cy="21" r="1" fill="currentColor"/></svg> },
  chargers:        { label: "Chargers",         svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 10h10l-2.5 6"/><path d="M12 16v4"/><circle cx="12" cy="21" r="1" fill="currentColor"/></svg> },
  accessories:     { label: "Accessories",      svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg> },
  speakers:        { label: "Speakers",         svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><circle cx="12" cy="14" r="1.5" fill="currentColor"/><line x1="12" y1="6" x2="12" y2="6.01" strokeWidth="3" strokeLinecap="round"/></svg> },
  printers:        { label: "Printers",         svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg> },
  routers:         { label: "Routers",          svg: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="14" width="20" height="6" rx="2"/><path d="M6 14V8M12 14V6M18 14V8"/><circle cx="6" cy="5" r="2" fill="currentColor" stroke="none" opacity=".4"/><circle cx="12" cy="3" r="2" fill="currentColor" stroke="none" opacity=".4"/><circle cx="18" cy="5" r="2" fill="currentColor" stroke="none" opacity=".4"/></svg> },
};

const DETAIL_FIELDS = [
  { key: "brand",       label: "Brand",       placeholder: "e.g. Samsung, Apple, Sony" },
  { key: "model",       label: "Model",       placeholder: "e.g. Galaxy S24, iPhone 15" },
  { key: "ram",         label: "RAM",         placeholder: "e.g. 8GB, 16GB" },
  { key: "storage",     label: "Storage",     placeholder: "e.g. 128GB, 256GB, 1TB" },
  { key: "battery",     label: "Battery",     placeholder: "e.g. 5000mAh" },
  { key: "screen_size", label: "Screen Size", placeholder: "e.g. 6.7 inches" },
  { key: "warranty",    label: "Warranty",    placeholder: "e.g. 1 Year, 2 Years" },
];

const formatType = (type) => {
  const key = type?.toLowerCase();
  return TYPE_META[key]?.label ||
    type.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
};

/* ── SimpleModal ── */
function SimpleModal({ show, onClose, title, children, footer }) {
  if (!show) return null;
  return (
    <div className="ecp2-modal-overlay" onClick={onClose}>
      <div className="ecp2-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="ecp2-modal-header">
          <h5 className="ecp2-modal-title">{title}</h5>
          <button className="ecp2-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="ecp2-modal-body">{children}</div>
        {footer && <div className="ecp2-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

/* ── Field ── */
function Field({ label, type = "text", value, onChange, placeholder, children }) {
  return (
    <div className="ecp2-field">
      <label className="ecp2-field-label">{label}</label>
      {children || (
        <input className="ecp2-field-input" type={type} value={value}
          onChange={onChange} placeholder={placeholder} />
      )}
    </div>
  );
}

/* ── Product Card ── */
function ProductCard({ product, isOwner, onEdit, onDelete }) {
  const navigate = useNavigate();
  const hasAnyStock = product.availability;

  return (
    <article className="ecp2-card">
      <div className="ecp2-card-img-wrap">
        <img
          src={product.img || "https://via.placeholder.com/300x220?text=No+Image"}
          alt={product.product_name}
          className="ecp2-card-img"
          loading="lazy"
        />
        {!hasAnyStock && <div className="ecp2-card-sold-out">Out of Stock</div>}
        <div className="ecp2-card-scan-line" />
        {product.brand && (
          <div className="ecp2-card-brand-badge">{product.brand}</div>
        )}
      </div>

      <div className="ecp2-card-body">
        <h3 className="ecp2-card-name">{product.product_name}</h3>

        {/* Specs row */}
        <div className="ecp2-card-specs">
          {product.ram        && <span className="ecp2-spec-chip"><span className="ecp2-spec-dot" />RAM: {product.ram}</span>}
          {product.storage    && <span className="ecp2-spec-chip"><span className="ecp2-spec-dot" />{product.storage}</span>}
          {product.screen_size&& <span className="ecp2-spec-chip"><span className="ecp2-spec-dot" />{product.screen_size}"</span>}
          {product.battery    && <span className="ecp2-spec-chip"><span className="ecp2-spec-dot" />{product.battery}</span>}
          {product.warranty   && <span className="ecp2-spec-chip"><span className="ecp2-spec-dot" />{product.warranty}</span>}
        </div>

        {/* Owner: stock count */}
        {isOwner && (
          <div className="ecp2-card-stock">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 7H4l1 13h14L20 7z"/><path d="M16 7V5a4 4 0 0 0-8 0v2"/>
            </svg>
            Stock: {product.quantity_stock ?? 0} units
          </div>
        )}

        <div className="ecp2-card-footer">
          <span className="ecp2-card-price">
            {product.price} <span className="ecp2-card-currency">TND</span>
          </span>

          {isOwner ? (
            <div className="ecp2-card-owner-btns">
              <button className="ecp2-owner-btn ecp2-owner-btn--view" onClick={() => navigate(`/product/${product._id}`)}>View</button>
              <button className="ecp2-owner-btn ecp2-owner-btn--edit" onClick={() => onEdit(product)}>Edit</button>
              <button className="ecp2-owner-btn ecp2-owner-btn--del" onClick={() => onDelete(product._id)}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/>
                </svg>
              </button>
            </div>
          ) : (
            <button className="ecp2-view-product-btn" onClick={() => navigate(`/product/${product._id}`)}>
              View Product
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
function ElectronicsCompanyPage() {
  const { companyId } = useParams();
  const navigate      = useNavigate();
  const loggedUser    = useSelector((s) => s.user.user);
  const isOwner       = loggedUser?._id?.toString() === companyId;

  const [company,       setCompany]       = useState(null);
  const [types,         setTypes]         = useState([]);
  const [products,      setProducts]      = useState([]);
  const [selectedType,  setSelectedType]  = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [mounted,       setMounted]       = useState(false);

  const [filterAvail, setFilterAvail] = useState("all");
  const [sortPrice,   setSortPrice]   = useState("none");
  const [filterOpen,  setFilterOpen]  = useState(false);

  const [showAddType,    setShowAddType]    = useState(false);
  const [showEditType,   setShowEditType]   = useState(false);
  const [newTypeName,    setNewTypeName]    = useState("");
  const [editingType,    setEditingType]    = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct,setShowEditProduct]= useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

const [searchQuery,      setSearchQuery]      = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
};


  const emptyProd = {
    product_name: "", price: "", quantity_stock: "", img: "", imgFile: null,
    brand: "", model: "", description: "", ram: "", storage: "",
    battery: "", screen_size: "", warranty: "",
  };
  const [newProduct, setNewProduct] = useState(emptyProd);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  useEffect(() => {
    axios.get(`${API_URL}/user/${companyId}`)
      .then((r) => setCompany(r.data.user)).catch(console.log);
  }, [companyId]);

  useEffect(() => {
    axios.get(`${API_URL}/type/company/${companyId}`)
      .then((r) => { setTypes(r.data.types); if (r.data.types.length > 0) setSelectedType(r.data.types[0]); setLoading(false); })
      .catch((e) => { console.log(e); setLoading(false); });
  }, [companyId]);

  useEffect(() => {
    if (!company || !selectedType) return;
    axios.get(`${API_URL}/product/company/${company.name}/type/${selectedType.type_name}`)
      .then((r) => setProducts(r.data.products)).catch(console.log);
  }, [selectedType, company]);

  const companyTypes = useMemo(() => (company?.company_type ?? []), [company]);

  const activeFilterCount = [filterAvail !== "all", sortPrice !== "none"].filter(Boolean).length;

  const displayed = useMemo(() => {
    let r = [...products];
    if (filterAvail === "instock")  r = r.filter((p) => p.availability);
    if (filterAvail === "outstock") r = r.filter((p) => !p.availability);
    if (sortPrice === "asc")  r.sort((a, b) => a.price - b.price);
    if (sortPrice === "desc") r.sort((a, b) => b.price - a.price);
    return r;
  }, [products, filterAvail, sortPrice]);

  const handleAddType = () => {
    axios.post(`${API_URL}/type/add`, { type_name: newTypeName, name_company: company.name, partner_id: companyId })
      .then((r) => { setTypes([...types, r.data.type]); setNewTypeName(""); setShowAddType(false); }).catch(console.log);
  };
  const handleEditType = () => {
    axios.put(`${API_URL}/type/${editingType._id}`, { type_name: newTypeName })
      .then(() => { setTypes(types.map((t) => t._id === editingType._id ? { ...t, type_name: newTypeName } : t)); setShowEditType(false); setNewTypeName(""); setEditingType(null); }).catch(console.log);
  };
  const handleDeleteType = (id) => {
    if (!window.confirm("Delete this category and all its products?")) return;
    axios.delete(`${API_URL}/type/${id}`).then(() => {
      const u = types.filter((t) => t._id !== id); setTypes(u);
      if (selectedType?._id === id) { setSelectedType(u[0] ?? null); setProducts([]); }
    }).catch(console.log);
  };

  const handleAddProduct = () => {
    const f = new FormData();
    f.append("product_name",    newProduct.product_name);
    f.append("price",           newProduct.price);
    f.append("quantity_stock",  newProduct.quantity_stock);
    f.append("company_name",    company.name);
    f.append("category",        company.category);
    f.append("type",            selectedType.type_name);
    DETAIL_FIELDS.forEach(({ key }) => f.append(key, newProduct[key] || ""));
    f.append("description", newProduct.description || "");
    if (newProduct.imgFile) f.append("img", newProduct.imgFile);
    axios.post(`${API_URL}/product/add`, f)
      .then((r) => { setProducts([...products, r.data.product]); setNewProduct(emptyProd); setShowAddProduct(false); }).catch(console.log);
  };

  const handleEditProduct = () => {
    const f = new FormData();
    f.append("product_name",    editingProduct.product_name);
    f.append("price",           editingProduct.price);
    f.append("quantity_stock",  editingProduct.quantity_stock);
    DETAIL_FIELDS.forEach(({ key }) => f.append(key, editingProduct[key] || ""));
    f.append("description", editingProduct.description || "");
    if (editingProduct.imgFile) f.append("img", editingProduct.imgFile);
    axios.put(`${API_URL}/product/${editingProduct._id}`, f).then(() => {
      const qty = parseInt(editingProduct.quantity_stock) || 0;
      const updated = {
        ...editingProduct,
        availability: qty > 0,
        img: editingProduct.imgFile ? URL.createObjectURL(editingProduct.imgFile) : editingProduct.img,
      };
      setProducts(products.map((p) => p._id === editingProduct._id ? updated : p));
      setShowEditProduct(false); setEditingProduct(null);
    }).catch(console.log);
  };

  const handleDeleteProduct = (id) => {
    if (!window.confirm("Delete this product?")) return;
    axios.delete(`${API_URL}/product/${id}`)
      .then(() => setProducts(products.filter((p) => p._id !== id))).catch(console.log);
  };

  if (loading) return (
    <div className="ecp2-loading">
      <div className="ecp2-loading-ring" />
      <span>Loading store…</span>
    </div>
  );

  return (
<div className={`ecp2-root ${mounted ? "ecp2-root--in" : ""}`}>
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />
      {/* ══ COVER — dark navy/cyan same as el-hero ══ */}
      {company && (
        <section className="ecp2-cover">
          <div className="ecp2-cover-dots"  aria-hidden="true" />
          <div className="ecp2-cover-lines" aria-hidden="true" />
          <div className="ecp2-cover-circuit" aria-hidden="true">
            <svg width="100%" height="100%" viewBox="0 0 800 260" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMaxYMid slice">
              <path d="M580 30 L660 30 L660 100 L700 100" stroke="rgba(0,210,255,0.28)" strokeWidth="1.5" fill="none"/>
              <circle cx="580" cy="30" r="3" fill="rgba(0,210,255,0.55)"/>
              <circle cx="700" cy="100" r="4" fill="rgba(0,210,255,0.38)"/>
              <path d="M630 60 L680 60 L680 130 L730 130" stroke="rgba(0,210,255,0.15)" strokeWidth="1" fill="none"/>
              <path d="M540 140 L540 180 L600 180 L600 220 L660 220" stroke="rgba(0,210,255,0.20)" strokeWidth="1.5" fill="none"/>
              <circle cx="660" cy="220" r="3" fill="rgba(0,210,255,0.35)"/>
              <rect x="696" y="96" width="8" height="8" rx="1" stroke="rgba(0,210,255,0.35)" strokeWidth="1" fill="rgba(0,210,255,0.06)"/>
              <path d="M480 80 L520 80 L520 40 L560 40" stroke="rgba(0,150,255,0.14)" strokeWidth="1" fill="none"/>
              <circle cx="560" cy="40" r="2.5" fill="rgba(0,150,255,0.38)"/>
            </svg>
          </div>

          <div className="ecp2-cover-inner">
            <div className="ecp2-avatar-wrap">
              <img
                src={company.img_company || "https://via.placeholder.com/160"}
                alt={company.name}
                className="ecp2-avatar"
              />
              <div className="ecp2-avatar-ring" />
            </div>

            <div className="ecp2-cover-info">
              <div className="ecp2-cover-eyebrow">
                {companyTypes.map((t) => (
                  <span key={t} className="ecp2-cover-type-chip">
                    <span className="ecp2-cover-type-icon">{TYPE_META[t]?.svg}</span>
                    {formatType(t)}
                  </span>
                ))}
              </div>
              <h1 className="ecp2-cover-name">{company.name}</h1>
              <div className="ecp2-cover-meta">
                <span className="ecp2-cover-meta-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                  {company.adresse}, {company.city}
                </span>
                <span className="ecp2-cover-meta-sep">·</span>
                <span className="ecp2-cover-meta-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.07 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16z"/>
                  </svg>
                  {company.phone_number}
                </span>
              </div>
            </div>
          </div>

          <div className="ecp2-cover-arc" aria-hidden="true" />
        </section>
      )}

      {/* ══ STICKY RAIL — category pills + filter toggle ══ */}
      <div className="ecp2-rail">
        <div className="ecp2-rail-inner">
          {/* Category type pills */}
          <div className="ecp2-type-pills">
            {types.map((type) => (
              <button
                key={type._id}
                className={`ecp2-type-pill ${selectedType?._id === type._id ? "ecp2-type-pill--active" : ""}`}
                onClick={() => setSelectedType(type)}
              >
                {(TYPE_META[type.type_name] || TYPE_META[type.type_name?.toLowerCase()])?.svg && (
  <span className="ecp2-pill-icon">
    {(TYPE_META[type.type_name] || TYPE_META[type.type_name?.toLowerCase()])?.svg}
  </span>
)}
                {type.type_name}
                {isOwner && (
                  <span className="ecp2-pill-actions" onClick={(e) => e.stopPropagation()}>
                    <span className="ecp2-pill-act" onClick={() => { setEditingType(type); setNewTypeName(type.type_name); setShowEditType(true); }}>✏️</span>
                    <span className="ecp2-pill-act" onClick={() => handleDeleteType(type._id)}>🗑️</span>
                  </span>
                )}
              </button>
            ))}
            {isOwner && (
              <button className="ecp2-type-pill ecp2-type-pill--add"
                onClick={() => { setNewTypeName(""); setShowAddType(true); }}>
                + New Category
              </button>
            )}
          </div>

          {/* Filter toggle */}
          <button
            className={`ecp2-filter-toggle ${filterOpen ? "ecp2-filter-toggle--open" : ""}`}
            onClick={() => setFilterOpen(!filterOpen)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
            </svg>
            Filters
            {activeFilterCount > 0 && <span className="ecp2-filter-badge">{activeFilterCount}</span>}
          </button>
        </div>

        {/* ── Filter drawer ── */}
        <div className={`ecp2-filter-drawer ${filterOpen ? "ecp2-filter-drawer--open" : ""}`}>
          <div className="ecp2-filter-drawer-inner">
            {/* Availability */}
            <div className="ecp2-filter-group">
              <div className="ecp2-filter-group-label">Availability</div>
              <div className="ecp2-avail-seg">
                {[["all","All"],["instock","In Stock"],["outstock","Out of Stock"]].map(([v,l]) => (
                  <button key={v} className={`ecp2-seg-btn ${filterAvail === v ? "ecp2-seg-btn--active" : ""}`}
                    onClick={() => setFilterAvail(v)}>{l}</button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="ecp2-filter-group">
              <div className="ecp2-filter-group-label">Sort by Price</div>
              <div className="ecp2-avail-seg">
                {[["none","Default"],["asc","Low → High"],["desc","High → Low"]].map(([v,l]) => (
                  <button key={v} className={`ecp2-seg-btn ${sortPrice === v ? "ecp2-seg-btn--active" : ""}`}
                    onClick={() => setSortPrice(v)}>{l}</button>
                ))}
              </div>
            </div>

            {activeFilterCount > 0 && (
              <button className="ecp2-clear-filters"
                onClick={() => { setFilterAvail("all"); setSortPrice("none"); }}>
                Clear all filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ══ MAIN CONTENT ══ */}
      <main className="ecp2-main">
        <div className="ecp2-main-header">
          <div>
            <h2 className="ecp2-section-title">
              {selectedType ? selectedType.type_name : "Select a category"}
            </h2>
            <p className="ecp2-count">
              {displayed.length} product{displayed.length !== 1 ? "s" : ""}
              {activeFilterCount > 0 ? " (filtered)" : ""}
            </p>
          </div>
          {isOwner && selectedType && (
            <button className="ecp2-add-btn" onClick={() => { setNewProduct(emptyProd); setShowAddProduct(true); }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Product
            </button>
          )}
        </div>

        {displayed.length > 0 ? (
          <div className="ecp2-grid">
            {displayed.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                isOwner={isOwner}
                onEdit={(prod) => { setEditingProduct({ ...prod }); setShowEditProduct(true); }}
                onDelete={handleDeleteProduct}
              />
            ))}
          </div>
        ) : (
          <div className="ecp2-empty">
            <div className="ecp2-empty-icon">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity=".35">
                <rect x="5" y="2" width="14" height="20" rx="2"/>
                <line x1="12" y1="18" x2="12.01" y2="18"/>
              </svg>
            </div>
            <p>No products found{activeFilterCount > 0 ? " for the selected filters" : ""}.</p>
            {activeFilterCount > 0 && (
              <button className="ecp2-empty-reset"
                onClick={() => { setFilterAvail("all"); setSortPrice("none"); }}>
                Reset Filters
              </button>
            )}
          </div>
        )}
      </main>

      {/* ══ FOOTER ══ */}
      <footer className="ecp2-footer">
        <div className="ecp2-footer-top">
          <div className="ecp2-footer-brand">
            <Link to="/" className="ecp2-footer-logo">
              <span className="ecp2-footer-logo-dot" />
              MyApp
            </Link>
            <p className="ecp2-footer-brand-desc">Your all-in-one delivery platform. Food, electronics, and fashion — delivered fast, reliably, every time.</p>
            <div className="ecp2-footer-socials">
              {["Instagram","Facebook","Twitter","LinkedIn"].map((n) => (
                <a key={n} href={n === "Twitter" ? "https://x.com" : n === "LinkedIn" ? "https://www.linkedin.com" : n === "Instagram" ? "https://www.instagram.com" : "https://www.facebook.com"} className="ecp2-footer-social-btn" aria-label={n} target="_blank" rel="noreferrer">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {n === "Instagram" && <><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></>}
                    {n === "Facebook"  && <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>}
                    {n === "Twitter"   && <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
                    {n === "LinkedIn"  && <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></>}
                  </svg>
                </a>
              ))}
            </div>
          </div>
          {[
            ["Explore",  [["Food & Beverages","/category/Food"],["Electronics","/category/Electronics"],["Fashion & Clothes","/category/Clothes"],["All Products","/search"]]],
            ["Company",  [["About Us","/about"],["Become a Partner","/partner"],["Become a Driver","/register-driver"],["Careers","/careers"]]],
            ["Support",  [["Help Center","/help"],["Track an Order","/track"],["Contact Us","/contact"],["Report an Issue","/report"]]],
          ].map(([title, links]) => (
            <div key={title} className="ecp2-footer-col">
              <div className="ecp2-footer-col-title">{title}</div>
              <ul className="ecp2-footer-col-links">
                {links.map(([label, href]) => <li key={label}><a href={href}>{label}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="ecp2-footer-bottom">
          <p className="ecp2-footer-legal">© {new Date().getFullYear()} MyApp. All rights reserved.</p>
          <div className="ecp2-footer-legal-links">
            <a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="/cookies">Cookie Policy</a>
          </div>
        </div>
      </footer>

      {/* ══ MODALS ══ */}
      {/* Add Category */}
      <SimpleModal show={showAddType} onClose={() => setShowAddType(false)} title="Add Category"
        footer={<><button className="ecp2-modal-btn ecp2-modal-btn--ghost" onClick={() => setShowAddType(false)}>Cancel</button><button className="ecp2-modal-btn ecp2-modal-btn--primary" onClick={handleAddType}>Add</button></>}>
        <Field label="Category Name" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} placeholder="e.g. Laptops, Phones..." />
      </SimpleModal>

      {/* Edit Category */}
      <SimpleModal show={showEditType} onClose={() => setShowEditType(false)} title="Edit Category"
        footer={<><button className="ecp2-modal-btn ecp2-modal-btn--ghost" onClick={() => setShowEditType(false)}>Cancel</button><button className="ecp2-modal-btn ecp2-modal-btn--primary" onClick={handleEditType}>Save</button></>}>
        <Field label="Category Name" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} />
      </SimpleModal>

      {/* Add Product */}
      <SimpleModal show={showAddProduct} onClose={() => setShowAddProduct(false)} title={`Add Product — ${selectedType?.type_name || ""}`}
        footer={<><button className="ecp2-modal-btn ecp2-modal-btn--ghost" onClick={() => setShowAddProduct(false)}>Cancel</button><button className="ecp2-modal-btn ecp2-modal-btn--primary" onClick={handleAddProduct}>Add Product</button></>}>
        <div className="ecp2-modal-section-title">Basic Info</div>
        <Field label="Product Name" value={newProduct.product_name} onChange={(e) => setNewProduct({ ...newProduct, product_name: e.target.value })} placeholder="e.g. iPhone 15 Pro" />
        <Field label="Price (TND)" type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
        <Field label="Stock Quantity" type="number" value={newProduct.quantity_stock} onChange={(e) => setNewProduct({ ...newProduct, quantity_stock: e.target.value })} />
        <Field label="Product Image">
          <input type="file" accept="image/*" onChange={(e) => setNewProduct({ ...newProduct, imgFile: e.target.files[0] })} className="ecp2-field-file" />
          {newProduct.imgFile && <img src={URL.createObjectURL(newProduct.imgFile)} alt="preview" className="ecp2-field-preview" />}
        </Field>
        <div className="ecp2-modal-section-title">Tech Specs</div>
        {DETAIL_FIELDS.map(({ key, label, placeholder }) => (
          <Field key={key} label={label} value={newProduct[key]} onChange={(e) => setNewProduct({ ...newProduct, [key]: e.target.value })} placeholder={placeholder} />
        ))}
        <Field label="Description">
          <textarea value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            placeholder="Product description, features, specs..." className="ecp2-field-input ecp2-field-textarea" rows={3} />
        </Field>
      </SimpleModal>

      {/* Edit Product */}
      <SimpleModal show={showEditProduct} onClose={() => setShowEditProduct(false)} title="Edit Product"
        footer={<><button className="ecp2-modal-btn ecp2-modal-btn--ghost" onClick={() => setShowEditProduct(false)}>Cancel</button><button className="ecp2-modal-btn ecp2-modal-btn--primary" onClick={handleEditProduct}>Save Changes</button></>}>
        <div className="ecp2-modal-section-title">Basic Info</div>
        <Field label="Product Name" value={editingProduct?.product_name || ""} onChange={(e) => setEditingProduct({ ...editingProduct, product_name: e.target.value })} />
        <Field label="Price (TND)" type="number" value={editingProduct?.price || ""} onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })} />
        <Field label="Stock Quantity" type="number" value={editingProduct?.quantity_stock || ""} onChange={(e) => setEditingProduct({ ...editingProduct, quantity_stock: e.target.value })} />
        <Field label="Product Image">
          <input type="file" accept="image/*" onChange={(e) => setEditingProduct({ ...editingProduct, imgFile: e.target.files[0] })} className="ecp2-field-file" />
          {(editingProduct?.imgFile || editingProduct?.img) && (
            <img src={editingProduct.imgFile ? URL.createObjectURL(editingProduct.imgFile) : editingProduct.img} alt="preview" className="ecp2-field-preview" />
          )}
        </Field>
        <div className="ecp2-modal-section-title">Tech Specs</div>
        {DETAIL_FIELDS.map(({ key, label, placeholder }) => (
          <Field key={key} label={label} value={editingProduct?.[key] || ""} onChange={(e) => setEditingProduct({ ...editingProduct, [key]: e.target.value })} placeholder={placeholder} />
        ))}
        <Field label="Description">
          <textarea value={editingProduct?.description || ""} onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
            placeholder="Product description, features, specs..." className="ecp2-field-input ecp2-field-textarea" rows={3} />
        </Field>
      </SimpleModal>

    </div>
  );
}

export default ElectronicsCompanyPage;