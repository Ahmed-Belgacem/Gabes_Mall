import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { placeOrder } from "../JS/commandSlice/commandSlice";
import { clearCart } from "../JS/cartSlice/cartSlice";
import { updateUserLocation } from "../JS/userSlice/userSlice";
import { useNavigate } from "react-router-dom";
import Navbarr from "./Navbarr";
import "./CheckoutPage.css";

/* ── SVG Icon Library ── */
const Icon = {
  MapPin: ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  ),
  MapPinOff: ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.43 5.43A8 8 0 0 0 4 10c0 6 8 12 8 12a29.94 29.94 0 0 0 5-5"/><path d="M19.18 13.52A8.66 8.66 0 0 0 20 10a8 8 0 0 0-8-8 7.88 7.88 0 0 0-3.52.82"/><line x1="2" x2="22" y1="2" y2="22"/>
    </svg>
  ),
  Navigation: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="3 11 22 2 13 21 11 13 3 11"/>
    </svg>
  ),
  Save: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
    </svg>
  ),
  CheckCircle: ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  AlertTriangle: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/>
    </svg>
  ),
  XCircle: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/>
    </svg>
  ),
  X: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/>
    </svg>
  ),
  Package: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>
    </svg>
  ),
  Receipt: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1Z"/><path d="M16 8H8"/><path d="M16 12H8"/><path d="M12 16H8"/>
    </svg>
  ),
  Store: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  Banknote: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>
    </svg>
  ),
  ArrowRight: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/>
    </svg>
  ),
};

function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loggedUser = useSelector((state) => state.user.user);
  const cartItems  = useSelector((state) => state.cart.items);

  const [deliveryInfo, setDeliveryInfo] = useState({
    name:         loggedUser?.name         || "",
    phone_number: loggedUser?.phone_number || "",
    adresse:      loggedUser?.adresse      || "",
    city:         loggedUser?.city         || "",
    code_postal:  loggedUser?.code_postal  || "",
  });

  const [loading, setLoading]                       = useState(false);
  const [done, setDone]                             = useState(false);
  const [placedOrder, setPlacedOrder]               = useState(null);
  const [orderError, setOrderError]                 = useState("");
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [locationStatus, setLocationStatus]         = useState("");
  const [locationStatusType, setLocationStatusType] = useState(""); // success | error | info
  const [gettingLocation, setGettingLocation]       = useState(false);
  const [manualLat, setManualLat]                   = useState("");
  const [manualLng, setManualLng]                   = useState("");

  const savedLocation = loggedUser?.location;
  const hasLocation   = savedLocation?.lat && savedLocation?.lng;

  const groups = cartItems.reduce((acc, item) => {
    const key = item.company_name;
    if (!acc[key]) acc[key] = { company_name: item.company_name, items: [] };
    acc[key].items.push(item);
    return acc;
  }, {});

  const groupList    = Object.values(groups);
  const grandTotal   = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalDelivery = groupList.length * 3;

  const setStatus = (msg, type) => { setLocationStatus(msg); setLocationStatusType(type); };

  const saveLocation = async (lat, lng) => {
    setStatus("Saving your location…", "info");
    const result = await dispatch(updateUserLocation({ userId: loggedUser._id, lat, lng }));
    if (result.meta.requestStatus === "fulfilled") {
      setStatus(`Location saved! (${lat}, ${lng})`, "success");
      setTimeout(() => { setLocationStatus(""); setShowLocationPicker(false); }, 1800);
    } else {
      setStatus(result.payload || "Could not save location", "error");
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStatus("Geolocation not supported by your browser", "error");
      return;
    }
    setGettingLocation(true);
    setStatus("Getting your location…", "info");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        setGettingLocation(false);
        await saveLocation(lat, lng);
      },
      (err) => {
        setGettingLocation(false);
        setStatus("Could not get location: " + err.message, "error");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveManual = async () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (isNaN(lat) || isNaN(lng)) { setStatus("Enter valid latitude and longitude", "error"); return; }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) { setStatus("Coordinates out of range", "error"); return; }
    await saveLocation(lat, lng);
  };

  const handleOrder = async () => {
    setOrderError("");

    if (!loggedUser) {
      navigate("/login");
      return;
    }
    if (!cartItems.length) {
      setOrderError("Your cart is empty. Add a few products first.");
      return;
    }
    if (!loggedUser?.location?.lat || !loggedUser?.location?.lng) {
      setOrderError("Set your delivery location first using the Set Location button above.");
      return;
    }
    if (!deliveryInfo.name || !deliveryInfo.phone_number || !deliveryInfo.adresse || !deliveryInfo.city || !deliveryInfo.code_postal) {
      setOrderError("Please fill in all delivery information.");
      return;
    }

    setLoading(true);
    try {
      const order = await dispatch(placeOrder({
        items: cartItems.map((i) => ({
          product_id:  i.product_id,
          quantity:    i.quantity,
          color:       i.color || null,
          size:        i.size  || null,
          description: i.description || "",
        })),
        delivery_info: deliveryInfo,
      })).unwrap();

      setPlacedOrder(order);
      dispatch(clearCart());
      setDone(true);
    } catch (err) {
      setOrderError(typeof err === "string" ? err : "Could not place your order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <>
      <Navbarr />
      <div className="checkout-success">
        <div className="checkout-success-icon">
          <Icon.CheckCircle size={56} />
        </div>
        <h2>Order Placed!</h2>
        <p>Your order is pending confirmation from the partner.</p>
        {placedOrder?._id && (
          <p className="checkout-order-id">
            Order <strong>#{String(placedOrder._id).slice(-8)}</strong>
          </p>
        )}
        <div className="checkout-success-actions">
          {placedOrder?._id && (
            <button className="checkout-btn" onClick={() => navigate(`/track/${placedOrder._id}`)}>
              Track Order
            </button>
          )}
          <button className="checkout-btn checkout-btn--light" onClick={() => navigate("/")}>
            Back to Home
          </button>
        </div>
      </div>
    </>
  );

  if (!cartItems.length) return (
    <>
      <Navbarr />
      <div className="checkout-empty">
        <div className="checkout-empty-icon"><Icon.Package size={38} /></div>
        <h2>Your cart is empty</h2>
        <p>Browse food, electronics, and fashion from local partners.</p>
        <button className="checkout-btn" onClick={() => navigate("/search")}>Browse products</button>
      </div>
    </>
  );

  const statusIconMap = {
    success: <Icon.CheckCircle size={15} />,
    error:   <Icon.XCircle size={15} />,
    info:    <Icon.Navigation size={15} />,
  };

  return (
    <>
      <Navbarr />
      <div className="checkout-page">
        <h2 className="checkout-title">Checkout</h2>

        {/* LOCATION BANNER */}
        <div className={`checkout-location-banner ${hasLocation ? "checkout-location-banner--set" : "checkout-location-banner--unset"}`}>
          <div className="checkout-location-info">
            <span className="checkout-location-icon">
              {hasLocation ? <Icon.MapPin size={20} /> : <Icon.MapPinOff size={20} />}
            </span>
            <div>
              <div className="checkout-location-label">
                {hasLocation ? "Delivery location set" : "No delivery location set"}
              </div>
              {hasLocation ? (
                <div className="checkout-location-coords">
                  {"Lat: " + savedLocation.lat.toFixed(6) + ", Lng: " + savedLocation.lng.toFixed(6) + " · "}
                  <a
                    href={"https://www.google.com/maps?q=" + savedLocation.lat + "," + savedLocation.lng}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on map
                  </a>
                </div>
              ) : (
                <div className="checkout-location-warning">
                  You must set a location before placing your order.
                </div>
              )}
            </div>
          </div>
          <button
            className={`checkout-location-btn ${hasLocation ? "checkout-location-btn--set" : "checkout-location-btn--unset"}`}
            onClick={() => { setShowLocationPicker(true); setLocationStatus(""); }}
          >
            <Icon.MapPin size={14} />
            {hasLocation ? "Change Location" : "Set Location"}
          </button>
        </div>

        <div className="checkout-layout">

          {/* LEFT - DELIVERY INFO */}
          <div className="checkout-delivery-card">
            <h4>
              <span className="checkout-card-icon"><Icon.Package size={16} /></span>
              Delivery Information
            </h4>
            {[
              { label: "Full Name",    key: "name",         placeholder: "Your full name"  },
              { label: "Phone Number", key: "phone_number", placeholder: "Your phone"      },
              { label: "Address",      key: "adresse",      placeholder: "Street address"  },
              { label: "City",         key: "city",         placeholder: "City"            },
              { label: "Postal Code",  key: "code_postal",  placeholder: "Postal code", type: "number" },
            ].map((field) => (
              <div key={field.key} className="checkout-field">
                <label>{field.label}</label>
                <input
                  type={field.type || "text"}
                  value={deliveryInfo[field.key]}
                  onChange={(e) => setDeliveryInfo({ ...deliveryInfo, [field.key]: e.target.value })}
                  placeholder={field.placeholder}
                />
              </div>
            ))}
          </div>

          {/* RIGHT - ORDER SUMMARY */}
          <div className="checkout-summary-card">
            <h4>
              <span className="checkout-card-icon"><Icon.Receipt size={16} /></span>
              Order Summary
            </h4>

            {groupList.map((group) => (
              <div key={group.company_name} className="checkout-summary-group">
                <div className="checkout-summary-group-name">
                  <Icon.Store size={12} />
                  {group.company_name}
                </div>
                {group.items.map((item) => (
                  <div key={`${item.product_id}-${item.color}-${item.size}`} className="checkout-summary-item">
                    <span>{item.product_name} x {item.quantity}</span>
                    <span>{(item.price * item.quantity).toFixed(2)} DT</span>
                  </div>
                ))}
                <div className="checkout-summary-delivery">
                  <span>Delivery fee</span>
                  <span>3 DT</span>
                </div>
                <hr className="checkout-summary-divider" />
              </div>
            ))}

            <div className="checkout-summary-row">
              <span>Products</span>
              <strong>{grandTotal.toFixed(2)} DT</strong>
            </div>
            <div className="checkout-summary-row">
              <span>Total Delivery</span>
              <strong>{totalDelivery} DT</strong>
            </div>
            <div className="checkout-summary-total">
              <span>Total</span>
              <strong>{(grandTotal + totalDelivery).toFixed(2)} DT</strong>
            </div>

            <div className="checkout-payment-note">
              <Icon.Banknote size={14} /> Payment: Cash on Delivery
            </div>

            {orderError && (
              <div className="checkout-error" role="alert">
                <Icon.AlertTriangle size={15} /> {orderError}
              </div>
            )}

            <button
              className="checkout-place-btn"
              onClick={handleOrder}
              disabled={loading}
            >
              {loading ? "Placing Order…" : (
                <><Icon.CheckCircle size={15} /> Place Order</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* LOCATION PICKER MODAL */}
      {showLocationPicker && (
        <div className="checkout-modal-overlay" onClick={() => setShowLocationPicker(false)}>
          <div className="checkout-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="checkout-modal-header">
              <h3>
                <Icon.MapPin size={18} style={{ marginRight: 8, verticalAlign: "middle" }} />
                Your Delivery Location
              </h3>
              <button className="checkout-modal-close" onClick={() => setShowLocationPicker(false)}>
                <Icon.X size={18} />
              </button>
            </div>

            {hasLocation && (
              <div className="checkout-modal-current-pin">
                <span style={{ color: "#e8472a" }}><Icon.MapPin size={20} /></span>
                <div>
                  <div className="checkout-modal-current-pin-label">Current saved pin</div>
                  <div className="checkout-modal-current-pin-coords">
                    {"Lat: " + savedLocation.lat.toFixed(6) + ", Lng: " + savedLocation.lng.toFixed(6)}
                  </div>
                  <a
                    href={"https://www.google.com/maps?q=" + savedLocation.lat + "," + savedLocation.lng}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on Google Maps
                  </a>
                </div>
              </div>
            )}

            <div>
              <p className="checkout-modal-section-label">Option 1 — Use your current GPS position</p>
              <button
                className="checkout-modal-gps-btn"
                onClick={handleGetCurrentLocation}
                disabled={gettingLocation}
              >
                <Icon.Navigation size={15} />
                {gettingLocation ? "Getting location…" : "Use My Current Location"}
              </button>
            </div>

            <div className="checkout-modal-divider">
              <div className="checkout-modal-divider-line" />
              <span>OR</span>
              <div className="checkout-modal-divider-line" />
            </div>

            <div>
              <p className="checkout-modal-section-label">Option 2 — Enter coordinates manually</p>
              <p className="checkout-modal-hint">
                {"Get your coordinates from "}
                <a href="https://www.google.com/maps" target="_blank" rel="noreferrer">Google Maps</a>
                {" by right-clicking your location."}
              </p>
              <div className="checkout-modal-coords-row">
                <input
                  className="checkout-modal-coord-input"
                  placeholder="Latitude (e.g. 36.8189)"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  type="number"
                  step="any"
                />
                <input
                  className="checkout-modal-coord-input"
                  placeholder="Longitude (e.g. 10.1658)"
                  value={manualLng}
                  onChange={(e) => setManualLng(e.target.value)}
                  type="number"
                  step="any"
                />
              </div>
              <button className="checkout-modal-save-btn" onClick={handleSaveManual}>
                <Icon.Save size={15} /> Save This Location
              </button>
            </div>

            {locationStatus && (
              <div className={`checkout-modal-status checkout-modal-status--${locationStatusType}`}>
                {statusIconMap[locationStatusType]} {locationStatus}
              </div>
            )}

            <p className="checkout-modal-footer-note">
              <Icon.AlertTriangle size={13} style={{ display: "inline", marginRight: 4 }} />
              You cannot change your location while a delivery is on the way to you.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default CheckoutPage;