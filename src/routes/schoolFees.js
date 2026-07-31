const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/schoolFees");

router.get("/structure/list", ctrl.listStructures);
router.post("/structure/list", ctrl.listStructures);
router.post("/structure/save", ctrl.saveStructure);
router.post("/structure/delete/:id", ctrl.deleteStructure);

router.post("/ledger/list", ctrl.listLedger);
router.post("/ledger/generate", ctrl.generateLedger);
router.post("/ledger/collect", ctrl.collectPayment);

router.get("/summary", ctrl.getSummary);
router.post("/summary", ctrl.getSummary);

router.get("/dashboard_summary", ctrl.getDashboardSummary);
router.post("/dashboard_summary", ctrl.getDashboardSummary);

module.exports = router;
