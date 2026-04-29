const nodemailer = require("nodemailer");
const fs = require("fs");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Use Gmail App Password
  },
});

/**
 * Send ticket email with QR code attached
 */
const sendTicketEmail = async ({ toEmail, userName, eventName, eventDate, eventVenue, ticketId, qrPath, txHash }) => {
  const mailOptions = {
    from: `"${process.env.APP_NAME || "BlockTicket"}" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `🎟️ Your Ticket for ${eventName}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #eee;border-radius:12px;">
        <h1 style="color:#4F46E5;text-align:center;">🎟️ Your Ticket</h1>
        <p>Hi <strong>${userName}</strong>,</p>
        <p>Your booking is confirmed! Here are your ticket details:</p>

        <div style="background:#f8f8f8;padding:16px;border-radius:8px;margin:16px 0;">
          <p><strong>Event:</strong> ${eventName}</p>
          <p><strong>Date:</strong> ${eventDate}</p>
          <p><strong>Venue:</strong> ${eventVenue}</p>
          <p><strong>Ticket ID:</strong> #${ticketId}</p>
          ${txHash ? `<p><strong>Blockchain TX:</strong> <a href="https://sepolia.etherscan.io/tx/${txHash}">${txHash.slice(0, 20)}...</a></p>` : ""}
        </div>

        <p style="text-align:center;"><strong>Show this QR code at the venue:</strong></p>
        <div style="text-align:center;">
          <img src="cid:qrcode" alt="QR Code" style="width:200px;height:200px;" />
        </div>

        <p style="color:#888;font-size:12px;margin-top:24px;">
          This ticket is stored on the Ethereum blockchain. The organizer will scan your QR code to verify ownership and ensure it can only be used once.
        </p>
        <p style="color:#888;font-size:12px;">
          Powered by <strong>${process.env.APP_NAME || "BlockTicket"}</strong>
        </p>
      </div>
    `,
    attachments: [
      {
        filename: "ticket_qr.png",
        path: qrPath,
        cid: "qrcode",
      },
    ],
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
};

module.exports = { sendTicketEmail };
