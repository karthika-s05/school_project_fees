const model = require("../models/schoolFees");

const send = (res, err, data, message) => {
  if (err) {
    return res.send({
      status: "Error",
      message: err.message || message || "Operation failed",
      data: err.sqlMessage || String(err),
    });
  }
  return res.send({ status: "success", message, data });
};

module.exports = {
  listStructures: (req, res) => {
    const administrationId = req.user?.administrationId;
    if (!administrationId) {
      return res.send({ status: "Error", message: "Missing Credential" });
    }
    const filters = { ...(req.body || {}), ...(req.query || {}) };
    model.listStructures(administrationId, filters, (err, data) =>
      send(res, err, data, "Fee structures retrieved")
    );
  },

  saveStructure: (req, res) => {
    const administrationId = req.user?.administrationId;
    if (!administrationId) {
      return res.send({ status: "Error", message: "Missing Credential" });
    }
    const id = req.body?.id || 0;
    model.saveStructure(id, req.body || {}, administrationId, (err, data) =>
      send(res, err, data, id ? "Fee structure updated" : "Fee structure created")
    );
  },

  deleteStructure: (req, res) => {
    const administrationId = req.user?.administrationId;
    const id = req.params.id;
    if (!administrationId || !id) {
      return res.send({ status: "Error", message: "Missing Credential" });
    }
    model.deleteStructure(id, administrationId, (err, data) =>
      send(res, err, data, "Fee structure deleted")
    );
  },

  listLedger: (req, res) => {
    const administrationId = req.user?.administrationId;
    if (!administrationId) {
      return res.send({ status: "Error", message: "Missing Credential" });
    }
    const filters = { ...(req.body || {}), ...(req.query || {}) };
    model.listLedger(administrationId, filters, (err, data) =>
      send(res, err, data, "Fee ledger retrieved")
    );
  },

  generateLedger: (req, res) => {
    const administrationId = req.user?.administrationId;
    const feeStructureId = req.body?.feeStructureId || req.body?.id;
    if (!administrationId || !feeStructureId) {
      return res.send({
        status: "Error",
        message: "feeStructureId is required",
      });
    }
    model.generateLedger(feeStructureId, administrationId, (err, data) =>
      send(res, err, data, "Fee dues generated for class students")
    );
  },

  collectPayment: (req, res) => {
    const administrationId = req.user?.administrationId;
    if (!administrationId) {
      return res.send({ status: "Error", message: "Missing Credential" });
    }
    if (!req.body?.id) {
      return res.send({ status: "Error", message: "id is required" });
    }
    model.collectPayment(req.body, administrationId, (err, data) =>
      send(res, err, data, "Payment recorded")
    );
  },

  getSummary: (req, res) => {
    const administrationId = req.user?.administrationId;
    if (!administrationId) {
      return res.send({ status: "Error", message: "Missing Credential" });
    }
    model.getSchoolSummary(administrationId, (err, data) =>
      send(res, err, data, "School fee summary retrieved")
    );
  },

  getDashboardSummary: (req, res) => {
    const administrationId = req.user?.administrationId;
    if (!administrationId) {
      return res.send({ status: "Error", message: "Missing Credential" });
    }
    model.getDashboardSummary(administrationId, (err, data) =>
      send(res, err, data, "Dashboard fee summary retrieved")
    );
  },
};
