const express = require("express");
const router = express.Router();

const transport = require("../controllers/transport");

router.post("/get_transport", transport.gettransport);
router.get("/get_transport", transport.gettransport);
router.post("/postUpdate_transport", transport.createtransport);
router.post("/delete_transport/:id", transport.deletetransport);



module.exports = router;
