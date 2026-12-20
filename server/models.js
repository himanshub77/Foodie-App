import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export const User = mongoose.model("User", new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true }, // saved as a hash
  role: { type: String, default: "user" },
}).pre("save", async function () {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 10);
}));

export const Food = mongoose.model("Food", new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true },
  image: String,
  isVeg: Boolean,
  rating: Number,
}));

export const Order = mongoose.model("Order", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  items: [{ name: String, price: Number, qty: Number }],
  total: Number,
  address: { type: String, required: true },
  status: {
    type: String,
    enum: ["placed", "preparing", "out_for_delivery", "delivered", "cancelled"],
    default: "placed",
  },
}, { timestamps: true }));
