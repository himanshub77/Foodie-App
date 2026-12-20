import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import routes from "./routes.js";

const app = express();
app.use(express.json()); // read JSON sent by React
app.use("/api", routes);

// handle any error from the routes
app.use((err, req, res, next) => res.status(400).json({ message: err.message }));

await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT, () => console.log("Server running"));
