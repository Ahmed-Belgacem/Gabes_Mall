import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbarr from "./Navbarr";

// ── Fonts injected inline ──────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600;700;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap";
document.head.appendChild(fontLink);

// ── Helpers ────────────────────────────────────────────────────────────────────
const token = () => localStorage.getItem("token");
const headers = () => ({ Authorization: token() });

const ROLE_COLORS = {
  user:             { bg: "#EFF6FF", text: "#1D4ED8" },
  partner:          { bg: "#FFF7ED", text: "#C2410C" },
  delivery:         { bg: "#F0FDF4", text: "#15803D" },
  delivery_company: { bg: "#FAF5FF", text: "#7E22CE" },
  admin:            { bg: "#FFF1F2", text: "#BE123C" },
};

const STATUS_COLORS = {
  pending:  { bg: "#FFFBEB", text: "#B45309" },
  approved: { bg: "#F0FDF4", text: "#15803D" },
  rejected: { bg: "#FFF1F2", text: "#BE123C" },
};

const ORDER_STATUS_COLORS = {
  pending:   { bg: "#FFFBEB", text: "#B45309" },
  accepted:  { bg: "#F0FDF4", text: "#15803D" },
  rejected:  { bg: "#FFF1F2", text: "#BE123C" },
  delivered: { bg: "#EFF6FF", text: "#1D4ED8" },
};

// ── SVG Icons ──────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 18, stroke = "currentColor", fill = "none", strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const IconBarChart = ({ size }) => (
  <svg width={size||18} height={size||18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
  </svg>
);

const IconUsers = ({ size }) => (
  <svg width={size||18} height={size||18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const IconPackage = ({ size }) => (
  <svg width={size||18} height={size||18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

const IconDollarSign = ({ size }) => (
  <svg width={size||18} height={size||18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
  </svg>
);

const IconTag = ({ size }) => (
  <svg width={size||18} height={size||18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
  </svg>
);

const IconCheck = ({ size }) => (
  <svg width={size||14} height={size||14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const IconX = ({ size }) => (
  <svg width={size||14} height={size||14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const IconTrash = ({ size }) => (
  <svg width={size||14} height={size||14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

const IconEdit = ({ size }) => (
  <svg width={size||14} height={size||14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const IconSearch = ({ size }) => (
  <svg width={size||15} height={size||15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const IconAlert = ({ size }) => (
  <svg width={size||18} height={size||18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const IconStore = ({ size }) => (
  <svg width={size||13} height={size||13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const IconLock = ({ size }) => (
  <svg width={size||40} height={size||40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const IconPlus = ({ size }) => (
  <svg width={size||14} height={size||14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

// ── Stat Card ──────────────────────────────────────────────────────────────────
function StatCard({ label, value, Icon: IconComp, color, bg }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 14,
      padding: "20px 22px",
      boxShadow: "0 1px 8px rgba(15,23,42,0.07)",
      border: "1px solid #F1F5F9",
      display: "flex",
      alignItems: "center",
      gap: 16,
      flex: 1,
      minWidth: 160,
    }}>
      <div style={{
        width: 46, height: 46,
        borderRadius: 12,
        background: bg,
        display: "flex", alignItems: "center", justifyContent: "center",
        color,
      }}>
        <IconComp size={20} />
      </div>
      <div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#0F172A", fontFamily: "Fraunces, Georgia, serif", lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
export default function AdminDashboard() {
  const loggedUser  = useSelector((state) => state.user.user);
  const [activeTab, setActiveTab] = useState("overview");

  const [users,      setUsers]      = useState([]);
  const [orders,     setOrders]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);

  const [roleFilter,    setRoleFilter]    = useState("all");
  const [statusFilter,  setStatusFilter]  = useState("all");
  const [userSearch,    setUserSearch]    = useState("");
  const [catForm,       setCatForm]       = useState({ name: "", img: "", company_types: "" });
  const [editingCat,    setEditingCat]    = useState(null);
  const [catMsg,        setCatMsg]        = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);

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

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [uRes, oRes, cRes] = await Promise.all([
        axios.get("http://localhost:5000/user",        { headers: headers() }),
        axios.get("http://localhost:5000/command",     { headers: headers() }),
        axios.get("http://localhost:5000/category"),
      ]);
      setUsers(uRes.data.users || []);
      setOrders(oRes.data.orders || []);
      setCategories(cRes.data.categories || []);
    } catch (err) { console.log(err); }
    setLoading(false);
  };

  const totalRevenue      = orders.reduce((s, o) => s + (o.platform_total_revenue || 0), 0);
  const totalCommission   = orders.reduce((s, o) => s + (o.total_commission || 0), 0);
  const totalDeliveryFees = orders.reduce((s, o) => s + (o.platform_delivery_total || 0), 0);
  const pendingPartners   = users.filter((u) => u.user_category === "partner"  && u.account_status === "pending").length;
  const pendingDrivers    = users.filter((u) => u.user_category === "delivery" && u.account_status === "pending").length;

  const approveUser = async (id) => {
    await axios.put(`http://localhost:5000/user/approve/${id}`, {}, { headers: headers() });
    fetchAll();
  };
  const rejectUser = async (id) => {
    await axios.put(`http://localhost:5000/user/drivers/reject/${id}`, {}, { headers: headers() });
    await axios.put(`http://localhost:5000/user/${id}`, { account_status: "rejected" }, { headers: headers() });
    fetchAll();
  };
  const deleteUser = async (id) => {
    await axios.delete(`http://localhost:5000/user/${id}`, { headers: headers() });
    setDeleteConfirm(null);
    fetchAll();
  };

  const saveCategory = async () => {
    const payload = {
      name: catForm.name.trim(),
      img: catForm.img.trim(),
      company_types: catForm.company_types.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingCat) {
        await axios.put(`http://localhost:5000/category/${editingCat}`, payload);
        setCatMsg("Category updated successfully");
      } else {
        await axios.post("http://localhost:5000/category/add", payload);
        setCatMsg("Category added successfully");
      }
      setCatForm({ name: "", img: "", company_types: "" });
      setEditingCat(null);
      fetchAll();
      setTimeout(() => setCatMsg(""), 3000);
    } catch { setCatMsg("Error saving category"); }
  };

  const startEditCat = (cat) => {
    setEditingCat(cat._id);
    setCatForm({ name: cat.name, img: cat.img || "", company_types: (cat.company_types || []).join(", ") });
    setActiveTab("categories");
  };

  const deleteCategory = async (id) => {
    await axios.delete(`http://localhost:5000/category/${id}`);
    fetchAll();
  };

  const filteredUsers = users.filter((u) => {
    const matchRole   = roleFilter === "all" || u.user_category === roleFilter;
    const matchStatus = statusFilter === "all" || u.account_status === statusFilter;
    const matchSearch = !userSearch ||
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase());
    return matchRole && matchStatus && matchSearch;
  });

  if (!loggedUser || loggedUser.user_category !== "admin") {
    return (
      <div style={{ textAlign: "center", marginTop: 100, fontFamily: "Plus Jakarta Sans, sans-serif" }}>
        <div style={{ color: "#CBD5E1", marginBottom: 16 }}><IconLock size={52} /></div>
        <h2 style={{ color: "#0F172A", fontFamily: "Fraunces, serif", fontWeight: 700 }}>Admin access only</h2>
      </div>
    );
  }

  const TABS = [
    { key: "overview",   label: "Overview",    IconComp: IconBarChart,   badge: 0 },
    { key: "users",      label: "Users",       IconComp: IconUsers,      badge: pendingPartners + pendingDrivers },
    { key: "orders",     label: "Orders",      IconComp: IconPackage,    badge: 0 },
    { key: "revenue",    label: "Revenue",     IconComp: IconDollarSign, badge: 0 },
    { key: "categories", label: "Categories",  IconComp: IconTag,        badge: 0 },
  ];

  const s = adminStyles;

  return (
    <div style={s.page}>

      {/* ── NAVBAR — full width at top ── */}
      <Navbarr
        searchQuery={searchQuery}
        onSearchChange={(e) => setSearchQuery(e.target.value)}
        onSearchSubmit={handleSearchSubmit}
        showScrollSearch={showScrollSearch}
      />

      {/* ── BODY: sidebar + main side by side ── */}
      <div style={s.pageBody}>

        {/* ── SIDEBAR ── */}
        <aside style={s.sidebar}>
          <div style={s.sidebarHead}>
            <div style={s.sidebarLogoIcon}><IconLock size={16} /></div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: "#F8FAFC", fontFamily: "Fraunces, serif" }}>Admin Panel</div>
              <div style={{ fontSize: 12, color: "#64748B" }}>{loggedUser.name}</div>
            </div>
          </div>
          <div style={s.sidebarDivider} />
          <nav>
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{ ...s.navBtn, ...(active ? s.navBtnActive : {}) }}
                >
                  <span style={{ color: active ? "#6366F1" : "#475569" }}><tab.IconComp size={16} /></span>
                  <span style={{ flex: 1, textAlign: "left" }}>{tab.label}</span>
                  {tab.badge > 0 && <span style={s.navBadge}>{tab.badge}</span>}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* ── MAIN ── */}
        <main style={s.main}>
          {loading ? (
            <div style={{ textAlign: "center", marginTop: 80, color: "#94A3B8", fontSize: 16, fontFamily: "Plus Jakarta Sans" }}>
              Loading data...
            </div>
          ) : (
            <>

              {/* ═══ OVERVIEW ═══════════════════════════════════════════════ */}
              {activeTab === "overview" && (
                <div>
                  <div style={s.pageHeaderRow}>
                    <div>
                      <div style={s.pageEyebrow}>Command Centre</div>
                      <h2 style={s.pageTitle}>Overview</h2>
                    </div>
                  </div>

                  <div style={s.statsRow}>
                    <StatCard label="Total Users"       value={users.length}               Icon={IconUsers}      color="#4F46E5" bg="#EEF2FF" />
                    <StatCard label="Total Orders"      value={orders.length}              Icon={IconPackage}    color="#0E7490" bg="#ECFEFF" />
                    <StatCard label="Platform Revenue"  value={`${totalRevenue.toFixed(2)} DT`} Icon={IconDollarSign} color="#15803D" bg="#F0FDF4" />
                    <StatCard label="Pending Approvals" value={pendingPartners + pendingDrivers} Icon={IconAlert} color="#B45309" bg="#FFFBEB" />
                  </div>

                  {(pendingPartners + pendingDrivers) > 0 && (
                    <div style={s.section}>
                      <div style={s.sectionHdr}>
                        <h3 style={s.sectionTitle}>Requires Attention</h3>
                      </div>
                      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                        {pendingPartners > 0 && (
                          <div
                            style={s.alertChip}
                            onClick={() => { setRoleFilter("partner"); setStatusFilter("pending"); setActiveTab("users"); }}
                          >
                            <IconStore size={14} />
                            {pendingPartners} partner{pendingPartners > 1 ? "s" : ""} awaiting approval
                            <span style={{ marginLeft: 6, opacity: 0.7 }}>→</span>
                          </div>
                        )}
                        {pendingDrivers > 0 && (
                          <div
                            style={{ ...s.alertChip, background: "#EFF6FF", border: "1.5px solid #93C5FD", color: "#1D4ED8" }}
                            onClick={() => { setRoleFilter("delivery"); setStatusFilter("pending"); setActiveTab("users"); }}
                          >
                            <IconPackage size={14} />
                            {pendingDrivers} driver{pendingDrivers > 1 ? "s" : ""} awaiting approval
                            <span style={{ marginLeft: 6, opacity: 0.7 }}>→</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div style={s.section}>
                    <div style={s.sectionHdr}>
                      <h3 style={s.sectionTitle}>Recent Orders</h3>
                      <button style={s.linkBtn} onClick={() => setActiveTab("orders")}>View all →</button>
                    </div>
                    {orders.slice(0, 6).map((order, i) => (
                      <div key={order._id} style={{ ...s.recentRow, borderBottom: i === Math.min(5, orders.length - 1) ? "none" : "1px solid #F1F5F9" }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13, color: "#0F172A", fontFamily: "monospace" }}>
                            #{order._id.slice(-6).toUpperCase()}
                          </div>
                          <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 2 }}>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div style={{ fontSize: 12, color: "#64748B" }}>
                          {order.companies?.length} partner{order.companies?.length !== 1 ? "s" : ""}
                        </div>
                        <div style={{ fontWeight: 700, color: "#15803D", fontSize: 14 }}>
                          {order.grand_total?.toFixed(2)} DT
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ═══ USERS ══════════════════════════════════════════════════ */}
              {activeTab === "users" && (
                <div>
                  <div style={s.pageHeaderRow}>
                    <div>
                      <div style={s.pageEyebrow}>Management</div>
                      <h2 style={s.pageTitle}>Users</h2>
                    </div>
                  </div>

                  <div style={s.filterBar}>
                    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                      <span style={{ position: "absolute", left: 11, color: "#94A3B8" }}><IconSearch size={14} /></span>
                      <input
                        style={{ ...s.input, paddingLeft: 34 }}
                        placeholder="Search name or email..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                      />
                    </div>
                    <select style={s.select} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                      <option value="all">All Roles</option>
                      <option value="user">Users</option>
                      <option value="partner">Partners</option>
                      <option value="delivery">Drivers</option>
                      <option value="delivery_company">Delivery Company</option>
                      <option value="admin">Admins</option>
                    </select>
                    <select style={s.select} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <span style={{ fontSize: 12, color: "#94A3B8", alignSelf: "center" }}>
                      {filteredUsers.length} result{filteredUsers.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div style={s.tableWrap}>
                    <table style={s.table}>
                      <thead>
                        <tr style={s.tHead}>
                          <th style={s.th}>Name</th>
                          <th style={s.th}>Email</th>
                          <th style={s.th}>Role</th>
                          <th style={s.th}>Status</th>
                          <th style={s.th}>City</th>
                          <th style={s.th}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u) => (
                          <tr key={u._id} style={s.tr}>
                            <td style={s.td}>
                              <div style={{ fontWeight: 600, fontSize: 14, color: "#0F172A" }}>{u.name}</div>
                              {u.cin && <div style={{ fontSize: 11, color: "#94A3B8" }}>CIN: {u.cin}</div>}
                            </td>
                            <td style={{ ...s.td, color: "#475569", fontSize: 13 }}>{u.email}</td>
                            <td style={s.td}>
                              <span style={{ ...s.pill, background: ROLE_COLORS[u.user_category]?.bg, color: ROLE_COLORS[u.user_category]?.text }}>
                                {u.user_category}
                              </span>
                            </td>
                            <td style={s.td}>
                              {u.account_status ? (
                                <span style={{ ...s.pill, background: STATUS_COLORS[u.account_status]?.bg, color: STATUS_COLORS[u.account_status]?.text }}>
                                  {u.account_status}
                                </span>
                              ) : <span style={{ color: "#CBD5E1" }}>—</span>}
                            </td>
                            <td style={{ ...s.td, color: "#64748B", fontSize: 13 }}>{u.city || "—"}</td>
                            <td style={s.td}>
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                {u.account_status === "pending" && (
                                  <>
                                    <button onClick={() => approveUser(u._id)} style={s.approveBtn}><IconCheck size={12} /> Approve</button>
                                    <button onClick={() => rejectUser(u._id)} style={s.rejectBtn}><IconX size={12} /> Reject</button>
                                  </>
                                )}
                                {u.user_category !== "admin" && (
                                  deleteConfirm === u._id ? (
                                    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                                      <span style={{ fontSize: 12, color: "#BE123C" }}>Confirm?</span>
                                      <button onClick={() => deleteUser(u._id)} style={s.confirmDeleteBtn}>Yes</button>
                                      <button onClick={() => setDeleteConfirm(null)} style={s.cancelBtn}>No</button>
                                    </div>
                                  ) : (
                                    <button onClick={() => setDeleteConfirm(u._id)} style={s.deleteBtn}><IconTrash size={12} /></button>
                                  )
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filteredUsers.length === 0 && <div style={s.empty}>No users match the current filters</div>}
                  </div>
                </div>
              )}

              {/* ═══ ORDERS ═════════════════════════════════════════════════ */}
              {activeTab === "orders" && (
                <div>
                  <div style={s.pageHeaderRow}>
                    <div>
                      <div style={s.pageEyebrow}>Management</div>
                      <h2 style={s.pageTitle}>Orders</h2>
                    </div>
                  </div>

                  <div style={s.statsRow}>
                    <StatCard label="Total Orders"    value={orders.length}  Icon={IconPackage}    color="#4F46E5" bg="#EEF2FF" />
                    <StatCard label="Grand Total"     value={`${orders.reduce((s,o)=>s+(o.grand_total||0),0).toFixed(2)} DT`}  Icon={IconDollarSign} color="#15803D" bg="#F0FDF4" />
                    <StatCard label="Avg Order Value" value={orders.length ? `${(orders.reduce((s,o)=>s+(o.grand_total||0),0)/orders.length).toFixed(2)} DT` : "0 DT"} Icon={IconBarChart} color="#0E7490" bg="#ECFEFF" />
                    <StatCard label="Partners Used"   value={[...new Set(orders.flatMap(o=>o.companies?.map(c=>c.partner_id)))].length} Icon={IconStore} color="#C2410C" bg="#FFF7ED" />
                  </div>

                  <div style={s.tableWrap}>
                    <table style={s.table}>
                      <thead>
                        <tr style={s.tHead}>
                          <th style={s.th}>Order ID</th>
                          <th style={s.th}>Date</th>
                          <th style={s.th}>Customer</th>
                          <th style={s.th}>Partners</th>
                          <th style={s.th}>Grand Total</th>
                          <th style={s.th}>Platform Revenue</th>
                          <th style={s.th}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => {
                          const overallStatus = order.companies?.every(c => c.status === "delivered")
                            ? "delivered"
                            : order.companies?.some(c => c.status === "accepted")
                            ? "accepted"
                            : "pending";
                          return (
                            <tr key={order._id} style={s.tr}>
                              <td style={{ ...s.td, fontWeight: 700, fontFamily: "monospace" }}>
                                #{order._id.slice(-6).toUpperCase()}
                              </td>
                              <td style={{ ...s.td, fontSize: 13, color: "#64748B" }}>
                                {new Date(order.createdAt).toLocaleDateString()}
                              </td>
                              <td style={s.td}>
                                <div style={{ fontSize: 13 }}>{order.delivery_info?.name}</div>
                                <div style={{ fontSize: 11, color: "#94A3B8" }}>{order.delivery_info?.city}</div>
                              </td>
                              <td style={s.td}>
                                {order.companies?.map((c) => (
                                  <div key={c._id} style={{ fontSize: 12, color: "#475569", marginBottom: 2, display: "flex", alignItems: "center", gap: 5 }}>
                                    <IconStore size={11} /> {c.company_name}
                                  </div>
                                ))}
                              </td>
                              <td style={{ ...s.td, fontWeight: 700, color: "#15803D" }}>
                                {order.grand_total?.toFixed(2)} DT
                              </td>
                              <td style={{ ...s.td, fontWeight: 700, color: "#4F46E5" }}>
                                {order.platform_total_revenue?.toFixed(2)} DT
                              </td>
                              <td style={s.td}>
                                <span style={{ ...s.pill, background: ORDER_STATUS_COLORS[overallStatus]?.bg, color: ORDER_STATUS_COLORS[overallStatus]?.text }}>
                                  {overallStatus}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {orders.length === 0 && <div style={s.empty}>No orders yet</div>}
                  </div>
                </div>
              )}

              {/* ═══ REVENUE ════════════════════════════════════════════════ */}
              {activeTab === "revenue" && (
                <div>
                  <div style={s.pageHeaderRow}>
                    <div>
                      <div style={s.pageEyebrow}>Analytics</div>
                      <h2 style={s.pageTitle}>Revenue Breakdown</h2>
                    </div>
                  </div>

                  <div style={s.statsRow}>
                    <StatCard label="Total Platform Revenue" value={`${totalRevenue.toFixed(2)} DT`}      Icon={IconDollarSign} color="#15803D" bg="#F0FDF4" />
                    <StatCard label="From Commissions"       value={`${totalCommission.toFixed(2)} DT`}   Icon={IconBarChart}   color="#4F46E5" bg="#EEF2FF" />
                    <StatCard label="From Delivery Fees"     value={`${totalDeliveryFees.toFixed(2)} DT`} Icon={IconPackage}    color="#C2410C" bg="#FFF7ED" />
                    <StatCard label="Total Orders"           value={orders.length}                         Icon={IconUsers}      color="#7E22CE" bg="#FAF5FF" />
                  </div>

                  <div style={s.section}>
                    <h3 style={s.sectionTitle}>Per-Partner Revenue</h3>
                    {(() => {
                      const partnerMap = {};
                      orders.forEach((order) => {
                        order.companies?.forEach((c) => {
                          const key = c.company_name;
                          if (!partnerMap[key]) partnerMap[key] = { name: key, subtotal: 0, commission: 0, orders: 0 };
                          partnerMap[key].subtotal   += c.company_subtotal || 0;
                          partnerMap[key].commission += c.commission_total || 0;
                          partnerMap[key].orders     += 1;
                        });
                      });
                      const sorted = Object.values(partnerMap).sort((a, b) => b.subtotal - a.subtotal);
                      if (!sorted.length) return <div style={s.empty}>No data yet</div>;
                      return (
                        <div style={s.tableWrap}>
                          <table style={s.table}>
                            <thead>
                              <tr style={s.tHead}>
                                <th style={s.th}>Partner</th>
                                <th style={s.th}>Orders</th>
                                <th style={s.th}>Partner Revenue</th>
                                <th style={s.th}>Platform Commission</th>
                              </tr>
                            </thead>
                            <tbody>
                              {sorted.map((p) => (
                                <tr key={p.name} style={s.tr}>
                                  <td style={{ ...s.td, fontWeight: 600, display: "flex", alignItems: "center", gap: 7 }}>
                                    <IconStore size={13} /> {p.name}
                                  </td>
                                  <td style={s.td}>{p.orders}</td>
                                  <td style={{ ...s.td, color: "#15803D", fontWeight: 700 }}>{p.subtotal.toFixed(2)} DT</td>
                                  <td style={{ ...s.td, color: "#4F46E5", fontWeight: 700 }}>{p.commission.toFixed(2)} DT</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* ═══ CATEGORIES ═════════════════════════════════════════════ */}
              {activeTab === "categories" && (
                <div>
                  <div style={s.pageHeaderRow}>
                    <div>
                      <div style={s.pageEyebrow}>Configuration</div>
                      <h2 style={s.pageTitle}>Categories</h2>
                    </div>
                  </div>

                  <div style={s.section}>
                    <h3 style={s.sectionTitle}>
                      {editingCat ? "Edit Category" : "Add New Category"}
                    </h3>
                    {catMsg && (
                      <div style={{
                        padding: "10px 16px", borderRadius: 9, marginBottom: 16,
                        background: catMsg.includes("Error") ? "#FFF1F2" : "#F0FDF4",
                        color: catMsg.includes("Error") ? "#BE123C" : "#15803D",
                        fontSize: 13, fontWeight: 600, border: `1px solid ${catMsg.includes("Error") ? "#FECDD3" : "#BBF7D0"}`,
                      }}>{catMsg}</div>
                    )}
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                      <input style={{ ...s.input, flex: 1, minWidth: 140 }} placeholder="Category name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
                      <input style={{ ...s.input, flex: 2, minWidth: 200 }} placeholder="Image URL" value={catForm.img} onChange={(e) => setCatForm({ ...catForm, img: e.target.value })} />
                      <input style={{ ...s.input, flex: 2, minWidth: 200 }} placeholder="Company types (comma-separated)" value={catForm.company_types} onChange={(e) => setCatForm({ ...catForm, company_types: e.target.value })} />
                      <button onClick={saveCategory} style={s.approveBtn}>
                        <IconPlus size={13} />
                        {editingCat ? "Save Changes" : "Add Category"}
                      </button>
                      {editingCat && (
                        <button onClick={() => { setEditingCat(null); setCatForm({ name: "", img: "", company_types: "" }); }} style={s.cancelBtn}>Cancel</button>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {categories.map((cat) => (
                      <div key={cat._id} style={s.catRow}>
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                          {cat.img ? (
                            <img src={cat.img} alt={cat.name} style={s.catImg} />
                          ) : (
                            <div style={{ ...s.catImg, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", color: "#94A3B8" }}>
                              <IconTag size={20} />
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15, color: "#0F172A" }}>{cat.name}</div>
                            <div style={{ fontSize: 12, color: "#64748B", marginTop: 3 }}>Types: {cat.company_types?.join(", ") || "none"}</div>
                            <div style={{ fontSize: 12, color: "#94A3B8" }}>Commission: {cat.commission_rate ?? 3}%</div>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button onClick={() => startEditCat(cat)} style={s.editBtn}><IconEdit size={13} /> Edit</button>
                          <button onClick={() => deleteCategory(cat._id)} style={s.deleteBtn}><IconTrash size={13} /></button>
                        </div>
                      </div>
                    ))}
                    {categories.length === 0 && <div style={s.empty}>No categories yet</div>}
                  </div>
                </div>
              )}

            </>
          )}
        </main>

      </div>{/* end pageBody */}
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const adminStyles = {
  // ── CHANGED: column direction so navbar spans full width on top ──
  page: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    background: "#F8FAFC",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  // ── NEW: row container for sidebar + main below the navbar ──
  pageBody: {
    display: "flex",
    flex: 1,
  },
  sidebar: {
    width: 230,
    background: "#0F172A",
    padding: "22px 14px",
    flexShrink: 0,
    position: "sticky",
    top: 64,                        // ── CHANGED: was 0, now 64 (navbar height)
    height: "calc(100vh - 64px)",   // ── CHANGED: was 100vh
    overflowY: "auto",
    boxSizing: "border-box",
  },
  sidebarHead: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    paddingBottom: 20,
  },
  sidebarLogoIcon: {
    width: 36,
    height: 36,
    background: "rgba(99,102,241,0.2)",
    border: "1px solid rgba(99,102,241,0.4)",
    borderRadius: 9,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#818CF8",
    flexShrink: 0,
  },
  sidebarDivider: {
    height: 1,
    background: "rgba(255,255,255,0.06)",
    marginBottom: 12,
  },
  navBtn: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    padding: "10px 12px",
    borderRadius: 9,
    border: "none",
    background: "transparent",
    color: "#475569",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    marginBottom: 2,
    transition: "all 0.15s",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  navBtnActive: {
    background: "rgba(99,102,241,0.12)",
    color: "#E2E8F0",
  },
  navBadge: {
    background: "#EF4444",
    color: "#fff",
    borderRadius: 10,
    padding: "2px 7px",
    fontSize: 11,
    fontWeight: 700,
  },
  main: {
    flex: 1,
    padding: "32px 36px",
    overflowX: "auto",
    maxWidth: "100%",
  },
  pageHeaderRow: {
    marginBottom: 28,
  },
  pageEyebrow: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    color: "#6366F1",
    marginBottom: 5,
  },
  pageTitle: {
    margin: 0,
    fontSize: 28,
    fontWeight: 900,
    color: "#0F172A",
    fontFamily: "Fraunces, Georgia, serif",
    letterSpacing: "-0.02em",
  },
  statsRow: {
    display: "flex",
    gap: 14,
    flexWrap: "wrap",
    marginBottom: 24,
  },
  section: {
    background: "#fff",
    borderRadius: 14,
    padding: "20px 24px",
    boxShadow: "0 1px 8px rgba(15,23,42,0.06)",
    border: "1px solid #F1F5F9",
    marginBottom: 20,
  },
  sectionHdr: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    margin: 0,
    fontSize: 15,
    fontWeight: 700,
    color: "#0F172A",
    fontFamily: "Fraunces, serif",
  },
  linkBtn: {
    background: "none",
    border: "none",
    color: "#6366F1",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  alertChip: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#FFFBEB",
    border: "1.5px solid #FCD34D",
    color: "#B45309",
    padding: "10px 18px",
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  recentRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 0",
  },
  filterBar: {
    display: "flex",
    gap: 10,
    marginBottom: 16,
    flexWrap: "wrap",
    alignItems: "center",
  },
  input: {
    padding: "9px 13px",
    borderRadius: 9,
    border: "1.5px solid #E2E8F0",
    fontSize: 13,
    outline: "none",
    background: "#fff",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: "#0F172A",
    minWidth: 200,
    transition: "border-color 0.2s",
  },
  select: {
    padding: "9px 12px",
    borderRadius: 9,
    border: "1.5px solid #E2E8F0",
    fontSize: 13,
    outline: "none",
    background: "#fff",
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: "#0F172A",
  },
  tableWrap: {
    background: "#fff",
    borderRadius: 14,
    boxShadow: "0 1px 8px rgba(15,23,42,0.06)",
    overflow: "auto",
    border: "1px solid #F1F5F9",
    marginBottom: 20,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  tHead: {
    background: "#F8FAFC",
    borderBottom: "2px solid #F1F5F9",
  },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: 11,
    fontWeight: 700,
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    whiteSpace: "nowrap",
  },
  tr: {
    borderBottom: "1px solid #F8FAFC",
  },
  td: {
    padding: "13px 16px",
    fontSize: 14,
    color: "#334155",
    verticalAlign: "middle",
  },
  pill: {
    display: "inline-block",
    padding: "3px 11px",
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    whiteSpace: "nowrap",
  },
  approveBtn: {
    background: "#15803D",
    color: "#fff",
    border: "none",
    borderRadius: 7,
    padding: "7px 14px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: 5,
    whiteSpace: "nowrap",
  },
  rejectBtn: {
    background: "#BE123C",
    color: "#fff",
    border: "none",
    borderRadius: 7,
    padding: "7px 14px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: 5,
  },
  deleteBtn: {
    background: "transparent",
    color: "#94A3B8",
    border: "1.5px solid #E2E8F0",
    borderRadius: 7,
    padding: "6px 10px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: 4,
    transition: "all 0.2s",
  },
  confirmDeleteBtn: {
    background: "#BE123C",
    color: "#fff",
    border: "none",
    borderRadius: 7,
    padding: "5px 10px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  cancelBtn: {
    background: "#F1F5F9",
    color: "#475569",
    border: "none",
    borderRadius: 7,
    padding: "7px 14px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  editBtn: {
    background: "#EEF2FF",
    color: "#4F46E5",
    border: "none",
    borderRadius: 7,
    padding: "7px 14px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: 5,
  },
  catRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#fff",
    borderRadius: 12,
    padding: "16px 20px",
    boxShadow: "0 1px 6px rgba(15,23,42,0.06)",
    border: "1px solid #F1F5F9",
  },
  catImg: {
    width: 52,
    height: 52,
    borderRadius: 10,
    objectFit: "cover",
    border: "1px solid #F1F5F9",
  },
  empty: {
    textAlign: "center",
    color: "#94A3B8",
    padding: 40,
    fontSize: 14,
  },
};