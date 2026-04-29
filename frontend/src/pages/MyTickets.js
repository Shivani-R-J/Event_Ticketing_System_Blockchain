import React, { useState, useEffect } from "react";
import api from "../utils/api";
import TicketCard from "../components/user/TicketCard";
import { useAuth } from "../context/AuthContext";
import { useWallet } from "../hooks/useWallet";
import toast from "react-hot-toast";

export default function MyTickets() {
  const { user } = useAuth();
  const { walletAddress, connectWallet, connecting } = useWallet();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/tickets/my")
      .then(res => setTickets(res.data.tickets))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleConnect = async () => {
    const addr = await connectWallet();
    if (addr) toast.success("Wallet connected!");
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 className="page-title">My Tickets</h1>
        <p className="page-sub">Your blockchain-verified event tickets</p>
      </div>

      {/* Wallet status banner */}
      {!walletAddress && (
        <div style={{ background: "#1c1007", border: "1px solid #451a03", borderRadius: 10, padding: 16, marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontWeight: 600, color: "#fcd34d", marginBottom: 4 }}>⚠️ Wallet not connected</div>
            <div style={{ fontSize: 13, color: "#9898a8" }}>Connect MetaMask to book tickets and prove on-chain ownership.</div>
          </div>
          <button className="btn-primary" onClick={handleConnect} disabled={connecting} style={{ whiteSpace: "nowrap" }}>
            {connecting ? "Connecting..." : "🦊 Connect Wallet"}
          </button>
        </div>
      )}

      {walletAddress && (
        <div style={{ background: "#0f1f0f", border: "1px solid #14532d", borderRadius: 10, padding: 14, marginBottom: 24, fontSize: 13 }}>
          🟢 Wallet: <span style={{ fontFamily: "monospace", color: "#86efac" }}>{walletAddress}</span>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: 60 }}><div className="spinner" /></div>
      ) : tickets.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎟</div>
          <h3>No tickets yet</h3>
          <p>Browse events and book your first blockchain-verified ticket!</p>
        </div>
      ) : (
        <div className="grid-2">
          {tickets.map(ticket => <TicketCard key={ticket._id} ticket={ticket} />)}
        </div>
      )}
    </div>
  );
}
