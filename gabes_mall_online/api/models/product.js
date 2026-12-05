const mongoose = require("mongoose");

const schema = mongoose.Schema;

const productSchema = new schema({
  // ALWAYS THERE //

  company_name: {
    type: String,
    required: true,
  },

  type_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "type",
  },

  product_name: {
    type: String,
    required: true,
  },

  category: {
    type: String,
    required: true,
  },

  type: {
    type: String,
  },

  price: {
    type: Number,
    required: true,
  },

  // kept for non-clothes categories
  quantity_stock: {
    type: Number,
    required: false,
    default: 0,
  },

  availability: {
    type: Boolean,
    default: true,
  },

  // top-level img — used by other pages, untouched
  img: {
    type: String,
  },

  company_type: {
    type: [String],
  },

  // ── ELECTRONICS-SPECIFIC DETAILS ──────────────────────────────────────────

  brand: {
    type: String,
    default: "",
  },

  model: {
    type: String,
    default: "",
  },

  description: {
    type: String,
    default: "",
  },

  ram: {
    type: String, // e.g. "8GB", "16GB"
    default: "",
  },

  storage: {
    type: String, // e.g. "256GB", "1TB"
    default: "",
  },

  battery: {
    type: String, // e.g. "5000mAh"
    default: "",
  },

  screen_size: {
    type: String, // e.g. "6.7 inches"
    default: "",
  },

  warranty: {
    type: String, // e.g. "1 Year", "2 Years"
    default: "",
  },



  // ── CLOTHES ───────────────────────────────────────────────────────────────

  gender: {
    type: String,
    enum: ["male", "female", "boy", "girl"],
  },

  // color variants — each has its own img, color, and sizes with stock
  colorVariants: [
    {
      color: { type: String, required: true },
      img:   { type: String },
      sizes: [
        {
          size:  { type: String, required: true },
          stock: { type: Number, required: true, default: 0 },
        },
      ],
    },
  ],

}, { timestamps: true });

const Product = mongoose.model("Product", productSchema);

module.exports = Product;