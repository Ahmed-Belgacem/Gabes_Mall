import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getDeliveryOrders,
  getMyDeliveries,
  onTheWay,
  pickedUp,
  delivered,
} from "../JS/commandSlice/commandSlice";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from "../JS/notificationSlice/notificationSlice";
import { updateDriverStatus, updateUserLocation, userCurrent } from "../JS/userSlice/userSlice";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import ChatWidget from "./ChatWidget";
import "./DeliveryDashboard.css";
import Navbarr from "./Navbarr";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const makeIcon = (color) =>
  new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize:    [25, 41],
    iconAnchor:  [12, 41],
    popupAnchor: [1, -34],
    shadowSize:  [41, 41],
  });

const partnerIcon = makeIcon("blue");
const clientIcon  = makeIcon("red");
const driverIcon  = makeIcon("green");

// ── SVG Icons ─────────────────────────────────────────────────────────────────
const IconMapPin = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
);

const IconPhone = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

const IconUser = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

const IconTruck = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);

const IconPackage = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

const IconCheck = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const IconMap = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>
  </svg>
);

const IconWifi = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>
  </svg>
);

const IconMessageSquare = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const IconStore = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const IconNavigation = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="3 11 22 2 13 21 11 13 3 11"/>
  </svg>
);

const IconPower = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>
  </svg>
);

const IconAlertTriangle = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const IconCity = ({ className = "d-icon" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="9" width="18" height="14"/><rect x="7" y="4" width="10" height="5"/><line x1="12" y1="9" x2="12" y2="4"/><line x1="3" y1="14" x2="21" y2="14"/>
  </svg>
);

// ── GPS Permission Modal ──────────────────────────────────────────────────────
function GpsPermissionModal({ onAllow, onDeny }) {
  return (
    <div className="dd-modal-overlay">
      <div className="dd-modal-box">
        <div className="dd-modal-icon">
          <IconMapPin className="d-icon-lg" />
        </div>
        <h3 className="dd-modal-title">Location Permission Required</h3>
        <p className="dd-modal-body">
          To let the client track their delivery in real time, we need to share
          your live location while you are heading to them.
        </p>
        <ul className="dd-modal-list">
          <li>Your location is shared <strong>only during this delivery</strong></li>
          <li>It stops automatically once you mark the order as delivered</li>
          <li>Only the client of this order can see your position</li>
        </ul>
        <div className="dd-modal-actions">
          <button onClick={onDeny}  className="dd-modal-deny-btn">Deny</button>
          <button onClick={onAllow} className="dd-modal-allow-btn">Allow &amp; Continue</button>
        </div>
      </div>
    </div>
  );
}

// ── Fit map bounds ────────────────────────────────────────────────────────────
function FitBounds({ driverPos, destPos }) {
  const map = useMap();
  useEffect(() => {
    if (driverPos && destPos) {
      const bounds = L.latLngBounds(
        [driverPos.lat, driverPos.lng],
        [destPos.lat,   destPos.lng]
      );
      map.fitBounds(bounds, { padding: [40, 40], animate: true });
    } else if (driverPos) {
      map.setView([driverPos.lat, driverPos.lng], 14, { animate: true });
    }
  }, [driverPos?.lat, driverPos?.lng, destPos?.lat, destPos?.lng]);
  return null;
}

// ── Stop Map ─────────────────────────────────────────────────────────────────
function StopMap({ location, label, icon }) {
  const [driverPos,    setDriverPos]    = useState(null);
  const [routePoints,  setRoutePoints]  = useState([]);
  const [gpsError,     setGpsError]     = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const watchIdRef   = useRef(null);
  const lastRouteKey = useRef(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsError("GPS not supported on this device");
      return;
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setDriverPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsError(null);
      },
      (err) => {
        setGpsError("Location access denied");
        console.warn("StopMap GPS error:", err.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!driverPos || !location?.lat || !location?.lng) return;
    const key = `${driverPos.lat.toFixed(3)},${driverPos.lng.toFixed(3)}`;
    if (key === lastRouteKey.current) return;
    lastRouteKey.current = key;

    const fetchRoute = async () => {
      setLoadingRoute(true);
      try {
        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${driverPos.lng},${driverPos.lat};${location.lng},${location.lat}` +
          `?overview=full&geometries=geojson`;
        const res  = await fetch(url);
        const data = await res.json();
        if (data.routes && data.routes.length > 0) {
          const coords = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
          setRoutePoints(coords);
        }
      } catch (err) {
        console.warn("OSRM route fetch failed:", err.message);
        if (driverPos && location?.lat) {
          setRoutePoints([
            [driverPos.lat, driverPos.lng],
            [location.lat,  location.lng],
          ]);
        }
      } finally {
        setLoadingRoute(false);
      }
    };
    fetchRoute();
  }, [
    driverPos ? Math.round(driverPos.lat * 1000) : null,
    driverPos ? Math.round(driverPos.lng * 1000) : null,
    location?.lat,
    location?.lng,
  ]);

  if (!location?.lat || !location?.lng) {
    return <div className="dd-stop-map-no-location">No location set for this stop</div>;
  }

  const mapCenter = driverPos
    ? [driverPos.lat, driverPos.lng]
    : [location.lat, location.lng];

  return (
    <div className="dd-stop-map-wrapper">
      <div className="dd-stop-map-container">
        <MapContainer center={mapCenter} zoom={14} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[location.lat, location.lng]} icon={icon}>
            <Popup>{label}</Popup>
          </Marker>
          {driverPos && (
            <Marker position={[driverPos.lat, driverPos.lng]} icon={driverIcon}>
              <Popup>Your current position</Popup>
            </Marker>
          )}
          {routePoints.length > 1 && (
            <Polyline positions={routePoints} pathOptions={{ color: "#4A8EF5", weight: 4, opacity: 0.8 }} />
          )}
          <FitBounds driverPos={driverPos} destPos={{ lat: location.lat, lng: location.lng }} />
        </MapContainer>
      </div>

      <div className="dd-stop-map-overlays">
        {gpsError && <div className="dd-stop-map-error">Location access denied</div>}
        {loadingRoute && !gpsError && <div className="dd-stop-map-loading-route">Calculating route...</div>}
      </div>

      <div className="dd-stop-map-legend">
        <span className="dd-stop-map-legend-item">
          <span className="dd-stop-map-dot dd-stop-map-dot--driver" /> Your location
        </span>
        <span className="dd-stop-map-legend-item">
          <span className="dd-stop-map-dot dd-stop-map-dot--dest" /> Destination
        </span>
        <span className="dd-stop-map-legend-item">
          <span className="dd-stop-map-route-line" /> Route
        </span>
      </div>
    </div>
  );
}

// ── Status helpers ────────────────────────────────────────────────────────────
const statusColor = (s) => ({
  pending:    "#F0B429",
  on_the_way: "#4A8EF5",
  picked_up:  "#00C9A7",
  delivered:  "#31C768",
}[s] || "#5C6480");

const statusLabel = (s) => ({
  pending:    "Pending Pickup",
  on_the_way: "On The Way",
  picked_up:  "Picked Up",
  delivered:  "Delivered",
}[s] || s);

const driverStatusStyle = (ds) => ({
  available: { bg: "rgba(0,201,167,0.15)", color: "#00C9A7",  dotColor: "#00C9A7",  label: "Available" },
  busy:      { bg: "rgba(240,180,41,0.15)", color: "#F0B429", dotColor: "#F0B429",  label: "On Delivery" },
  offline:   { bg: "rgba(92,100,128,0.2)",  color: "#9BA3BE", dotColor: "#5C6480",  label: "Offline" },
}[ds] || { bg: "rgba(92,100,128,0.2)", color: "#9BA3BE", dotColor: "#5C6480", label: "Offline" });

// ── Order Card ────────────────────────────────────────────────────────────────
function OrderCard({ order, mode, dispatch, onPickedUpRequest, onOnTheWay, onDelivered }) {
  const status = order.delivery_status || "pending";
  const [openMapPartnerId, setOpenMapPartnerId] = useState(null);
  const showClientMap = status === "picked_up" || status === "delivered";
  const [clientMapOpen, setClientMapOpen] = useState(false);

  const handleTogglePartnerMap = (partnerId) =>
    setOpenMapPartnerId((prev) => (prev === partnerId ? null : partnerId));

  const acceptedCompanies = order.companies.filter((c) => c.status === "accepted");
  const totalCollect  = acceptedCompanies.reduce((sum, c) => sum + (c.company_subtotal || 0) + (c.delivery_fee || 0), 0);
  const totalPartner  = acceptedCompanies.reduce((sum, c) => sum + (c.partner_receives || 0), 0);
  const totalMyCut    = acceptedCompanies.reduce((sum, c) => sum + (c.delivery_company_cut || 0), 0);
  const totalPlatform = acceptedCompanies.reduce((sum, c) => sum + (c.platform_delivery_cut || 0) + (c.commission_total || 0), 0);

  return (
    <div className="dd-order-card">
      {/* HEADER */}
      <div className="dd-order-card-header">
        <div>
          <div className="dd-order-header-label">Order Reference</div>
          <div className="dd-order-header-value">{order._id}</div>
        </div>
        <div>
          <div className="dd-order-header-label">Partners</div>
          <div className="dd-order-header-value" style={{ fontFamily: "var(--d-font-body)", fontSize: 13 }}>
            {acceptedCompanies.map((c) => c.company_name).join(", ")}
          </div>
        </div>
        <div>
          <div className="dd-order-header-label">Date</div>
          <div className="dd-order-header-date">{new Date(order.createdAt).toLocaleString()}</div>
        </div>
        <div
          className="dd-order-status-badge"
          style={{ backgroundColor: `${statusColor(status)}22`, color: statusColor(status), border: `1px solid ${statusColor(status)}55` }}
        >
          {statusLabel(status)}
        </div>
      </div>

      <div className="dd-order-body">
        {/* LEFT */}
        <div className="dd-order-left">
          {acceptedCompanies.map((company) => {
            const isClothes       = company.category?.toLowerCase() === "clothes";
            const partnerLocation = company.partner_location || null;
            const googleMapsUrl   = partnerLocation?.lat && partnerLocation?.lng
              ? `https://www.google.com/maps?q=${partnerLocation.lat},${partnerLocation.lng}`
              : null;
            const isMapOpen = openMapPartnerId === company._id?.toString();

            return (
              <div key={company._id} style={{ marginBottom: "22px" }}>
                <div className="dd-company-header">
                  <h6 className="dd-company-name-label">
                    <IconStore /> {company.company_name}
                  </h6>
                  {!showClientMap && (
                    <div className="dd-map-controls">
                      {googleMapsUrl && isMapOpen && (
                        <a href={googleMapsUrl} target="_blank" rel="noreferrer" className="dd-google-maps-link">
                          Google Maps ↗
                        </a>
                      )}
                      <button
                        onClick={() => handleTogglePartnerMap(company._id?.toString())}
                        className={`dd-toggle-map-btn ${isMapOpen ? "dd-toggle-map-btn--open" : "dd-toggle-map-btn--closed"}`}
                      >
                        <IconMap />
                        {isMapOpen ? "Hide Map" : "Show Map"}
                      </button>
                    </div>
                  )}
                </div>

                <table className="dd-order-table">
                  <thead>
                    <tr>
                      <th className="dd-table-th">Product</th>
                      <th className="dd-table-th">Qty</th>
                      <th className="dd-table-th">Price</th>
                      {isClothes && <th className="dd-table-th">Color</th>}
                      {isClothes && <th className="dd-table-th">Size</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {company.items.map((item) => (
                      <tr key={item._id}>
                        <td className="dd-table-td">
                          <div className="dd-product-cell">
                            <img src={item.img || "https://via.placeholder.com/50"} alt={item.product_name} className="dd-product-img" />
                            {item.product_name}
                          </div>
                        </td>
                        <td className="dd-table-td">{item.quantity}</td>
                        <td className="dd-table-td" style={{ fontWeight: 600, color: "var(--d-ink)" }}>{(item.price * item.quantity).toFixed(3)} DT</td>
                        {isClothes && <td className="dd-table-td">{item.color || "—"}</td>}
                        {isClothes && <td className="dd-table-td">{item.size  || "—"}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!showClientMap && isMapOpen && (
                  <div className="dd-partner-map-wrapper">
                    <StopMap location={partnerLocation} label={`Pick up from: ${company.company_name}`} icon={partnerIcon} />
                  </div>
                )}
              </div>
            );
          })}

          {showClientMap && (
            <div className="dd-client-map-section">
              <div className="dd-client-map-header">
                <h6 className="dd-client-map-title">
                  <IconNavigation /> Navigate to Client
                </h6>
                <div className="dd-map-controls">
                  {order.client_location?.lat && order.client_location?.lng && clientMapOpen && (
                    <a
                      href={`https://www.google.com/maps?q=${order.client_location.lat},${order.client_location.lng}`}
                      target="_blank" rel="noreferrer"
                      className="dd-google-maps-link"
                    >
                      Google Maps ↗
                    </a>
                  )}
                  <button
                    onClick={() => setClientMapOpen((prev) => !prev)}
                    className={`dd-toggle-map-btn ${clientMapOpen ? "dd-toggle-client-map-btn--open" : "dd-toggle-client-map-btn--closed"}`}
                  >
                    <IconMap />
                    {clientMapOpen ? "Hide Map" : "Show Map"}
                  </button>
                </div>
              </div>
              {clientMapOpen && (
                <>
                  <StopMap location={order.client_location} label={`Deliver to: ${order.delivery_info.name}`} icon={clientIcon} />
                  <div className="dd-client-map-hint">
                    Blue pin = Client location &nbsp;|&nbsp; Green pin = Your location
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div className="dd-order-right">
          <div className="dd-deliver-to-title">Deliver To</div>
          <div className="dd-deliver-info"><IconUser className="dd-deliver-info-icon" />{order.delivery_info.name}</div>
          <div className="dd-deliver-info"><IconPhone className="dd-deliver-info-icon" />{order.delivery_info.phone_number}</div>
          <div className="dd-deliver-info"><IconMapPin className="dd-deliver-info-icon" />{order.delivery_info.adresse}</div>
          <div className="dd-deliver-info" style={{ marginBottom: "18px" }}>
            <IconCity className="dd-deliver-info-icon" />{order.delivery_info.city} {order.delivery_info.code_postal}
          </div>

          <hr className="dd-divider" />

          <div className="dd-financials-title">Financials</div>
          <div className="dd-financial-row">
            <span className="dd-financial-label">Collect from client</span>
            <span className="dd-financial-value">{totalCollect.toFixed(3)} DT</span>
          </div>
          {acceptedCompanies.map((company) => (
            <div key={company._id} className="dd-financial-row">
              <span className="dd-financial-label">Pay to <strong>{company.company_name}</strong></span>
              <span className="dd-financial-value">{(company.partner_receives || 0).toFixed(3)} DT</span>
            </div>
          ))}
          <div className="dd-financial-row">
            <span className="dd-financial-label">Your cut</span>
            <span className="dd-financial-value--green">{totalMyCut.toFixed(3)} DT</span>
          </div>
          <div className="dd-financial-row">
            <span className="dd-financial-label">Platform cut</span>
            <span className="dd-financial-value--blue">{totalPlatform.toFixed(3)} DT</span>
          </div>

          <hr className="dd-divider" />

          <div className="dd-action-buttons">
            {mode === "pending" && (
              <button onClick={() => onOnTheWay(order._id)} className="dd-action-btn">
                <IconTruck /> On The Way
              </button>
            )}
            {mode === "personal" && status === "on_the_way" && (
              <button onClick={() => onPickedUpRequest(order._id)} className="dd-action-btn dd-action-btn--teal">
                <IconPackage /> Mark as Picked Up
              </button>
            )}
            {mode === "personal" && status === "picked_up" && (
              <>
                <div className="dd-gps-sharing-note">
                  <IconWifi /> Location is being shared with client
                </div>
                <div className="dd-chat-active-note">
                  <IconMessageSquare /> Chat with client is active
                </div>
                <button onClick={() => onDelivered(order._id)} className="dd-action-btn dd-action-btn--green">
                  <IconCheck /> Mark as Delivered
                </button>
              </>
            )}
            {mode === "personal" && status === "delivered" && (
              <div className="dd-completed-badge">
                <IconCheck /> Order Completed
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
function DeliveryDashboard() {
  const dispatch      = useDispatch();
  const loggedUser    = useSelector((state) => state.user.user);
  const pendingOrders = useSelector((state) => state.command.orders);
  const myOrders      = useSelector((state) => state.command.myOrders);
  const notifications = useSelector((state) => state.notification.notifications);
  const driverStatusError = useSelector((state) => state.user.driverStatusError);

  const [myTab,         setMyTab]         = useState("on_the_way");
  const [activeSection, setActiveSection] = useState("pending");
  const [statusLoading, setStatusLoading] = useState(false);

const navigate = useNavigate();
const [searchQuery, setSearchQuery] = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
};

useEffect(() => {
  const onScroll = () => setShowScrollSearch(window.scrollY > 300);
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}, []);

  const [showGpsModal,         setShowGpsModal]         = useState(false);
  const [pendingPickupOrderId, setPendingPickupOrderId]  = useState(null);
  const [gpsPermissionGranted, setGpsPermissionGranted] = useState(false);
  const [gpsDeniedWarning,     setGpsDeniedWarning]     = useState(false);

  const gpsIntervalRef = useRef(null);

  const driverStatus = loggedUser?.driver_status || "offline";
  const isBusy       = driverStatus === "busy";
  const isAvailable  = driverStatus === "available";
  const isOffline    = driverStatus === "offline";

  const enrichedMyOrders = myOrders.map((order) => ({
    ...order,
    partner_location_first:
      order.companies?.find((c) => c.status === "accepted")?.partner_location || null,
  }));

  const activePickedUpOrder = enrichedMyOrders.find((o) => o.delivery_status === "picked_up");
  const clientContactInfo = activePickedUpOrder
    ? { name: activePickedUpOrder.delivery_info?.name || "Client", phone: activePickedUpOrder.delivery_info?.phone_number || null }
    : null;

  useEffect(() => {
    if (loggedUser?._id) {
      dispatch(getDeliveryOrders());
      dispatch(getMyDeliveries());
      dispatch(getNotifications());
    }
  }, [loggedUser]);

  useEffect(() => {
    const hasPickedUpOrder = myOrders.some((o) => o.delivery_status === "picked_up");
    if (hasPickedUpOrder && loggedUser?._id && gpsPermissionGranted) {
      if (!gpsIntervalRef.current) {
        const broadcast = () => {
          if (!navigator.geolocation) return;
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              dispatch(updateUserLocation({ userId: loggedUser._id, lat: pos.coords.latitude, lng: pos.coords.longitude }));
            },
            (err) => console.warn("GPS error:", err.message),
            { enableHighAccuracy: true, timeout: 7000 }
          );
        };
        broadcast();
        gpsIntervalRef.current = setInterval(broadcast, 8000);
      }
    } else {
      if (gpsIntervalRef.current) {
        clearInterval(gpsIntervalRef.current);
        gpsIntervalRef.current = null;
      }
    }
    return () => {
      if (gpsIntervalRef.current) {
        clearInterval(gpsIntervalRef.current);
        gpsIntervalRef.current = null;
      }
    };
  }, [myOrders, loggedUser?._id, gpsPermissionGranted]);

  const handleOnTheWay = async (commandId) => {
    await dispatch(onTheWay({ commandId }));
    await dispatch(userCurrent());
    await dispatch(getMyDeliveries());
    await dispatch(getDeliveryOrders());
    setActiveSection("mine");
    setMyTab("on_the_way");
  };

  const handlePickedUpRequest = (orderId) => {
    setPendingPickupOrderId(orderId);
    setGpsDeniedWarning(false);
    setShowGpsModal(true);
  };

  const handleGpsAllow = () => {
    setShowGpsModal(false);
    if (!navigator.geolocation) {
      alert("Your device does not support GPS. Location sharing will be unavailable.");
      _doPickedUp(pendingPickupOrderId);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (_pos) => { setGpsPermissionGranted(true); _doPickedUp(pendingPickupOrderId); },
      (_err) => { setGpsDeniedWarning(true); _doPickedUp(pendingPickupOrderId); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const _doPickedUp = async (commandId) => {
    await dispatch(pickedUp({ commandId }));
    await dispatch(userCurrent());
    await dispatch(getMyDeliveries());
    setPendingPickupOrderId(null);
    setActiveSection("mine");
    setMyTab("picked_up");
  };

  const handleGpsDeny = () => {
    setShowGpsModal(false);
    setPendingPickupOrderId(null);
    setGpsDeniedWarning(true);
  };

  const handleDelivered = async (commandId) => {
    await dispatch(delivered({ commandId }));
    await dispatch(userCurrent());
    await dispatch(getMyDeliveries());
    await dispatch(getDeliveryOrders());
    setActiveSection("pending");
  };

  const handleToggleStatus = async () => {
    if (isBusy) return;
    const nextStatus = isAvailable ? "offline" : "available";
    setStatusLoading(true);
    await dispatch(updateDriverStatus({ userId: loggedUser._id, driver_status: nextStatus }));
    await dispatch(userCurrent());
    setStatusLoading(false);
  };

  const enrichOrder = (order) => ({
    ...order,
    partner_location_first:
      order.companies?.find((c) => c.status === "accepted")?.partner_location || null,
  });

  const enrichedPending = [...pendingOrders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(enrichOrder);

  const filteredMine = [...enrichedMyOrders]
    .filter((o) => o.delivery_status === myTab)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (!loggedUser)
    return <h2 style={{ textAlign: "center", marginTop: "60px", color: "#E8ECF4" }}>Please login first</h2>;
  if (loggedUser.user_category !== "delivery")
    return <h2 style={{ textAlign: "center", marginTop: "60px", color: "#E8ECF4" }}>Access denied</h2>;

  const dsStyle = driverStatusStyle(driverStatus);

  return (


<div className="dd-page">
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />



      {showGpsModal && <GpsPermissionModal onAllow={handleGpsAllow} onDeny={handleGpsDeny} />}

      {gpsDeniedWarning && (
        <div className="dd-gps-denied-warning">
          <div className="dd-gps-denied-text">
            <strong>Location access denied.</strong> The client won't be able to track you.
            You can still deliver the order — consider enabling location in your browser settings.
          </div>
          <button onClick={() => setGpsDeniedWarning(false)} className="dd-gps-denied-close">
            ✕
          </button>
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="dd-page-header">
        <div className="dd-page-title-group">
          <div className="dd-page-eyebrow">Driver Portal</div>
          <h1 className="dd-page-title">{loggedUser.name}</h1>
          <div className="dd-page-sub">Delivery Operations Centre</div>
        </div>

        <div className="dd-header-right">
          <div className="dd-status-controls">
            <div
              className="dd-status-badge"
              style={{ backgroundColor: dsStyle.bg, color: dsStyle.color }}
            >
              <span className="dd-status-dot" style={{ backgroundColor: dsStyle.dotColor }} />
              {dsStyle.label}
            </div>
            {!isBusy && (
              <button
                onClick={handleToggleStatus}
                disabled={statusLoading}
                className={`dd-toggle-status-btn ${isAvailable ? "dd-toggle-status-btn--go-offline" : "dd-toggle-status-btn--go-available"} ${statusLoading ? "dd-toggle-status-btn--disabled" : ""}`}
              >
                <IconPower style={{ width: 12, height: 12 }} />
                {statusLoading ? "..." : isAvailable ? "Go Offline" : "Go Available"}
              </button>
            )}
          </div>

          {driverStatusError && (
            <div className="dd-driver-status-error">{driverStatusError}</div>
          )}
        </div>
      </div>

      {/* OFFLINE BANNER */}
      {isOffline && (
        <div className="dd-offline-banner">
          <IconAlertTriangle className="d-icon-md" style={{ color: "#5C6480" }} />
          You are currently <strong style={{ color: "#9BA3BE", marginLeft: 4, marginRight: 4 }}>offline</strong>. Press <strong style={{ color: "#9BA3BE", marginLeft: 4 }}>"Go Available"</strong> to start receiving orders.
        </div>
      )}

      {/* SECTION SWITCHER */}
      <div className="dd-section-switcher">
        <button
          onClick={() => !isBusy && setActiveSection("pending")}
          className={`dd-section-btn ${isBusy ? "dd-section-btn--busy" : activeSection === "pending" ? "dd-section-btn--active-pending" : "dd-section-btn--inactive"}`}
        >
          Available Orders
          <span className="dd-section-count">{isBusy ? "Locked" : `(${enrichedPending.length})`}</span>
        </button>
        <button
          onClick={() => setActiveSection("mine")}
          className={`dd-section-btn ${activeSection === "mine" ? "dd-section-btn--active-mine" : "dd-section-btn--inactive"}`}
        >
          My Deliveries
          <span className="dd-section-count">({enrichedMyOrders.length})</span>
        </button>
      </div>

      {/* PENDING POOL */}
      {activeSection === "pending" && (
        <>
          {isBusy ? (
            <div className="dd-busy-block">
              <div className="dd-busy-block__icon"><IconTruck className="d-icon-lg" /></div>
              <div className="dd-busy-block__title">Currently on a delivery</div>
              <div className="dd-busy-block__sub">Finish your current order before picking up a new one.</div>
            </div>
          ) : !isAvailable ? (
            <div className="dd-offline-block">
              <div className="dd-offline-block__icon"><IconPower className="d-icon-lg" /></div>
              <div className="dd-offline-block__title">You are offline</div>
              <div className="dd-offline-block__sub">Press "Go Available" to see and claim orders.</div>
            </div>
          ) : (
            <div className="dd-orders-list">
              {enrichedPending.length === 0 ? (
                <div className="dd-no-orders">No available orders at this time</div>
              ) : (
                enrichedPending.map((order) => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    mode="pending"
                    dispatch={dispatch}
                    onOnTheWay={handleOnTheWay}
                    onPickedUpRequest={handlePickedUpRequest}
                    onDelivered={handleDelivered}
                  />
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* MY DELIVERIES */}
      {activeSection === "mine" && (
        <>
          <div className="dd-my-tabs">
            {["on_the_way", "picked_up", "delivered"].map((tab) => (
              <button
                key={tab}
                onClick={() => setMyTab(tab)}
                className={`dd-my-tab${myTab === tab ? " dd-my-tab--active" : ""}`}
                style={myTab === tab ? { backgroundColor: statusColor(tab), borderColor: statusColor(tab), color: tab === "on_the_way" ? "#fff" : "#0F1117" } : {}}
              >
                {statusLabel(tab)}
                <span>({enrichedMyOrders.filter((o) => o.delivery_status === tab).length})</span>
              </button>
            ))}
          </div>

          <div className="dd-orders-list">
            {filteredMine.length === 0 ? (
              <div className="dd-no-orders">No orders in this category</div>
            ) : (
              filteredMine.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  mode="personal"
                  dispatch={dispatch}
                  onOnTheWay={handleOnTheWay}
                  onPickedUpRequest={handlePickedUpRequest}
                  onDelivered={handleDelivered}
                />
              ))
            )}
          </div>
        </>
      )}

      <ChatWidget
        commandId={activePickedUpOrder?._id}
        myRole="driver"
        myName={loggedUser.name}
        isActive={!!activePickedUpOrder}
        contactInfo={clientContactInfo}
        onDelivered={() => {
          dispatch(getMyDeliveries());
          dispatch(getDeliveryOrders());
        }}
      />
    </div>
  );
}

export default DeliveryDashboard;