const express = require("express");
const router = express.Router();
const { scanAndVerify, checkTicket } = require("../controllers/verifyController");
const { protect, organizerOnly } = require("../middleware/auth");

router.post("/scan", protect, organizerOnly, scanAndVerify);
router.get("/check/:ticketId", protect, organizerOnly, checkTicket);

module.exports = router;
