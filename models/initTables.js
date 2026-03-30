import { db } from "../config/db.js";

export const initTables = async () => {
  /// 🟢 SITES
  await db.execute(`
    CREATE TABLE IF NOT EXISTS sites (
      id INT AUTO_INCREMENT PRIMARY KEY,
      site_name VARCHAR(100) NOT NULL,
      short_name VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  /// 🟢 USERS
  await db.execute(`
  CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    participant_id VARCHAR(20) UNIQUE NOT NULL,
    site_id INT,
    mobile VARCHAR(15),
    password VARCHAR(255),

    role ENUM('admin', 'staff', 'participant') DEFAULT 'participant',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (site_id) REFERENCES sites(id)
  )
`);

  /// 🟢 QUESTIONNAIRE
  await db.execute(`
    CREATE TABLE IF NOT EXISTS questionnaire_responses (
      id VARCHAR(36) PRIMARY KEY,

      participant_id VARCHAR(20),

      current_fever TINYINT(1),
      current_fever_dates JSON,
      current_fever_temperatures JSON,

      past_fever TINYINT(1),
      past_fever_dates JSON,
      past_fever_temperatures JSON,

      temp_range_min DECIMAL(4,1),
      temp_range_max DECIMAL(4,1),
      highest_temp DECIMAL(4,1),

      complaints JSON,

      other_complaint TINYINT(1),
      other_complaint_text TEXT,

      visited_doctor TINYINT(1),
      taken_medicine TINYINT(1),
      taken_injection TINYINT(1),

      admitted_hospital TINYINT(1),
      still_admitted TINYINT(1),

      investigation_done TINYINT(1),

      at_home TINYINT(1),
      can_visit_clinic TINYINT(1),
      home_visit_allowed TINYINT(1),

      attachment_path VARCHAR(255),

      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (participant_id) REFERENCES users(participant_id)
    )
  `);

  ///     SOS
  await db.execute(`
  CREATE TABLE IF NOT EXISTS sos_notifications (
    id VARCHAR(36) PRIMARY KEY,
    participant_id VARCHAR(50) NOT NULL,

    type ENUM('alert','info','emergency') DEFAULT 'alert',
    message TEXT,
    details TEXT,

    is_read TINYINT(1) DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (participant_id) REFERENCES users(participant_id)
      ON DELETE CASCADE
  )
`);
};

// import { db } from "../config/db.js";

// export const initTables = async () => {
//   await db.execute(`CREATE TABLE IF NOT EXISTS users (
//   id VARCHAR(36) PRIMARY KEY,
//   mobile VARCHAR(15) UNIQUE,
//   password VARCHAR(255),
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// )`);

//   await db.execute(`CREATE TABLE IF NOT EXISTS questionnaire_responses (
//     id VARCHAR(36) PRIMARY KEY,
//     user_id VARCHAR(36),
//     current_fever BOOLEAN,
//     current_fever_dates JSON,
//     current_fever_temperatures JSON,
//     past_fever BOOLEAN,
//     past_fever_dates JSON,
//     past_fever_temperatures JSON,
//     temp_range_min DECIMAL(4,1),
//     temp_range_max DECIMAL(4,1),
//     highest_temp DECIMAL(4,1),
//     complaints JSON,
//     other_complaint BOOLEAN,
//     other_complaint_text TEXT,
//     visited_doctor BOOLEAN,
//     taken_medicine BOOLEAN,
//     taken_injection BOOLEAN,
//     admitted_hospital BOOLEAN,
//     still_admitted BOOLEAN,
//     investigation_done BOOLEAN,
//     at_home BOOLEAN,
//     can_visit_clinic BOOLEAN,
//     home_visit_allowed BOOLEAN,
//     attachment_path VARCHAR(255),
//     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     FOREIGN KEY (user_id) REFERENCES users(id)
//   )`);
// };
