import { configureStore } from '@reduxjs/toolkit'
import userSlice from './userSlice/userSlice'
import productSlice from "./productSlice/productSlice"
import categorySlice from "./categorySlice/categorySlice"
import commandSlice from "./commandSlice/commandSlice"
import notificationSlice from "./notificationSlice/notificationSlice"
import cartSlice from "./cartSlice/cartSlice"

export const store = configureStore({
  reducer: {
    user: userSlice,
    product: productSlice,
    category: categorySlice,
    command: commandSlice,
    notification: notificationSlice,
    cart: cartSlice,
  },
})