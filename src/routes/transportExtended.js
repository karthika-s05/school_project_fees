const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/transportExtended");

router.get("/fleet/get_overview", ctrl.getFleetOverview);
router.post("/fleet/get_overview", ctrl.getFleetOverview);

router.get("/route/get_routes", ctrl.getRoutes);
router.post("/route/get_routes", ctrl.getRoutes);
router.post("/route/post_route", ctrl.saveRoute);
router.post("/route/delete_route/:id", ctrl.deleteRoute);

router.get("/vehicle/get_vehicles", ctrl.getVehicles);
router.post("/vehicle/get_vehicles", ctrl.getVehicles);
router.post("/vehicle/post_vehicle", ctrl.saveVehicle);
router.post("/vehicle/delete_vehicle/:id", ctrl.deleteVehicle);

router.get("/driver/get_drivers", ctrl.getDrivers);
router.post("/driver/get_drivers", ctrl.getDrivers);
router.post("/driver/post_driver", ctrl.saveDriver);
router.post("/driver/delete_driver/:id", ctrl.deleteDriver);

router.post("/student/get_allocations", ctrl.getStudentAllocations);
router.post("/student/post_allocation", ctrl.saveStudentAllocation);
router.post("/student/delete_allocation/:id", ctrl.deleteStudentAllocation);

router.get("/fee/get_summary", ctrl.getFeeSummary);
router.post("/fee/get_summary", ctrl.getFeeSummary);
router.post("/fee/update_status", ctrl.updateFeeStatus);

module.exports = router;
