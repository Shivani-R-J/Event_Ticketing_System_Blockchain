const Ticket = require("../models/Ticket");
const Event = require("../models/Event");
const { decodeQRToken } = require("../services/qrService");
const { verifyTicketOnChain, useTicketOnChain } = require("../services/blockchainService");

// POST /api/verify/scan  (organizer only)
const scanAndVerify = async (req, res) => {
  try {
    const { qrToken } = req.body;

    if (!qrToken) {
      return res.status(400).json({ success: false, message: "QR token is required" });
    }

    // Step 1: Decode JWT from QR
    const decoded = decodeQRToken(qrToken);
    if (!decoded.valid) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: "Invalid QR code: " + decoded.error,
      });
    }

    const { ticketId, walletAddress } = decoded.data;

    // Step 2: Find ticket in DB
    const ticket = await Ticket.findOne({ ticketId })
      .populate("user", "name email walletAddress")
      .populate("event", "title date venue");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: "Ticket not found in database",
      });
    }

    // Step 3: Check on-chain
    const chainData = await verifyTicketOnChain(ticketId);

    if (!chainData.exists) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: "Ticket not found on blockchain",
        ticket: summarizeTicket(ticket),
      });
    }

    if (chainData.isUsed || ticket.isUsed) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: "Ticket has already been used",
        usedAt: ticket.usedAt,
        ticket: summarizeTicket(ticket),
        blockchain: {
          owner: chainData.owner,
          isUsed: chainData.isUsed,
          usedAt: chainData.usedAt ? new Date(chainData.usedAt * 1000).toISOString() : null,
        },
      });
    }

    // Step 4: Mark as used on-chain
    const useTx = await useTicketOnChain(ticketId);

    // Step 5: Mark as used in DB
    ticket.isUsed = true;
    ticket.usedAt = new Date();
    ticket.usedBy = req.user._id;
    await ticket.save();

    return res.json({
      success: true,
      valid: true,
      message: "✅ Ticket verified and marked as used",
      txHash: useTx.txHash,
      ticket: summarizeTicket(ticket),
      blockchain: {
        owner: chainData.owner,
        isUsed: true,
        mintedAt: new Date(chainData.mintedAt * 1000).toISOString(),
        verifyTxHash: useTx.txHash,
      },
    });
  } catch (error) {
    console.error("Verify error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/verify/check/:ticketId  (organizer only — manual lookup)
const checkTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ ticketId: req.params.ticketId })
      .populate("user", "name email walletAddress")
      .populate("event", "title date venue");

    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found" });
    }

    let chainData = null;
    try {
      chainData = await verifyTicketOnChain(ticket.ticketId);
    } catch (_) {}

    res.json({
      success: true,
      ticket: summarizeTicket(ticket),
      blockchain: chainData,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

function summarizeTicket(ticket) {
  return {
    ticketId: ticket.ticketId,
    isUsed: ticket.isUsed,
    usedAt: ticket.usedAt,
    mintStatus: ticket.mintStatus,
    txHash: ticket.txHash,
    attendee: {
      name: ticket.user?.name,
      email: ticket.user?.email,
      walletAddress: ticket.user?.walletAddress,
    },
    event: {
      title: ticket.event?.title,
      date: ticket.event?.date,
      venue: ticket.event?.venue,
    },
  };
}

module.exports = { scanAndVerify, checkTicket };
