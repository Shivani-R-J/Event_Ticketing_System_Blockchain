const Ticket = require("../models/Ticket");
const Event = require("../models/Event");
const { mintTicketOnChain } = require("../services/blockchainService");
const { generateTicketQR } = require("../services/qrService");
const { sendTicketEmail } = require("../services/emailService");

// Generate unique numeric ticket ID
const generateTicketId = async () => {
  const count = await Ticket.countDocuments();
  return Date.now() * 1000 + count; // timestamp-based unique ID
};

// POST /api/tickets/book/:eventId
const bookTicket = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event || !event.isActive) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }
    if (event.availableSeats <= 0) {
      return res.status(400).json({ success: false, message: "No seats available" });
    }

    const walletAddress = req.user.walletAddress;
    if (!walletAddress) {
      return res.status(400).json({ success: false, message: "Please connect your wallet first" });
    }

    // Check if user already booked this event
    const existing = await Ticket.findOne({ user: req.user._id, event: event._id });
    if (existing) {
      return res.status(400).json({ success: false, message: "You already have a ticket for this event" });
    }

    const ticketId = await generateTicketId();

    // Generate QR code
    const { qrUrl, token: qrToken, qrPath } = await generateTicketQR({
      ticketId,
      userId: req.user._id.toString(),
      eventId: event.onChainEventId,
      walletAddress,
    });

    // Save ticket to DB (pending mint)
    const ticket = await Ticket.create({
      ticketId,
      user: req.user._id,
      event: event._id,
      walletAddress,
      qrUrl,
      qrToken,
      mintStatus: "pending",
    });

    // Reduce available seats
    event.availableSeats -= 1;
    await event.save();

    // Mint on blockchain (async — don't block the response)
    mintTicketOnChain(walletAddress, ticketId, event.onChainEventId)
      .then(async ({ txHash, blockNumber }) => {
        ticket.txHash = txHash;
        ticket.blockNumber = blockNumber;
        ticket.mintStatus = "minted";
        await ticket.save();

        // Send email after mint
        sendTicketEmail({
          toEmail: req.user.email,
          userName: req.user.name,
          eventName: event.title,
          eventDate: new Date(event.date).toLocaleDateString("en-IN", { dateStyle: "full" }),
          eventVenue: event.venue,
          ticketId,
          qrPath,
          txHash,
        }).then(async () => {
          ticket.emailSent = true;
          await ticket.save();
        }).catch(console.error);
      })
      .catch(async (err) => {
        console.error("Mint failed:", err.message);
        ticket.mintStatus = "failed";
        await ticket.save();
      });

    res.status(201).json({
      success: true,
      message: "Ticket booked! QR code will be emailed to you shortly.",
      ticket: {
        ticketId: ticket.ticketId,
        qrUrl: ticket.qrUrl,
        event: {
          title: event.title,
          date: event.date,
          venue: event.venue,
        },
        mintStatus: ticket.mintStatus,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/tickets/my
const getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ user: req.user._id })
      .populate("event", "title date venue imageUrl")
      .sort({ createdAt: -1 });

    res.json({ success: true, tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/tickets/:ticketId
const getTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ ticketId: req.params.ticketId })
      .populate("user", "name email walletAddress")
      .populate("event", "title date venue");

    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found" });
    }

    // Only owner or organizer can view
    if (
      ticket.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== "organizer"
    ) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    res.json({ success: true, ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/tickets/event/:eventId  (organizer only)
const getEventTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ event: req.params.eventId })
      .populate("user", "name email walletAddress")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tickets.length, tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { bookTicket, getMyTickets, getTicket, getEventTickets };
