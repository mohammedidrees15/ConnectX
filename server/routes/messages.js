import { Router } from "express";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const allowedRooms = ["general", "tech", "random"];

router.get("/private/:userId", requireAuth, async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.isValidObjectId(userId)) return res.status(400).json({ message: "Invalid user" });

  const currentId = req.userId;
  const messages = await Message.find({
    room: null,
    $or: [
      { sender: currentId, recipient: userId },
      { sender: userId, recipient: currentId }
    ]
  })
    .populate("sender", "username")
    .sort({ createdAt: 1 })
    .limit(200);

  res.json({ messages });
});

router.get("/room/:room", requireAuth, async (req, res) => {
  const room = String(req.params.room).toLowerCase();
  if (!allowedRooms.includes(room)) return res.status(404).json({ message: "Room not found" });

  const messages = await Message.find({ room, recipient: null })
    .populate("sender", "username")
    .sort({ createdAt: 1 })
    .limit(200);

  res.json({ messages });
});

export default router;
