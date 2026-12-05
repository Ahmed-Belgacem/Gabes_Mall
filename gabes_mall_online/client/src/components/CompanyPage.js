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
  markAsRead,
  markAllAsRead,
} from "../JS/notificationSlice/notificationSlice";
import "./Dashboardpartner.css";

function Dashboardpartner() {
  const dispatch      = useDispatch();
  const loggedUser    = useSelector((state) => state.user.user);
  const orders        = useSelector((state) => state.command.orders);
  const notifications = useSelector((state) => state.notification.notifications);

  const [activeTab, setActiveTab]           = useState("orders");
  const [rejectModal, setRejectModal]       = useState({ show: false, commandId: null, partnerId: null });
  const [reason, setReason]                 = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [itemDecisions, setItemDecisions]   = useState({});

  const unreadCount  = notifications.filter((n) => !n.is_read).length;
  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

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

  const getStatusColor = (status) => {
    if (status === "pending")  return "#ffc107";
    if (status === "accepted") return "#28a745";
    if (status === "rejected") return "#dc3545";
    return "#6c757d";
  };

  const getDeliveryStatusLabel = (status) => {
    if (status === "pending")    return "Waiting for pickup";
    if (status === "on_the_way") return "Driver is coming";
    if (status === "picked_up")  return "Picked up";
    if (status === "delivered")  return "Delivered";
    return status;
  };

  if (!loggedUser)
    return <h2 className="dashboard-guard">Please login first</h2>;
  if (loggedUser.user_category !== "partner")
    return <h2 className="dashboard-guard">Access denied</h2>;

  return (
    <div className="dashboard-page">

      {/* HEADER */}
      <div className="dashboard-header">
        <h2>Partner Dashboard — {loggedUser.name}</h2>

        {/* NOTIFICATION BELL */}
        <div className="dashboard-bell-wrapper">
          <button className="dashboard-bell-btn" onClick={() => setShowNotifications(!showNotifications)}>
            🔔
            {unreadCount > 0 && (
              <span className="dashboard-bell-badge">{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="dashboard-notif-dropdown">
              <div className="dashboard-notif-dropdown-header">
                <strong>Notifications</strong>
                {unreadCount > 0 && (
                  <button className="dashboard-notif-mark-all" onClick={() => dispatch(markAllAsRead())}>
                    Mark all as read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="dashboard-notif-empty">No notifications</div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif._id}
                    className={`dashboard-notif-item ${notif.is_read ? "dashboard-notif-item--read" : "dashboard-notif-item--unread"}`}
                    onClick={() => dispatch(markAsRead(notif._id))}
                  >
                    <div className="dashboard-notif-message">{notif.message}</div>
                    <div className="dashboard-notif-time">{new Date(notif.createdAt).toLocaleString()}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* TABS */}
      <div className="dashboard-tabs">
        {["orders", "pending", "accepted", "rejected"].map((tab) => (
          <button
            key={tab}
            className={`dashboard-tab-btn ${activeTab === tab ? "dashboard-tab-btn--active" : "dashboard-tab-btn--inactive"}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "orders" ? "All Orders" : tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab !== "orders" && (
              <span> ({sortedOrders.filter((o) => o.company?.status === tab).length})</span>
            )}
          </button>
        ))}

        {(activeTab === "accepted" || activeTab === "rejected") &&
          sortedOrders.filter((o) => o.company?.status === activeTab).length > 0 && (
            <button className="dashboard-delete-all-btn" onClick={() => handleDeleteAll(activeTab)}>
              🗑️ Delete All {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </button>
          )}
      </div>

      {/* ORDERS LIST */}
      <div className="dashboard-orders-list">
        {sortedOrders.filter((o) => activeTab === "orders" || o.company?.status === activeTab).length === 0 ? (
          <div className="dashboard-no-orders">No orders found</div>
        ) : (
          sortedOrders
            .filter((o) => activeTab === "orders" || o.company?.status === activeTab)
            .map((order) => {
              const isClothes     = order.company?.category?.toLowerCase() === "clothes";
              const isDeletable   = order.company?.status === "accepted" || order.company?.status === "rejected";
              const items         = order.company?.items || [];
              const rejectedItems = order.company?.rejected_items || [];
              const isMultiItem   = items.length > 1;
              const isPending     = order.company?.status === "pending";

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
                      <div className="dashboard-order-id-label">Order ID</div>
                      <div className="dashboard-order-id-value">{order.command_id}</div>
                      <div className="dashboard-order-customer">
                        <span style={{ fontSize: "12px", color: "#999" }}>👤</span>
                        <span className="dashboard-order-customer-name">
                          {order.delivery_info?.name || "—"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="dashboard-order-meta-label">Date</div>
                      <div className="dashboard-order-meta-value">{new Date(order.createdAt).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="dashboard-order-meta-label">City</div>
                      <div className="dashboard-order-meta-value">{order.delivery_city}</div>
                    </div>
                    <div>
                      <div className="dashboard-order-meta-label">Payment</div>
                      <div className="dashboard-order-meta-value">Cash on delivery</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div
                        className="dashboard-order-status-badge"
                        style={{ backgroundColor: getStatusColor(order.company?.status) }}
                      >
                        {order.company?.status?.toUpperCase()}
                      </div>
                      {isDeletable && (
                        <button
                          className="dashboard-order-delete-btn"
                          title="Delete this order"
                          onClick={() => handleDeleteOne(order.command_id)}
                        >
                          🗑️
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
                          <th className="dashboard-th">Description</th>
                          <th className="dashboard-th">Subtotal</th>
                          {isPending && isMultiItem && <th className="dashboard-th">Item Decision</th>}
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
                                  <span className="dashboard-item-desc-badge">📝 {item.description}</span>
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
                                      ✅ Accept
                                    </button>
                                    <button
                                      className={`dashboard-item-reject-btn ${isItemRejected ? "dashboard-item-reject-btn--active" : "dashboard-item-reject-btn--inactive"}`}
                                      onClick={() => setItemStatus(order.command_id, item._id, isItemRejected ? "pending" : "rejected")}
                                    >
                                      ❌ Reject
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
                        <span>📋 Item decisions:</span>
                        <span className="dashboard-decision-accepted">✅ {decidedAccepted} accepted</span>
                        <span className="dashboard-decision-rejected">❌ {decidedRejected} rejected</span>
                        <span className="dashboard-decision-pending">⏳ {items.length - decidedAccepted - decidedRejected} pending</span>
                      </div>
                    )}

                    {/* Rejected items (after order accepted) */}
                    {!isPending && rejectedItems.length > 0 && (
                      <div className="dashboard-rejected-items">
                        <div className="dashboard-rejected-items-title">❌ Rejected Items</div>
                        <table className="dashboard-table" style={{ opacity: 0.75 }}>
                          <thead className="dashboard-rejected-table-header">
                            <tr>
                              <th className="dashboard-th" style={{ color: "#dc3545" }}>Product</th>
                              <th className="dashboard-th" style={{ color: "#dc3545" }}>Price</th>
                              <th className="dashboard-th" style={{ color: "#dc3545" }}>Qty</th>
                              {isClothes && <th className="dashboard-th" style={{ color: "#dc3545" }}>Color</th>}
                              {isClothes && <th className="dashboard-th" style={{ color: "#dc3545" }}>Size</th>}
                              <th className="dashboard-th" style={{ color: "#dc3545" }}>Subtotal</th>
                              <th className="dashboard-th" style={{ color: "#dc3545" }}>Rejection Reason</th>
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
                                <td className="dashboard-td" style={{ color: "#aaa" }}>{item.price} DT</td>
                                <td className="dashboard-td" style={{ color: "#aaa" }}>{item.quantity}</td>
                                {isClothes && <td className="dashboard-td" style={{ color: "#aaa" }}>{item.color || "—"}</td>}
                                {isClothes && <td className="dashboard-td" style={{ color: "#aaa" }}>{item.size  || "—"}</td>}
                                <td className="dashboard-td" style={{ color: "#aaa" }}>{item.subtotal} DT</td>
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
                        <span className="dashboard-order-total-label">Subtotal: </span>
                        <strong>{order.company?.company_subtotal} DT</strong>
                      </div>
                      <div>
                        <span className="dashboard-order-total-label">Delivery fee: </span>
                        <strong>{order.company?.delivery_fee} DT</strong>
                      </div>
                      <div>
                        <span className="dashboard-order-total-label">You receive: </span>
                        <strong className="dashboard-order-receive">{order.company?.partner_receives} DT</strong>
                      </div>
                    </div>

                    {order.company?.status === "accepted" && (
                      <div className="dashboard-delivery-status-badge">
                        🚗 {getDeliveryStatusLabel(order.company?.delivery_status)}
                      </div>
                    )}

                    {order.company?.status === "pending" && (
                      <div className="dashboard-order-actions">
                        {isMultiItem ? (
                          <>
                            <button
                              className="dashboard-btn"
                              style={{ backgroundColor: "#28a745" }}
                              onClick={() => {
                                setItemDecisions((prev) => ({ ...prev, [order.command_id]: {} }));
                                dispatch(acceptOrder({
                                  commandId: order.command_id,
                                  partnerId: loggedUser._id,
                                  itemDecisions: items.map((item) => ({ itemId: item._id, status: "accepted", reason: "" })),
                                }));
                              }}
                            >
                              ✅ Accept All
                            </button>

                            <button
                              className={`dashboard-btn ${!allItemsDecided ? "dashboard-btn--disabled" : ""}`}
                              style={{ backgroundColor: allItemsDecided ? "#007bff" : "#ccc" }}
                              onClick={() => handleAccept(order.command_id, loggedUser._id, items)}
                              disabled={!allItemsDecided}
                              title={!allItemsDecided ? "Please decide on each item above first" : "Send your item decisions"}
                            >
                              📤 Send Decisions
                            </button>
                          </>
                        ) : (
                          <button
                            className="dashboard-btn"
                            style={{ backgroundColor: "#28a745" }}
                            onClick={() => handleAccept(order.command_id, loggedUser._id, items)}
                          >
                            ✅ Accept
                          </button>
                        )}

                        <button
                          className="dashboard-btn"
                          style={{ backgroundColor: "#dc3545" }}
                          onClick={() => setRejectModal({ show: true, commandId: order.command_id, partnerId: loggedUser._id })}
                        >
                          ❌ Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
        )}
      </div>

      {/* REJECT MODAL */}
      {rejectModal.show && (
        <div
          className="dashboard-reject-modal-overlay"
          onClick={() => setRejectModal({ show: false, commandId: null, partnerId: null })}
        >
          <div className="dashboard-reject-modal-box" onClick={(e) => e.stopPropagation()}>
            <h5>Reason for rejection</h5>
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
                style={{ backgroundColor: "#6c757d" }}
                onClick={() => setRejectModal({ show: false, commandId: null, partnerId: null })}
              >
                Cancel
              </button>
              <button
                className="dashboard-btn"
                style={{ backgroundColor: "#dc3545" }}
                onClick={handleReject}
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboardpartner;