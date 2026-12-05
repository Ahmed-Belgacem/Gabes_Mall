import { createSlice } from "@reduxjs/toolkit";

// helpers — keyed by userId so each user has their own cart
const loadCart = (userId) => {
  if (!userId) return [];
  try {
    const data = localStorage.getItem(`cart_${userId}`);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveCart = (userId, items) => {
  if (!userId) return;
  try {
    localStorage.setItem(`cart_${userId}`, JSON.stringify(items));
  } catch {}
};

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    userId: null,
  },
  reducers: {
    // call this right after login / on app load when user is known
    initCart: (state, action) => {
      const userId = action.payload;
      state.userId = userId;
      state.items = loadCart(userId);
    },

    addToCart: (state, action) => {
      const { product_id, color, size } = action.payload;
      const incomingQty = parseInt(action.payload.quantity) || 1;
      const existing = state.items.find(
        (i) =>
          i.product_id === product_id &&
          i.color === color &&
          i.size === size
      );
      if (existing) {
        existing.quantity += incomingQty;
      } else {
        state.items.push({ ...action.payload, quantity: incomingQty });
      }
      saveCart(state.userId, state.items);
    },

    removeFromCart: (state, action) => {
      const { product_id, color, size } = action.payload;
      state.items = state.items.filter(
        (i) =>
          !(
            i.product_id === product_id &&
            i.color === color &&
            i.size === size
          )
      );
      saveCart(state.userId, state.items);
    },

    updateQuantity: (state, action) => {
      const { product_id, color, size, quantity } = action.payload;
      const item = state.items.find(
        (i) =>
          i.product_id === product_id &&
          i.color === color &&
          i.size === size
      );
      if (item) item.quantity = quantity;
      saveCart(state.userId, state.items);
    },

    clearCart: (state) => {
      state.items = [];
      saveCart(state.userId, []);
    },
  },
});

export const { initCart, addToCart, removeFromCart, updateQuantity, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;