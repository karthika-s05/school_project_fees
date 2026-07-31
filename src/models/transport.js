const con = require("../config/dbConfig");
module.exports = {
  gettransport: async (id, administrationId, callback) => {
    const sql = `call sp_GetTransport(${id},${administrationId})`;
    con.query(sql, (err, transport) => {
      if (err) {
        callback(err, null);
      } else {
        callback(null, transport);
      }
    });
  },
  deletetransport: async (id, administrationId, callback) => {
    const sql = `call sp_Deletetransport(${id},${administrationId})`;
    console.log(sql);
    con.query(sql, (err, transport) => {
      if (err) {
        callback(err, null);
      } else {
        callback(null, transport);
      }
    });
  },
  createtransport: async (
    id,
    driverName,
    busNo,
    driverPhoneNo,
    busRegNo,
    busRoute,
    busTiming,
    administrationId,
    callback
  ) => {
    const sql = `call sp_InsertUpdateTransport(${id},'${driverName}','${busNo}','${driverPhoneNo}','${busRegNo}','${busRoute}','${busTiming}',${administrationId})`;
    console.log(sql);
    con.query(sql, (err, transport) => {
      if (err) {
        callback(err, null);
      } else {
        callback(null, transport);
      }
    });
  },
};
