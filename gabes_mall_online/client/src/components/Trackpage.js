import { API_URL } from "../config";
import React, { useEffect, useState, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import Navbarr from "./Navbarr";
import "./Trackpage.css";

// Fix Leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const driverIcon = new L.Icon({
  iconUrl:     "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl:   "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize:    [25, 41],
  iconAnchor:  [12, 41],
  popupAnchor: [1, -34],
  shadowSize:  [41, 41],
});

/* ── SVG Icons ── */
const Icon = {
  ArrowLeft: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
    </svg>
  ),
  MapPin: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  ),
  MapPinOff: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.1 17.1A8 8 0 0 1 4 10c0-.7.1-1.3.2-2"/><path d="M6.9 6.9A8 8 0 0 1 20 10c0 2.7-1.3 5.1-3.3 6.6"/><path d="m2 2 20 20"/>
    </svg>
  ),
  Driver: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
    </svg>
  ),
  TruckMoving: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  ),
  CheckCircle: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  Phone: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  ),
  Clock: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Lock: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ),
  Package: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>
    </svg>
  ),
};

/* ── Map auto-pan helper ── */
function MapUpdater({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.panTo([position.lat, position.lng], { animate: true, duration: 0.8 });
  }, [position]);
  return null;
}

const POLL_INTERVAL = 6000;

/* ══════════════════════════════════════════
   COMPONENT
══════════════════════════════════════════ */
function TrackPage() {
  const { commandId } = useParams();
  const navigate       = useNavigate();
  const user           = useSelector((state) => state.user.user);

  const [trackData,   setTrackData]   = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [statusCode,  setStatusCode]  = useState(0);
  const [lastUpdated, setLastUpdated] = useState(null);

  const intervalRef = useRef(null);

  const fetchTrack = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/user/driver-location/${commandId}`,
        { headers: { Authorization: localStorage.getItem("token") } }
      );
      setTrackData(res.data);
      setLastUpdated(new Date());
      setError("");
      setStatusCode(0);
      if (res.data.delivery_status === "delivered") {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    } catch (err) {
      setStatusCode(err.response?.status || 0);
      setError(err.response?.data?.msg || "Could not load tracking data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchTrack();
    intervalRef.current = setInterval(fetchTrack, POLL_INTERVAL);
    return () => { clearInterval(intervalRef.current); intervalRef.current = null; };
  }, [commandId, user]);

  /* ── NOT LOGGED IN ── */
  if (!user) {
    return (
      <>
        <Navbarr />
        <div className="track-centered">
          <div className="track-state-icon"><Icon.Lock /></div>
          <h3 className="track-state-title">Sign in required</h3>
          <p className="track-state-msg">Please log in to track your order.</p>
          <button className="track-state-btn" onClick={() => navigate("/login")}>
            Sign In
          </button>
        </div>
      </>
    );
  }

  /* ── LOADING ── */
  if (loading) {
    return (
      <>
        <Navbarr />
        <div className="track-centered">
          <div className="track-spinner" />
          <p className="track-loading-text">Loading live tracking…</p>
        </div>
      </>
    );
  }

  /* ── WAITING FOR PICKUP (normal 400/404 responses) ── */
  if (error && (statusCode === 400 || statusCode === 404)) {
    return (
      <>
        <Navbarr />
        <div className="track-centered">
          <div className="track-state-icon"><Icon.Package /></div>
          <h3 className="track-state-title">Waiting for pickup</h3>
          <p className="track-state-msg">
            {error || "Your order is being prepared. Live tracking appears once a driver picks it up."}
          </p>
          <div className="track-state-actions">
            <button className="track-state-btn" onClick={() => { setLoading(true); fetchTrack(); }}>
              Refresh
            </button>
            <Link to="/profil?tab=orders" className="track-state-link">View my orders</Link>
          </div>
        </div>
      </>
    );
  }

  /* ── ERROR ── */
  if (error) {
    return (
      <>
        <Navbarr />
        <div className="track-centered">
          <div className="track-state-icon"><Icon.Package /></div>
          <h3 className="track-state-title">Tracking Unavailable</h3>
          <p className="track-state-msg">{error}</p>
          <button className="track-state-btn" onClick={() => navigate(-1)}>
            <Icon.ArrowLeft /> Go Back
          </button>
        </div>
      </>
    );
  }

  if (!trackData) {
    return (
      <>
        <Navbarr />
        <div className="track-centered">
          <div className="track-state-icon"><Icon.Package /></div>
          <h3 className="track-state-title">No tracking data yet</h3>
          <p className="track-state-msg">Live tracking will appear once your order is picked up.</p>
          <Link to="/profil?tab=orders" className="track-state-btn">View my orders</Link>
        </div>
      </>
    );
  }

  const { driver, delivery_status, delivery_info } = trackData;
  const isDelivered = delivery_status === "delivered";

  const driverPos = driver?.location?.lat && driver?.location?.lng
    ? { lat: driver.location.lat, lng: driver.location.lng }
    : null;

  const bannerClass = isDelivered ? "track-status-banner--delivered" : "track-status-banner--moving";

  return (
    <>
    <Navbarr />
    <div className="track-page">

      {/* ── BACK BUTTON ROW — sits above the banner, clean ── */}
      <div className="track-topbar">
        <button className="track-navbar-back" onClick={() => navigate(-1)}>
          <Icon.ArrowLeft /> Back
        </button>

        {!isDelivered && (
          <div className="track-live-badge">
            <span className="track-live-dot" />
            Live · refreshes every {POLL_INTERVAL / 1000}s
          </div>
        )}
      </div>

      {/* ── STATUS BANNER ── */}
      <div className={`track-status-banner ${bannerClass}`}>
        <div className={`track-status-icon ${isDelivered ? "track-status-icon--delivered" : "track-status-icon--moving"}`}>
          <span className={isDelivered ? "" : "track-icon-moving"}>
            {isDelivered ? <Icon.CheckCircle /> : <Icon.TruckMoving />}
          </span>
        </div>

        <div className="track-status-text">
          <div className={`track-status-eyebrow ${isDelivered ? "track-status-eyebrow--delivered" : "track-status-eyebrow--moving"}`}>
            {isDelivered ? "Delivery Complete" : "In Transit"}
          </div>
          <h1 className="track-status-title">
            {isDelivered ? "Order Delivered" : "Your order is on the way"}
          </h1>
          <p className="track-status-sub">
            {isDelivered
              ? "Your package has been delivered successfully. Thank you for your order."
              : `${driver?.name || "The driver"} has picked up your package and is heading to you.`}
          </p>
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="track-body">

        {/* MAP */}
        <div className="track-map-col">
          <div className="track-map-eyebrow">Live Map</div>

          {driverPos ? (
            <div className="track-map-wrapper">
              <MapContainer
                center={[driverPos.lat, driverPos.lng]}
                zoom={15}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[driverPos.lat, driverPos.lng]} icon={driverIcon}>
                  <Popup>
                    {driver?.name || "Driver"} &mdash; {isDelivered ? "Delivered" : "On the way"}
                  </Popup>
                </Marker>
                <MapUpdater position={driverPos} />
              </MapContainer>

              <div className="track-map-legend">
                <span className="track-map-legend-item">
                  <span className="track-map-legend-dot track-map-legend-dot--driver" />
                  Driver
                </span>
              </div>
            </div>
          ) : (
            <div className="track-no-location">
              <div className="track-no-location-icon"><Icon.MapPinOff /></div>
              <div className="track-no-location-title">Awaiting GPS signal</div>
              <div className="track-no-location-sub">Driver location will appear here shortly.</div>
            </div>
          )}
        </div>

        {/* SIDEBAR */}
        <div className="track-info-col">

          {/* Driver */}
          <div className="track-card">
            <div className="track-card-eyebrow">Driver</div>
            <div className="track-driver-row">
              <div className="track-driver-avatar"><Icon.Driver /></div>
              <div>
                <div className="track-driver-name">{driver?.name || "—"}</div>
                {driver?.phone_number && (
                  <a href={`tel:${driver.phone_number}`} className="track-driver-call">
                    <Icon.Phone /> {driver.phone_number}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Delivery address */}
          <div className="track-card">
            <div className="track-card-eyebrow">Delivering To</div>
            <div className="track-info-row">
              <div className="track-info-label">Address</div>
              <div className="track-info-value">{delivery_info?.adresse || "—"}</div>
            </div>
            <div className="track-divider" />
            <div className="track-info-row">
              <div className="track-info-label">City</div>
              <div className="track-info-value">
                {delivery_info?.city || "—"}
                {delivery_info?.code_postal && ` — ${delivery_info.code_postal}`}
              </div>
            </div>
          </div>

          {/* Last updated */}
          {lastUpdated && !isDelivered && (
            <div className="track-refresh-card">
              <div className="track-refresh-icon"><Icon.Clock /></div>
              <div>
                <div className="track-refresh-time">{lastUpdated.toLocaleTimeString()}</div>
                <div className="track-refresh-label">Last refreshed</div>
              </div>
            </div>
          )}

          {/* Delivered confirmation */}
          {isDelivered && (
            <div className="track-delivered-card">
              <div className="track-delivered-icon"><Icon.CheckCircle /></div>
              <div className="track-delivered-title">Tracking Complete</div>
              <p className="track-delivered-sub">
                Your order was delivered successfully. Live tracking has ended.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
    </>
  );
}

export default TrackPage;