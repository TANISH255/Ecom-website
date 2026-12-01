const mongoose = require("mongoose");

const digitsOnly = value => `${value ?? ""}`.replace(/\D/g, "");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: [2, "Name should be between 2 and 50 characters long."],
      maxlength: [50, "Name should be between 2 and 50 characters long."],
    },
    phone: {
      type: String,
      required: true,
      // Accepts "+91 95556 23880", "09555623880" etc. and keeps the 10-digit number.
      set: value => {
        const digits = digitsOnly(value);
        if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
        if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
        return digits;
      },
      match: [/^\d{10}$/, "Phone number should have 10 digits."],
    },
    address: {
      type: String,
      required: true,
      trim: true,
      minlength: [5, "Address should be between 5 and 100 characters long."],
      maxlength: [100, "Address should be between 5 and 100 characters long."],
    },
    product: { type: String, required: true },
    color: { type: String, required: true },
    size: { type: String, required: true },
    price: { type: Number, required: true },
    card: {
      type: String,
      required: true,
      set: digitsOnly,
      match: [/^\d{12,19}$/, "Card number should have 12 to 19 digits."],
    },
    card_month: {
      type: String,
      required: true,
      set: value => digitsOnly(value).padStart(2, "0"),
      match: [/^(0[1-9]|1[0-2])$/, "Expiry month should be between 01 and 12."],
    },
    card_year: {
      type: String,
      required: true,
      set: digitsOnly,
      match: [/^\d{4}$/, "Expiry year should have 4 digits."],
    },
    card_cvv: {
      type: String,
      required: true,
      set: digitsOnly,
      match: [/^\d{3,4}$/, "CVV should have 3 or 4 digits."],
    },
  },
  { timestamps: true }
);

const User = mongoose.model("users", userSchema);

module.exports = User;
