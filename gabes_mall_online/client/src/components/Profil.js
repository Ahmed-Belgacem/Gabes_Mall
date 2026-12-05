import { API_URL } from "../config";
import React, { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { logout, updateUser } from "../JS/userSlice/userSlice";
import axios from "axios";
import "./Profil.css";
import Navbarr from "./Navbarr";

/* ══════════════════════════════════════════
   SVG ICON LIBRARY — zero emojis
══════════════════════════════════════════ */
const Icon = {
  User: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Mail: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
    </svg>
  ),
  Phone: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  ),
  MapPin: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  ),
  Building: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M8 10h.01M16 10h.01M12 14h.01M8 14h.01M16 14h.01"/>
    </svg>
  ),
  Hash: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>
    </svg>
  ),
  Edit: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  ),
  LogOut: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>
    </svg>
  ),
  Trash: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/><path d="m19 6-.867 12.142A2 2 0 0 1 16.138 20H7.862a2 2 0 0 1-1.995-1.858L5 6h14z"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  ),
  MapPinFill: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  ),
  Save: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
    </svg>
  ),
  Package: ({ size = 36 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>
    </svg>
  ),
  Store: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  Car: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-2"/>
      <circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>
      <path d="M14 3v5h5"/>
    </svg>
  ),
  AlertCircle: ({ size = 11 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline", verticalAlign: "middle", marginRight: "3px" }}>
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  Clock: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Globe: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  ),
  Plus: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  X: ({ size = 13 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  CreditCard: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="22" height="16" x="1" y="4" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
    </svg>
  ),
  Tag: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
    </svg>
  ),
  Truck: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/>
      <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  ),
  CheckCircle: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  Wifi: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
      <line x1="12" y1="20" x2="12.01" y2="20"/>
    </svg>
  ),
  WifiOff: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="1" y1="1" x2="23" y2="23"/>
      <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
      <path d="M10.71 5.05A16 16 0 0 1 22.56 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/>
      <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>
    </svg>
  ),
};

/* ══════════════════════════════════════════
   ORDER STATUS BADGE
══════════════════════════════════════════ */
const STATUS_MAP = {
  delivered: {
    label: "Delivered", color: "#16a34a",
    Icon: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
  },
  picked_up: {
    label: "On The Way", color: "#2563eb",
    Icon: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
  },
  on_the_way: {
    label: "Driver Heading", color: "#7c3aed",
    Icon: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>,
  },
  preparing: {
    label: "Preparing", color: "#d97706",
    Icon: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/><line x1="6" y1="17" x2="18" y2="17"/></svg>,
  },
  rejected: {
    label: "Rejected", color: "#dc2626",
    Icon: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
  },
  pending: {
    label: "Pending", color: "#6b7280",
    Icon: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  },
};

const StatusBadge = ({ statusKey }) => {
  const cfg = STATUS_MAP[statusKey] || STATUS_MAP.pending;
  return (
    <span className="profil-status-badge" style={{ backgroundColor: cfg.color + "18", color: cfg.color }}>
      <cfg.Icon /> {cfg.label}
    </span>
  );
};

/* ══════════════════════════════════════════
   AVAILABILITY HELPERS
══════════════════════════════════════════ */
const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

const timeToMinutes = (t) => {
  if (!t) return 0;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const isStoreOpenNow = (availability) => {
  if (!availability || availability.length === 0) return null;
  const now = new Date();
  const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const todayName = dayNames[now.getDay()];
  const todaySlot = availability.find((a) => a.day === todayName);
  if (!todaySlot || !todaySlot.isOpen) return false;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return nowMinutes >= timeToMinutes(todaySlot.open) && nowMinutes < timeToMinutes(todaySlot.close);
};

const getTodayName = () => {
  const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return dayNames[new Date().getDay()];
};

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
function Profil() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const user      = useSelector((state) => state.user.user);

  const isUser    = user?.user_category === "user";
  const isPartner = user?.user_category === "partner";
  const isDriver  = user?.user_category === "delivery";

  // ── tab state
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") === "orders" ? "orders" : "info";
  const [activeTab, setActiveTab] = useState(defaultTab);

  useEffect(() => {
    if (searchParams.get("tab") === "orders" && isUser) setActiveTab("orders");
  }, [searchParams, isUser]);

  // ── orders (user only)
  const [orders,        setOrders]        = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError,   setOrdersError]   = useState("");
  const [expandedItems, setExpandedItems] = useState({});

  // ── edit modal — shared
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm,      setEditForm]      = useState({});
  const [editLoading,   setEditLoading]   = useState(false);
  const [editError,     setEditError]     = useState("");
  const [editSuccess,   setEditSuccess]   = useState("");



  const [searchQuery, setSearchQuery] = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
};
  // ── social links edit (partner)
  const [socialList, setSocialList] = useState([]);

  // ── availability edit (partner)
  const [availEdit, setAvailEdit] = useState([]);

  // ── live store status (recalculate each minute)
  const [storeOpen, setStoreOpen] = useState(null);

  useEffect(() => {
    if (!user) return;
    if (activeTab === "orders" && isUser) fetchOrders();
  }, [activeTab, user]);

  // Recalculate store status every minute
  useEffect(() => {
    if (!isPartner) return;
    const calc = () => setStoreOpen(isStoreOpenNow(user?.availability));
    calc();
    const id = setInterval(calc, 60_000);
    return () => clearInterval(id);
  }, [isPartner, user?.availability]);

  /* ─── orders ─── */
  const fetchOrders = async () => {
    setLoadingOrders(true);
    setOrdersError("");
    try {
      const res = await axios.get(`${API_URL}/command/user/${user._id}`, {
        headers: { Authorization: localStorage.getItem("token") },
      });
      setOrders(res.data.orders || []);
    } catch (err) {
      setOrdersError(err.response?.data?.msg || "Could not load your orders.");
    }
    setLoadingOrders(false);
  };

  const isDeletable = (order) =>
    order.companies?.every((c) => c.delivery_status === "delivered" || c.status === "rejected");

  const deletableOrders = orders.filter(isDeletable);
  const hasDeletable    = deletableOrders.length > 0;

  const toggleItems = (orderId, companyId) => {
    const key = `${orderId}_${companyId}`;
    setExpandedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isItemsExpanded = (orderId, companyId) => !!expandedItems[`${orderId}_${companyId}`];

  const handleDeleteOne = async (orderId) => {
    if (!window.confirm("Delete this order?")) return;
    try {
      await axios.delete(`${API_URL}/command/${orderId}`, {
        headers: { Authorization: localStorage.getItem("token") },
      });
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch (err) {
      alert(err.response?.data?.msg || err.response?.data?.message || "Could not delete order");
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm(`Delete all ${deletableOrders.length} completed / rejected orders?`)) return;
    try {
      await axios.delete(`${API_URL}/command/bulk/deletable`, {
        headers: { Authorization: localStorage.getItem("token") },
      });
      const ids = new Set(deletableOrders.map((o) => o._id));
      setOrders((prev) => prev.filter((o) => !ids.has(o._id)));
    } catch (err) {
      alert(err.response?.data?.msg || err.response?.data?.message || "Could not delete orders");
    }
  };

  /* ─── auth ─── */
  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  /* ─── edit modal open ─── */
  const handleOpenEdit = () => {
    setEditError("");
    setEditSuccess("");

    // base fields (all roles)
    setEditForm({
      name:         user.name         || "",
      email:        user.email        || "",
      phone_number: user.phone_number || "",
      adresse:      user.adresse      || "",
      city:         user.city         || "",
      code_postal:  user.code_postal  || "",
    });

    // partner extras
    if (isPartner) {
      setSocialList(
        user.social_contact?.length
          ? user.social_contact.map((s) => ({ name: s.name || "", url: s.url || "" }))
          : []
      );
      setAvailEdit(
        DAYS.map((day) => {
          const existing = user.availability?.find((a) => a.day === day);
          return {
            day,
            open:   existing?.open   || "09:00",
            close:  existing?.close  || "18:00",
            isOpen: existing?.isOpen !== undefined ? existing.isOpen : false,
          };
        })
      );
    }

    // driver extras
    if (isDriver) {
      setEditForm((prev) => ({ ...prev, cin: user.cin || "" }));
    }

    setShowEditModal(true);
  };

  const handleEditChange = (e) => {
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  /* ─── social list helpers ─── */
  const addSocial    = ()              => setSocialList((prev) => [...prev, { name: "", url: "" }]);
  const removeSocial = (i)            => setSocialList((prev) => prev.filter((_, idx) => idx !== i));
  const setSocialField = (i, key, v)  => setSocialList((prev) => prev.map((s, idx) => idx === i ? { ...s, [key]: v } : s));

  /* ─── availability helper ─── */
  const setAvailField = (i, key, val) =>
    setAvailEdit((prev) => prev.map((row, idx) => idx === i ? { ...row, [key]: val } : row));

  /* ─── save ─── */
  const handleEditSubmit = async () => {
    setEditLoading(true);
    setEditError("");
    setEditSuccess("");

    const payload = { ...editForm };

    if (isPartner) {
      payload.social_contact = socialList.filter((s) => s.name && s.url);
      payload.availability   = availEdit;
    }

    try {
      await axios.put(
        `${API_URL}/user/${user._id}`,
        payload,
        { headers: { Authorization: localStorage.getItem("token") } }
      );
      dispatch(updateUser(payload));
      setEditSuccess("Profile updated successfully.");
      setTimeout(() => setShowEditModal(false), 1200);
    } catch (err) {
      setEditError(err.response?.data?.msg || "Could not update profile.");
    }
    setEditLoading(false);
  };

  /* ─── guard ─── */
  if (!user)
    return (
      <div style={{ textAlign: "center", marginTop: "100px", fontFamily: "'DM Sans', sans-serif" }}>
        <h3>Please log in first</h3>
        <p style={{ color: "#8a8680", marginTop: 8 }}>Sign in to see your profile and orders.</p>
        <button
          onClick={() => navigate("/login")}
          style={{
            marginTop: 14,
            border: "none",
            background: "#1a1714",
            color: "#fff",
            padding: "11px 24px",
            borderRadius: 10,
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Sign in
        </button>
      </div>
    );

  /* ─── order helpers ─── */
  const getStatusKey = (company, order) => {
    const ds = order?.delivery_status;
    if (ds === "delivered")  return "delivered";
    if (ds === "picked_up")  return "picked_up";
    if (ds === "on_the_way") return "on_the_way";
    if (company.status === "accepted") return "preparing";
    if (company.status === "rejected") return "rejected";
    return "pending";
  };

  const isTrackable    = (order)   => order.delivery_status === "picked_up";
  const hasItemDetails = (company) =>
    company.status === "accepted" &&
    ((company.items?.length > 0) || (company.rejected_items?.length > 0));

  /* ─── shared info fields ─── */
  const baseInfoFields = [
    { icon: <Icon.User />,     label: "Full Name",   value: user.name,         full: false },
    { icon: <Icon.Mail />,     label: "Email",        value: user.email,        full: false },
    { icon: <Icon.Phone />,    label: "Phone",        value: user.phone_number, full: false },
    { icon: <Icon.Building />, label: "City",         value: user.city,         full: false },
    { icon: <Icon.MapPin />,   label: "Address",      value: user.adresse,      full: true  },
    { icon: <Icon.Hash />,     label: "Postal Code",  value: user.code_postal,  full: false },
  ];

  /* ─── avatar class ─── */
  const avatarClass = isPartner ? "profil-avatar profil-avatar--partner"
                    : isDriver  ? "profil-avatar profil-avatar--driver"
                    : "profil-avatar";

  /* ─── role label ─── */
  const roleLabel = isPartner ? "Partner" : isDriver ? "Delivery Driver" : "Customer";
  const rolePillClass = isPartner ? "profil-role-pill profil-role-pill--partner"
                      : isDriver  ? "profil-role-pill profil-role-pill--driver"
                      : "profil-role-pill profil-role-pill--user";

  const todayName = getTodayName();

  /* ──────────────────────────────────────
     RENDER
  ────────────────────────────────────── */
  return (

  <div className="profil-page">

    <Navbarr
      searchQuery={searchQuery}
      onSearchChange={(e) => setSearchQuery(e.target.value)}
      onSearchSubmit={handleSearchSubmit}
      showScrollSearch={showScrollSearch}
    />




      {/* ══ HERO ══ */}
      <div className="profil-hero">
        <div className="profil-hero-inner">
          <div className={avatarClass}>{user.name?.[0]?.toUpperCase()}</div>

          <div className="profil-hero-text">
            <div className="profil-hero-eyebrow">My Account</div>
            <h1 className="profil-name">{user.name}</h1>
            <p className="profil-email">{user.email}</p>
            <div className={rolePillClass}>
              {isPartner && <Icon.Store />}
              {isDriver  && <Icon.Truck />}
              {isUser    && <Icon.User />}
              {roleLabel}
            </div>

            {/* Partner: live store open/closed */}
            {isPartner && storeOpen !== null && (
              <div className={`profil-store-status ${storeOpen ? "profil-store-status--open" : "profil-store-status--closed"}`}>
                <span className="profil-store-status-dot" />
                {storeOpen ? "Store Open Now" : "Store Closed"}
              </div>
            )}

            {/* Driver: current driver status */}
            {isDriver && (
              <div className={`profil-driver-status profil-driver-status--${user.driver_status || "offline"}`}>
                {user.driver_status === "available" ? <Icon.Wifi /> : <Icon.WifiOff />}
                {user.driver_status === "available" ? "Available" : user.driver_status === "busy" ? "On Delivery" : "Offline"}
              </div>
            )}
          </div>

          <div className="profil-hero-actions">
            <button onClick={handleOpenEdit} className="profil-edit-btn">
              <Icon.Edit /> Edit Profile
            </button>
            <button onClick={handleLogout} className="profil-logout-btn">
              <Icon.LogOut /> Sign Out
            </button>
          </div>
        </div>

        {/* ══ TABS ══ */}
        <div className="profil-tab-row">
          <button
            className={`profil-tab${activeTab === "info" ? " active" : ""}`}
            onClick={() => setActiveTab("info")}
          >
            My Info
          </button>
          {isUser && (
            <button
              className={`profil-tab${activeTab === "orders" ? " active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >
              My Orders
            </button>
          )}
          {isPartner && (
            <button
              className={`profil-tab${activeTab === "schedule" ? " active" : ""}`}
              onClick={() => setActiveTab("schedule")}
            >
              Hours & Availability
            </button>
          )}
        </div>
      </div>

      {/* ══ CONTENT ══ */}
      <div className="profil-content">

        {/* ─── INFO TAB ─── */}
        {activeTab === "info" && (
          <>
            {/* Base info — all roles */}
            <div className="profil-section-header">
              <span className="profil-section-title">Personal Information</span>
              <span className="profil-section-line" />
            </div>
            <div className="profil-info-grid">
              {baseInfoFields.map((field) => (
                <div key={field.label} className={`profil-info-card${field.full ? " profil-info-card--full" : ""}`}>
                  <div className="profil-info-icon-wrap">{field.icon}</div>
                  <div className="profil-info-text">
                    <div className="profil-info-label">{field.label}</div>
                    <div className={`profil-info-value${!field.value ? " profil-info-value--empty" : ""}`}>
                      {field.value || "Not set"}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Partner extra info */}
            {isPartner && (
              <>
                <div className="profil-section-header">
                  <span className="profil-section-title">Business Details</span>
                  <span className="profil-section-line" />
                </div>
                <div className="profil-info-grid">
                  {/* Category */}
                  <div className="profil-info-card">
                    <div className="profil-info-icon-wrap"><Icon.Tag /></div>
                    <div className="profil-info-text">
                      <div className="profil-info-label">Category</div>
                      <div className={`profil-info-value${!user.category ? " profil-info-value--empty" : ""}`}>
                        {user.category || "Not set"}
                      </div>
                    </div>
                  </div>

                  {/* Account status */}
                  <div className="profil-info-card">
                    <div className="profil-info-icon-wrap"><Icon.CheckCircle /></div>
                    <div className="profil-info-text">
                      <div className="profil-info-label">Account Status</div>
                      <div style={{ marginTop: "4px" }}>
                        <span className={`profil-account-status profil-account-status--${user.account_status || "pending"}`}>
                          {(user.account_status || "pending").charAt(0).toUpperCase() + (user.account_status || "pending").slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Company types */}
                  {user.company_type?.length > 0 && (
                    <div className="profil-info-card profil-info-card--full">
                      <div className="profil-info-icon-wrap"><Icon.Building /></div>
                      <div className="profil-info-text">
                        <div className="profil-info-label">Company Types</div>
                        <div className="profil-types-list" style={{ marginTop: "6px" }}>
                          {user.company_type.map((t) => (
                            <span key={t} className="profil-type-tag">{t}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Social links */}
                {user.social_contact?.length > 0 && (
                  <>
                    <div className="profil-section-header">
                      <span className="profil-section-title">Social &amp; Links</span>
                      <span className="profil-section-line" />
                    </div>
                    <div className="profil-social-list">
                      {user.social_contact.map((s, i) => (
                        <a
                          key={i}
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="profil-social-link"
                        >
                          <Icon.Globe />
                          {s.name}
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            {/* Driver extra info */}
            {isDriver && (
              <>
                <div className="profil-section-header">
                  <span className="profil-section-title">Driver Details</span>
                  <span className="profil-section-line" />
                </div>
                <div className="profil-info-grid">
                  {/* CIN */}
                  <div className="profil-info-card">
                    <div className="profil-info-icon-wrap"><Icon.CreditCard /></div>
                    <div className="profil-info-text">
                      <div className="profil-info-label">National ID (CIN)</div>
                      <div style={{ marginTop: "4px" }}>
                        {user.cin
                          ? <span className="profil-cin-badge">{user.cin}</span>
                          : <span className="profil-info-value profil-info-value--empty">Not set</span>
                        }
                      </div>
                    </div>
                  </div>

                  {/* Account status */}
                  <div className="profil-info-card">
                    <div className="profil-info-icon-wrap"><Icon.CheckCircle /></div>
                    <div className="profil-info-text">
                      <div className="profil-info-label">Account Status</div>
                      <div style={{ marginTop: "4px" }}>
                        <span className={`profil-account-status profil-account-status--${user.account_status || "pending"}`}>
                          {(user.account_status || "pending").charAt(0).toUpperCase() + (user.account_status || "pending").slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Driver status */}
                  <div className="profil-info-card">
                    <div className="profil-info-icon-wrap"><Icon.Wifi /></div>
                    <div className="profil-info-text">
                      <div className="profil-info-label">Current Status</div>
                      <div style={{ marginTop: "4px" }}>
                        <span className={`profil-driver-status profil-driver-status--${user.driver_status || "offline"}`}>
                          {user.driver_status === "available" ? <Icon.Wifi size={13}/> : <Icon.WifiOff size={13}/>}
                          {user.driver_status === "available" ? "Available" : user.driver_status === "busy" ? "On Delivery" : "Offline"}
                        </span>
                      </div>
                    </div>
                  </div>


                </div>
              </>
            )}
          </>
        )}

        {/* ─── ORDERS TAB (user only) ─── */}
        {activeTab === "orders" && isUser && (
          <div>
            <div className="profil-orders-toolbar">
              <div className="profil-orders-count">
                {orders.length} {orders.length === 1 ? "Order" : "Orders"}
              </div>
              {hasDeletable && (
                <button onClick={handleDeleteAll} className="profil-delete-all-btn">
                  <Icon.Trash /> Delete Completed ({deletableOrders.length})
                </button>
              )}
            </div>

            {ordersError && (
              <div className="profil-orders-error">{ordersError}</div>
            )}

            {loadingOrders ? (
              <div className="profil-empty">
                <div className="profil-spinner" />
                Loading your orders…
              </div>
            ) : orders.length === 0 ? (
              <div className="profil-empty">
                <div className="profil-empty-icon"><Icon.Package /></div>
                <div className="profil-empty-title">No orders yet</div>
                Start shopping to see your orders here.
              </div>
            ) : (
              <div className="profil-orders-list">
                {orders.map((order) => (
                  <div key={order._id} className="profil-order-card">
                    <div className="profil-order-header">
                      <div className="profil-order-left">
                        <div className="profil-order-id">Order #{order._id.slice(-6).toUpperCase()}</div>
                        <div className="profil-order-date">
                          {new Date(order.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                        </div>
                      </div>
                      <div className="profil-order-right">
                        <div className="profil-order-total">{order.grand_total?.toFixed(2)} DT</div>
                        {isDeletable(order) && (
                          <button onClick={() => handleDeleteOne(order._id)} className="profil-delete-one-btn" title="Delete this order">
                            <Icon.Trash />
                          </button>
                        )}
                      </div>
                    </div>

                    {isTrackable(order) && (
                      <div className="profil-track-banner">
                        <div className="profil-track-banner-text">
                          <div className="profil-track-banner-icon"><Icon.Car /></div>
                          <div>
                            <div className="profil-track-banner-title">Your order is on the way!</div>
                            <div className="profil-track-banner-sub">The driver has picked up your package</div>
                          </div>
                        </div>
                        <button onClick={() => navigate(`/track/${order._id}`)} className="profil-track-btn">
                          <Icon.MapPinFill /> Track Driver
                        </button>
                      </div>
                    )}

                    {order.companies?.map((company) => {
                      const statusKey    = getStatusKey(company, order);
                      const showDetails  = hasItemDetails(company);
                      const expanded     = isItemsExpanded(order._id, company._id);
                      const acceptedItems = company.items || [];
                      const rejectedItems = company.rejected_items || [];

                      return (
                        <div key={company._id} className="profil-company-block">
                          <div className="profil-company-row">
                            <div>
                              <div className="profil-company-name">
                                <span className="profil-company-icon"><Icon.Store /></span>
                                {company.company_name}
                              </div>
                              <div className="profil-company-sub">
                                {acceptedItems.length} accepted
                                {rejectedItems.length > 0 && (
                                  <span className="profil-company-sub-rejected"> · {rejectedItems.length} rejected</span>
                                )}
                                {" · "}{company.company_subtotal?.toFixed(2)} DT
                              </div>
                            </div>
                            <div className="profil-company-row-right">
                              <StatusBadge statusKey={statusKey} />
                              {showDetails && (
                                <button onClick={() => toggleItems(order._id, company._id)} className="profil-toggle-btn">
                                  {expanded ? "Hide Items" : "View Items"}
                                </button>
                              )}
                            </div>
                          </div>

                          {showDetails && expanded && (
                            <div className="profil-items-section">
                              {acceptedItems.length > 0 && (
                                <div style={{ marginBottom: rejectedItems.length > 0 ? "16px" : 0 }}>
                                  <div className="profil-items-section-title">
                                    <span className="profil-accepted-dot" /> Accepted Items
                                  </div>
                                  <div className="profil-items-list">
                                    {acceptedItems.map((item) => (
                                      <div key={item._id} className="profil-item-row">
                                        {item.img && (
                                          <img src={item.img} alt={item.product_name} className="profil-item-img" onError={(e) => { e.target.style.display = "none"; }} />
                                        )}
                                        <div className="profil-item-info">
                                          <div className="profil-item-name">{item.product_name}</div>
                                          <div className="profil-item-meta">
                                            Qty: {item.quantity}
                                            {item.color && <span> · {item.color}</span>}
                                            {item.size  && <span> · Size {item.size}</span>}
                                          </div>
                                        </div>
                                        <div className="profil-item-price">{item.subtotal?.toFixed(2)} DT</div>
                                        <span className="profil-item-accepted-badge">✓</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {rejectedItems.length > 0 && (
                                <div>
                                  <div className="profil-items-section-title">
                                    <span className="profil-rejected-dot" /> Rejected Items
                                  </div>
                                  <div className="profil-items-list">
                                    {rejectedItems.map((item, idx) => (
                                      <div key={item._id || idx} className="profil-item-row profil-item-row--rejected">
                                        {item.img && (
                                          <img src={item.img} alt={item.product_name} className="profil-item-img profil-item-img--rejected" onError={(e) => { e.target.style.display = "none"; }} />
                                        )}
                                        <div className="profil-item-info">
                                          <div className="profil-item-name profil-item-name--rejected">{item.product_name}</div>
                                          <div className="profil-item-meta">
                                            Qty: {item.quantity}
                                            {item.color && <span> · {item.color}</span>}
                                            {item.size  && <span> · Size {item.size}</span>}
                                          </div>
                                          {item.item_rejection_reason && (
                                            <div className="profil-rejection-reason">
                                              <Icon.AlertCircle /> {item.item_rejection_reason}
                                            </div>
                                          )}
                                        </div>
                                        <div className="profil-item-price profil-item-price--rejected">{item.subtotal?.toFixed(2)} DT</div>
                                        <span className="profil-item-rejected-badge">✕</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─── SCHEDULE TAB (partner only) ─── */}
        {activeTab === "schedule" && isPartner && (
          <>
            <div className="profil-section-header">
              <span className="profil-section-title">Opening Hours</span>
              <span className="profil-section-line" />
            </div>

            {(!user.availability || user.availability.length === 0) ? (
              <div className="profil-empty">
                <div className="profil-empty-icon"><Icon.Clock /></div>
                <div className="profil-empty-title">No schedule set</div>
                Edit your profile to add your opening hours.
              </div>
            ) : (
              <div className="profil-avail-grid">
                {DAYS.map((day) => {
                  const slot   = user.availability.find((a) => a.day === day);
                  const isOpen = slot?.isOpen;
                  const isToday = day === todayName;
                  return (
                    <div key={day} className={`profil-avail-row${!isOpen ? " profil-avail-row--closed" : ""}`}>
                      <span className="profil-avail-status-dot profil-avail-status-dot--" style={{ background: isOpen ? "var(--p-green)" : "var(--p-surface3)" }} />
                      <span className="profil-avail-day">{day}</span>
                      {isToday && <span className="profil-avail-today">Today</span>}
                      {isOpen
                        ? <span className="profil-avail-hours">{slot.open} – {slot.close}</span>
                        : <span className="profil-avail-closed-label">Closed</span>
                      }
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* ══════════════════════════════════════
          EDIT MODAL
      ══════════════════════════════════════ */}
      {showEditModal && (
        <div
          className="profil-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) setShowEditModal(false); }}
        >
          <div className={`profil-modal${isPartner ? " profil-modal--wide" : ""}`}>
            <div className="profil-modal-eyebrow">Edit</div>
            <h3 className="profil-modal-title">Update Profile</h3>

            {editError   && <div className="profil-error-msg">{editError}</div>}
            {editSuccess && (
              <div className="profil-success-msg">
                <Icon.CheckCircle /> {editSuccess}
              </div>
            )}

            {/* ── BASE FIELDS ── */}
            <div className="profil-modal-fields">
              {[
                { label: "Full Name",    name: "name",         type: "text",  full: false },
                { label: "Email",        name: "email",        type: "email", full: false },
                { label: "Phone Number", name: "phone_number", type: "text",  full: false },
                { label: "City",         name: "city",         type: "text",  full: false },
                { label: "Address",      name: "adresse",      type: "text",  full: true  },
                { label: "Postal Code",  name: "code_postal",  type: "text",  full: false },
              ].map((field) => (
                <div key={field.name} className={`profil-field-group${field.full ? " profil-field-group--full" : ""}`}>
                  <label className="profil-field-label">{field.label}</label>
                  <input
                    type={field.type}
                    name={field.name}
                    value={editForm[field.name] || ""}
                    onChange={handleEditChange}
                    className="profil-field-input"
                    placeholder={field.label}
                  />
                </div>
              ))}

              {/* Driver CIN */}
              {isDriver && (
                <div className="profil-field-group profil-field-group--full">
                  <label className="profil-field-label">National ID (CIN)</label>
                  <input
                    type="text"
                    name="cin"
                    value={editForm.cin || ""}
                    onChange={handleEditChange}
                    className="profil-field-input"
                    placeholder="CIN number"
                  />
                </div>
              )}
            </div>

            {/* ── PARTNER: SOCIAL LINKS ── */}
            {isPartner && (
              <>
                <div className="profil-modal-section">Social Links</div>
                <div className="profil-social-edit-list">
                  {socialList.map((s, i) => (
                    <div key={i} className="profil-social-edit-row">
                      <input
                        className="profil-field-input profil-social-edit-name"
                        placeholder="Platform (e.g. Facebook)"
                        value={s.name}
                        onChange={(e) => setSocialField(i, "name", e.target.value)}
                      />
                      <input
                        className="profil-field-input profil-social-edit-url"
                        placeholder="URL"
                        value={s.url}
                        onChange={(e) => setSocialField(i, "url", e.target.value)}
                      />
                      <button className="profil-social-remove-btn" onClick={() => removeSocial(i)} type="button">
                        <Icon.X />
                      </button>
                    </div>
                  ))}
                </div>
                <button className="profil-add-social-btn" onClick={addSocial} type="button">
                  <Icon.Plus /> Add Link
                </button>

                {/* ── PARTNER: AVAILABILITY ── */}
                <div className="profil-modal-section">Opening Hours</div>
                <div className="profil-avail-edit-list">
                  {availEdit.map((row, i) => (
                    <div key={row.day} className="profil-avail-edit-row">
                      <input
                        type="checkbox"
                        className="profil-avail-edit-check"
                        checked={row.isOpen}
                        onChange={(e) => setAvailField(i, "isOpen", e.target.checked)}
                        id={`avail-${i}`}
                      />
                      <label htmlFor={`avail-${i}`} className="profil-avail-edit-day">{row.day}</label>
                      {row.isOpen ? (
                        <div className="profil-avail-edit-times">
                          <input
                            type="time"
                            className="profil-avail-edit-time"
                            value={row.open}
                            onChange={(e) => setAvailField(i, "open", e.target.value)}
                          />
                          <span className="profil-avail-edit-sep">to</span>
                          <input
                            type="time"
                            className="profil-avail-edit-time"
                            value={row.close}
                            onChange={(e) => setAvailField(i, "close", e.target.value)}
                          />
                        </div>
                      ) : (
                        <span className="profil-avail-edit-closed">Closed</span>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="profil-modal-actions">
              <button onClick={() => setShowEditModal(false)} className="profil-cancel-btn" disabled={editLoading}>
                Cancel
              </button>
              <button onClick={handleEditSubmit} className="profil-save-btn" disabled={editLoading}>
                <Icon.Save />
                {editLoading ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profil;