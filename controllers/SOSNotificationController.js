import { db } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";

export const createSOS = async (req, res) => {
  try {
    const id = uuidv4();
    const { type, message, details } = req.body;
    const participant_id = req.user.participant_id;

    await db.execute(
      `INSERT INTO sos_notifications 
      (id, participant_id, type, message, details)
      VALUES (?, ?, ?, ?, ?)`,
      [id, participant_id, type || "alert", message, details],
    );

    res.json({ success: true, message: "SOS created" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getAllSOS = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        s.*,
        u.mobile,
        u.role,
        si.site_name,
        si.short_name
      FROM sos_notifications s
      LEFT JOIN users u 
        ON s.participant_id = u.participant_id
      LEFT JOIN sites si 
        ON u.site_id = si.id
      ORDER BY s.created_at DESC
    `);

    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getSOSByParticipant = async (req, res) => {
  try {
    const { participant_id } = req.params;

    const [rows] = await db.query(
      `
      SELECT 
        s.*,
        u.mobile,
        u.role,
        si.site_name,
        si.short_name
      FROM sos_notifications s
      LEFT JOIN users u 
        ON s.participant_id = u.participant_id
      LEFT JOIN sites si 
        ON u.site_id = si.id
      WHERE s.participant_id = ?
      ORDER BY s.created_at DESC
      `,
      [participant_id],
    );

    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const updateSOS = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, message, details, is_read } = req.body;

    await db.execute(
      `UPDATE sos_notifications 
       SET type=?, message=?, details=?, is_read=? 
       WHERE id=?`,
      [type, message, details, is_read, id],
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

export const deleteSOS = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(`DELETE FROM sos_notifications WHERE id=?`, [id]);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
