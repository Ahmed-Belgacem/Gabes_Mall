import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

export const getNotifications = createAsyncThunk(
  "notification/getNotifications",
  async () => {
    const res = await axios.get("http://localhost:5000/notification", {
      headers: { Authorization: localStorage.getItem("token") },
    });
    return res.data.notifications;
  }
);

export const markAsRead = createAsyncThunk(
  "notification/markAsRead",
  async (notifId) => {
    await axios.put(`http://localhost:5000/notification/read/${notifId}`, {}, {
      headers: { Authorization: localStorage.getItem("token") },
    });
    return notifId;
  }
);

export const markAllAsRead = createAsyncThunk(
  "notification/markAllAsRead",
  async () => {
    await axios.put("http://localhost:5000/notification/readall", {}, {
      headers: { Authorization: localStorage.getItem("token") },
    });
  }
);

// NEW
export const deleteNotification = createAsyncThunk(
  "notification/deleteNotification",
  async (notifId) => {
    await axios.delete(`http://localhost:5000/notification/${notifId}`, {
      headers: { Authorization: localStorage.getItem("token") },
    });
    return notifId;
  }
);

// NEW
export const deleteAllNotifications = createAsyncThunk(
  "notification/deleteAllNotifications",
  async () => {
    await axios.delete("http://localhost:5000/notification/deleteall", {
      headers: { Authorization: localStorage.getItem("token") },
    });
  }
);

const initialState = {
  notifications: [],
  status: null,
};

export const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getNotifications.pending, (state) => { state.status = "loading"; })
      .addCase(getNotifications.fulfilled, (state, action) => {
        state.status = "success";
        state.notifications = action.payload;
      })
      .addCase(getNotifications.rejected, (state) => { state.status = "failed"; })

      .addCase(markAsRead.fulfilled, (state, action) => {
        const notif = state.notifications.find((n) => n._id === action.payload);
        if (notif) notif.is_read = true;
      })

      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications.forEach((n) => (n.is_read = true));
      })

      // NEW
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.notifications = state.notifications.filter(
          (n) => n._id !== action.payload
        );
      })

      // NEW
      .addCase(deleteAllNotifications.fulfilled, (state) => {
        state.notifications = [];
      });
  },
});

export default notificationSlice.reducer;