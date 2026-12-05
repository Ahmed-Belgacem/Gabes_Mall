const mongoose = require("mongoose");
const schema = mongoose.Schema;

const NotificationSchema = new schema(
  {
    recipient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    is_read: {
      type: Boolean,
      default: false,
    },
    command_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Command",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", NotificationSchema);