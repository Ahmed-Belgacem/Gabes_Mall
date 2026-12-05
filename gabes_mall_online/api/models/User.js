const mongoose = require("mongoose");
const schema = mongoose.Schema;

const UserSchema = new schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
    },

    phone_number: {
      type: String,
    },

    adresse: {
      type: String,
    },

    code_postal: {
      type: Number,
    },

    city: {
      type: String,
    },

  user_category: {
      type: String,
      enum: ["user", "partner", "admin", "delivery", "delivery_company"],
      default: "user",
    },

      driver_status: {
      type: String,
      enum: ["available", "busy", "offline"],
      default: "offline",
    },
     cin: { type: String, default: null },

    location: {
  lat: { type: Number, default: null },
  lng: { type: Number, default: null },
},
availability: [
  {
    day: { type: String },
    open: { type: String },
    close: { type: String },
    isOpen: { type: Boolean, default: true }
  }
],
img_company: {
  type: String, // URL
},

    social_contact: [
      {
        name: {
          type: String, // مثال: "facebook"
        },
        url: {
          type: String,
        },
      },
    ],
        account_status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
  },
  
category: {
  type: String,
},

company_type: {
  type: [String],
  required: true,
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);





