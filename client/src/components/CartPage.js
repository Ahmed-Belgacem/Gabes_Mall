
import { useDispatch, useSelector } from "react-redux";
import { removeFromCart, updateQuantity, clearCart } from "../JS/cartSlice/cartSlice";
import { useNavigate } from "react-router-dom";
import "./CartPage.css";
import React, { useState } from "react";
import Navbarr from "./Navbarr";

/* ── SVG Icons ── */
const Ic = {
  Cart: () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
  ),
  CartSm: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
  ),
  Trash: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/>
      <path d="m19 6-.867 12.142A2 2 0 0 1 16.138 20H7.862a2 2 0 0 1-1.995-1.858L5 6h14z"/>
      <path d="M10 11v6M14 11v6"/>
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  ),
  Store: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  Truck: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" rx="1"/>
      <path d="M16 8h4l3 5v3h-7V8z"/>
      <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  ),
  X: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  ArrowRight: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
    </svg>
  ),
  ShoppingBag: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
  ),
  Note: () => (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
    </svg>
  ),
};

const COLOR_HEX = {
  red: "#e74c3c", blue: "#3498db", green: "#2ecc71", black: "#222222",
  white: "#f5f5f5", yellow: "#f1c40f", pink: "#fd79a8", purple: "#9b59b6",
  orange: "#e67e22", gray: "#95a5a6", brown: "#795548", beige: "#d7ccc8",
  navy: "#1a237e", teal: "#00897b",
};

function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.cart.items);

  const groupedByPartner = cartItems.reduce((acc, item) => {
    const key = item.company_name;
    if (!acc[key]) acc[key] = { company_name: item.company_name, partner_id: item.partner_id, items: [] };
    acc[key].items.push(item);
    return acc;
  }, {});

  const groups = Object.values(groupedByPartner);
  const getGroupSubtotal = (items) => items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const grandTotal = groups.reduce((sum, g) => sum + getGroupSubtotal(g.items), 0);
  const totalDelivery = groups.length * 3;



  const [searchQuery, setSearchQuery] = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
};
  if (cartItems.length === 0) return (
  <div className="cart-empty-page">
    <Navbarr
      searchQuery={searchQuery}
      onSearchChange={(e) => setSearchQuery(e.target.value)}
      onSearchSubmit={handleSearchSubmit}
      showScrollSearch={showScrollSearch}
    />




    <div className="cart-empty-icon"><Ic.Cart /></div>
      <h2 className="cart-empty-title">Your cart is empty</h2>
      <p className="cart-empty-desc">Add some products to get started</p>
      <button className="cart-browse-btn" onClick={() => navigate("/")}>
        <Ic.ShoppingBag />
        Browse Products
      </button>
    </div>
  );

  return (
  <div className="cart-page">
    <Navbarr
      searchQuery={searchQuery}
      onSearchChange={(e) => setSearchQuery(e.target.value)}
      onSearchSubmit={handleSearchSubmit}
      showScrollSearch={showScrollSearch}
    />


<div className="cart-header">
        <h2 className="cart-title">
          <span className="cart-title-icon"><Ic.CartSm /></span>
          Your Cart
        </h2>
        <button className="cart-clear-btn" onClick={() => dispatch(clearCart())}>
          <Ic.Trash />
          Clear Cart
        </button>
      </div>

      <div className="cart-groups">
        {groups.map((group) => (
          <div key={group.company_name} className="cart-group">
            <div className="cart-group-header">
              <span className="cart-group-name">
                <Ic.Store />
                {group.company_name}
              </span>
              <span className="cart-group-delivery">
                <Ic.Truck />
                Delivery: 3 DT
              </span>
            </div>

            {group.items.map((item) => (
              <div key={`${item.product_id}-${item.color}-${item.size}`} className="cart-item">
                <img
                  src={item.img || "https://via.placeholder.com/70"}
                  alt={item.product_name}
                  className="cart-item-img"
                />
                <div className="cart-item-details">
                  <div className="cart-item-name">{item.product_name}</div>
                  <div className="cart-item-meta">
                    {item.color && (
                      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                        <div
                          className="cart-item-color-dot"
                          style={{ backgroundColor: COLOR_HEX[item.color] || item.color }}
                        />
                        <span className="cart-item-color-label">{item.color}</span>
                      </div>
                    )}
                    {item.size && <span className="cart-item-size-badge">{item.size}</span>}
                  </div>
                  {item.description && (
                    <div className="cart-item-description">
                      <Ic.Note />
                      {item.description}
                    </div>
                  )}
                </div>

                <div className="cart-qty-controls">
                  <button
                    className="cart-qty-btn"
                    onClick={() => {
                      if (item.quantity === 1) {
                        dispatch(removeFromCart({ product_id: item.product_id, color: item.color, size: item.size }));
                      } else {
                        dispatch(updateQuantity({ product_id: item.product_id, color: item.color, size: item.size, quantity: item.quantity - 1 }));
                      }
                    }}
                  >−</button>
                  <span className="cart-qty-value">{item.quantity}</span>
                  <button
                    className="cart-qty-btn"
                    onClick={() => dispatch(updateQuantity({ product_id: item.product_id, color: item.color, size: item.size, quantity: item.quantity + 1 }))}
                  >+</button>
                </div>

                <div className="cart-item-price">{(item.price * item.quantity).toFixed(2)} DT</div>
                <button
                  className="cart-item-remove"
                  onClick={() => dispatch(removeFromCart({ product_id: item.product_id, color: item.color, size: item.size }))}
                >
                  <Ic.X />
                </button>
              </div>
            ))}

            <div className="cart-group-footer">
              <span className="cart-group-subtotal-label">Subtotal</span>
              <strong className="cart-group-subtotal-value">{getGroupSubtotal(group.items).toFixed(2)} DT</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <div className="cart-summary-eyebrow">Order Summary</div>
        <div className="cart-summary-row">
          <span className="cart-summary-label">Products ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
          <strong>{grandTotal.toFixed(2)} DT</strong>
        </div>
        <div className="cart-summary-row">
          <span className="cart-summary-label">Delivery ({groups.length} partner{groups.length > 1 ? "s" : ""})</span>
          <strong>{totalDelivery} DT</strong>
        </div>
        <hr className="cart-summary-divider" />
        <div className="cart-summary-total-row">
          <span className="cart-summary-total-label">Grand Total</span>
          <strong className="cart-summary-total-value">{(grandTotal + totalDelivery).toFixed(2)} DT</strong>
        </div>
        <button className="cart-checkout-btn" onClick={() => navigate("/checkout")}>
          Proceed to Checkout
          <Ic.ArrowRight />
        </button>
      </div>
    </div>
  );
}

export default CartPage;