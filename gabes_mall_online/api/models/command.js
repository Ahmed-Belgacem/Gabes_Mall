const mongoose = require("mongoose");
const schema = mongoose.Schema;

const CommandSchema = new schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assigned_driver_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    delivery_status: {
      type: String,
      enum: ["pending", "on_the_way", "picked_up", "delivered"],
      default: "pending",
    },

    delivery_info: {
      name:         { type: String, required: true },
      phone_number: { type: String, required: true },
      adresse:      { type: String, required: true },
      city:         { type: String, required: true },
      code_postal:  { type: Number, required: true },
    },

    companies: [
      {
        partner_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        company_name: { type: String, required: true },
        category:     { type: String, required: true },

        commission_rate: { type: Number, default: 3 },

        status: {
          type: String,
          enum: ["pending", "accepted", "rejected"],
          default: "pending",
        },

        items: [
          {
            product_id: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "Product",
              required: true,
            },
            product_name:      { type: String, required: true },
            price:             { type: Number, required: true },
            quantity:          { type: Number, required: true, default: 1 },
            img:               { type: String },
            color:             { type: String },
            size:              { type: String },
            description:       { type: String, default: "" },
            subtotal:          { type: Number, required: true },
            commission_amount: { type: Number, required: true },
            item_status: {
              type: String,
              enum: ["pending", "accepted", "rejected"],
              default: "pending",
            },
            item_rejection_reason: { type: String, default: "" },
          },
        ],

        // ── Rejected items saved separately so partner can still see them ──
        rejected_items: [
          {
            product_id:            { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
            product_name:          { type: String },
            price:                 { type: Number },
            quantity:              { type: Number },
            img:                   { type: String },
            color:                 { type: String },
            size:                  { type: String },
            description:           { type: String },
            subtotal:              { type: Number },
            commission_amount:     { type: Number },
            item_rejection_reason: { type: String },
          },
        ],

        company_subtotal:      { type: Number, required: true },
        commission_total:      { type: Number, required: true },
        partner_receives:      { type: Number, required: true },
        delivery_fee:          { type: Number, default: 3 },
        platform_delivery_cut: { type: Number, default: 1 },
        delivery_company_cut:  { type: Number, default: 2 },
        platform_total_revenue:{ type: Number, default: 0 },
      },
    ],

    grand_total:             { type: Number, required: true },
    total_commission:        { type: Number, required: true },
    total_delivery_fees:     { type: Number, required: true },
    platform_delivery_total: { type: Number, required: true },
    platform_total_revenue:  { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Command", CommandSchema);