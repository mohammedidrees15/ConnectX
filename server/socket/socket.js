import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Message from "../models/Message.js";

const allowedRooms = ["general", "tech", "random"];
const onlineUsers = new Map();

function privateRoom(a, b) {
  return [String(a), String(b)].sort().join(":");
}

export function configureSocket(io) {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = payload.userId;
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = String(socket.userId);
    socket.join(`user:${userId}`);

    onlineUsers.set(userId, (onlineUsers.get(userId) || 0) + 1);
    io.emit("presence:update", { userId, online: true });
    socket.emit("presence:list", [...onlineUsers.keys()]);

    socket.on("private:join", (otherUserId) => {
      if (!mongoose.isValidObjectId(otherUserId) || String(otherUserId) === userId) return;
      socket.join(`private:${privateRoom(userId, otherUserId)}`);
    });

    socket.on("room:join", (roomName) => {
      const room = String(roomName || "").toLowerCase();
      if (allowedRooms.includes(room)) socket.join(`room:${room}`);
    });

    socket.on("private:send", async (payload, callback) => {
      try {
        const recipient = String(payload?.recipientId || "");
        const content = String(payload?.content || "").trim();
        if (!mongoose.isValidObjectId(recipient) || recipient === userId)
          throw new Error("Choose a valid recipient");
        if (!content || content.length > 2000) throw new Error("Message must be 1–2000 characters");

        const message = await Message.create({
          sender: userId,
          recipient,
          content
        });
        const populated = await message.populate("sender", "username");
        io.to(`private:${privateRoom(userId, recipient)}`).emit("message:new", populated);
        if (callback) callback({ ok: true });
      } catch (error) {
        if (callback) callback({ ok: false, message: error.message || "Message could not be sent" });
      }
    });

    socket.on("room:send", async (payload, callback) => {
      try {
        const room = String(payload?.room || "").toLowerCase();
        const content = String(payload?.content || "").trim();
        if (!allowedRooms.includes(room)) throw new Error("Invalid room");
        if (!content || content.length > 2000) throw new Error("Message must be 1–2000 characters");

        const message = await Message.create({ sender: userId, room, content });
        const populated = await message.populate("sender", "username");
        io.to(`room:${room}`).emit("message:new", populated);
        if (callback) callback({ ok: true });
      } catch (error) {
        if (callback) callback({ ok: false, message: error.message || "Message could not be sent" });
      }
    });

    socket.on("disconnect", () => {
      const count = (onlineUsers.get(userId) || 1) - 1;
      if (count <= 0) {
        onlineUsers.delete(userId);
        io.emit("presence:update", { userId, online: false });
      } else {
        onlineUsers.set(userId, count);
      }
    });
  });
}
