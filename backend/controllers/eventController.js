const Event = require("../models/Event");

// GET /api/events
const getEvents = async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (search) filter.title = { $regex: search, $options: "i" };

    const events = await Event.find(filter)
      .populate("organizer", "name email")
      .sort({ date: 1 });

    res.json({ success: true, count: events.length, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/events/:id
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("organizer", "name email");
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/events (organizer only)
const createEvent = async (req, res) => {
  try {
    const { title, description, date, venue, totalSeats, price, category, imageUrl } = req.body;

    const event = await Event.create({
      title,
      description,
      date,
      venue,
      totalSeats,
      price: price || 0,
      category: category || "other",
      imageUrl: imageUrl || "",
      organizer: req.user._id,
    });

    res.status(201).json({ success: true, message: "Event created", event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/events/:id (organizer only)
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organizer: req.user._id });
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found or unauthorized" });
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, message: "Event updated", event: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/events/:id (organizer only)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organizer: req.user._id });
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found or unauthorized" });
    }

    event.isActive = false;
    await event.save();

    res.json({ success: true, message: "Event deactivated" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/events/organizer/my (organizer only)
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getEvents, getEvent, createEvent, updateEvent, deleteEvent, getMyEvents };
