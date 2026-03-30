import express from "express";
import {
  createUser,
  getUsers,
  updateUser,
  deleteUser,
} from "../controllers/UserController.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

/// CREATE USER
router.post("/", authMiddleware, createUser);

/// GET ALL USERS
router.get("/", authMiddleware, getUsers);

/// UPDATE USER
router.put("/:id", authMiddleware, updateUser);

/// DELETE USER
router.delete("/:id", authMiddleware, deleteUser);

export default router;
