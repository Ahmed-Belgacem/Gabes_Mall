import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, updateUserLocation } from "../JS/userSlice/userSlice";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../JS/notificationSlice/notificationSlice";
import "./Navbarr.css";

function Navbarr({ searchQuery, onSearchChange, onSearchSubmit, showScrollSearch }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loggedUser = useSelector((state) => state.user.user);
  const cartItems = useSelector((state) => state.cart.items);
  const notifications = useSelector((state) => state.notification.notifications);

  const [showNotifications, setShowNotifications] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [locationStatus, setLocationStatus] = useState("");
  const [gettingLocation, setGettingLocation] = useState(false);
  const [internalSearch, setInternalSearch] = useState("");
  const notifRef = useRef(null);

  // Navbar search works on pages that do not pass their own search state
  // (search, product, info and 404 pages) by navigating to the search page.
  const searchValue = searchQuery !== undefined ? searchQuery : internalSearch;
  const searchChange = onSearchChange || ((e) => setInternalSearch(e.target.value));
  const searchSubmit = onSearchSubmit || ((e) => {
    e.preventDefault();
    const term = searchValue.trim();
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  });

  const totalCartItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const canSetLocation =
    loggedUser &&
    (loggedUser.user_category === "user" || loggedUser.user_category === "partner");

  const savedLocation = loggedUser?.location;
  const hasLocation = savedLocation?.lat && savedLocation?.lng;

  const showProfileLink =
    loggedUser &&
    ["partner", "admin", "delivery", "delivery_company"].includes(loggedUser.user_category);

  useEffect(() => {
    if (loggedUser) dispatch(getNotifications());
  }, [loggedUser]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setShowNotifications(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const getDashboardLink = () => {
    if (loggedUser?.user_category === "partner")
      return loggedUser?.account_status === "approved" ? "/dashbordPartner" : "/pending";
    if (loggedUser?.user_category === "delivery") return "/dashbordDelivery";
    if (loggedUser?.user_category === "admin") return "/admin";
    if (loggedUser?.user_category === "delivery_company") return "/dashbordDeliveryCompany";
    return "/profil";
  };

  const getDashboardLabel = () => {
    switch (loggedUser?.user_category) {
      case "admin": return "Dashboard";
      case "partner": return loggedUser?.account_status === "approved" ? "Dashboard" : "Pending";
      case "delivery": return "Dashboard";
      case "delivery_company": return "Dashboard";
      default: return "Profile";
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("❌ Geolocation not supported");
      return;
    }
    setGettingLocation(true);
    setLocationStatus("Getting your location…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        setGettingLocation(false);
        await saveLocation(lat, lng);
      },
      (err) => {
        setGettingLocation(false);
        setLocationStatus("❌ " + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const saveLocation = async (lat, lng) => {
    setLocationStatus("Saving…");
    const result = await dispatch(updateUserLocation({ userId: loggedUser._id, lat, lng }));
    if (result.meta.requestStatus === "fulfilled") {
      setLocationStatus(`✅ Saved (${lat}, ${lng})`);
      setTimeout(() => { setLocationStatus(""); setShowLocationPicker(false); }, 1800);
    } else {
      setLocationStatus("❌ " + (result.payload || "Could not save"));
    }
  };

  const getStatusClass = () => {
    if (locationStatus.startsWith("✅")) return "loc-status loc-status--success";
    if (locationStatus.startsWith("❌")) return "loc-status loc-status--error";
    return "loc-status loc-status--info";
  };

  return (
    <>
      <nav className="navbar">
        {/* ── LOGO ── */}
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-dot" />
          MyApp
        </Link>

        {/* ── SCROLL SEARCH (slides in from hero) ── */}
        <div className={`navbar-scroll-search ${showScrollSearch ? "navbar-scroll-search--visible" : ""}`}>
          <form onSubmit={searchSubmit} className="navbar-scroll-search-form">
            <svg className="navbar-scroll-search-icon" width="15" height="15" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search…"
              value={searchValue}
              onChange={searchChange}
              className="navbar-scroll-search-input"
              autoComplete="off"
            />
          </form>
        </div>

        {/* ── RIGHT ACTIONS ── */}
        <div className="navbar-actions">
          {loggedUser ? (
            <>
              <Link to={getDashboardLink()} className="navbar-action-link">
                {getDashboardLabel()}
              </Link>

              {showProfileLink && (
                <Link to="/profil" className="navbar-action-link">Profile</Link>
              )}

              {loggedUser.user_category === "user" && (
                <Link to="/profil?tab=orders" className="navbar-action-link">My Orders</Link>
              )}

              {canSetLocation && (
                <button
                  className={`navbar-pin-btn ${hasLocation ? "navbar-pin-btn--set" : ""}`}
                  onClick={() => { setShowLocationPicker(true); setLocationStatus(""); }}
                  title={hasLocation
                    ? `${savedLocation.lat.toFixed(4)}, ${savedLocation.lng.toFixed(4)}`
                    : "Set delivery location"}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                  </svg>
                  {!hasLocation && <span className="navbar-pin-dot" />}
                </button>
              )}

              {loggedUser.user_category === "user" && (
                <Link to="/cart" className="navbar-icon-action">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                  </svg>
                  {totalCartItems > 0 && <span className="navbar-badge">{totalCartItems}</span>}
                </Link>
              )}

              <div className="navbar-notif-wrapper" ref={notifRef}>
                <button
                  className="navbar-icon-action"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                  </svg>
                  {unreadCount > 0 && <span className="navbar-badge">{unreadCount}</span>}
                </button>

                {showNotifications && (
                  <div className="navbar-notif-dropdown">
                    <div className="navbar-notif-header">
                      <span className="navbar-notif-title">Notifications</span>
                      <div className="navbar-notif-actions">
                        {unreadCount > 0 && (
                          <button className="navbar-notif-mark-btn" onClick={() => dispatch(markAllAsRead())}>
                            Mark all read
                          </button>
                        )}
                        {notifications.length > 0 && (
                          <button className="navbar-notif-delete-btn" onClick={() => dispatch(deleteAllNotifications())}>
                            Clear all
                          </button>
                        )}
                      </div>
                    </div>

                    {notifications.length === 0 ? (
                      <div className="navbar-notif-empty">You're all caught up ✓</div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif._id}
                          className={`navbar-notif-item ${!notif.is_read ? "navbar-notif-item--unread" : ""}`}
                        >
                          <div className="navbar-notif-item-content"
                            onClick={() => dispatch(markAsRead(notif._id))}>
                            <div className="navbar-notif-message">{notif.message}</div>
                            <div className="navbar-notif-date">
                              {new Date(notif.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <button
                            className="navbar-notif-remove-btn"
                            onClick={(e) => { e.stopPropagation(); dispatch(deleteNotification(notif._id)); }}
                          >×</button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              <button className="navbar-logout-btn" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="navbar-login-btn">Sign in</Link>
          )}
        </div>
      </nav>

      {/* ── LOCATION MODAL ── */}
      {showLocationPicker && (
        <div className="loc-overlay" onClick={() => setShowLocationPicker(false)}>
          <div className="loc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="loc-modal-header">
              <h3 className="loc-modal-title">Delivery Location</h3>
              <button className="loc-modal-close" onClick={() => setShowLocationPicker(false)}>✕</button>
            </div>

            {hasLocation && (
              <div className="loc-saved-box">
                <div className="loc-saved-pin">📍</div>
                <div>
                  <div className="loc-saved-label">Current pin</div>
                  <div className="loc-saved-coords">
                    {savedLocation.lat.toFixed(6)}, {savedLocation.lng.toFixed(6)}
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${savedLocation.lat},${savedLocation.lng}`}
                    target="_blank" rel="noreferrer" className="loc-saved-link"
                  >
                    View on Maps →
                  </a>
                </div>
              </div>
            )}

            <p className="loc-option-label">Use GPS</p>
            <button
              className="loc-gps-btn"
              onClick={handleGetCurrentLocation}
              disabled={gettingLocation}
            >
              {gettingLocation ? "Locating…" : "📡 Use My Current Location"}
            </button>

            {locationStatus && <div className={getStatusClass()}>{locationStatus}</div>}

            <p className="loc-warning">
              ⚠️ Cannot change location while a delivery is in transit.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbarr;