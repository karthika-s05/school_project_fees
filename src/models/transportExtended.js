const con = require("../config/dbConfig");

const queryAsync = (sql) =>
  new Promise((resolve, reject) => {
    con.query(sql, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });

let tablesReady = false;

const ensureTables = async () => {
  if (tablesReady) return;
  const ddl = [
    `CREATE TABLE IF NOT EXISTS tbl_transport_route (
      id INT AUTO_INCREMENT PRIMARY KEY,
      routeName VARCHAR(200) NOT NULL,
      routeDescription VARCHAR(500) DEFAULT '',
      stops TEXT,
      status VARCHAR(20) DEFAULT 'Active',
      administrationId INT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS tbl_transport_vehicle (
      id INT AUTO_INCREMENT PRIMARY KEY,
      busNo VARCHAR(50) NOT NULL,
      busRegNo VARCHAR(50) DEFAULT '',
      capacity INT DEFAULT 40,
      busTiming VARCHAR(100) DEFAULT '',
      status VARCHAR(20) DEFAULT 'Active',
      routeId INT DEFAULT NULL,
      administrationId INT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS tbl_transport_driver (
      id INT AUTO_INCREMENT PRIMARY KEY,
      driverName VARCHAR(100) NOT NULL,
      driverPhone VARCHAR(20) NOT NULL,
      licenseNo VARCHAR(50) DEFAULT '',
      status VARCHAR(20) DEFAULT 'Active',
      vehicleId INT DEFAULT NULL,
      administrationId INT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS tbl_student_transport (
      id INT AUTO_INCREMENT PRIMARY KEY,
      studentId VARCHAR(50) NOT NULL,
      vehicleId INT NOT NULL,
      stopName VARCHAR(150) DEFAULT '',
      annualFee DECIMAL(10,2) DEFAULT 3600.00,
      feeStatus VARCHAR(20) DEFAULT 'Unpaid',
      administrationId INT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_student_transport (studentId, administrationId)
    )`,
  ];
  for (const sql of ddl) {
    await queryAsync(sql);
  }
  tablesReady = true;
};

module.exports = {
  ensureTables,

  getRoutes: async (administrationId, callback) => {
    try {
      await ensureTables();
      const rows = await queryAsync(
        `SELECT * FROM tbl_transport_route WHERE administrationId=${administrationId} ORDER BY id DESC`
      );
      callback(null, rows);
    } catch (err) {
      callback(err, null);
    }
  },

  saveRoute: async (id, body, administrationId, callback) => {
    try {
      await ensureTables();
      const { routeName, routeDescription, stops, status } = body;
      const stopsVal = Array.isArray(stops) ? stops.join(",") : stops || "";
      const sql =
        id && id > 0
          ? `UPDATE tbl_transport_route SET routeName="${routeName}", routeDescription="${routeDescription || ""}", stops="${stopsVal}", status="${status || "Active"}" WHERE id=${id} AND administrationId=${administrationId}`
          : `INSERT INTO tbl_transport_route (routeName, routeDescription, stops, status, administrationId) VALUES ("${routeName}", "${routeDescription || ""}", "${stopsVal}", "${status || "Active"}", ${administrationId})`;
      await queryAsync(sql);
      if (!id || id <= 0) {
        const inserted = await queryAsync(
          `SELECT id FROM tbl_transport_route WHERE routeName="${routeName}" AND administrationId=${administrationId} ORDER BY id DESC LIMIT 1`
        );
        callback(null, { saved: true, routeId: inserted[0]?.id });
      } else {
        callback(null, { saved: true, routeId: id });
      }
    } catch (err) {
      callback(err, null);
    }
  },

  deleteRoute: async (id, administrationId, callback) => {
    try {
      await ensureTables();
      await queryAsync(
        `DELETE FROM tbl_transport_route WHERE id=${id} AND administrationId=${administrationId}`
      );
      callback(null, { deleted: true });
    } catch (err) {
      callback(err, null);
    }
  },

  getVehicles: async (administrationId, callback) => {
    try {
      await ensureTables();
      const rows = await queryAsync(
        `SELECT v.*, r.routeName, r.stops AS routeStops,
          (SELECT COUNT(*) FROM tbl_student_transport st WHERE st.vehicleId=v.id) AS assigned
         FROM tbl_transport_vehicle v
         LEFT JOIN tbl_transport_route r ON v.routeId=r.id
         WHERE v.administrationId=${administrationId}
         ORDER BY v.id DESC`
      );
      callback(null, rows);
    } catch (err) {
      callback(err, null);
    }
  },

  saveVehicle: async (id, body, administrationId, callback) => {
    try {
      await ensureTables();
      const {
        busNo,
        busRegNo,
        capacity,
        busTiming,
        status,
        routeId,
      } = body;
      const sql =
        id && id > 0
          ? `UPDATE tbl_transport_vehicle SET busNo="${busNo}", busRegNo="${busRegNo || ""}", capacity=${capacity || 40}, busTiming="${busTiming || ""}", status="${status || "Active"}", routeId=${routeId || "NULL"} WHERE id=${id} AND administrationId=${administrationId}`
          : `INSERT INTO tbl_transport_vehicle (busNo, busRegNo, capacity,  busTiming, status, routeId, administrationId) VALUES ("${busNo}", "${busRegNo || ""}", ${capacity || 40}, "${busTiming || ""}", "${status || "Active"}", ${routeId || "NULL"}, ${administrationId})`;
      await queryAsync(sql);
      let vehicleId = id;
      if (!id || id <= 0) {
        const inserted = await queryAsync(
          `SELECT id FROM tbl_transport_vehicle WHERE busNo="${busNo}" AND administrationId=${administrationId} ORDER BY id DESC LIMIT 1`
        );
        vehicleId = inserted[0]?.id;
      }
      callback(null, { saved: true, vehicleId });
    } catch (err) {
      callback(err, null);
    }
  },

  deleteVehicle: async (id, administrationId, callback) => {
    try {
      await ensureTables();
      await queryAsync(
        `DELETE FROM tbl_student_transport WHERE vehicleId=${id} AND administrationId=${administrationId}`
      );
      await queryAsync(
        `DELETE FROM tbl_transport_driver WHERE vehicleId=${id} AND administrationId=${administrationId}`
      );
      await queryAsync(
        `DELETE FROM tbl_transport_vehicle WHERE id=${id} AND administrationId=${administrationId}`
      );
      callback(null, { deleted: true });
    } catch (err) {
      callback(err, null);
    }
  },

  getDrivers: async (administrationId, callback) => {
    try {
      await ensureTables();
      const rows = await queryAsync(
        `SELECT d.*, v.busNo FROM tbl_transport_driver d
         LEFT JOIN tbl_transport_vehicle v ON d.vehicleId=v.id
         WHERE d.administrationId=${administrationId} ORDER BY d.id DESC`
      );
      callback(null, rows);
    } catch (err) {
      callback(err, null);
    }
  },

  saveDriver: async (id, body, administrationId, callback) => {
    try {
      await ensureTables();
      const { driverName, driverPhone, licenseNo, status, vehicleId } = body;
      
      let driverId = id;
      if ((!driverId || driverId <= 0) && vehicleId) {
        const existing = await queryAsync(
          `SELECT id FROM tbl_transport_driver WHERE vehicleId=${vehicleId} AND administrationId=${administrationId} LIMIT 1`
        );
        if (existing.length > 0) {
          driverId = existing[0].id;
        }
      }

      const sql =
        driverId && driverId > 0
          ? `UPDATE tbl_transport_driver SET driverName="${driverName}", driverPhone="${driverPhone}", licenseNo="${licenseNo || ""}", status="${status || "Active"}", vehicleId=${vehicleId || "NULL"} WHERE id=${driverId} AND administrationId=${administrationId}`
          : `INSERT INTO tbl_transport_driver (driverName, driverPhone, licenseNo, status, vehicleId, administrationId) VALUES ("${driverName}", "${driverPhone}", "${licenseNo || ""}", "${status || "Active"}", ${vehicleId || "NULL"}, ${administrationId})`;
      await queryAsync(sql);
      callback(null, { saved: true });
    } catch (err) {
      callback(err, null);
    }
  },

  deleteDriver: async (id, administrationId, callback) => {
    try {
      await ensureTables();
      await queryAsync(
        `DELETE FROM tbl_transport_driver WHERE id=${id} AND administrationId=${administrationId}`
      );
      callback(null, { deleted: true });
    } catch (err) {
      callback(err, null);
    }
  },

  getStudentAllocations: async (administrationId, vehicleId, callback) => {
    try {
      await ensureTables();
      let where = `st.administrationId=${administrationId}`;
      if (vehicleId) where += ` AND st.vehicleId=${vehicleId}`;
      const rows = await queryAsync(
        `SELECT st.*, s.firstName, s.lastName, s.admissionNo, s.classId, s.sectionId,
                v.busNo, cm.name, sm.name
         FROM tbl_student_transport st
         LEFT JOIN student s ON st.studentId=s.admissionNo AND s.administrationId=st.administrationId
         LEFT JOIN tbl_transport_vehicle v ON st.vehicleId=v.id
         LEFT JOIN classMaster cm ON s.classId=cm.id
         LEFT JOIN sectionMaster sm ON s.sectionId=sm.id
         WHERE ${where}
         ORDER BY st.id DESC`
      );
      callback(null, rows);
    } catch (err) {
      callback(err, null);
    }
  },

  saveStudentAllocation: async (id, body, administrationId, callback) => {
    try {
      await ensureTables();
      const { studentId, vehicleId, stopName, annualFee, feeStatus } = body;
      const sql =
        id && id > 0
          ? `UPDATE tbl_student_transport SET vehicleId=${vehicleId}, stopName="${stopName || ""}", annualFee=${annualFee || 3600}, feeStatus="${feeStatus || "Unpaid"}" WHERE id=${id} AND administrationId=${administrationId}`
          : `INSERT INTO tbl_student_transport (studentId, vehicleId, stopName, annualFee, feeStatus, administrationId) VALUES ("${studentId}", ${vehicleId}, "${stopName || ""}", ${annualFee || 3600}, "${feeStatus || "Unpaid"}", ${administrationId}) ON DUPLICATE KEY UPDATE vehicleId=${vehicleId}, stopName="${stopName || ""}", annualFee=${annualFee || 3600}, feeStatus="${feeStatus || "Unpaid"}"`;
      await queryAsync(sql);
      callback(null, { saved: true });
    } catch (err) {
      callback(err, null);
    }
  },

  deleteStudentAllocation: async (id, administrationId, callback) => {
    try {
      await ensureTables();
      await queryAsync(
        `DELETE FROM tbl_student_transport WHERE id=${id} AND administrationId=${administrationId}`
      );
      callback(null, { deleted: true });
    } catch (err) {
      callback(err, null);
    }
  },

  updateFeeStatus: async (id, feeStatus, administrationId, callback) => {
    try {
      await ensureTables();
      await queryAsync(
        `UPDATE tbl_student_transport SET feeStatus="${feeStatus}" WHERE id=${id} AND administrationId=${administrationId}`
      );
      callback(null, { updated: true });
    } catch (err) {
      callback(err, null);
    }
  },

  getFeeSummary: async (administrationId, callback) => {
    try {
      await ensureTables();
      const rows = await queryAsync(
        `SELECT
          COUNT(*) AS totalStudents,
          SUM(CASE WHEN feeStatus='Paid' THEN 1 ELSE 0 END) AS paidCount,
          SUM(CASE WHEN feeStatus='Unpaid' THEN 1 ELSE 0 END) AS unpaidCount,
          SUM(annualFee) AS totalDue,
          SUM(CASE WHEN feeStatus='Paid' THEN annualFee ELSE 0 END) AS collected,
          SUM(CASE WHEN feeStatus='Unpaid' THEN annualFee ELSE 0 END) AS pending
         FROM tbl_student_transport WHERE administrationId=${administrationId}`
      );
      callback(null, rows[0] || {});
    } catch (err) {
      callback(err, null);
    }
  },

  getFleetOverview: async (administrationId, callback) => {
    try {
      await ensureTables();
      const vehicles = await queryAsync(
        `SELECT v.*, r.routeName, r.stops,
          d.driverName, d.driverPhone, d.id AS driverId,
          (SELECT COUNT(*) FROM tbl_student_transport st WHERE st.vehicleId=v.id) AS assigned
         FROM tbl_transport_vehicle v
         LEFT JOIN tbl_transport_route r ON v.routeId=r.id
         LEFT JOIN tbl_transport_driver d ON d.vehicleId=v.id
         WHERE v.administrationId=${administrationId}
         ORDER BY v.id DESC`
      );
      const mapped = vehicles.map((v) => ({
        id: v.id,
        busNo: v.busNo,
        regNo: v.busRegNo,
        route: v.routeName || "",
        driver: v.driverName || "",
        driverPhone: v.driverPhone || "",
        driverId: v.driverId || null,
        timing: v.busTiming || "",
        capacity: v.capacity || 40,
        assigned: v.assigned || 0,
        status: v.status || "Active",
        stops: v.stops ? v.stops.split(",").filter(Boolean) : [],
        routeId: v.routeId,
      }));
      callback(null, mapped);
    } catch (err) {
      callback(err, null);
    }
  },
};
