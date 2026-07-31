const express = require("express");
const router = express.Router();

const stationery = require("../controllers/stationery");

router.get("/get_stationery", stationery.getstationery);
router.post("/get_stationery", stationery.getstationery);
router.post("/post_stationery", stationery.createstationery);
router.post("/delete_stationery", stationery.deletestationery);
router.post("/update_stationery", stationery.updatestationery);

router.get("/get_student_stationery", stationery.getStudentstationery);
router.post("/get_student_stationery", stationery.getStudentstationery);
router.post("/update_stationery_details", stationery.updatestationeryDetails);
router.post("/delete_tudent_stationery", stationery.deleteStudentStationery);

module.exports = router;
