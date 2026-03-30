import { db } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";

const safeParse = (val) => {
  try {
    if (!val) return [];

    // Already parsed (array/object)
    if (typeof val === "object") return val;

    return JSON.parse(val);
  } catch (e) {
    console.warn("JSON PARSE ERROR:", val);
    return [];
  }
};

export const submitQuestionnaire = async (req, res) => {
  try {
    const id = uuidv4();
    const participantId = req.user.participant_id;
    const filePath = req.file ? req.file.path : null;
    const data = req.body;

    /// 🔥 SAFE FUNCTION
    const safe = (val) => (val === undefined ? null : val);

    /// 🔥 PARSE JSON ARRAYS SAFELY
    const parseArray = (val) => {
      try {
        return val ? JSON.parse(val) : [];
      } catch {
        return [];
      }
    };

    const currentTemps = parseArray(data.current_fever_temperatures);
    const pastTemps = parseArray(data.past_fever_temperatures);

    /// 🔥 MERGE ALL TEMPS
    let allTemps = [...currentTemps, ...pastTemps];

    /// 🔥 CLEAN TEMPS (convert to numbers)
    allTemps = allTemps.map((t) => parseFloat(t)).filter((t) => !isNaN(t));

    /// 🔥 CALCULATE VALUES
    let tempMin = null;
    let tempMax = null;
    let highestTemp = null;

    if (allTemps.length > 0) {
      tempMin = Math.min(...allTemps);
      tempMax = Math.max(...allTemps);
      highestTemp = tempMax;
    }

    /// 🔥 VALIDATION (ONLY WHEN FEVER = YES)
    if (data.current_fever == 1 && !data.current_fever_dates) {
      return res.status(400).json({
        success: false,
        error: "Current fever dates are required",
      });
    }

    if (data.past_fever == 1 && !data.past_fever_dates) {
      return res.status(400).json({
        success: false,
        error: "Past fever dates are required",
      });
    }

    await db.execute(
      `INSERT INTO questionnaire_responses 
      (id, participant_id, current_fever, current_fever_dates, current_fever_temperatures,
       past_fever, past_fever_dates, past_fever_temperatures,
       temp_range_min, temp_range_max, highest_temp,
       complaints, other_complaint, other_complaint_text,
       visited_doctor, taken_medicine, taken_injection,
       admitted_hospital, still_admitted,
       investigation_done, at_home,
       can_visit_clinic, home_visit_allowed,
       attachment_path)
       
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,

      [
        id,
        participantId,

        safe(data.current_fever),
        JSON.stringify(parseArray(data.current_fever_dates)),
        JSON.stringify(currentTemps),

        safe(data.past_fever),
        JSON.stringify(parseArray(data.past_fever_dates)),
        JSON.stringify(pastTemps),

        tempMin,
        tempMax,
        highestTemp,

        JSON.stringify(parseArray(data.complaints)),

        safe(data.other_complaint),
        safe(data.other_complaint_text),

        safe(data.visited_doctor),
        safe(data.taken_medicine),
        safe(data.taken_injection),

        safe(data.admitted_hospital),
        safe(data.still_admitted),

        safe(data.investigation_done),
        safe(data.at_home),

        safe(data.can_visit_clinic),
        safe(data.home_visit_allowed),

        filePath,
      ],
    );

    res.json({
      success: true,
      message: "Questionnaire submitted successfully",
      calculated: {
        temp_min: tempMin,
        temp_max: tempMax,
        highest_temp: highestTemp,
      },
    });
  } catch (err) {
    console.error("SUBMIT ERROR:", err);

    res.status(500).json({
      success: false,
      error: "Server error while saving data",
      details: err.message,
    });
  }
};

export const getAllResponses = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        qr.*,
        u.participant_id,
        u.mobile,
        u.role,
        s.site_name,
        s.short_name
      FROM questionnaire_responses qr
      LEFT JOIN users u ON qr.participant_id = u.participant_id
      LEFT JOIN sites s ON u.site_id = s.id
      ORDER BY qr.created_at DESC
    `);

    const safeParse = (val) => {
      try {
        if (!val) return [];
        if (typeof val === "object") return val;
        return JSON.parse(val);
      } catch (e) {
        console.warn("JSON PARSE ERROR:", val);
        return [];
      }
    };

    const formatted = rows.map((row) => ({
      ...row,

      current_fever_dates: safeParse(row.current_fever_dates),
      current_fever_temperatures: safeParse(row.current_fever_temperatures),
      past_fever_dates: safeParse(row.past_fever_dates),
      past_fever_temperatures: safeParse(row.past_fever_temperatures),
      complaints: safeParse(row.complaints),
    }));

    res.json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (err) {
    console.error("ADMIN FETCH ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

export const getMyResponses = async (req, res) => {
  try {
    const participantId = req.user.participant_id;

    const [rows] = await db.query(
      `SELECT * FROM questionnaire_responses 
       WHERE participant_id = ?
       ORDER BY created_at DESC`,
      [participantId],
    );

    const safeParse = (val) => {
      try {
        if (!val) return [];
        if (typeof val === "object") return val;
        return JSON.parse(val);
      } catch {
        console.error("BAD JSON:", val);
        return [];
      }
    };

    const formatted = rows.map((row) => ({
      ...row,
      current_fever_dates: safeParse(row.current_fever_dates),
      current_fever_temperatures: safeParse(row.current_fever_temperatures),
      past_fever_dates: safeParse(row.past_fever_dates),
      past_fever_temperatures: safeParse(row.past_fever_temperatures),
      complaints: safeParse(row.complaints),
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    console.error("MY RESPONSE ERROR:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

export const getResponsesByParticipantId = async (req, res) => {
  try {
    const { participant_id } = req.params;

    if (!participant_id) {
      return res
        .status(400)
        .json({ success: false, error: "participant_id is required" });
    }

    const [rows] = await db.query(
      `SELECT 
    qr.*,
    u.mobile,
    u.role,
    s.site_name,
    s.short_name
  FROM questionnaire_responses qr
  LEFT JOIN users u ON qr.participant_id = u.participant_id
  LEFT JOIN sites s ON u.site_id = s.id
  WHERE qr.participant_id = ?
  ORDER BY qr.created_at DESC`,
      [participant_id],
    );

    /// 🔥 SAFE JSON PARSE
    const safeParse = (val) => {
      try {
        if (!val) return [];
        if (typeof val === "object") return val;
        return JSON.parse(val);
      } catch (e) {
        console.error("BAD JSON:", val);
        return [];
      }
    };

    /// 🔥 FORMAT DATA
    const formatted = rows.map((row) => ({
      ...row,
      current_fever_dates: safeParse(row.current_fever_dates),
      current_fever_temperatures: safeParse(row.current_fever_temperatures),
      past_fever_dates: safeParse(row.past_fever_dates),
      past_fever_temperatures: safeParse(row.past_fever_temperatures),
      complaints: safeParse(row.complaints),
    }));

    res.json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (err) {
    console.error("ADMIN RESPONSE FETCH ERROR:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};
