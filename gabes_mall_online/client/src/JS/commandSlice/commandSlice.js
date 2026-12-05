import { API_URL } from "../../config";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

// ── PLACE ORDER ───────────────────────────────────────────────────────────────
export const placeOrder = createAsyncThunk(
  "command/placeOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${API_URL}/command/add`, orderData, {
        headers: { Authorization: localStorage.getItem("token") },
      });
      return res.data.command;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.msg ||
        error.response?.data?.message ||
        "Could not place order. Please try again."
      );
    }
  }
);

// ── GET PARTNER ORDERS ────────────────────────────────────────────────────────
export const getPartnerOrders = createAsyncThunk(
  "command/getPartnerOrders",
  async (partnerId) => {
    const res = await axios.get(`${API_URL}/command/partner/${partnerId}`, {
      headers: { Authorization: localStorage.getItem("token") },
    });
    return res.data.orders;
  }
);

// ── GET PENDING POOL (shared for all drivers) ─────────────────────────────────
export const getDeliveryOrders = createAsyncThunk(
  "command/getDeliveryOrders",
  async () => {
    const res = await axios.get(`${API_URL}/command/delivery`, {
      headers: { Authorization: localStorage.getItem("token") },
    });
    return res.data.orders;
  }
);

// ── GET MY DELIVERIES (this driver's personal orders) ─────────────────────────
export const getMyDeliveries = createAsyncThunk(
  "command/getMyDeliveries",
  async () => {
    const res = await axios.get(`${API_URL}/command/delivery/mine`, {
      headers: { Authorization: localStorage.getItem("token") },
    });
    return res.data.orders;
  }
);

// ── ACCEPT ORDER ──────────────────────────────────────────────────────────────
export const acceptOrder = createAsyncThunk(
  "command/acceptOrder",
  async ({ commandId, partnerId, itemDecisions }) => {
    await axios.put(
      `${API_URL}/command/accept/${commandId}/${partnerId}`,
      { itemDecisions },
      { headers: { Authorization: localStorage.getItem("token") } }
    );
    return { commandId, partnerId, itemDecisions };
  }
);

// ── REJECT ORDER ──────────────────────────────────────────────────────────────
export const rejectOrder = createAsyncThunk(
  "command/rejectOrder",
  async ({ commandId, partnerId, reason }) => {
    await axios.put(
      `${API_URL}/command/reject/${commandId}/${partnerId}`,
      { reason },
      { headers: { Authorization: localStorage.getItem("token") } }
    );
    return { commandId, partnerId };
  }
);

// ── ON THE WAY (claims the whole command) ─────────────────────────────────────
export const onTheWay = createAsyncThunk(
  "command/onTheWay",
  async ({ commandId }) => {
    const res = await axios.put(
      `${API_URL}/command/ontheway/${commandId}`,
      {},
      { headers: { Authorization: localStorage.getItem("token") } }
    );
    return { commandId, command: res.data.command };
  }
);

// ── PICKED UP ─────────────────────────────────────────────────────────────────
export const pickedUp = createAsyncThunk(
  "command/pickedUp",
  async ({ commandId }) => {
    const res = await axios.put(
      `${API_URL}/command/pickup/${commandId}`,
      {},
      { headers: { Authorization: localStorage.getItem("token") } }
    );
    return { commandId, command: res.data.command };
  }
);

// ── DELIVERED ─────────────────────────────────────────────────────────────────
export const delivered = createAsyncThunk(
  "command/delivered",
  async ({ commandId }) => {
    await axios.put(
      `${API_URL}/command/delivered/${commandId}`,
      {},
      { headers: { Authorization: localStorage.getItem("token") } }
    );
    return { commandId };
  }
);

// ── DELETE SINGLE ORDER ───────────────────────────────────────────────────────
export const deleteOrder = createAsyncThunk(
  "command/deleteOrder",
  async (commandId) => {
    await axios.delete(`${API_URL}/command/${commandId}`, {
      headers: { Authorization: localStorage.getItem("token") },
    });
    return commandId;
  }
);

// ── DELETE ALL BY STATUS ──────────────────────────────────────────────────────
export const deleteAllByStatus = createAsyncThunk(
  "command/deleteAllByStatus",
  async ({ partnerId, status }) => {
    await axios.delete(`${API_URL}/command/all/${partnerId}/${status}`, {
      headers: { Authorization: localStorage.getItem("token") },
    });
    return { partnerId, status };
  }
);

// ─────────────────────────────────────────────────────────────────────────────

const initialState = {
  orders:   [],
  myOrders: [],
  status:   null,
};

export const commandSlice = createSlice({
  name: "command",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ── placeOrder ──────────────────────────────────────────────────────────
      .addCase(placeOrder.pending,   (state) => { state.status = "loading"; })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = "success";
        state.orders.push(action.payload);
      })
      .addCase(placeOrder.rejected,  (state) => { state.status = "failed"; })

      // ── getPartnerOrders ────────────────────────────────────────────────────
      .addCase(getPartnerOrders.pending,   (state) => { state.status = "loading"; })
      .addCase(getPartnerOrders.fulfilled, (state, action) => {
        state.status = "success";
        state.orders = action.payload;
      })
      .addCase(getPartnerOrders.rejected,  (state) => { state.status = "failed"; })

      // ── getDeliveryOrders (pending pool) ────────────────────────────────────
      .addCase(getDeliveryOrders.pending,   (state) => { state.status = "loading"; })
      .addCase(getDeliveryOrders.fulfilled, (state, action) => {
        state.status = "success";
        state.orders = action.payload;
      })
      .addCase(getDeliveryOrders.rejected,  (state) => { state.status = "failed"; })

      // ── getMyDeliveries (personal) ──────────────────────────────────────────
      .addCase(getMyDeliveries.pending,   (state) => { state.status = "loading"; })
      .addCase(getMyDeliveries.fulfilled, (state, action) => {
        state.status = "success";
        state.myOrders = action.payload;
      })
      .addCase(getMyDeliveries.rejected,  (state) => { state.status = "failed"; })

      // ── acceptOrder ─────────────────────────────────────────────────────────
      .addCase(acceptOrder.fulfilled, (state, action) => {
        const { commandId, partnerId, itemDecisions } = action.payload;

        const order = state.orders.find((o) => o.command_id === commandId);
        if (order) {
          const company = order.company;
          if (company) {
            company.status = "accepted";

            if (itemDecisions && itemDecisions.length > 0) {
              const decisionsMap = {};
              for (const d of itemDecisions) decisionsMap[d.itemId] = d;

              // Move rejected items to rejected_items and remove from items
              const stillAccepted = [];
              const nowRejected = [];

              for (const item of company.items) {
                const d = decisionsMap[item._id];
                if (d && d.status === "rejected") {
                  nowRejected.push({
                    ...item,
                    item_rejection_reason: d.reason || "",
                  });
                } else {
                  item.item_status = "accepted";
                  stillAccepted.push(item);
                }
              }

              company.items = stillAccepted;
              company.rejected_items = [
                ...(company.rejected_items || []),
                ...nowRejected,
              ];
            }
          }
        }
      })

      // ── rejectOrder ─────────────────────────────────────────────────────────
      .addCase(rejectOrder.fulfilled, (state, action) => {
        const { commandId } = action.payload;
        const order = state.orders.find((o) => o.command_id === commandId);
        if (order && order.company) {
          order.company.status = "rejected";
        }
      })

      // ── onTheWay ────────────────────────────────────────────────────────────
      .addCase(onTheWay.fulfilled, (state, action) => {
        const { commandId, command } = action.payload;
        state.orders = state.orders.filter((o) => o._id !== commandId);
        if (command) {
          state.myOrders.unshift(command);
        }
      })

      // ── pickedUp ────────────────────────────────────────────────────────────
      .addCase(pickedUp.fulfilled, (state, action) => {
        const { commandId, command } = action.payload;
        const idx = state.myOrders.findIndex((o) => o._id === commandId);
        if (idx !== -1) {
          state.myOrders[idx].delivery_status = "picked_up";
          state.myOrders[idx].companies = state.myOrders[idx].companies.map((c) => ({
            ...c,
            delivery_status: "picked_up",
          }));
        } else if (command) {
          state.myOrders.unshift(command);
        }
      })

      // ── delivered ───────────────────────────────────────────────────────────
      .addCase(delivered.fulfilled, (state, action) => {
        const { commandId } = action.payload;
        const order = state.myOrders.find((o) => o._id === commandId);
        if (order) {
          order.delivery_status = "delivered";
          order.companies = order.companies.map((c) => ({
            ...c,
            delivery_status: "delivered",
          }));
        }
      })

      // ── deleteOrder ─────────────────────────────────────────────────────────
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.orders   = state.orders.filter((o) => o.command_id !== action.payload);
        state.myOrders = state.myOrders.filter((o) => o._id !== action.payload);
      })

      // ── deleteAllByStatus ───────────────────────────────────────────────────
      .addCase(deleteAllByStatus.fulfilled, (state, action) => {
        state.orders = state.orders.filter(
          (o) => o.company?.status !== action.payload.status
        );
      });
  },
});

export default commandSlice.reducer;