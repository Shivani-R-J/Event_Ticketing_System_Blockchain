const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    venue: {
      type: String,
      required: [true, "Venue is required"],
    },
    totalSeats: {
      type: Number,
      required: [true, "Total seats required"],
      min: 1,
    },
    availableSeats: {
      type: Number,
    },
    price: {
      type: Number,
      default: 0, // 0 = free
    },
    category: {
      type: String,
      enum: ["music", "tech", "sports", "art", "food", "other"],
      default: "other",
    },
    imageUrl: {
      type: String,
      default: "",
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Sequential event ID for smart contract (uint256)
    onChainEventId: {
      type: Number,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

// Set availableSeats to totalSeats on first save
eventSchema.pre("save", function (next) {
  if (this.isNew) {
    this.availableSeats = this.totalSeats;
  }
  next();
});

// Auto-increment onChainEventId
eventSchema.pre("save", async function (next) {
  if (this.isNew && !this.onChainEventId) {
    const count = await mongoose.model("Event").countDocuments();
    this.onChainEventId = count + 1;
  }
  next();
});

module.exports = mongoose.model("Event", eventSchema);
