const mongoose = require("mongoose");
const schema = mongoose.Schema;
const TypeSchema = new schema(
  {
    name_company: {
      type: String,
      required: true,
    },
    type_name: {
      type: String,
      required: true,
    },
    partner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);
module.exports = mongoose.model("type", TypeSchema);