const path = require("path");

// Load api/.env even when the server is started from the project root
// (`node api/server.js`), which is how the online build is launched.
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const http = require("http");
const fs = require("fs");
const { Server } = require("socket.io");
const connectDB = require("./config/db_Connect");

const app = express();

// connect to DB
connectDB();

// middleware
app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
  })
);

// health check (used by Render / uptime monitors)
app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// ── SERVE THE REACT BUILD (single-origin deployment) ─────────────────────────
// When `client/build` exists, the API also serves the frontend. This makes the
// whole app available on one URL and keeps Socket.IO on the same origin.
//
// IMPORTANT: browser navigations are served before the API routers because
// frontend routes such as `/category/Food` and `/product/:id` share prefixes
// with API routes. XHR/fetch calls do not send `text/html`, so they continue
// to the API routers below.
const clientBuild = path.join(__dirname, "..", "client", "build");
const clientIndex = path.join(clientBuild, "index.html");
const hasClientBuild = fs.existsSync(clientIndex);

if (hasClientBuild) {
  app.use(express.static(clientBuild, { index: false }));

  app.get("*", (req, res, next) => {
    const wantsHtml =
      (req.headers.accept || "").includes("text/html") ||
      req.headers["sec-fetch-dest"] === "document";

    if (!wantsHtml) return next();
    res.sendFile(clientIndex);
  });

  console.log("Serving React build from", clientBuild);
}

// routes
app.use("/user", require("./routes/user"));
app.use("/product", require("./routes/product"));
app.use("/category", require("./routes/category"));
app.use("/type", require("./routes/type"));
app.use("/command", require("./routes/command"));
app.use("/notification", require("./routes/notification"));

// Fallback: unknown GET pages get the SPA (which renders the 404 page).
// Unknown API requests get a JSON error instead of the HTML app.
if (hasClientBuild) {
  app.get("*", (req, res, next) => {
    const wantsHtml =
      (req.headers.accept || "").includes("text/html") ||
      req.headers["sec-fetch-dest"] === "document";
    if (!wantsHtml) return next();
    res.status(404).sendFile(clientIndex);
  });
}
app.use((req, res) => {
  res.status(404).json({ msg: "Not found" });
});

// ── HTTP server + Socket.io ───────────────────────────────────────────────────
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("🔌 Socket connected:", socket.id);

  socket.on("join:order", ({ commandId }) => {
    socket.join(commandId);
    console.log(`📦 Socket ${socket.id} joined room: ${commandId}`);
  });

  // ── GPS ───────────────────────────────────────────────────────────────────
  socket.on("driver:location", ({ commandId, lat, lng }) => {
    socket.to(commandId).emit("driver:location", { lat, lng });
  });

  // ── CHAT ──────────────────────────────────────────────────────────────────
  // FIX: forward commandId in the payload so the receiver knows
  // which order/room this message belongs to.
  socket.on("chat:message", ({ commandId, text, from, fromRole, timestamp }) => {
    if (!commandId || !text) return;
    console.log(`💬 [${commandId}] ${fromRole} (${from}): ${text}`);
    socket.to(commandId).emit("chat:message", {
      commandId,   // ← was missing before
      text,
      from,
      fromRole,
      timestamp,
    });
  });

  // ── DELIVERED ─────────────────────────────────────────────────────────────
  // FIX: also forward commandId so the client knows WHICH order was delivered
  // (important when the client has multiple active orders)
  socket.on("order:delivered", ({ commandId }) => {
    socket.to(commandId).emit("order:delivered", { commandId }); // ← commandId added
    socket.leave(commandId);
    console.log(`✅ Order ${commandId} delivered — driver left room`);
  });

  socket.on("disconnect", () => {
    console.log("❌ Socket disconnected:", socket.id);
  });
});

// ── IMPORTANT: use server.listen, NOT app.listen ──────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log("server is running on port " + PORT));