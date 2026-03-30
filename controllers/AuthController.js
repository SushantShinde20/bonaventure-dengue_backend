import { db } from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

const SALT_ROUNDS = 10;

export const register = async (req, res) => {
  try {
    const { mobile, password, participant_id, site_id, role } = req.body;

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const id = uuidv4();

    await db.execute(
      "INSERT INTO users (id, mobile, password, site_id, participant_id,role) VALUES (?, ?, ?, ?, ?, ?)",
      [id, mobile, hashedPassword, site_id, participant_id, role],
    );

    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { mobile, password } = req.body;

    const [rows] = await db.execute("SELECT * FROM users WHERE mobile = ?", [
      mobile,
    ]);

    if (rows.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      {
        id: user.id,
        mobile: user.mobile,
        participant_id: user.participant_id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        mobile: user.mobile,
        participant_id: user.participant_id,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
