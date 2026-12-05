const mongoose = require("mongoose");
const schema = mongoose.Schema;

const CategorySchema = new schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    img: {
      type: String,
    },
    company_types: [{ type: String }],
    commission_rate: { type: Number, default: 3 }, 
  },
  { timestamps: true }
);

module.exports = mongoose.model("category", CategorySchema);