import jwt from "jsonwebtoken";
import { User } from "./models.js";

// only logged-in users can pass
export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(id);
    if (!req.user) throw new Error();
    next();
  } catch {
    res.status(401).json({ message: "Please login" });
  }
}

// only the admin can pass
export function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admin only" });
  next();
}
