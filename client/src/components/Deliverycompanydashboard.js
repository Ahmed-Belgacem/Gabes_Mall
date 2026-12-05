import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import "./Deliverycompanydashboard.css";
import { useNavigate } from "react-router-dom";
import Navbarr from "./Navbarr";

// ── SVG Icons ─────────────────────────────────────────────────────────────────
const IconRefresh = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
  </svg>
);

const IconUser = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

const IconMail = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);

const IconPhone = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.13 11.86 19.79 19.79 0 0 1 1.05 3.18 2 2 0 0 1 3 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

const IconId = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/><line x1="2" y1="10" x2="22" y2="10"/>
  </svg>
);

const IconMapPin = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
);

const IconTruck = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
    <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);

const IconCheck = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const IconX = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const IconTrash = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

const IconPause = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
  </svg>
);

const IconStore = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const IconPackage = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

const IconAlertCircle = () => (
  <svg className="dc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

// ── Status helpers ────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  available: { bg: "rgba(46,112,83,0.12)",  text: "#2E7053", dot: "#2E7053" },
  busy:      { bg: "rgba(154,107,30,0.12)", text: "#9A6B1E", dot: "#9A6B1E" },
  offline:   { bg: "rgba(92,100,128,0.12)", text: "#5C6480", dot: "#9E988E" },
};

const DELIVERY_STATUS_COLORS = {
  pending:    { bg: "rgba(154,107,30,0.12)", text: "#9A6B1E" },
  on_the_way: { bg: "rgba(44,95,158,0.12)",  text: "#2C5F9E" },
  picked_up:  { bg: "rgba(27,122,106,0.12)", text: "#1B7A6A" },
  delivered:  { bg: "rgba(46,112,83,0.12)",  text: "#2E7053" },
};

const DELIVERY_STATUS_LABELS = {
  pending:    "Pending Pickup",
  on_the_way: "On The Way",
  picked_up:  "Picked Up",
  delivered:  "Delivered",
};

// ── Confirm Modal ─────────────────────────────────────────────────────────────
function ConfirmModal({ title, message, confirmLabel, confirmClass, onConfirm, onCancel }) {
  return (
    <div className="dcd-modal-overlay" onClick={onCancel}>
      <div className="dcd-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="dcd-modal-title">{title}</div>
        <div className="dcd-modal-sub">{message}</div>
        <div className="dcd-modal-footer">
          <button className="dcd-modal-cancel-btn" onClick={onCancel}>
            <IconX /> Cancel
          </button>
          <button className={`dcd-btn ${confirmClass}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
function DeliveryCompanyDashboard() {
  const loggedUser = useSelector((state) => state.user.user);

  const [activeTab, setActiveTab]           = useState("pending_drivers");
  const [pendingDrivers, setPendingDrivers] = useState([]);
  const [activeDrivers, setActiveDrivers]   = useState([]);
  const [orders, setOrders]                 = useState([]);
  const [lastRefresh, setLastRefresh]       = useState(null);
  const [confirmModal, setConfirmModal]     = useState(null); // { type, driverId, driverName }


  const navigate = useNavigate();
const [searchQuery, setSearchQuery] = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
};
  const token = localStorage.getItem("token");
  const headers = { Authorization: token };

  useEffect(() => {
    if (!loggedUser?._id) return;
    fetchAll();
  }, [loggedUser]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (loggedUser?._id) fetchAll();
    }, 30000);
    return () => clearInterval(interval);
  }, [loggedUser]);

  const fetchAll = async () => {
    await Promise.all([fetchDrivers(), fetchOrders()]);
    setLastRefresh(new Date());
  };

  const fetchDrivers = async () => {
    try {
      const [pendRes, allRes] = await Promise.all([
        axios.get(`http://localhost:5000/user/drivers/pending/${loggedUser._id}`, { headers }),
        axios.get(`http://localhost:5000/user/drivers/company/${loggedUser._id}`, { headers }),
      ]);
      setPendingDrivers(pendRes.data.drivers || []);
      setActiveDrivers(
        (allRes.data.drivers || []).filter((d) => d.account_status === "approved")
      );
    } catch (err) {
      console.log(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/command", { headers });
      const sorted = (res.data.orders || []).sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setOrders(sorted);
    } catch (err) {
      console.log(err);
    }
  };

  const approveDriver = async (driverId) => {
    await axios.put(`http://localhost:5000/user/drivers/approve/${driverId}`, {}, { headers });
    fetchDrivers();
  };

  const rejectDriver = async (driverId) => {
    await axios.put(`http://localhost:5000/user/drivers/reject/${driverId}`, {}, { headers });
    fetchDrivers();
  };

  // Suspend = set account_status back to "pending" (deactivate)
  const suspendDriver = async (driverId) => {
    await axios.put(
      `http://localhost:5000/user/${driverId}`,
      { account_status: "pending" },
      { headers }
    );
    fetchDrivers();
  };

  // Delete driver account
  const deleteDriver = async (driverId) => {
    await axios.delete(`http://localhost:5000/user/${driverId}`, { headers });
    fetchDrivers();
  };

  const handleConfirm = async () => {
    if (!confirmModal) return;
    const { type, driverId } = confirmModal;
    if (type === "suspend") await suspendDriver(driverId);
    if (type === "delete")  await deleteDriver(driverId);
    if (type === "reject")  await rejectDriver(driverId);
    setConfirmModal(null);
  };

  if (!loggedUser) return <h2 style={{ textAlign: "center", marginTop: "80px", fontFamily: "serif" }}>Please login</h2>;
  if (loggedUser.user_category !== "delivery_company")
    return <h2 style={{ textAlign: "center", marginTop: "80px", fontFamily: "serif" }}>Access denied</h2>;

  // Build order stops (each accepted company block = one stop)
  const allStops = orders
    .flatMap((cmd) =>
      (cmd.companies || [])
        .filter((c) => c.status === "accepted")
        .map((company) => {
          // Find the assigned driver from activeDrivers list
          const driver = activeDrivers.find(
            (d) => d._id === (cmd.assigned_driver_id?.toString?.() || cmd.assigned_driver_id)
          );
          return {
            command_id:    cmd._id,
            createdAt:     cmd.createdAt,
            delivery_info: cmd.delivery_info,
            company,
            driver: driver || null,
          };
        })
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const busyCount    = activeDrivers.filter((d) => d.driver_status === "busy").length;
  const availCount   = activeDrivers.filter((d) => d.driver_status === "available").length;
  const offlineCount = activeDrivers.filter((d) => d.driver_status === "offline").length;
  const activeStops  = allStops.filter(
    (s) => s.company.delivery_status === "on_the_way" || s.company.delivery_status === "picked_up"
  );

  return (


<div className="dcd-page">
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />



    {/* Confirm modal */}
      {confirmModal && (
        <ConfirmModal
          title={
            confirmModal.type === "delete"  ? "Delete Driver Account" :
            confirmModal.type === "suspend" ? "Suspend Driver" :
            "Reject Driver Application"
          }
          message={
            confirmModal.type === "delete"
              ? `This will permanently delete ${confirmModal.driverName}'s account. This action cannot be undone.`
              : confirmModal.type === "suspend"
              ? `${confirmModal.driverName} will be moved back to pending status and will lose access until re-approved.`
              : `Reject ${confirmModal.driverName}'s application? They will not be able to log in.`
          }
          confirmLabel={
            confirmModal.type === "delete"  ? <><IconTrash /> Delete</> :
            confirmModal.type === "suspend" ? <><IconPause /> Suspend</> :
            <><IconX /> Reject</>
          }
          confirmClass={confirmModal.type === "delete" ? "dcd-btn--reject" : confirmModal.type === "suspend" ? "dcd-btn--suspend" : "dcd-btn--reject"}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmModal(null)}
        />
      )}

      {/* ── HEADER ── */}
      <div className="dcd-header">
        <div>
          <div className="dcd-header-eyebrow">Delivery Company Portal</div>
          <h1 className="dcd-header-title">{loggedUser.name}</h1>
          <div className="dcd-company-name">Fleet & Order Command Centre</div>
        </div>
        <div className="dcd-header-right">
          <button onClick={fetchAll} className="dcd-refresh-btn">
            <IconRefresh /> Refresh
          </button>
          {lastRefresh && (
            <span className="dcd-last-refresh">
              Updated {lastRefresh.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* ── STATS ── */}
      <div className="dcd-stats-row">
        {[
          { label: "Pending Approvals",  value: pendingDrivers.length, color: "#9A6B1E" },
          { label: "Available Drivers",  value: availCount,            color: "#2E7053" },
          { label: "Busy Drivers",       value: busyCount,             color: "#9A6B1E" },
          { label: "Offline Drivers",    value: offlineCount,          color: "#5C6480" },
          { label: "Active Deliveries",  value: activeStops.length,    color: "#2C5F9E" },
        ].map((s) => (
          <div key={s.label} className="dcd-stat-card">
            <div className="dcd-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="dcd-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── TABS ── */}
      <div className="dcd-tab-row">
        {[
          { key: "pending_drivers", label: `Pending Approvals (${pendingDrivers.length})` },
          { key: "active_drivers",  label: `All Drivers (${activeDrivers.length})` },
          { key: "orders",          label: `Order Monitor (${allStops.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`dcd-tab${activeTab === t.key ? " dcd-tab--active" : ""}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── PENDING DRIVERS ── */}
      {activeTab === "pending_drivers" && (
        <div className="dcd-content">
          {pendingDrivers.length === 0 ? (
            <div className="dcd-empty">No pending driver applications</div>
          ) : (
            pendingDrivers.map((driver) => (
              <div key={driver._id} className="dcd-driver-card">
                <div className="dcd-driver-info">
                  <div className="dcd-driver-avatar"><IconUser /></div>
                  <div>
                    <div className="dcd-driver-name">{driver.name}</div>
                    <div className="dcd-driver-meta"><IconMail /> {driver.email || "—"}</div>
                    <div className="dcd-driver-meta"><IconPhone /> {driver.phone_number || "—"}</div>
                    <div className="dcd-driver-meta"><IconId /> CIN: {driver.cin || "—"}</div>
                    <div className="dcd-driver-meta"><IconMapPin /> {driver.city || "—"}</div>
                  </div>
                </div>
                <div className="dcd-driver-actions">
                  <button onClick={() => approveDriver(driver._id)} className="dcd-btn dcd-btn--approve">
                    <IconCheck /> Approve
                  </button>
                  <button
                    onClick={() => setConfirmModal({ type: "reject", driverId: driver._id, driverName: driver.name })}
                    className="dcd-btn dcd-btn--reject"
                  >
                    <IconX /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── ACTIVE DRIVERS ── */}
      {activeTab === "active_drivers" && (
        <div className="dcd-content">
          {activeDrivers.length === 0 ? (
            <div className="dcd-empty">No approved drivers yet</div>
          ) : (
            activeDrivers.map((driver) => {
              const sc = STATUS_COLORS[driver.driver_status] || STATUS_COLORS.offline;
              const driverStop = driver.driver_status === "busy"
                ? allStops.find(
                    (s) =>
                      s.driver?._id === driver._id ||
                      s.company.assigned_driver_id?.toString() === driver._id
                  )
                : null;

              return (
                <div key={driver._id} className="dcd-driver-card">
                  <div className="dcd-driver-info">
                    <div className="dcd-driver-avatar"><IconUser /></div>
                    <div>
                      <div className="dcd-driver-name">{driver.name}</div>
                      <div className="dcd-driver-meta"><IconMail /> {driver.email || "—"}</div>
                      <div className="dcd-driver-meta"><IconPhone /> {driver.phone_number || "—"}</div>
                      <div className="dcd-driver-meta"><IconId /> CIN: {driver.cin || "—"}</div>
                      <div className="dcd-driver-meta"><IconMapPin /> {driver.city || "—"}</div>
                      {driverStop && (
                        <div className="dcd-driver-current-order">
                          <IconTruck />
                          Delivering #{driverStop.command_id.slice(-6).toUpperCase()} → {driverStop.delivery_info.name}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="dcd-driver-actions">
                    <div
                      className="dcd-status-badge"
                      style={{ backgroundColor: sc.bg, color: sc.text }}
                    >
                      <span className="dcd-status-dot" style={{ backgroundColor: sc.dot }} />
                      {driver.driver_status.charAt(0).toUpperCase() + driver.driver_status.slice(1)}
                    </div>
                    <button
                      className="dcd-btn dcd-btn--suspend"
                      title="Suspend — move back to pending"
                      onClick={() => setConfirmModal({ type: "suspend", driverId: driver._id, driverName: driver.name })}
                    >
                      <IconPause /> Suspend
                    </button>
                    <button
                      className="dcd-btn dcd-btn--delete"
                      title="Delete account permanently"
                      onClick={() => setConfirmModal({ type: "delete", driverId: driver._id, driverName: driver.name })}
                    >
                      <IconTrash />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ── ORDER MONITOR ── */}
      {activeTab === "orders" && (
        <div className="dcd-content">
          {allStops.length === 0 ? (
            <div className="dcd-empty">No active orders</div>
          ) : (
            allStops.map((stop) => {
              const ds  = stop.company.delivery_status;
              const dsc = DELIVERY_STATUS_COLORS[ds] || { bg: "#eee", text: "#555" };
              const sc  = stop.driver
                ? (STATUS_COLORS[stop.driver.driver_status] || STATUS_COLORS.offline)
                : null;

              return (
                <div key={`${stop.command_id}-${stop.company._id}`} className="dcd-order-card">
                  <div className="dcd-order-card-header">
                    <div>
                      <div className="dcd-order-id">Order #{stop.command_id.slice(-6).toUpperCase()}</div>
                      <div className="dcd-order-meta-text">{new Date(stop.createdAt).toLocaleString()}</div>
                    </div>
                    <div
                      className="dcd-status-badge"
                      style={{ backgroundColor: dsc.bg, color: dsc.text }}
                    >
                      {DELIVERY_STATUS_LABELS[ds] || ds}
                    </div>
                  </div>

                  <div className="dcd-order-card-body">
                    <div className="dcd-order-section">
                      <div className="dcd-order-label">Partner</div>
                      <div className="dcd-order-value"><IconStore /> {stop.company.company_name}</div>
                    </div>

                    <div className="dcd-order-section">
                      <div className="dcd-order-label">Deliver To</div>
                      <div className="dcd-order-value"><IconUser /> {stop.delivery_info.name}</div>
                      <div className="dcd-order-value"><IconPhone /> {stop.delivery_info.phone_number}</div>
                      <div className="dcd-order-value"><IconMapPin /> {stop.delivery_info.adresse}, {stop.delivery_info.city}</div>
                    </div>

                    <div className="dcd-order-section">
                      <div className="dcd-order-label">Assigned Driver</div>
                      {stop.driver ? (
                        <>
                          <div className="dcd-order-value"><IconUser /> {stop.driver.name}</div>
                          <div className="dcd-order-value"><IconPhone /> {stop.driver.phone_number || "—"}</div>
                          <div className="dcd-order-value"><IconMail /> {stop.driver.email || "—"}</div>
                          <div
                            className="dcd-status-badge dcd-driver-inline-status"
                            style={{ backgroundColor: sc?.bg, color: sc?.text }}
                          >
                            <span className="dcd-status-dot" style={{ backgroundColor: sc?.dot }} />
                            {stop.driver.driver_status}
                          </div>
                        </>
                      ) : (
                        <div className="dcd-no-driver-yet">
                          <IconAlertCircle /> No driver yet
                        </div>
                      )}
                    </div>

                    <div className="dcd-order-section">
                      <div className="dcd-order-label">Total to Collect</div>
                      <div className="dcd-order-amount">
                        {(stop.company.company_subtotal + stop.company.delivery_fee).toFixed(2)} DT
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default DeliveryCompanyDashboard;