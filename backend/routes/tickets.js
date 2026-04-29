const express = require("express");
const router = express.Router();
const {
  bookTicket,
  getMyTickets,
  getTicket,
  getEventTickets,
} = require("../controllers/ticketController");
const { protect, organizerOnly } = require("../middleware/auth");

router.post("/book/:eventId", protect, bookTicket);
router.get("/my", protect, getMyTickets);
router.get("/event/:eventId", protect, organizerOnly, getEventTickets);
router.get("/:ticketId", protect, getTicket);

module.exports = router;
