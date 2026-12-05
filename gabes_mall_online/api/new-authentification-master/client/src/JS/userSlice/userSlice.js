import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import API from "../../config";

export const userRegister = createAsyncThunk(
  "user/register",
  async (user, { rejectWithValue }) => {
    try {
      let response = await axios.post(`http://localhost:5000/user/register`, user);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.msg || "Registration failed");
    }
  }
);

export const userlogin = createAsyncThunk(
  "user/login",
  async (user, { rejectWithValue }) => {
    try {
      let response = await axios.post(`http://localhost:5000/user/login`, user);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.msg || "Login failed");
    }
  }
);

export const userCurrent = createAsyncThunk("user/current", async () => {
  try {
    let response = await axios.get(`http://localhost:5000/user/current`, {
      headers: {
        Authorization: localStorage.getItem("token"),
      },
    });
    return await response;
  } catch (error) {
    console.log(error);
  }
});

export const logoutUser = createAsyncThunk(
  "user/logout",
  async (_, { getState }) => {
    try {
      const userId = getState().user.user?._id;
      const userCategory = getState().user.user?.user_category;
      if (userId && userCategory === "delivery") {
        await axios.put(`http://localhost:5000/user/logout/${userId}`, {});
      }
    } catch (error) {
      console.log(error);
    } finally {
      localStorage.removeItem("token");
    }
  }
);

export const updateUserLocation = createAsyncThunk(
  "user/updateLocation",
  async ({ userId, lat, lng }, { rejectWithValue }) => {
    try {
      const res = await axios.put(
        `http://localhost:5000/user/location/${userId}`,
        { lat, lng },
        { headers: { Authorization: localStorage.getItem("token") } }
      );
      return { lat, lng };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.msg || "Could not save location"
      );
    }
  }
);

export const updateDriverStatus = createAsyncThunk(
  "user/updateDriverStatus",
  async ({ userId, driver_status }, { rejectWithValue }) => {
    try {
      const res = await axios.put(
        `http://localhost:5000/user/driver-status/${userId}`,
        { driver_status },
        { headers: { Authorization: localStorage.getItem("token") } }
      );
      return res.data.driver_status;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.msg || "Could not update driver status"
      );
    }
  }
);

const initialState = {
  user: null,
  status: null,
  locationError: null,
  registerError: null,
  loginError: null,
  driverStatusError: null,
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      localStorage.removeItem("token");
    },
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(userRegister.pending, (state) => {
        state.status = "pending";
        state.registerError = null;
      })
      .addCase(userRegister.fulfilled, (state, action) => {
        state.status = "success";
        state.registerError = null;
        const registeredUser = action.payload.data.newUserToken;
        if (registeredUser.user_category !== "delivery") {
          state.user = registeredUser;
          localStorage.setItem("token", action.payload.data.token);
        }
      })
      .addCase(userRegister.rejected, (state, action) => {
        state.status = "fail";
        state.registerError = action.payload;
      })
      .addCase(userlogin.pending, (state) => {
        state.status = "pending";
        state.loginError = null;
      })
      .addCase(userlogin.fulfilled, (state, action) => {
        state.status = "success";
        state.user = action.payload.data.user;
        localStorage.setItem("token", action.payload.data.token);
      })
      .addCase(userlogin.rejected, (state, action) => {
        state.status = "fail";
        state.loginError = action.payload;
      })
      .addCase(userCurrent.pending, (state) => {
        state.status = "pending";
      })
      .addCase(userCurrent.fulfilled, (state, action) => {
        state.status = "success";
        state.user = action.payload?.data.user;
      })
      .addCase(userCurrent.rejected, (state) => {
        state.status = "fail";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = null;
      })
      .addCase(updateUserLocation.fulfilled, (state, action) => {
        if (state.user) {
          state.user.location = action.payload;
        }
      })
      .addCase(updateUserLocation.rejected, (state, action) => {
        state.locationError = action.payload;
      })
      .addCase(updateDriverStatus.fulfilled, (state, action) => {
        if (state.user) {
          state.user.driver_status = action.payload;
        }
        state.driverStatusError = null;
      })
      .addCase(updateDriverStatus.rejected, (state, action) => {
        state.driverStatusError = action.payload;
      });
  },
});

export const { logout, updateUser } = userSlice.actions;

export default userSlice.reducer;