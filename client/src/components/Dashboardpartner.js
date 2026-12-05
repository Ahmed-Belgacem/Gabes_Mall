import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getPartnerOrders,
  acceptOrder,
  rejectOrder,
  deleteOrder,
  deleteAllByStatus,
} from "../JS/commandSlice/commandSlice";
import {
  getNotifications,
} from "../JS/notificationSlice/notificationSlice";
import "./Dashboardpartner.css";
import { useNavigate } from "react-router-dom";
import Navbarr from "./Navbarr";

// ── SVG Icons ────────────────────────────────────────────────────────────────
const IconUser = () => (
  <svg className="p-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);

const IconTrash = () => (
  <svg className="p-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

const IconCheck = () => (
  <svg className="p-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const IconX = () => (
  <svg className="p-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const IconSend = () => (
  <svg className="p-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);

const IconTruck = () => (
  <svg className="p-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);

const IconFile = () => (
  <svg className="p-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
  </svg>
);

// ── Helpers ──────────────────────────────────────────────────────────────────
function getStatusColor(status) {
  if (status === "pending")  return "#B07D2C";
  if (status === "accepted") return "#2E7D52";
  if (status === "rejected") return "#B5362A";
  return "#6B4C38";
}

function getStatusBg(status) {
  if (status === "pending")  return "#FDF3DC";
  if (status === "accepted") return "#E8F5ED";
  if (status === "rejected") return "#FAEAE8";
  return "#F5EFE4";
}

function getDeliveryStatusLabel(status) {
  if (status === "pending")    return "Awaiting Pickup";
  if (status === "on_the_way") return "Driver En Route";
  if (status === "picked_up")  return "Picked Up";
  if (status === "delivered")  return "Delivered";
  return status;
}

// ── Component ────────────────────────────────────────────────────────────────
function Dashboardpartner() {
  const dispatch   = useDispatch();
  const loggedUser = useSelector((state) => state.user.user);
  const orders     = useSelector((state) => state.command.orders);

  const [activeTab,    setActiveTab]    = useState("orders");
  const [rejectModal,  setRejectModal]  = useState({ show: false, commandId: null, partnerId: null });
  const [reason,       setReason]       = useState("");
  const [itemDecisions, setItemDecisions] = useState({});

  const navigate = useNavigate();
const [searchQuery, setSearchQuery] = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
};

  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const pendingCount  = sortedOrders.filter((o) => o.company?.status === "pending").length;
  const acceptedCount = sortedOrders.filter((o) => o.company?.status === "accepted").length;
  const rejectedCount = sortedOrders.filter((o) => o.company?.status === "rejected").length;

  useEffect(() => {
    if (loggedUser?._id) {
      dispatch(getPartnerOrders(loggedUser._id));
      dispatch(getNotifications());
    }
  }, [loggedUser]);

  const getItemDecision = (commandId, itemId) =>
    itemDecisions[commandId]?.[itemId] || { status: "pending", reason: "" };

  const setItemStatus = (commandId, itemId, status) => {
    setItemDecisions((prev) => ({
      ...prev,
      [commandId]: {
        ...prev[commandId],
        [itemId]: {
          ...prev[commandId]?.[itemId],
          status,
          reason: status === "accepted" ? "" : prev[commandId]?.[itemId]?.reason || "",
        },
      },
    }));
  };

  const setItemReason = (commandId, itemId, val) => {
    setItemDecisions((prev) => ({
      ...prev,
      [commandId]: {
        ...prev[commandId],
        [itemId]: { ...prev[commandId]?.[itemId], reason: val },
      },
    }));
  };

  const buildDecisionsArray = (commandId, items) =>
    items.map((item) => {
      const d = itemDecisions[commandId]?.[item._id];
      return { itemId: item._id, status: d?.status === "rejected" ? "rejected" : "accepted", reason: d?.reason || "" };
    });

  const handleAccept = (commandId, partnerId, items) => {
    const decisions = buildDecisionsArray(commandId, items);
    dispatch(acceptOrder({ commandId, partnerId, itemDecisions: decisions }));
  };

  const handleReject = () => {
    dispatch(rejectOrder({ commandId: rejectModal.commandId, partnerId: rejectModal.partnerId, reason }));
    setRejectModal({ show: false, commandId: null, partnerId: null });
    setReason("");
  };

  const handleDeleteOne = (commandId) => {
    if (!window.confirm("Delete this order permanently?")) return;
    dispatch(deleteOrder(commandId));
  };

  const handleDeleteAll = (status) => {
    if (!window.confirm(`Delete all ${status} orders permanently?`)) return;
    dispatch(deleteAllByStatus({ partnerId: loggedUser._id, status }));
  };

  if (!loggedUser)
    return <h2 className="dashboard-guard">Please login first</h2>;
  if (loggedUser.user_category !== "partner")
    return <h2 className="dashboard-guard">Access denied</h2>;

  return (

<div className="dashboard-page">
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />




      {/* ── HEADER ── */}
      <div className="dashboard-header">
        <div className="dashboard-header-title-group">
          <div className="dashboard-header-eyebrow">Partner Portal</div>
          <h1 className="dashboard-header-title">{loggedUser.name}</h1>
          <div className="dashboard-header-sub">Order Management Centre</div>
        </div>
      </div>

      {/* ── STATS ── */}
      <div className="dashboard-stats-row">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-value">{sortedOrders.length}</div>
          <div className="dashboard-stat-label">Total Orders</div>
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-value" style={{ color: "#B07D2C" }}>{pendingCount}</div>
          <div className="dashboard-stat-label">Pending Review</div>
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-value" style={{ color: "#2E7D52" }}>{acceptedCount}</div>
          <div className="dashboard-stat-label">Accepted</div>
        </div>
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-value" style={{ color: "#B5362A" }}>{rejectedCount}</div>
          <div className="dashboard-stat-label">Rejected</div>
        </div>
      </div>

      {/* ── TABS ── */}
      <div className="dashboard-tabs">
        {[
          { key: "orders",   label: "All Orders" },
          { key: "pending",  label: `Pending (${pendingCount})` },
          { key: "accepted", label: `Accepted (${acceptedCount})` },
          { key: "rejected", label: `Rejected (${rejectedCount})` },
        ].map((tab) => (
          <button
            key={tab.key}
            className={`dashboard-tab-btn ${activeTab === tab.key ? "dashboard-tab-btn--active" : "dashboard-tab-btn--inactive"}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}

        {(activeTab === "accepted" || activeTab === "rejected") &&
          sortedOrders.filter((o) => o.company?.status === activeTab).length > 0 && (
            <button className="dashboard-delete-all-btn" onClick={() => handleDeleteAll(activeTab)}>
              <IconTrash />
              Delete All {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </button>
          )}
      </div>

      {/* ── ORDERS LIST ── */}
      <div className="dashboard-orders-list">
        {sortedOrders.filter((o) => activeTab === "orders" || o.company?.status === activeTab).length === 0 ? (
          <div className="dashboard-no-orders">No orders found</div>
        ) : (
          sortedOrders
            .filter((o) => activeTab === "orders" || o.company?.status === activeTab)
            .map((order) => {
              const isClothes   = order.company?.category?.toLowerCase() === "clothes";
              const isDeletable = order.company?.status === "accepted" || order.company?.status === "rejected";
              const items       = order.company?.items || [];
              const rejectedItems = order.company?.rejected_items || [];
              const isMultiItem = items.length > 1;
              const isPending   = order.company?.status === "pending";

              const allItemsDecided =
                isMultiItem &&
                items.every((item) => {
                  const d = itemDecisions[order.command_id]?.[item._id];
                  return d?.status === "accepted" || d?.status === "rejected";
                });

              const decidedAccepted = items.filter(
                (item) => itemDecisions[order.command_id]?.[item._id]?.status === "accepted"
              ).length;
              const decidedRejected = items.filter(
                (item) => itemDecisions[order.command_id]?.[item._id]?.status === "rejected"
              ).length;

              return (
                <div key={order.command_id} className="dashboard-order-card">

                  {/* ORDER HEADER */}
                  <div className="dashboard-order-header">
                    <div>
                      <div className="dashboard-order-id-label">Order Reference</div>
                      <div className="dashboard-order-id-value">{order.command_id}</div>
                      <div className="dashboard-order-customer">
                        <IconUser />
                        <span className="dashboard-order-customer-name">
                          {order.delivery_info?.name || "—"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="dashboard-order-meta-label">Date & Time</div>
                      <div className="dashboard-order-meta-value">{new Date(order.createdAt).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="dashboard-order-meta-label">City</div>
                      <div className="dashboard-order-meta-value">{order.delivery_city}</div>
                    </div>
                    <div>
                      <div className="dashboard-order-meta-label">Payment</div>
                      <div className="dashboard-order-meta-value">Cash on Delivery</div>
                    </div>
                    <div className="dashboard-order-header-actions">
                      <div
                        className="dashboard-order-status-badge"
                        style={{
                          backgroundColor: getStatusBg(order.company?.status),
                          color: getStatusColor(order.company?.status),
                        }}
                      >
                        {order.company?.status?.toUpperCase()}
                      </div>
                      {isDeletable && (
                        <button
                          className="dashboard-order-delete-btn"
                          title="Delete this order"
                          onClick={() => handleDeleteOne(order.command_id)}
                        >
                          <IconTrash />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ORDER ITEMS */}
                  <div className="dashboard-order-items">
                    <table className="dashboard-table">
                      <thead>
                        <tr>
                          <th className="dashboard-th">Product</th>
                          <th className="dashboard-th">Price</th>
                          <th className="dashboard-th">Qty</th>
                          {isClothes && <th className="dashboard-th">Color</th>}
                          {isClothes && <th className="dashboard-th">Size</th>}
                          <th className="dashboard-th">Note</th>
                          <th className="dashboard-th">Subtotal</th>
                          {isPending && isMultiItem && <th className="dashboard-th">Decision</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item) => {
                          const decision       = getItemDecision(order.command_id, item._id);
                          const isItemRejected = decision.status === "rejected";
                          const isItemAccepted = decision.status === "accepted";

                          const rowClass = isPending && isMultiItem
                            ? isItemRejected
                              ? "dashboard-item-row dashboard-item-row--rejected"
                              : isItemAccepted
                                ? "dashboard-item-row dashboard-item-row--accepted"
                                : "dashboard-item-row dashboard-item-row--neutral"
                            : "dashboard-item-row dashboard-item-row--neutral";

                          return (
                            <tr key={item._id} className={rowClass}>
                              <td className="dashboard-td">
                                <div className="dashboard-item-img-cell">
                                  <img
                                    src={item.img || "https://via.placeholder.com/50"}
                                    alt={item.product_name}
                                    className="dashboard-item-img"
                                  />
                                  <span className={isPending && isMultiItem && isItemRejected ? "dashboard-item-name--rejected" : ""}>
                                    {item.product_name}
                                  </span>
                                </div>
                              </td>
                              <td className="dashboard-td">{item.price} DT</td>
                              <td className="dashboard-td">{item.quantity}</td>
                              {isClothes && <td className="dashboard-td">{item.color || "—"}</td>}
                              {isClothes && <td className="dashboard-td">{item.size  || "—"}</td>}
                              <td className="dashboard-td">
                                {item.description ? (
                                  <span className="dashboard-item-desc-badge">
                                    <IconFile style={{ width: 10, height: 10, marginRight: 4 }} />
                                    {item.description}
                                  </span>
                                ) : (
                                  <span className="dashboard-item-empty">—</span>
                                )}
                              </td>
                              <td className="dashboard-td">{item.subtotal} DT</td>

                              {isPending && isMultiItem && (
                                <td className="dashboard-td" style={{ minWidth: "260px" }}>
                                  <div className="dashboard-item-decision">
                                    <button
                                      className={`dashboard-item-accept-btn ${isItemAccepted ? "dashboard-item-accept-btn--active" : "dashboard-item-accept-btn--inactive"}`}
                                      onClick={() => setItemStatus(order.command_id, item._id, "accepted")}
                                    >
                                      Accept
                                    </button>
                                    <button
                                      className={`dashboard-item-reject-btn ${isItemRejected ? "dashboard-item-reject-btn--active" : "dashboard-item-reject-btn--inactive"}`}
                                      onClick={() => setItemStatus(order.command_id, item._id, isItemRejected ? "pending" : "rejected")}
                                    >
                                      Reject
                                    </button>
                                    {isItemRejected && (
                                      <input
                                        type="text"
                                        className="dashboard-item-reason-input"
                                        placeholder="Reason for rejection..."
                                        value={decision.reason || ""}
                                        onChange={(e) => setItemReason(order.command_id, item._id, e.target.value)}
                                      />
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {/* Decision summary */}
                    {isPending && isMultiItem && (
                      <div className="dashboard-decision-summary">
                        <span>Item Decisions</span>
                        <span className="dashboard-decision-accepted">{decidedAccepted} accepted</span>
                        <span className="dashboard-decision-rejected">{decidedRejected} rejected</span>
                        <span className="dashboard-decision-pending">{items.length - decidedAccepted - decidedRejected} pending</span>
                      </div>
                    )}

                    {/* Rejected items (after order accepted) */}
                    {!isPending && rejectedItems.length > 0 && (
                      <div className="dashboard-rejected-items">
                        <div className="dashboard-rejected-items-title">Rejected Items</div>
                        <table className="dashboard-table" style={{ opacity: 0.75 }}>
                          <thead className="dashboard-rejected-table-header">
                            <tr>
                              <th className="dashboard-th" style={{ color: "#B5362A" }}>Product</th>
                              <th className="dashboard-th" style={{ color: "#B5362A" }}>Price</th>
                              <th className="dashboard-th" style={{ color: "#B5362A" }}>Qty</th>
                              {isClothes && <th className="dashboard-th" style={{ color: "#B5362A" }}>Color</th>}
                              {isClothes && <th className="dashboard-th" style={{ color: "#B5362A" }}>Size</th>}
                              <th className="dashboard-th" style={{ color: "#B5362A" }}>Subtotal</th>
                              <th className="dashboard-th" style={{ color: "#B5362A" }}>Rejection Reason</th>
                            </tr>
                          </thead>
                          <tbody>
                            {rejectedItems.map((item, idx) => (
                              <tr key={idx} className="dashboard-rejected-item-row">
                                <td className="dashboard-td">
                                  <div className="dashboard-item-img-cell">
                                    <img
                                      src={item.img || "https://via.placeholder.com/50"}
                                      alt={item.product_name}
                                      className="dashboard-item-img--grayscale"
                                    />
                                    <span className="dashboard-item-name--strikethrough">{item.product_name}</span>
                                  </div>
                                </td>
                                <td className="dashboard-td" style={{ color: "#A08070" }}>{item.price} DT</td>
                                <td className="dashboard-td" style={{ color: "#A08070" }}>{item.quantity}</td>
                                {isClothes && <td className="dashboard-td" style={{ color: "#A08070" }}>{item.color || "—"}</td>}
                                {isClothes && <td className="dashboard-td" style={{ color: "#A08070" }}>{item.size  || "—"}</td>}
                                <td className="dashboard-td" style={{ color: "#A08070" }}>{item.subtotal} DT</td>
                                <td className="dashboard-td">
                                  <span className="dashboard-item-rejection-badge">
                                    {item.item_rejection_reason || "No reason provided"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* ORDER FOOTER */}
                  <div className="dashboard-order-footer">
                    <div className="dashboard-order-totals">
                      <div>
                        <span className="dashboard-order-total-label">Subtotal</span>
                        <span className="dashboard-order-total-value">{order.company?.company_subtotal} DT</span>
                      </div>
                      <div>
                        <span className="dashboard-order-total-label">Delivery Fee</span>
                        <span className="dashboard-order-total-value">{order.company?.delivery_fee} DT</span>
                      </div>
                      <div>
                        <span className="dashboard-order-total-label">You Receive</span>
                        <span className="dashboard-order-total-value dashboard-order-receive">{order.company?.partner_receives} DT</span>
                      </div>
                    </div>

                    {order.company?.status === "accepted" && (
                      <div className="dashboard-delivery-status-badge">
                        <IconTruck />
                        {getDeliveryStatusLabel(order.company?.delivery_status)}
                      </div>
                    )}

                    {order.company?.status === "pending" && (
                      <div className="dashboard-order-actions">
                        {isMultiItem ? (
                          <>
                            <button
                              className="dashboard-btn"
                              style={{ backgroundColor: "#2E7D52" }}
                              onClick={() => {
                                setItemDecisions((prev) => ({ ...prev, [order.command_id]: {} }));
                                dispatch(acceptOrder({
                                  commandId: order.command_id,
                                  partnerId: loggedUser._id,
                                  itemDecisions: items.map((item) => ({ itemId: item._id, status: "accepted", reason: "" })),
                                }));
                              }}
                            >
                              <IconCheck /> Accept All
                            </button>

                            <button
                              className={`dashboard-btn ${!allItemsDecided ? "dashboard-btn--disabled" : ""}`}
                              style={{ backgroundColor: allItemsDecided ? "#C9A84C" : undefined }}
                              onClick={() => handleAccept(order.command_id, loggedUser._id, items)}
                              disabled={!allItemsDecided}
                              title={!allItemsDecided ? "Please decide on each item above first" : "Send your item decisions"}
                            >
                              <IconSend /> Send Decisions
                            </button>
                          </>
                        ) : (
                          <button
                            className="dashboard-btn"
                            style={{ backgroundColor: "#2E7D52" }}
                            onClick={() => handleAccept(order.command_id, loggedUser._id, items)}
                          >
                            <IconCheck /> Accept
                          </button>
                        )}

                        <button
                          className="dashboard-btn"
                          style={{ backgroundColor: "#B5362A" }}
                          onClick={() => setRejectModal({ show: true, commandId: order.command_id, partnerId: loggedUser._id })}
                        >
                          <IconX /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
        )}
      </div>

      {/* ── REJECT MODAL ── */}
      {rejectModal.show && (
        <div
          className="dashboard-reject-modal-overlay"
          onClick={() => setRejectModal({ show: false, commandId: null, partnerId: null })}
        >
          <div className="dashboard-reject-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="dashboard-reject-modal-title">Reject Order</div>
            <div className="dashboard-reject-modal-sub">Please provide a reason for rejecting this order.</div>
            <textarea
              className="dashboard-reject-textarea"
              rows={4}
              placeholder="Write the reason for rejecting this order..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="dashboard-reject-modal-footer">
              <button
                className="dashboard-btn"
                style={{ backgroundColor: "#A08070" }}
                onClick={() => setRejectModal({ show: false, commandId: null, partnerId: null })}
              >
                Cancel
              </button>
              <button
                className="dashboard-btn"
                style={{ backgroundColor: "#B5362A" }}
                onClick={handleReject}
              >
                <IconX /> Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboardpartner;