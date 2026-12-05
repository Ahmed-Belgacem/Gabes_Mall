import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../JS/cartSlice/cartSlice";
import "./Foodcompanypage.css";
import Navbarr from "./Navbarr"; // adjust path if needed

const TYPE_ICONS = {
  fast_food:  { icon: "⚡", label: "Fast Food"  },
  restaurant: { icon: "✦",  label: "Restaurant" },
  patisserie: { icon: "◈",  label: "Patisserie" },
  creperie:   { icon: "◎",  label: "Crêperie"   },
};

const FOOD_STANDARD_TYPES = {
  fast_food:  ["Sandwich", "Makloub", "Tabouna", "Baguette", "Mlawi", "Pizza", "Boisson"],
  restaurant: ["Les Entrees", "Sandwich", "Plats", "Boisson"],
  patisserie: ["Croissants", "Gateau", "Biscuit", "Sales"],
  creperie:   ["Jwajem", "Crep", "Glass"],
};

function SimpleModal({ show, onClose, title, children, footer }) {
  if (!show) return null;
  return (
    <div className="fcp-modal-overlay" onClick={onClose}>
      <div className="fcp-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="fcp-modal-header">
          <h5 className="fcp-modal-title">{title}</h5>
          <button className="fcp-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="fcp-modal-body">{children}</div>
        {footer && <div className="fcp-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange, placeholder, children }) {
  return (
    <div className="fcp-field">
      <label className="fcp-field-label">{label}</label>
      {children || (
        <input className="fcp-field-input" type={type} value={value} onChange={onChange} placeholder={placeholder} />
      )}
    </div>
  );
}

function FoodCompanyPage() {
  const { companyId } = useParams();
  const navigate      = useNavigate();
  const dispatch      = useDispatch();
  const loggedUser    = useSelector((state) => state.user.user);
  const isOwner       = loggedUser?._id === companyId;

  const [company,             setCompany]             = useState(null);
  const [types,               setTypes]               = useState([]);
  const [products,            setProducts]            = useState([]);
  const [selectedType,        setSelectedType]        = useState(null);
  const [loading,             setLoading]             = useState(true);
  const [addedMap,            setAddedMap]            = useState({});
  const [selectedFoodType,    setSelectedFoodType]    = useState(null);
  const [availabilityFilter,  setAvailabilityFilter]  = useState(null);
  const [showAddType,         setShowAddType]         = useState(false);
  const [showEditType,        setShowEditType]        = useState(false);
  const [newTypeName,         setNewTypeName]         = useState("");
  const [editingType,         setEditingType]         = useState(null);
  const [showAddProduct,      setShowAddProduct]      = useState(false);
  const [showEditProduct,     setShowEditProduct]     = useState(false);
  const [editingProduct,      setEditingProduct]      = useState(null);
  const [newProduct,          setNewProduct]          = useState({ product_name: "", price: "", imgFile: null, availability: true });
  const [descModal,           setDescModal]           = useState({ show: false, product: null });
  const [descText,            setDescText]            = useState("");
  const [mounted,             setMounted]             = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    axios.get(`http://localhost:5000/user/${companyId}`)
      .then((res) => {
        setCompany(res.data.user);
        const foodTypes = res.data.user?.company_type ?? [];
        if (foodTypes.length > 0) setSelectedFoodType(foodTypes[0]);
      })
      .catch(console.log);
  }, [companyId]);

  useEffect(() => {
    axios.get(`http://localhost:5000/type/company/${companyId}`)
      .then((res) => { setTypes(res.data.types); setLoading(false); })
      .catch((err) => { console.log(err); setLoading(false); });
  }, [companyId]);

  const visibleTypes = useMemo(() => {
    if (!selectedFoodType || !FOOD_STANDARD_TYPES[selectedFoodType]) return types;
    return types.filter((t) => FOOD_STANDARD_TYPES[selectedFoodType].includes(t.type_name));
  }, [types, selectedFoodType]);

  useEffect(() => {
    if (visibleTypes.length > 0) setSelectedType(visibleTypes[0]);
    else { setSelectedType(null); setProducts([]); }
  }, [selectedFoodType, visibleTypes.length]);

  useEffect(() => {
    if (!company || !selectedType) return;
    axios.get(`http://localhost:5000/product/company/${company.name}/type/${selectedType.type_name}`)
      .then((res) => setProducts(res.data.products))
      .catch(console.log);
  }, [selectedType, company]);

  const companyTypes    = useMemo(() => company?.company_type ?? [], [company]);
  const visibleProducts = useMemo(() => {
    if (availabilityFilter === null) return products;
    return products.filter((p) => p.availability === availabilityFilter);
  }, [products, availabilityFilter]);

  const handleFoodTypeClick = (foodType) => {
    if (selectedFoodType === foodType) return;
    setSelectedFoodType(foodType);
  };

  const handleAddToCart = (product) => {
    if (!loggedUser) return navigate("/login");
    setDescText("");
    setDescModal({ show: true, product });
  };

const [searchQuery,      setSearchQuery]      = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
};

  const confirmAddToCart = () => {
    const product = descModal.product;
    dispatch(addToCart({
      product_id:   product._id,
      product_name: product.product_name,
      price:        product.price,
      img:          product.img,
      quantity:     1,
      color:        null,
      size:         null,
      company_name: product.company_name,
      partner_id:   companyId,
      category:     product.category,
      description:  descText.trim(),
    }));
    setAddedMap((prev) => ({ ...prev, [product._id]: true }));
    setTimeout(() => setAddedMap((prev) => ({ ...prev, [product._id]: false })), 2000);
    setDescModal({ show: false, product: null });
    setDescText("");
  };

  const handleToggleAvailability = (product) => {
    const updated = { ...product, availability: !product.availability };
    axios.put(`http://localhost:5000/product/${product._id}`, updated)
      .then(() => setProducts(products.map((p) => p._id === product._id ? updated : p)))
      .catch(console.log);
  };

  const handleAddType = () => {
    axios.post("http://localhost:5000/type/add", { type_name: newTypeName, name_company: company.name, partner_id: companyId })
      .then((res) => { setTypes([...types, res.data.type]); setNewTypeName(""); setShowAddType(false); })
      .catch(console.log);
  };

  const handleEditType = () => {
    axios.put(`http://localhost:5000/type/${editingType._id}`, { type_name: newTypeName })
      .then(() => {
        setTypes(types.map((t) => t._id === editingType._id ? { ...t, type_name: newTypeName } : t));
        setShowEditType(false); setNewTypeName(""); setEditingType(null);
      })
      .catch(console.log);
  };

  const handleDeleteType = (typeId) => {
    if (!window.confirm("Delete this type and all its products?")) return;
    axios.delete(`http://localhost:5000/type/${typeId}`)
      .then(() => {
        const updated = types.filter((t) => t._id !== typeId);
        setTypes(updated);
        if (selectedType?._id === typeId) {
          const nextVisible = updated.filter((t) =>
            !selectedFoodType || !FOOD_STANDARD_TYPES[selectedFoodType] ||
            FOOD_STANDARD_TYPES[selectedFoodType].includes(t.type_name)
          );
          setSelectedType(nextVisible[0] ?? null);
          setProducts([]);
        }
      })
      .catch(console.log);
  };

  const handleAddProduct = () => {
    const formData = new FormData();
    formData.append("product_name", newProduct.product_name);
    formData.append("price",        newProduct.price);
    formData.append("availability", true);
    formData.append("company_name", company.name);
    formData.append("category",     company.category);
    formData.append("type",         selectedType.type_name);
    if (newProduct.imgFile) formData.append("img", newProduct.imgFile);
    axios.post("http://localhost:5000/product/add", formData)
      .then((res) => {
        setProducts([...products, res.data.product]);
        setNewProduct({ product_name: "", price: "", imgFile: null });
        setShowAddProduct(false);
      })
      .catch(console.log);
  };

  const handleEditProduct = () => {
    const formData = new FormData();
    formData.append("product_name", editingProduct.product_name);
    formData.append("price",        editingProduct.price);
    if (editingProduct.imgFile) formData.append("img", editingProduct.imgFile);
    axios.put(`http://localhost:5000/product/${editingProduct._id}`, formData)
      .then(() => {
        const updatedProduct = {
          ...editingProduct,
          img: editingProduct.imgFile ? URL.createObjectURL(editingProduct.imgFile) : editingProduct.img,
        };
        setProducts(products.map((p) => p._id === editingProduct._id ? updatedProduct : p));
        setShowEditProduct(false);
        setEditingProduct(null);
      })
      .catch(console.log);
  };

  const handleDeleteProduct = (productId) => {
    if (!window.confirm("Delete this product?")) return;
    axios.delete(`http://localhost:5000/product/${productId}`)
      .then(() => setProducts(products.filter((p) => p._id !== productId)))
      .catch(console.log);
  };

  if (loading) {
    return (
      <div className="fcp-loading">
        <div className="fcp-loading-ring" />
        <span>Loading menu…</span>
      </div>
    );
  }

  return (
<div className={`fcp-root ${mounted ? "fcp-root--in" : ""}`}>
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />
      {/* ══ COVER / HERO ══════════════════════════════════════════ */}
      {company && (
        <section className="fcp-cover">
          {/* Background texture */}
          <div className="fcp-cover-noise" aria-hidden="true" />
          <div className="fcp-cover-grain" aria-hidden="true" />

          <div className="fcp-cover-inner">
            {/* Avatar */}
            <div className="fcp-avatar-wrap">
              <img
                src={company.img_company || "https://via.placeholder.com/160"}
                alt={company.name}
                className="fcp-avatar"
              />
              <div className="fcp-avatar-ring" />
            </div>

            {/* Info */}
            <div className="fcp-cover-info">
              <div className="fcp-cover-eyebrow">
                {companyTypes.map((t) => (
                  <span key={t} className="fcp-cover-type-chip">
                    <span className="fcp-cover-type-icon">{TYPE_ICONS[t]?.icon || "✦"}</span>
                    {TYPE_ICONS[t]?.label || t}
                  </span>
                ))}
              </div>
              <h1 className="fcp-cover-name">{company.name}</h1>
              <div className="fcp-cover-meta">
                <span className="fcp-cover-meta-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                  {company.adresse}, {company.city}
                </span>
                <span className="fcp-cover-meta-sep">·</span>
                <span className="fcp-cover-meta-item">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.07 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16z"/>
                  </svg>
                  {company.phone_number}
                </span>
              </div>
            </div>
          </div>

          {/* Decorative bottom arc */}
          <div className="fcp-cover-arc" aria-hidden="true" />
        </section>
      )}

      {/* ══ STICKY MENU RAIL ══════════════════════════════════════ */}
      <div className="fcp-sticky-rail">
        <div className="fcp-rail-inner">

          {/* Food type switcher (only if multiple types) */}
          {companyTypes.length > 1 && (
            <div className="fcp-type-switcher">
              {companyTypes.map((foodType) => (
                <button
                  key={foodType}
                  className={`fcp-type-btn ${selectedFoodType === foodType ? "fcp-type-btn--active" : ""}`}
                  onClick={() => handleFoodTypeClick(foodType)}
                >
                  <span className="fcp-type-btn-icon">{TYPE_ICONS[foodType]?.icon || "✦"}</span>
                  {TYPE_ICONS[foodType]?.label || foodType.replace("_", " ")}
                </button>
              ))}
            </div>
          )}

          {/* Availability filter */}
          <div className="fcp-avail-filter">
            {[
              { val: null,  label: "All" },
              { val: true,  label: "Available" },
              { val: false, label: "Unavailable" },
            ].map(({ val, label }) => (
              <button
                key={label}
                className={`fcp-avail-btn ${availabilityFilter === val ? "fcp-avail-btn--active" : ""}`}
                onClick={() => setAvailabilityFilter(val)}
              >
                {val === true && <span className="fcp-avail-dot fcp-avail-dot--green" />}
                {val === false && <span className="fcp-avail-dot fcp-avail-dot--red" />}
                {label}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* ══ MAIN LAYOUT ════════════════════════════════════════════ */}
      <div className="fcp-body">

        {/* ── SIDEBAR ─────────────────────────────────────────────── */}
        <aside className="fcp-sidebar">
          <div className="fcp-sidebar-heading">
            <span>Menu</span>
            {isOwner && (
              <button className="fcp-sidebar-add-btn" onClick={() => { setNewTypeName(""); setShowAddType(true); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add
              </button>
            )}
          </div>

          <nav className="fcp-sidebar-nav">
            {visibleTypes.length === 0 ? (
              <p className="fcp-sidebar-empty">No categories yet</p>
            ) : (
              visibleTypes.map((type) => {
                const active = selectedType?._id === type._id;
                return (
                  <div
                    key={type._id}
                    className={`fcp-nav-item ${active ? "fcp-nav-item--active" : ""}`}
                    onClick={() => setSelectedType(type)}
                  >
                    <span className="fcp-nav-item-label">{type.type_name}</span>
                    {isOwner && (
                      <div className="fcp-nav-item-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="fcp-nav-action fcp-nav-action--edit"
                          onClick={() => { setEditingType(type); setNewTypeName(type.type_name); setShowEditType(true); }}
                          title="Edit"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                        </button>
                        <button
                          className="fcp-nav-action fcp-nav-action--delete"
                          onClick={() => handleDeleteType(type._id)}
                          title="Delete"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
                            <path d="M9 6V4h6v2"/>
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </nav>
        </aside>

        {/* ── PRODUCTS PANEL ──────────────────────────────────────── */}
        <main className="fcp-products-panel">
          <div className="fcp-products-header">
            <div>
              <h2 className="fcp-products-title">
                {selectedType ? selectedType.type_name : "Select a category"}
              </h2>
              <p className="fcp-products-count">
                {visibleProducts.length} item{visibleProducts.length !== 1 ? "s" : ""}
              </p>
            </div>
            {isOwner && selectedType && (
              <button
                className="fcp-add-item-btn"
                onClick={() => {
                  setNewProduct({ product_name: "", price: "", imgFile: null, availability: true });
                  setShowAddProduct(true);
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add Item
              </button>
            )}
          </div>

          {visibleProducts?.length > 0 ? (
            <div className="fcp-products-grid">
              {visibleProducts.map((p, i) => {
                const isAdded = !!addedMap[p._id];
                return (
                  <article
                    key={p._id}
                    className={`fcp-product-card ${!p.availability ? "fcp-product-card--unavailable" : ""}`}
                    style={{ animationDelay: `${Math.min(i * 50, 400)}ms` }}
                  >
                    <div className="fcp-product-img-wrap">
                      <img
                        src={p.img || "https://via.placeholder.com/280x180?text=No+Image"}
                        alt={p.product_name}
                        className="fcp-product-img"
                        loading="lazy"
                      />
                      {!p.availability && (
                        <div className="fcp-product-unavail-overlay">
                          <span>Unavailable</span>
                        </div>
                      )}
                    </div>

                    <div className="fcp-product-body">
                      <div className="fcp-product-info">
                        <h3 className="fcp-product-name">{p.product_name}</h3>
                        <span className="fcp-product-price">{p.price} <span className="fcp-product-currency">TND</span></span>
                      </div>

                      <div className="fcp-product-status">
                        <span className={`fcp-status-dot ${p.availability ? "fcp-status-dot--on" : "fcp-status-dot--off"}`} />
                        {p.availability ? "Available" : "Unavailable"}
                      </div>

                      {isOwner ? (
                        <div className="fcp-product-owner-actions">
                          <button
                            className="fcp-owner-btn fcp-owner-btn--edit"
                            onClick={() => { setEditingProduct(p); setShowEditProduct(true); }}
                          >
                            Edit
                          </button>
                          <button
                            className={`fcp-owner-btn fcp-owner-btn--toggle ${p.availability ? "fcp-owner-btn--toggle-on" : "fcp-owner-btn--toggle-off"}`}
                            onClick={() => handleToggleAvailability(p)}
                          >
                            {p.availability ? "Mark Off" : "Mark On"}
                          </button>
                          <button
                            className="fcp-owner-btn fcp-owner-btn--delete"
                            onClick={() => handleDeleteProduct(p._id)}
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                              <path d="M9 6V4h6v2"/>
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <button
                          className={`fcp-cart-btn ${!p.availability ? "fcp-cart-btn--off" : isAdded ? "fcp-cart-btn--added" : ""}`}
                          onClick={() => handleAddToCart(p)}
                          disabled={!p.availability}
                        >
                          {!p.availability
                            ? "Unavailable"
                            : isAdded
                            ? (
                              <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12"/>
                                </svg>
                                Added
                              </>
                            ) : (
                              <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                                </svg>
                                Add to Cart
                              </>
                            )
                          }
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="fcp-empty">
              <div className="fcp-empty-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 2h1.5a1 1 0 0 1 .98.804l.252 1.446"/><path d="M7.5 7h13.5l-1.68 8.39a2 2 0 0 1-1.97 1.61H9.17a2 2 0 0 1-1.98-1.696L6 7z"/>
                  <circle cx="9" cy="20.5" r="1"/><circle cx="20" cy="20.5" r="1"/>
                </svg>
              </div>
              <p>No items in this category</p>
            </div>
          )}
        </main>
      </div>

      {/* ══ MODALS ════════════════════════════════════════════════ */}
      <SimpleModal show={showAddType} onClose={() => setShowAddType(false)} title="Add Menu Category"
        footer={<>
          <button className="fcp-modal-btn fcp-modal-btn--ghost" onClick={() => setShowAddType(false)}>Cancel</button>
          <button className="fcp-modal-btn fcp-modal-btn--primary" onClick={handleAddType}>Add Category</button>
        </>}>
        <Field label="Category Name" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} placeholder="e.g. Burgers, Desserts…" />
      </SimpleModal>

      <SimpleModal show={showEditType} onClose={() => setShowEditType(false)} title="Edit Category"
        footer={<>
          <button className="fcp-modal-btn fcp-modal-btn--ghost" onClick={() => setShowEditType(false)}>Cancel</button>
          <button className="fcp-modal-btn fcp-modal-btn--primary" onClick={handleEditType}>Save</button>
        </>}>
        <Field label="Category Name" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)} />
      </SimpleModal>

      <SimpleModal show={showAddProduct} onClose={() => setShowAddProduct(false)} title={`Add Item — ${selectedType?.type_name}`}
        footer={<>
          <button className="fcp-modal-btn fcp-modal-btn--ghost" onClick={() => setShowAddProduct(false)}>Cancel</button>
          <button className="fcp-modal-btn fcp-modal-btn--primary" onClick={handleAddProduct}>Add Item</button>
        </>}>
        <Field label="Item Name" value={newProduct.product_name} onChange={(e) => setNewProduct({ ...newProduct, product_name: e.target.value })} placeholder="e.g. Cheeseburger" />
        <Field label="Price (TND)" type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
        <Field label="Item Image">
          <input className="fcp-field-file" type="file" accept="image/*" onChange={(e) => setNewProduct({ ...newProduct, imgFile: e.target.files[0] })} />
          {newProduct.imgFile && (
            <img src={URL.createObjectURL(newProduct.imgFile)} alt="preview" className="fcp-field-preview" />
          )}
        </Field>
      </SimpleModal>

      <SimpleModal show={showEditProduct} onClose={() => setShowEditProduct(false)} title="Edit Item"
        footer={<>
          <button className="fcp-modal-btn fcp-modal-btn--ghost" onClick={() => setShowEditProduct(false)}>Cancel</button>
          <button className="fcp-modal-btn fcp-modal-btn--primary" onClick={handleEditProduct}>Save Changes</button>
        </>}>
        <Field label="Item Name" value={editingProduct?.product_name || ""} onChange={(e) => setEditingProduct({ ...editingProduct, product_name: e.target.value })} />
        <Field label="Price (TND)" type="number" value={editingProduct?.price || ""} onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })} />
        <Field label="Item Image">
          <input className="fcp-field-file" type="file" accept="image/*" onChange={(e) => setEditingProduct({ ...editingProduct, imgFile: e.target.files[0] })} />
          {(editingProduct?.imgFile || editingProduct?.img) && (
            <img
              src={editingProduct.imgFile ? URL.createObjectURL(editingProduct.imgFile) : editingProduct.img}
              alt="preview"
              className="fcp-field-preview"
            />
          )}
        </Field>
      </SimpleModal>

      {/* Description / Add to Cart modal */}
      <SimpleModal
        show={descModal.show}
        onClose={() => setDescModal({ show: false, product: null })}
        title="Add to Cart"
        footer={<>
          <button className="fcp-modal-btn fcp-modal-btn--ghost" onClick={() => setDescModal({ show: false, product: null })}>
            Cancel
          </button>
          <button className="fcp-modal-btn fcp-modal-btn--primary" onClick={confirmAddToCart}>
            Add to Cart
          </button>
        </>}
      >
        <div className="fcp-desc-preview">
          <img
            src={descModal.product?.img || "https://via.placeholder.com/64"}
            alt={descModal.product?.product_name}
            className="fcp-desc-preview-img"
          />
          <div>
            <div className="fcp-desc-preview-name">{descModal.product?.product_name}</div>
            <div className="fcp-desc-preview-price">{descModal.product?.price} TND</div>
          </div>
        </div>
        <div className="fcp-field">
          <label className="fcp-field-label">
            Special instructions <span className="fcp-field-optional">(optional)</span>
          </label>
          <textarea
            className="fcp-field-textarea"
            value={descText}
            onChange={(e) => setDescText(e.target.value)}
            placeholder="e.g. No onions, extra sauce, well done…"
            rows={3}
          />
        </div>
      </SimpleModal>

      {/* ══ FOOTER ════════════════════════════════════════════════ */}
      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-dot" />
              MyApp
            </Link>
            <p className="footer-brand-desc">
              Your all-in-one delivery platform. Food, electronics, and fashion — delivered fast, reliably, every time.
            </p>
            <div className="footer-socials">
              <a href="#" className="footer-social-btn" aria-label="Instagram">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              <a href="#" className="footer-social-btn" aria-label="Facebook">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              <a href="#" className="footer-social-btn" aria-label="Twitter">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="#" className="footer-social-btn" aria-label="LinkedIn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
            </div>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Explore</div>
            <ul className="footer-col-links">
              <li><a href="/category/Food">Food &amp; Beverages</a></li>
              <li><a href="/category/Electronics">Electronics</a></li>
              <li><a href="/category/Clothes">Fashion &amp; Clothes</a></li>
              <li><a href="/search">All Products</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Company</div>
            <ul className="footer-col-links">
              <li><a href="#">About Us</a></li>
              <li><a href="/partner">Become a Partner</a></li>
              <li><a href="/register-driver">Become a Driver</a></li>
              <li><a href="#">Careers</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <div className="footer-col-title">Support</div>
            <ul className="footer-col-links">
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Track an Order</a></li>
              <li><a href="#">Contact Us</a></li>
              <li><a href="#">Report an Issue</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-legal">© {new Date().getFullYear()} MyApp. All rights reserved.</p>
          <div className="footer-legal-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default FoodCompanyPage;