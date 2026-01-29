import express from "express";
import cors from "cors";
import indexRoutes from "./routes/index.route.ts";

const app = express();

app.use(cors());
app.use(express.json());

// Health check route
app.get("/", (_req, res) => {
  res.send("UPI Wallet Server Running (TS)");
});

// Connect all routes through index router
app.use("/", indexRoutes);

export default app;
