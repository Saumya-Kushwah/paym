import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import accountRoutes from "./routes/account.routes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);

app.get("/", (req, res) => {
    res.send("Banking API Running");
});

export default app;