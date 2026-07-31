const con = require("../config/dbConfig");

const queryAsync = (sql, params = []) =>
  new Promise((resolve, reject) => {
    con.query(sql, params, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });

const num = (v, d = 0) => {
  if (v == null) return d;
  if (typeof v === "bigint") return Number(v);
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

let tablesReady = false;

const ensureTables = async () => {
  if (tablesReady) return;
  await queryAsync(`
    CREATE TABLE IF NOT EXISTS tbl_fee_structure (
      id INT AUTO_INCREMENT PRIMARY KEY,
      classId INT NOT NULL,
      sectionId INT DEFAULT NULL,
      feeName VARCHAR(150) NOT NULL,
      term VARCHAR(30) NOT NULL DEFAULT 'Annual',
      amount DECIMAL(12,2) NOT NULL DEFAULT 0,
      academicYear VARCHAR(20) DEFAULT NULL,
      administrationId INT NOT NULL,
      isActive TINYINT(1) NOT NULL DEFAULT 1,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      KEY idx_fee_structure_admin (administrationId, classId, isActive)
    )
  `);
  await queryAsync(`
    CREATE TABLE IF NOT EXISTS tbl_student_fees (
      id INT AUTO_INCREMENT PRIMARY KEY,
      studentId VARCHAR(50) NOT NULL,
      feeStructureId INT NOT NULL,
      classId INT NOT NULL,
      sectionId INT DEFAULT NULL,
      amountDue DECIMAL(12,2) NOT NULL DEFAULT 0,
      amountPaid DECIMAL(12,2) NOT NULL DEFAULT 0,
      feeStatus VARCHAR(20) NOT NULL DEFAULT 'Unpaid',
      paidDate DATE DEFAULT NULL,
      remarks VARCHAR(500) DEFAULT NULL,
      administrationId INT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uk_student_fee (studentId, feeStructureId, administrationId),
      KEY idx_student_fees_admin (administrationId, feeStatus, classId)
    )
  `);
  tablesReady = true;
};

const resolveStatus = (amountDue, amountPaid) => {
  const due = num(amountDue);
  const paid = num(amountPaid);
  if (paid <= 0) return "Unpaid";
  if (paid >= due) return "Paid";
  return "Partial";
};

module.exports = {
  ensureTables,

  listStructures: async (administrationId, filters, callback) => {
    try {
      await ensureTables();
      const params = [Number(administrationId)];
      let where = "fs.administrationId = ? AND fs.isActive = 1";
      if (filters?.classId && String(filters.classId) !== "All") {
        where += " AND fs.classId = ?";
        params.push(Number(filters.classId));
      }
      if (filters?.term) {
        where += " AND fs.term = ?";
        params.push(String(filters.term));
      }
      const rows = await queryAsync(
        `SELECT fs.*,
                cm.name AS className,
                sm.name AS sectionName
           FROM tbl_fee_structure fs
           LEFT JOIN classMaster cm
             ON cm.id = fs.classId AND cm.administrationId = fs.administrationId
           LEFT JOIN sectionMaster sm
             ON sm.id = fs.sectionId AND sm.administrationId = fs.administrationId
          WHERE ${where}
          ORDER BY fs.id DESC`,
        params
      );
      callback(null, rows || []);
    } catch (err) {
      callback(err, null);
    }
  },

  saveStructure: async (id, body, administrationId, callback) => {
    try {
      await ensureTables();
      const classId = Number(body.classId);
      const sectionId =
        body.sectionId && Number(body.sectionId) > 0 ? Number(body.sectionId) : null;
      const feeName = String(body.feeName || "Tuition Fee").trim();
      const term = String(body.term || "Annual").trim();
      const amount = num(body.amount);
      const academicYear = body.academicYear ? String(body.academicYear) : null;
      const adminId = Number(administrationId);

      if (!classId || !feeName || amount < 0) {
        return callback(new Error("classId, feeName and amount are required"), null);
      }

      if (id && Number(id) > 0) {
        await queryAsync(
          `UPDATE tbl_fee_structure
              SET classId = ?, sectionId = ?, feeName = ?, term = ?, amount = ?,
                  academicYear = ?, isActive = 1
            WHERE id = ? AND administrationId = ?`,
          [classId, sectionId, feeName, term, amount, academicYear, Number(id), adminId]
        );
        callback(null, { id: Number(id), updated: true });
      } else {
        const result = await queryAsync(
          `INSERT INTO tbl_fee_structure
             (classId, sectionId, feeName, term, amount, academicYear, administrationId, isActive)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
          [classId, sectionId, feeName, term, amount, academicYear, adminId]
        );
        callback(null, { id: result.insertId, created: true });
      }
    } catch (err) {
      callback(err, null);
    }
  },

  deleteStructure: async (id, administrationId, callback) => {
    try {
      await ensureTables();
      await queryAsync(
        `UPDATE tbl_fee_structure SET isActive = 0
          WHERE id = ? AND administrationId = ?`,
        [Number(id), Number(administrationId)]
      );
      callback(null, { deleted: true });
    } catch (err) {
      callback(err, null);
    }
  },

  listLedger: async (administrationId, filters, callback) => {
    try {
      await ensureTables();
      const params = [Number(administrationId)];
      let where = "sf.administrationId = ?";
      if (filters?.classId && String(filters.classId) !== "All") {
        where += " AND sf.classId = ?";
        params.push(Number(filters.classId));
      }
      if (filters?.sectionId && String(filters.sectionId) !== "All") {
        where += " AND sf.sectionId = ?";
        params.push(Number(filters.sectionId));
      }
      if (filters?.feeStatus && filters.feeStatus !== "All") {
        where += " AND sf.feeStatus = ?";
        params.push(String(filters.feeStatus));
      }
      if (filters?.feeStructureId) {
        where += " AND sf.feeStructureId = ?";
        params.push(Number(filters.feeStructureId));
      }
      if (filters?.term) {
        where += " AND fs.term = ?";
        params.push(String(filters.term));
      }
      if (filters?.search) {
        where += ` AND (
          sf.studentId LIKE ? OR
          CONCAT_WS(' ', s.firstName, s.middleName, s.lastName) LIKE ?
        )`;
        const q = `%${String(filters.search).trim()}%`;
        params.push(q, q);
      }

      const rows = await queryAsync(
        `SELECT
            sf.*,
            fs.feeName,
            fs.term,
            fs.academicYear,
            cm.name AS className,
            sm.name AS sectionName,
            CONCAT_WS(' ', s.firstName, NULLIF(s.middleName, ''), s.lastName) AS studentName,
            s.admissionNo
           FROM tbl_student_fees sf
           JOIN tbl_fee_structure fs
             ON fs.id = sf.feeStructureId AND fs.administrationId = sf.administrationId
           LEFT JOIN student s
             ON s.admissionNo = sf.studentId AND s.administrationId = sf.administrationId
           LEFT JOIN classMaster cm
             ON cm.id = sf.classId AND cm.administrationId = sf.administrationId
           LEFT JOIN sectionMaster sm
             ON sm.id = sf.sectionId AND sm.administrationId = sf.administrationId
          WHERE ${where}
          ORDER BY sf.id DESC`,
        params
      );
      callback(null, rows || []);
    } catch (err) {
      callback(err, null);
    }
  },

  generateLedger: async (feeStructureId, administrationId, callback) => {
    try {
      await ensureTables();
      const adminId = Number(administrationId);
      const structureId = Number(feeStructureId);
      const structures = await queryAsync(
        `SELECT * FROM tbl_fee_structure
          WHERE id = ? AND administrationId = ? AND isActive = 1
          LIMIT 1`,
        [structureId, adminId]
      );
      const structure = structures?.[0];
      if (!structure) {
        return callback(new Error("Fee structure not found"), null);
      }

      const studentParams = [adminId, Number(structure.classId)];
      let studentWhere =
        "s.administrationId = ? AND s.classId = ? AND (s.isActive = '1' OR s.isActive = 1)";
      if (structure.sectionId) {
        studentWhere += " AND s.sectionId = ?";
        studentParams.push(Number(structure.sectionId));
      }

      const students = await queryAsync(
        `SELECT s.admissionNo AS studentId, s.classId, s.sectionId
           FROM student s
          WHERE ${studentWhere}`,
        studentParams
      );

      let created = 0;
      let skipped = 0;
      for (const st of students || []) {
        const studentId = String(st.studentId || "").trim();
        if (!studentId) continue;
        try {
          const result = await queryAsync(
            `INSERT INTO tbl_student_fees
               (studentId, feeStructureId, classId, sectionId, amountDue, amountPaid,
                feeStatus, administrationId)
             VALUES (?, ?, ?, ?, ?, 0, 'Unpaid', ?)
             ON DUPLICATE KEY UPDATE
               amountDue = IF(amountPaid = 0, VALUES(amountDue), amountDue)`,
            [
              studentId,
              structureId,
              Number(st.classId || structure.classId),
              st.sectionId ? Number(st.sectionId) : structure.sectionId || null,
              num(structure.amount),
              adminId,
            ]
          );
          if (result.affectedRows === 1) created += 1;
          else skipped += 1;
        } catch (_) {
          skipped += 1;
        }
      }
      callback(null, {
        created,
        skipped,
        totalStudents: (students || []).length,
        feeStructureId: structureId,
      });
    } catch (err) {
      callback(err, null);
    }
  },

  collectPayment: async (body, administrationId, callback) => {
    try {
      await ensureTables();
      const id = Number(body.id);
      const adminId = Number(administrationId);
      if (!id) return callback(new Error("id is required"), null);

      const rows = await queryAsync(
        `SELECT * FROM tbl_student_fees WHERE id = ? AND administrationId = ? LIMIT 1`,
        [id, adminId]
      );
      const row = rows?.[0];
      if (!row) return callback(new Error("Fee ledger row not found"), null);

      const amountDue = num(row.amountDue);
      let amountPaid =
        body.amountPaid != null ? num(body.amountPaid) : num(row.amountPaid);
      if (body.markFullyPaid) amountPaid = amountDue;

      const feeStatus = resolveStatus(amountDue, amountPaid);
      const paidDate =
        feeStatus === "Unpaid"
          ? null
          : body.paidDate || new Date().toISOString().slice(0, 10);
      const remarks = body.remarks != null ? String(body.remarks) : row.remarks;

      await queryAsync(
        `UPDATE tbl_student_fees
            SET amountPaid = ?, feeStatus = ?, paidDate = ?, remarks = ?
          WHERE id = ? AND administrationId = ?`,
        [amountPaid, feeStatus, paidDate, remarks, id, adminId]
      );
      callback(null, {
        id,
        amountDue,
        amountPaid,
        feeStatus,
        paidDate,
      });
    } catch (err) {
      callback(err, null);
    }
  },

  getSchoolSummary: async (administrationId, callback) => {
    try {
      await ensureTables();
      const rows = await queryAsync(
        `SELECT
            COUNT(*) AS totalRecords,
            SUM(CASE WHEN feeStatus = 'Paid' THEN 1 ELSE 0 END) AS paidCount,
            SUM(CASE WHEN feeStatus = 'Partial' THEN 1 ELSE 0 END) AS partialCount,
            SUM(CASE WHEN feeStatus = 'Unpaid' THEN 1 ELSE 0 END) AS unpaidCount,
            COALESCE(SUM(amountDue), 0) AS totalDue,
            COALESCE(SUM(amountPaid), 0) AS collected,
            COALESCE(SUM(GREATEST(amountDue - amountPaid, 0)), 0) AS pending
           FROM tbl_student_fees
          WHERE administrationId = ?`,
        [Number(administrationId)]
      );
      const row = rows?.[0] || {};
      callback(null, {
        totalRecords: num(row.totalRecords),
        paidCount: num(row.paidCount),
        partialCount: num(row.partialCount),
        unpaidCount: num(row.unpaidCount),
        totalDue: num(row.totalDue),
        collected: num(row.collected),
        pending: num(row.pending),
      });
    } catch (err) {
      callback(err, null);
    }
  },

  getDashboardSummary: async (administrationId, callback) => {
    try {
      await ensureTables();
      const adminId = Number(administrationId);

      const schoolRows = await queryAsync(
        `SELECT
            COALESCE(SUM(amountPaid), 0) AS collected,
            COALESCE(SUM(GREATEST(amountDue - amountPaid, 0)), 0) AS pending,
            SUM(CASE WHEN feeStatus IN ('Unpaid', 'Partial') THEN 1 ELSE 0 END) AS defaulters
           FROM tbl_student_fees
          WHERE administrationId = ?`,
        [adminId]
      );

      let transport = { collected: 0, pending: 0, defaulters: 0 };
      try {
        const transportRows = await queryAsync(
          `SELECT
              COALESCE(SUM(CASE WHEN feeStatus = 'Paid' THEN annualFee ELSE 0 END), 0) AS collected,
              COALESCE(SUM(CASE WHEN feeStatus = 'Unpaid' THEN annualFee ELSE 0 END), 0) AS pending,
              COALESCE(SUM(CASE WHEN feeStatus = 'Unpaid' THEN 1 ELSE 0 END), 0) AS defaulters
             FROM tbl_student_transport
            WHERE administrationId = ?`,
          [adminId]
        );
        transport = {
          collected: num(transportRows?.[0]?.collected),
          pending: num(transportRows?.[0]?.pending),
          defaulters: num(transportRows?.[0]?.defaulters),
        };
      } catch (_) {
        /* transport table may be missing */
      }

      const school = {
        collected: num(schoolRows?.[0]?.collected),
        pending: num(schoolRows?.[0]?.pending),
        defaulters: num(schoolRows?.[0]?.defaulters),
      };

      const collected = school.collected + transport.collected;
      const pending = school.pending + transport.pending;
      callback(null, {
        collected,
        pending,
        defaulters: school.defaulters + transport.defaulters,
        school,
        transport,
        breakdown: [
          { name: "Collected", value: collected, color: "#4F46E5" },
          { name: "Pending", value: pending, color: "#ef4444" },
        ],
        source: "school+transport",
      });
    } catch (err) {
      callback(err, null);
    }
  },
};
