const QRCode = require("qrcode");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const QR_DIR = path.join(__dirname, "../qrcodes");

// Ensure QR directory exists
if (!fs.existsSync(QR_DIR)) {
  fs.mkdirSync(QR_DIR, { recursive: true });
}

/**
 * Generate a signed JWT payload embedded in a QR code image
 * @param {object} ticketData - { ticketId, userId, eventId, eventName, walletAddress }
 * @returns {object} - { qrPath, qrUrl, token }
 */
const generateTicketQR = async (ticketData) => {
  // Sign a JWT with ticket info - this is what gets encoded in the QR
  const token = jwt.sign(
    {
      ticketId: ticketData.ticketId,
      userId: ticketData.userId,
      eventId: ticketData.eventId,
      walletAddress: ticketData.walletAddress,
    },
    process.env.JWT_SECRET,
    { expiresIn: "365d" }
  );

  const filename = `ticket_${ticketData.ticketId}.png`;
  const filePath = path.join(QR_DIR, filename);

  // Generate QR code image file
  await QRCode.toFile(filePath, token, {
    width: 400,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  const qrUrl = `${process.env.APP_URL}/qrcodes/${filename}`;

  return {
    qrPath: filePath,
    qrUrl,
    token,
    filename,
  };
};

/**
 * Decode and verify the JWT from a scanned QR code
 * @param {string} token - JWT string from QR scan
 * @returns {object} - decoded ticket data
 */
const decodeQRToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return { valid: true, data: decoded };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

module.exports = { generateTicketQR, decodeQRToken };
