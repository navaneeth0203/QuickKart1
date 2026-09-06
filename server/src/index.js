import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import assistantRoutes from "./routes/assistantRoutes.js";

const app = express();

const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173")
  .trim()
  .replace(/^["']|["']$/g, "")
  .replace(/\/$/, "");
app.use(cors({ origin: clientUrl }));
app.use(express.json());
app.use(morgan("dev"));

if (process.env.VERCEL) {
  app.use(async (req, res, next) => {
    try {
      await connectDB();
      next();
    } catch (err) {
      next(err);
    }
  });
}

app.get("/", (req, res) =>
  res.json({ message: "QuickKart API is running. See /api/health for a status check." })
);
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/assistant", assistantRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`QuickKart API running on port ${PORT}`);
        console.log(`CORS allowed origin: ${clientUrl}`);
      });
    })
    .catch((err) => {
      console.error("Failed to connect to MongoDB:", err.message);
      process.exit(1);
    });
}

export default app;
