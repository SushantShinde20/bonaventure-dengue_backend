import { db } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

/// CREATE USER
export const createUser = async (req, res) => {
  try {
    const id = uuidv4();

    const { participant_id, site_id, mobile, role } = req.body;

    const password = `${mobile}@123456`;

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    await db.execute(
      `INSERT INTO users (id, participant_id, site_id, mobile, password, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        participant_id,
        site_id || null,
        mobile,
        hashedPassword || 123456,
        role || "participant",
      ],
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/// GET ALL USERS (WITH SITE NAME)
export const getUsers = async (req, res) => {
  try {
    const { site_id } = req.query;

    let query = `
      SELECT u.*, s.site_name, s.short_name
      FROM users u
      LEFT JOIN sites s ON u.site_id = s.id
    `;

    let params = [];

    /// 🔥 APPLY FILTER ONLY IF site_id EXISTS
    if (site_id) {
      query += ` WHERE u.site_id = ?`;
      params.push(site_id);
    }

    query += ` ORDER BY u.created_at DESC`;

    const [rows] = await db.query(query, params);

    res.json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    console.error("GET USERS ERROR:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

/// UPDATE USER
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { site_id, mobile, role, password } = req.body;

    let query = `UPDATE users SET site_id=?, mobile=?, role=?`;
    let values = [site_id, mobile, role];

    // ✅ If password provided → hash & update
    if (password) {
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      query += `, password=?`;
      values.push(hashedPassword);
    }

    query += ` WHERE id=?`;
    values.push(id);

    await db.execute(query, values);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/// DELETE USER
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(`DELETE FROM users WHERE id=?`, [id]);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
