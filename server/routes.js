import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, Food, Order } from "./models.js";
import { protect, adminOnly } from "./auth.js";

const router = Router();

// send user details and a token to React
function sendUser(res, user) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, token });
}

// run a route and pass any error to the error handler
const run = (fn) => (req, res, next) => fn(req, res).catch(next);

router.post("/auth/register", run(async (req, res) => {
  const { name, email, password } = req.body;
  if (!password || password.length < 6) throw new Error("Password needs 6 characters");
  if (await User.findOne({ email: String(email) })) throw new Error("Email already used");
  sendUser(res, await User.create({ name, email, password }));
}));

router.post("/auth/login", run(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email) });
  const ok = user && (await bcrypt.compare(String(req.body.password), user.password));
  if (!ok) throw new Error("Wrong email or password");
  sendUser(res, user);
}));

// menu with search, filter, sort and pages
router.get("/foods", run(async (req, res) => {
  const { search, category, veg, sort, page = 1, limit = 8 } = req.query;

  const filter = {};
  if (search) filter.name = { $regex: String(search).replace(/[^a-zA-Z0-9 ]/g, ""), $options: "i" };
  if (category && category !== "All") filter.category = category;
  if (veg === "true") filter.isVeg = true;

  const order = { price_asc: { price: 1 }, price_desc: { price: -1 }, rating: { rating: -1 } };
  const items = await Food.find(filter)
    .sort(order[sort] || { name: 1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await Food.countDocuments(filter);

  res.json({ items, total, pages: Math.ceil(total / limit) });
}));

router.get("/foods/categories", run(async (req, res) => {
  res.json(["All", ...(await Food.distinct("category"))]);
}));

router.post("/foods", protect, adminOnly, run(async (req, res) => {
  res.json(await Food.create(req.body));
}));

router.delete("/foods/:id", protect, adminOnly, run(async (req, res) => {
  await Food.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
}));

// place an order: prices come from the database, not from React
router.post("/orders", protect, run(async (req, res) => {
  const items = [];
  let total = 0;
  for (const { foodId, qty } of req.body.items || []) {
    const food = await Food.findById(foodId);
    if (!food || !Number.isInteger(qty) || qty < 1) throw new Error("Invalid cart, please clear it");
    items.push({ name: food.name, price: food.price, qty });
    total += food.price * qty;
  }
  if (!items.length) throw new Error("Cart is empty");
  total += Math.round(total * 0.05) + 30; // 5% GST + delivery
  res.json(await Order.create({ user: req.user._id, items, total, address: req.body.address }));
}));

router.get("/orders/mine", protect, run(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
}));

router.get("/orders", protect, adminOnly, run(async (req, res) => {
  res.json(await Order.find().populate("user", "name email").sort({ createdAt: -1 }));
}));

router.patch("/orders/:id/status", protect, adminOnly, run(async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { runValidators: true });
  res.json({ message: "Updated" });
}));

export default router;
