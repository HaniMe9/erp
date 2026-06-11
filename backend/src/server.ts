import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { registerRoutes } from "./routes";
import { errorHandler } from "./middleware/errorHandler";
import { auditLogger } from "./middleware/auditLogger";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(auditLogger);

app.get("/api/v1/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

registerRoutes(app);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on port ${PORT}`);
});

