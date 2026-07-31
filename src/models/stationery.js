const con = require("../config/dbConfig");
module.exports = {
  getstationery: async (id, classId, sectionId, administrationId, callback) => {
    const sql = `call sp_GetStationery(${id},${classId},${sectionId},${administrationId})`;
    console.log("Sql", sql);
    con.query(sql, (err, stationery) => {
      console.log("Sql", sql);
      if (err) {
        callback(err, null);
      } else {
        callback(null, stationery);
      }
    });
  },
  updatestationery: async (
    id,
    product,
    total,
    classId,
    sectionId,
    administrationId,
    callback
  ) => {
    const sql = `call sp_UpdateStationery(${id},'${product}',${total},${classId},${sectionId},${administrationId})`;
    con.query(sql, (err, stationery) => {
      if (err) {
        callback(err, null);
      } else {
        callback(null, stationery);
      }
    });
  },
  deletestationery: async (id, administrationId, callback) => {
    const sql = `call sp_DeleteStationery(${id},${administrationId})`;
    con.query(sql, (err, stationery) => {
      if (err) {
        callback(err, null);
      } else {
        callback(null, stationery);
      }
    });
  },
  createstationery: (
  product,
  total,
  classId,
  sectionId,
  administrationId,
  callback
) => {

  const sql = `CALL sp_CreateStationery(?, ?, ?, ?, ?)`;

  con.query(
    sql,
    [product, total, classId, sectionId, administrationId],
    (err) => {
      if (err) {
        return callback(err, null);
      }

      const sql1 = `
        SELECT admissionNo
        FROM STUDENT
        WHERE classId = ?
        AND sectionId = ?
        AND administrationId = ?
        AND isActive='1'
      `;

      con.query(
        sql1,
        [classId, sectionId, administrationId],
        (err, students) => {

          if (err) {
            return callback(err, null);
          }

          if (students.length === 0) {
            return callback(null, {
              message:
                "Stationery created successfully. No active students found.",
              data: [],
            });
          }

          const values = students.map((student) => [
            student.admissionNo,
            product,
            total,
            0,
            total,
            classId,
            sectionId,
            administrationId,
          ]);

          const insertSql = `
            INSERT INTO tbl_studentStationery
            (
              studentId,
              product,
              total,
              issue,
              pending,
              classId,
              sectionId,
              administrationId
            )
            VALUES ?
          `;

          con.query(insertSql, [values], (err, result) => {
            if (err) {
              return callback(err, null);
            }

            return callback(null, {
              message: "Stationery created successfully.",
              data: result,
            });
          });
        }
      );
    }
  );
},
  getStudentstationery: async (
    userName,
    classId,
    sectionId,
    administrationId,
    callback
  ) => {
    const sql1 = `call sp_GetStudentStationery('${userName}',${classId},${sectionId},${administrationId})`;
    const sql2 = `call sp_GetAllStudentStationery(${classId},${sectionId},${administrationId})`;
    const sql = userName === "0" ? sql2 : sql1;
    con.query(sql, (err, stationery) => {
      if (err) {
        callback(err, null);
      } else {
        callback(null, stationery);
      }
    });
  },
  updatestationeryDetails: async (
    studentId,
    product,
    total,
    issue,
    pending,
    administrationId,
    callback
  ) => {
    const sql = `call sp_UpdateStudentStationeryIssues('${studentId}','${product}',${total},${issue},${pending},${administrationId})`;
    con.query(sql, (err, stationery) => {
      console.log(sql);
      if (err) {
        callback(err, null);
      } else {
        callback(null, stationery);
      }
    });
  },
  deleteStudentStationery: async (
    product,
    classId,
    sectionId,
    administrationId,
    callback
  ) => {
    const sql = `call sp_DeleteStudentStationery('${product}',${classId},${sectionId},${administrationId})`;
    con.query(sql, (err, stationery) => {
      if (err) {
        callback(err, null);
      } else {
        callback(null, stationery);
      }
    });
  },
};
