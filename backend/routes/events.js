const express = require("express");
const router = express.Router();
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  getMyEvents,
} = require("../controllers/eventController");
const { protect, organizerOnly } = require("../middleware/auth");

router.get("/", getEvents);
router.get("/organizer/my", protect, organizerOnly, getMyEvents);
router.get("/:id", getEvent);
router.post("/", protect, organizerOnly, createEvent);
router.put("/:id", protect, organizerOnly, updateEvent);
router.delete("/:id", protect, organizerOnly, deleteEvent);

module.exports = router;
