const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    // Sequential numeric ID used on-chain
    ticketId: {
      type: Number,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    walletAddress: {
      type: String,
      required: true,
      lowercase: true,
    },
    qrUrl: {
      type: String,
      required: true,
    },
    qrToken: {
      type: String,
      required: true,
    },
    // Blockchain data
    txHash: {
      type: String,
      default: null,
    },
    blockNumber: {
      type: Number,
      default: null,
    },
    // Status
    isUsed: {
      type: Boolean,
      default: false,
    },
    usedAt: {
      type: Date,
      default: null,
    },
    usedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    mintStatus: {
      type: String,
      enum: ["pending", "minted", "failed"],
      default: "pending",
    },
    emailSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Ticket", ticketSchema);
