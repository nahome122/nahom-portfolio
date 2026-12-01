import "dotenv/config";
import path from "node:path";
import express from "express";
import app from "./app.js";
import { ensureDbReady, getDbMode } from "./db.js";
import { getStorageMode } from "./storage.js";

const PORT = Number(process.env.PORT || 5000);

// Serve built Vite static files when running standalone Node server in production
if (process.env.NODE_ENV === "production" && !process.env.VERCEL) {
  const distPath = path.resolve(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.use((_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

ensureDbReady()
  .then(() => {
    app.listen(PORT, () => {
      console.log(
        `[server] Running on http://localhost:${PORT} (DB: ${getDbMode()}, Storage: ${getStorageMode()})`
      );
    });
  })
  .catch((err) => {
    console.error("[server] Startup failed:", err);
    process.exit(1);
  });
