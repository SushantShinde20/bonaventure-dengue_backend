import { db } from "../config/db.js";

/// CREATE SITE
export const createSite = async (req, res) => {
  try {
    const { site_name, short_name } = req.body;

    const [result] = await db.execute(
      `INSERT INTO sites (site_name, short_name) VALUES (?, ?)`,
      [site_name, short_name],
    );

    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/// GET ALL SITES
export const getSites = async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM sites ORDER BY id `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/// GET SITES WITH USER COUNT
export const getSitesWithUserCount = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        s.id,
        s.site_name,
        s.short_name,
        COUNT(u.id) AS user_count
      FROM sites s
      LEFT JOIN users u ON u.site_id = s.id
      GROUP BY s.id
      ORDER BY s.site_name ASC
    `);

    res.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    console.error("SITE COUNT ERROR:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

/// UPDATE SITE
export const updateSite = async (req, res) => {
  try {
    const { id } = req.params;
    const { site_name, short_name } = req.body;

    await db.execute(`UPDATE sites SET site_name=?, short_name=? WHERE id=?`, [
      site_name,
      short_name,
      id,
    ]);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/// DELETE SITE
export const deleteSite = async (req, res) => {
  try {
    const { id } = req.params;

    await db.execute(`DELETE FROM sites WHERE id=?`, [id]);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
