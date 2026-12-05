import { API_URL } from "../../config";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

// GET ALL PRODUCTS
export const getProducts = createAsyncThunk(
  "product/getProducts",
  async () => {
    const res = await axios.get(`${API_URL}/product`);
    return res.data.products;
  }
);

const initialState = {
  products: [],
  status: null,
};

export const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(getProducts.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getProducts.fulfilled, (state, action) => {
        state.status = "success";
        state.products = action.payload;
      })
      .addCase(getProducts.rejected, (state) => {
        state.status = "failed";
      });
  },
});

export default productSlice.reducer;
