import express from "express";
import {
  createSOS,
  getAllSOS,
  getSOSByParticipant,
  updateSOS,
  deleteSOS,
} from "../controllers/SOSNotificationController.js";

import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.post("/", authMiddleware, createSOS);
router.get("/", authMiddleware, getAllSOS);
router.get("/:participant_id", authMiddleware, getSOSByParticipant);
router.put("/:id", authMiddleware, updateSOS);
router.delete("/:id", authMiddleware, deleteSOS);

export default router;
