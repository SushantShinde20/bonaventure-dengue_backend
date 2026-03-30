import express from "express";
import {
  createSite,
  getSites,
  updateSite,
  deleteSite,
  getSitesWithUserCount,
} from "../controllers/SiteController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

/// CREATE
router.post("/", authMiddleware, createSite);

/// READ ALL
router.get("/", authMiddleware, getSites);

router.get("/sites-with-count", authMiddleware, getSitesWithUserCount);
/// UPDATE
router.put("/:id", authMiddleware, updateSite);

/// DELETE
router.delete("/:id", authMiddleware, deleteSite);

export default router;
