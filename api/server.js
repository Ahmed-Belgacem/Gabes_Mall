require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db_Connect");

const app = express();

// connect to DB
connectDB();

// middleware
app.use(express.json());
app.use(cors());

// routes
app.use("/user", require("./routes/user"));
app.use("/product", require("./routes/product"));
app.use("/category", require("./routes/category"));
app.use("/type", require("./routes/type"));
app.use("/command", require("./routes/command"));
app.use("/notification", require("./routes/notification"));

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