import React, { useState } from "react";

export default function TicketCard({ ticket }) {
  const [showQR, setShowQR] = useState(false);
  const event = ticket.event;

  const statusBadge = ticket.isUsed
    ? <span className="badge badge-red">Used</span>
    : ticket.mintStatus === "minted"
    ? <span className="badge badge-green">Valid</span>
    : ticket.mintStatus === "pending"
    ? <span className="badge badge-yellow">Pending</span>
    : <span className="badge badge-gray">Failed</span>;

  return (
    <div className="card" style={{ position: "relative" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 12, color: "#9898a8", marginBottom: 4 }}>TICKET #{ticket.ticketId?.toString().slice(-6)}</div>
          <h3 style={{ fontSize: 17, fontWeight: 600 }}>{event?.title}</h3>
        </div>
        {statusBadge}
      </div>

      <div style={{ color: "#9898a8", fontSize: 13, display: "flex", flexDirection: "column", gap: 5, marginBottom: 16 }}>
        <span>📅 {event?.date ? new Date(event.date).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—"}</span>
        <span>📍 {event?.venue}</span>
        {ticket.txHash && (
          <a
            href={`https://sepolia.etherscan.io/tx/${ticket.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: 12, color: "#818cf8" }}
          >
            🔗 View on blockchain
          </a>
        )}
      </div>

      <button
        className="btn-secondary"
        style={{ width: "100%", marginBottom: showQR ? 16 : 0 }}
        onClick={() => setShowQR(p => !p)}
      >
        {showQR ? "Hide QR Code" : "Show QR Code"}
      </button>

      {showQR && (
        <div style={{ textAlign: "center", marginTop: 8 }}>
          <img src={ticket.qrUrl} alt="Ticket QR" style={{ width: 180, height: 180, borderRadius: 8, border: "4px solid #2e2e3a" }} />
          <div style={{ fontSize: 11, color: "#9898a8", marginTop: 8 }}>
            Present this QR at the venue
          </div>
          {ticket.walletAddress && (
            <div style={{ fontSize: 11, color: "#86efac", marginTop: 4, fontFamily: "monospace" }}>
              Owner: {ticket.walletAddress.slice(0, 10)}...{ticket.walletAddress.slice(-6)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
