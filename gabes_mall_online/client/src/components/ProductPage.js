import { API_URL } from "../config";
import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../JS/cartSlice/cartSlice";
import Navbarr from "./Navbarr";
import "./ProductPage.css";

const COLOR_HEX = {
  red: "#e74c3c", blue: "#3498db", green: "#2ecc71", black: "#222222",
  white: "#f5f5f5", yellow: "#f1c40f", pink: "#fd79a8", purple: "#9b59b6",
  orange: "#e67e22", gray: "#95a5a6", brown: "#795548", beige: "#d7ccc8",
  navy: "#1a237e", teal: "#00897b",
};

// ─── Electronics Product Page ─────────────────────────────────────────────────

function ElectronicsProductPage({ product, partner, navigate, dispatch, loggedUser }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const stockQty = parseInt(product.quantity_stock) || 0;
  const maxQty   = stockQty > 0 ? stockQty : 0;
  const inStock  = product.availability && stockQty > 0;

  // Only the partner/owner of this product can see stock numbers
  const isOwner = loggedUser?._id === partner?._id;

  const handleAddToCart = () => {
    if (!loggedUser) return navigate("/login");
    dispatch(addToCart({
      product_id:   product._id,
      product_name: product.product_name,
      price:        product.price,
      img:          product.img,
      quantity,
      color:        null,
      size:         null,
      company_name: product.company_name,
      partner_id:   partner?._id,
      category:     product.category,
    }));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const cartBg = !inStock ? "#1e1e2e" : added ? "#2ecc71" : "#00b894";
  const cartColor = !inStock ? "#444" : "#fff";

  // Build the specs rows — conditionally include electronics details if they exist
  const specRows = [
    { label: "Category",    value: product.category },
    { label: "Type",        value: product.type },
    product.brand       && { label: "Brand",       value: product.brand },
    product.model       && { label: "Model",        value: product.model },
    product.condition   && { label: "Condition",    value: product.condition },
    product.ram         && { label: "RAM",           value: product.ram },
    product.storage     && { label: "Storage",      value: product.storage },
    product.battery     && { label: "Battery",      value: product.battery },
    product.screen_size && { label: "Screen Size",  value: product.screen_size },
    product.warranty    && { label: "Warranty",     value: product.warranty },
    // Stock only visible to owner
    isOwner && { label: "Stock", value: `${stockQty} units` },
    { label: "Availability", value: inStock ? "In Stock" : "Out of Stock" },
    { label: "Sold by",      value: partner?.name || "—" },
  ].filter(Boolean);

  return (
    <div className="elec-page">
      {/* Top bar */}
      <div className="elec-topbar">
        <button onClick={() => navigate(-1)} className="elec-back-btn">← Back</button>
        <span className="elec-breadcrumb">
          {product.category} › {product.type} › {product.product_name}
        </span>
      </div>

      <div className="elec-content">
        <div className="elec-layout">

          {/* LEFT — Image */}
          <div className="elec-image-col">
            <div className="elec-image-wrap">
              <img
                src={product.img || "https://via.placeholder.com/440x380"}
                alt={product.product_name}
              />
            </div>

            {partner && (
              <div className="elec-seller-box">
                <div className="elec-seller-label">Sold by</div>
                <div className="elec-seller-info">
                  {partner.img_company && (
                    <img src={partner.img_company} alt={partner.name} className="elec-seller-img" />
                  )}
                  <div>
                    <div className="elec-seller-name">{partner.name}</div>
                    <div className="elec-seller-city">📍 {partner.city}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT — Details */}
          <div className="elec-details-col">
            <div className="elec-badges">
              <span className="elec-badge-cat">⚡ {product.category}</span>
              <span className="elec-badge-type">{product.type}</span>
              {product.condition && (
                <span className="elec-badge-condition">{product.condition}</span>
              )}
            </div>

            <h1 className="elec-product-title">{product.product_name}</h1>
            {product.brand && product.model && (
              <div className="elec-brand-model">{product.brand} · {product.model}</div>
            )}

            <div className="elec-price">
              {product.price} <span className="elec-price-unit">TND</span>
            </div>

            <div className={`elec-stock-badge ${inStock ? "elec-stock-badge--in" : "elec-stock-badge--out"}`}>
              <span className="elec-stock-icon">{inStock ? "✅" : "❌"}</span>
              <div>
                <div className={`elec-stock-status ${inStock ? "elec-stock-status--in" : "elec-stock-status--out"}`}>
                  {inStock ? "In Stock" : "Out of Stock"}
                </div>
                {/* Stock count is only shown to the owner/partner */}
                {inStock && isOwner && (
                  <div className="elec-stock-qty">{stockQty} unit{stockQty !== 1 ? "s" : ""} available</div>
                )}
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="elec-description">
                <div className="elec-description-title">Description</div>
                <p className="elec-description-text">{product.description}</p>
              </div>
            )}

            {/* Specs table */}
            <div className="elec-specs-table">
              <div className="elec-specs-header">Product Info</div>
              {specRows.map(({ label, value }) => (
                <div key={label} className="elec-spec-row">
                  <span className="elec-spec-label">{label}</span>
                  <span className="elec-spec-value">{value}</span>
                </div>
              ))}
            </div>

            {/* Quantity selector */}
            {inStock && (
              <div className="elec-qty-section">
                <div className="elec-qty-label">Quantity</div>
                <div className="elec-qty-controls">
                  <button
                    className="elec-qty-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    onMouseEnter={(e) => { if (quantity > 1) e.currentTarget.style.borderColor = "#00b894"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#2a2a3e"; }}
                  >−</button>
                  <span className="elec-qty-value">{quantity}</span>
                  <button
                    className="elec-qty-btn"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={quantity >= maxQty}
                    onMouseEnter={(e) => { if (quantity < maxQty) e.currentTarget.style.borderColor = "#00b894"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#2a2a3e"; }}
                  >+</button>
                  {/* Max label: shown to owner with number, shown to non-owner without number */}
                  {isOwner
                    ? <span className="elec-qty-max">/ {maxQty} max</span>
                    : <span className="elec-qty-max">max</span>
                  }
                </div>
              </div>
            )}

            {/* Add to cart */}
            <button
              className="elec-cart-btn"
              onClick={handleAddToCart}
              disabled={!inStock}
              style={{
                backgroundColor: cartBg,
                color: cartColor,
                cursor: inStock ? "pointer" : "not-allowed",
                boxShadow: inStock ? "0 4px 20px rgba(0,184,148,0.3)" : "none",
              }}
            >
              {!inStock ? "Out of Stock" : added ? `✅ ${quantity} Added to Cart!` : "🛒 Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Clothes Product Page ─────────────────────────────────────────────────────

function ClothesProductPage({ product, partner, navigate, dispatch, loggedUser }) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize]             = useState(null);
  const [quantity, setQuantity]                     = useState(1);
  const [added, setAdded]                           = useState(false);

  const activeVariant   = product.colorVariants?.[selectedVariantIdx];
  const displayImg      = activeVariant?.img || product.img || "https://via.placeholder.com/400x400";
  const selectedSizeObj = activeVariant?.sizes?.find((s) => s.size === selectedSize);
  const sizeStock       = selectedSizeObj?.stock ?? 0;
  const maxQty          = sizeStock > 0 ? sizeStock : 1;

  // Only the partner/owner of this product can see stock numbers
  const isOwner = loggedUser?._id === partner?._id;

  const handleSizeChange = (size) => { setSelectedSize(size); setQuantity(1); };
  const handleVariantChange = (idx) => { setSelectedVariantIdx(idx); setSelectedSize(null); setQuantity(1); };

  const handleAddToCart = () => {
    if (!loggedUser) return navigate("/login");
    if (product.colorVariants?.length > 0 && !selectedSize) {
      alert("Please select a size");
      return;
    }
    dispatch(addToCart({
      product_id:   product._id,
      product_name: product.product_name,
      price:        product.price,
      img:          activeVariant?.img || product.img,
      quantity,
      color:        activeVariant?.color || null,
      size:         selectedSize || null,
      company_name: product.company_name,
      partner_id:   partner?._id,
      category:     product.category,
    }));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="clothes-page">
      <button onClick={() => navigate(-1)} className="clothes-back-btn">← Back</button>

      <div className="clothes-layout">

        {/* IMAGE */}
        <div className="clothes-image-col">
          <img src={displayImg} alt={product.product_name} className="clothes-main-img" />

          {product.colorVariants?.length > 0 && (
            <div className="clothes-thumbnails">
              {product.colorVariants.map((v, idx) => (
                <div
                  key={v.color}
                  onClick={() => handleVariantChange(idx)}
                  className={`clothes-thumb ${selectedVariantIdx === idx ? "clothes-thumb--active" : "clothes-thumb--inactive"}`}
                >
                  {v.img
                    ? <img src={v.img} alt={v.color} />
                    : <div style={{ width: "100%", height: "100%", backgroundColor: COLOR_HEX[v.color] || "#ccc" }} />
                  }
                </div>
              ))}
            </div>
          )}
        </div>

        {/* DETAILS */}
        <div className="clothes-details-col">
          <div className="clothes-meta">{product.category} • {product.type}</div>
          <h2 className="clothes-product-title">{product.product_name}</h2>
          <div className="clothes-price">{product.price} TND</div>

          {product.colorVariants?.length > 0 && (
            <div className="clothes-color-section">
              <div className="clothes-section-label">
                Color: <span style={{ color: "#6c5ce7", textTransform: "capitalize" }}>{activeVariant?.color}</span>
              </div>
              <div className="clothes-color-swatches">
                {product.colorVariants.map((v, idx) => (
                  <div
                    key={v.color}
                    onClick={() => handleVariantChange(idx)}
                    title={v.color}
                    className={`clothes-color-swatch ${selectedVariantIdx === idx ? "clothes-color-swatch--active" : "clothes-color-swatch--inactive"}`}
                    style={{ backgroundColor: COLOR_HEX[v.color] || v.color }}
                  />
                ))}
              </div>
            </div>
          )}

          {activeVariant?.sizes?.length > 0 && (
            <div className="clothes-size-section">
              <div className="clothes-section-label">Size:</div>
              <div className="clothes-sizes">
                {activeVariant.sizes.map((s) => {
                  const outOfStock = s.stock === 0;
                  const isSelected = selectedSize === s.size;
                  return (
                    <div
                      key={s.size}
                      onClick={() => !outOfStock && handleSizeChange(s.size)}
                      className="clothes-size-chip"
                      style={{
                        cursor: outOfStock ? "not-allowed" : "pointer",
                        backgroundColor: isSelected ? "#6c5ce7" : outOfStock ? "#f5f5f5" : "#f0eeff",
                        color: isSelected ? "#fff" : outOfStock ? "#ccc" : "#6c5ce7",
                        border: isSelected ? "2px solid #6c5ce7" : "2px solid transparent",
                        textDecoration: outOfStock ? "line-through" : "none",
                        opacity: outOfStock ? 0.6 : 1,
                      }}
                    >
                      {s.size}
                      {/* Stock count per size: only visible to owner/partner */}
                      {isOwner && !outOfStock && (
                        <span style={{ fontSize: "10px", marginLeft: "4px", opacity: 0.7 }}>({s.stock})</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="clothes-qty-section">
            <div className="clothes-section-label">Quantity:</div>
            <div className="clothes-qty-controls">
              <button
                className="clothes-qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >−</button>
              <span className="clothes-qty-value">{quantity}</span>
              <button
                className="clothes-qty-btn"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={!!selectedSize && quantity >= sizeStock}
              >+</button>
              {/* Available count: only visible to owner */}
              {isOwner && selectedSize && sizeStock > 0 && (
                <span className="clothes-qty-avail">{sizeStock} available</span>
              )}
            </div>
          </div>

          <button
            className="clothes-cart-btn"
            onClick={handleAddToCart}
            style={{ backgroundColor: added ? "#2ecc71" : "#6c5ce7" }}
          >
            {added ? `✅ ${quantity} Added to Cart!` : "🛒 Add to Cart"}
          </button>

          {partner && (
            <div className="clothes-seller-box">
              <div className="clothes-seller-label">Sold by</div>
              <div className="clothes-seller-name">{partner.name}</div>
              <div className="clothes-seller-city">📍 {partner.city}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Food Product Page ────────────────────────────────────────────────────────

function FoodProductPage({ product, partner, navigate, dispatch, loggedUser }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const rawStock = product.quantity_stock;
  const hasStockField = rawStock !== undefined && rawStock !== null && rawStock !== "";
  const stockQty = hasStockField ? Number(rawStock) || 0 : 0;
  const inStock = product.availability !== false && (!hasStockField || stockQty > 0);
  const maxQty = hasStockField ? Math.max(1, stockQty) : 99;

  const handleAddToCart = () => {
    if (!loggedUser) return navigate("/login");
    dispatch(addToCart({
      product_id:   product._id,
      product_name: product.product_name,
      price:        product.price,
      img:          product.img,
      quantity,
      color:        null,
      size:         null,
      company_name: product.company_name,
      partner_id:   partner?._id,
      category:     product.category,
    }));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="food-product-page">
      <div className="food-product-topbar">
        <button onClick={() => navigate(-1)} className="food-product-back">← Back</button>
        <span className="food-product-breadcrumb">
          {product.category} › {product.type || "Menu"} › {product.product_name}
        </span>
      </div>

      <div className="food-product-content">
        <div className="food-product-layout">
          <div className="food-product-media">
            <img
              src={product.img || "https://via.placeholder.com/520x420?text=Food"}
              alt={product.product_name}
            />
            {!inStock && <span className="food-product-soldout">Currently unavailable</span>}
          </div>

          <div className="food-product-details">
            <span className="food-product-eyebrow">{product.type || "Fresh from the kitchen"}</span>
            <h1>{product.product_name}</h1>

            {partner && (
              <Link to={`/company/${partner._id}`} className="food-product-store">
                Sold by <strong>{partner.name}</strong>
                {partner.city ? ` · ${partner.city}` : ""}
              </Link>
            )}

            <div className="food-product-price">
              {product.price} <span>TND</span>
            </div>

            {product.description && (
              <p className="food-product-desc">{product.description}</p>
            )}

            <div className="food-product-info">
              <div><span>Category</span><strong>{product.category || "—"}</strong></div>
              <div><span>Type</span><strong>{product.type || "—"}</strong></div>
              <div><span>Availability</span><strong className={inStock ? "food-instock" : "food-outstock"}>{inStock ? "Available now" : "Unavailable"}</strong></div>
              <div><span>Sold by</span><strong>{partner?.name || product.company_name || "—"}</strong></div>
            </div>

            {inStock && (
              <div className="food-product-qty">
                <span>Quantity</span>
                <div className="food-product-qty-controls">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1}>−</button>
                  <strong>{quantity}</strong>
                  <button onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} disabled={quantity >= maxQty}>+</button>
                </div>
              </div>
            )}

            <button
              className={`food-product-cart${!inStock ? " food-product-cart--disabled" : ""}${added ? " food-product-cart--added" : ""}`}
              onClick={handleAddToCart}
              disabled={!inStock}
            >
              {!inStock ? "Out of stock" : added ? `✓ ${quantity} added to cart` : "Add to cart"}
            </button>

            {!loggedUser && inStock && (
              <p className="food-product-signin">You’ll be asked to sign in before adding this item.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Root ProductPage ─────────────────────────────────────────────────────────

function ProductPage() {
  const { productId } = useParams();
  const navigate      = useNavigate();
  const dispatch      = useDispatch();
  const loggedUser    = useSelector((state) => state.user.user);

  const [product, setProduct] = useState(null);
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setLoadError("");
    setProduct(null);

    axios.get(`${API_URL}/product/${productId}`)
      .then((res) => {
        if (!alive) return;
        if (!res.data.products) {
          setLoadError("This product could not be found.");
          return;
        }
        setProduct(res.data.products);
      })
      .catch(() => { if (alive) setLoadError("This product could not be found."); })
      .finally(() => { if (alive) setLoading(false); });

    return () => { alive = false; };
  }, [productId]);

  useEffect(() => {
    if (!product) return;
    axios.get(`${API_URL}/user/company/${product.company_name}`)
      .then((res) => setPartner(res.data.user))
      .catch(() => {});
  }, [product]);

  if (loading) {
    return (
      <>
        <Navbarr showScrollSearch />
        <div className="route-state">
          <div className="route-state-spinner" />
          <h2>Loading product…</h2>
        </div>
      </>
    );
  }

  if (loadError || !product) {
    return (
      <>
        <Navbarr showScrollSearch />
        <div className="route-state">
          <div className="route-state-icon">⌖</div>
          <h2>Product not found</h2>
          <p>The product may have been removed or the link is incorrect.</p>
          <div className="route-state-actions">
            <Link to="/search" className="route-state-btn route-state-btn--primary">Browse products</Link>
            <Link to="/" className="route-state-btn">Back to home</Link>
          </div>
        </div>
      </>
    );
  }

  const category = String(product.category || "").trim().toLowerCase();
  const isElectronics =
    category === "electronics" ||
    category === "mobile" ||
    category === "electromenager";
  const isFood = category === "food" || category === "food & beverages";

  const sharedProps = { product, partner, navigate, dispatch, loggedUser };

  return (
    <>
      <Navbarr showScrollSearch />
      {isElectronics
        ? <ElectronicsProductPage {...sharedProps} />
        : isFood
          ? <FoodProductPage {...sharedProps} />
          : <ClothesProductPage {...sharedProps} />}
    </>
  );
}

export default ProductPage;