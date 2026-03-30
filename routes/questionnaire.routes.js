import express from "express";
import {
  submitQuestionnaire,
  getAllResponses,
  getMyResponses,
  getResponsesByParticipantId,
} from "../controllers/QuestionnaireController.js";
import { authMiddleware } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.post(
  "/submit",
  authMiddleware,
  upload.single("attachment"),
  submitQuestionnaire,
);

router.get("/", authMiddleware, getAllResponses);

router.get("/my", authMiddleware, getMyResponses);
router.get("/:participant_id", authMiddleware, getResponsesByParticipantId);

export default router;
