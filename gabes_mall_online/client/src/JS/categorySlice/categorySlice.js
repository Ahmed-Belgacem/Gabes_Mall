import { API_URL } from "../../config";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

// GET ALL CATEGORIES
export const getCategories = createAsyncThunk(
  "category/getCategories",
  async () => {
    const res = await axios.get(`${API_URL}/category`);
    return res.data.categories;
  }
);



const initialState = {
  categories: [],
  category: null,
  status: null,
};

export const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getCategories.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getCategories.fulfilled, (state, action) => {
        state.status = "success";
        state.categories = action.payload;
      })
      .addCase(getCategories.rejected, (state) => {
        state.status = "failed";
      })

  },
});

export default categorySlice.reducer;