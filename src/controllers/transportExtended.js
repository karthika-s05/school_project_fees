const model = require("../models/transportExtended");

const send = (res, err, data, message) => {
  if (err) {
    return res.send({
      status: "Error",
      message: message || "Operation failed",
      data: err.sqlMessage || err,
    });
  }
  return res.send({ status: "success", message, data });
};

module.exports = {
  getFleetOverview: (req, res) => {
    const administrationId = req.user.administrationId;
    if (!administrationId) return res.send({ status: "Error", message: "Missing Credential" });
    model.getFleetOverview(administrationId, (err, data) =>
      send(res, err, data, "Fleet overview retrieved")
    );
  },

  getRoutes: (req, res) => {
    const administrationId = req.user.administrationId;
    if (!administrationId) return res.send({ status: "Error", message: "Missing Credential" });
    model.getRoutes(administrationId, (err, data) =>
      send(res, err, data, "Routes retrieved")
    );
  },

  saveRoute: (req, res) => {
  console.log("Req Body",req.body);
    const administrationId = req.user.administrationId;
    const { id, routeName } = req.body;
    if (!administrationId || !routeName)
      return res.send({ status: "Error", message: "routeName is required" });
    model.saveRoute(id || 0, req.body, administrationId, (err, data) =>
      send(res, err, data, id ? "Route updated" : "Route created")
    );
  },

  deleteRoute: (req, res) => {
    const administrationId = req.user.administrationId;
    const id = req.params.id;
    if (!administrationId || !id)
      return res.send({ status: "Error", message: "Missing Credential" });
    model.deleteRoute(id, administrationId, (err, data) =>
      send(res, err, data, "Route deleted")
    );
  },

  getVehicles: (req, res) => {
    const administrationId = req.user.administrationId;
    if (!administrationId) return res.send({ status: "Error", message: "Missing Credential" });
    model.getVehicles(administrationId, (err, data) =>
      send(res, err, data, "Vehicles retrieved")
    );
  },

  saveVehicle: (req, res) => {
    const administrationId = req.user.administrationId;
    const { id, busNo } = req.body;
    if (!administrationId || !busNo)
      return res.send({ status: "Error", message: "busNo is required" });
    model.saveVehicle(id || 0, req.body, administrationId, (err, data) =>
      send(res, err, data, id ? "Vehicle updated" : "Vehicle created")
    );
  },

  deleteVehicle: (req, res) => {
    const administrationId = req.user.administrationId;
    const id = req.params.id;
    if (!administrationId || !id)
      return res.send({ status: "Error", message: "Missing Credential" });
    model.deleteVehicle(id, administrationId, (err, data) =>
      send(res, err, data, "Vehicle deleted")
    );
  },

  getDrivers: (req, res) => {
    const administrationId = req.user.administrationId;
    if (!administrationId) return res.send({ status: "Error", message: "Missing Credential" });
    model.getDrivers(administrationId, (err, data) =>
      send(res, err, data, "Drivers retrieved")
    );
  },

  saveDriver: (req, res) => {
    const administrationId = req.user.administrationId;
    const { id, driverName, driverPhone } = req.body;
    if (!administrationId || !driverName || !driverPhone)
      return res.send({ status: "Error", message: "driverName and driverPhone are required" });
    model.saveDriver(id || 0, req.body, administrationId, (err, data) =>
      send(res, err, data, id ? "Driver updated" : "Driver created")
    );
  },

  deleteDriver: (req, res) => {
    const administrationId = req.user.administrationId;
    const id = req.params.id;
    if (!administrationId || !id)
      return res.send({ status: "Error", message: "Missing Credential" });
    model.deleteDriver(id, administrationId, (err, data) =>
      send(res, err, data, "Driver deleted")
    );
  },

  getStudentAllocations: (req, res) => {
    console.log(req.user);
    const administrationId = req.user.administrationId;
    const vehicleId = req.body.vehicleId || null;
    if (!administrationId) return res.send({ status: "Error", message: "Missing Credential" });
    model.getStudentAllocations(administrationId, vehicleId, (err, data) =>
      send(res, err, data, "Student allocations retrieved")
    );
  },

  saveStudentAllocation: (req, res) => {
    const administrationId = req.user.administrationId;
    const { id, studentId, vehicleId } = req.body;
    if (!administrationId || !studentId || !vehicleId)
      return res.send({ status: "Error", message: "studentId and vehicleId are required" });
    model.saveStudentAllocation(id || 0, req.body, administrationId, (err, data) =>
      send(res, err, data, id ? "Allocation updated" : "Allocation created")
    );
  },

  deleteStudentAllocation: (req, res) => {
    const administrationId = req.user.administrationId;
    const id = req.params.id;
    if (!administrationId || !id)
      return res.send({ status: "Error", message: "Missing Credential" });
    model.deleteStudentAllocation(id, administrationId, (err, data) =>
      send(res, err, data, "Allocation removed")
    );
  },

  updateFeeStatus: (req, res) => {
    const administrationId = req.user.administrationId;
    const { id, feeStatus } = req.body;
    if (!administrationId || !id || !feeStatus)
      return res.send({ status: "Error", message: "id and feeStatus are required" });
    if (!["Paid", "Unpaid"].includes(feeStatus))
      return res.send({ status: "Error", message: "feeStatus must be Paid or Unpaid" });
    model.updateFeeStatus(id, feeStatus, administrationId, (err, data) =>
      send(res, err, data, "Fee status updated")
    );
  },

  getFeeSummary: (req, res) => {
    const administrationId = req.user.administrationId;
    if (!administrationId) return res.send({ status: "Error", message: "Missing Credential" });
    model.getFeeSummary(administrationId, (err, data) =>
      send(res, err, data, "Fee summary retrieved")
    );
  },
};
