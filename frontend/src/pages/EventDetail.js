import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useWallet } from "../hooks/useWallet";
import toast from "react-hot-toast";

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { walletAddress, connectWallet, connecting } = useWallet();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(res => setEvent(res.data.event))
      .catch(() => toast.error("Event not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = async () => {
    if (!user) { navigate("/login"); return; }
    if (!walletAddress) {
      const addr = await connectWallet();
      if (!addr) return;
    }
    setBooking(true);
    try {
      const res = await api.post(`/tickets/book/${id}`);
      toast.success("🎉 Ticket booked! Check your email for the QR code.");
      setBooked(true);
      setEvent(prev => ({ ...prev, availableSeats: prev.availableSeats - 1 }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div style={{ padding: 60, textAlign: "center" }}><div className="spinner" /></div>;
  if (!event) return <div style={{ padding: 40, textAlign: "center", color: "#9898a8" }}>Event not found.</div>;

  const isSoldOut = event.availableSeats === 0;
  const eventDate = new Date(event.date);

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 24px" }}>
      <button className="btn-secondary" onClick={() => navigate(-1)} style={{ marginBottom: 24, fontSize: 13 }}>← Back</button>

      <div className="card" style={{ marginBottom: 24 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
          <div>
            <span style={{ background: "#1e1b4b", color: "#a5b4fc", padding: "3px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {event.category}
            </span>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginTop: 10 }}>{event.title}</h1>
            <p style={{ color: "#9898a8", fontSize: 14, marginTop: 4 }}>by {event.organizer?.name}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: event.price === 0 ? "#22c55e" : "#818cf8" }}>
              {event.price === 0 ? "Free" : `₹${event.price}`}
            </div>
            <div style={{ fontSize: 13, color: "#9898a8" }}>{event.availableSeats} seats left</div>
          </div>
        </div>

        {/* Details */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          {[
            { icon: "📅", label: "Date", value: eventDate.toLocaleDateString("en-IN", { dateStyle: "full" }) },
            { icon: "🕐", label: "Time", value: eventDate.toLocaleTimeString("en-IN", { timeStyle: "short" }) },
            { icon: "📍", label: "Venue", value: event.venue },
            { icon: "🪑", label: "Capacity", value: `${event.totalSeats} total seats` },
          ].map(({ icon, label, value }) => (
            <div key={label} style={{ background: "#22222c", borderRadius: 8, padding: 14 }}>
              <div style={{ fontSize: 12, color: "#9898a8", marginBottom: 4 }}>{icon} {label}</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Description */}
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>About this event</h3>
          <p style={{ color: "#9898a8", fontSize: 14, lineHeight: 1.7 }}>{event.description}</p>
        </div>

        {/* Blockchain badge */}
        <div style={{ background: "#0f1f0f", border: "1px solid #14532d", borderRadius: 8, padding: 14, marginBottom: 24, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 24 }}>⛓️</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#86efac" }}>Blockchain-verified ticket</div>
            <div style={{ fontSize: 12, color: "#9898a8" }}>Your ticket is minted as a smart contract record on Ethereum Sepolia. It can only be used once and ownership is publicly verifiable.</div>
          </div>
        </div>

        {/* Book button */}
        {booked ? (
          <div style={{ background: "#042f2e", border: "1px solid #134e4a", borderRadius: 8, padding: 16, textAlign: "center" }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>✅</div>
            <div style={{ fontWeight: 600, color: "#5eead4" }}>Ticket booked successfully!</div>
            <div style={{ fontSize: 13, color: "#9898a8", marginTop: 4 }}>Check your email for the QR code. It may take a minute to arrive after blockchain minting.</div>
            <button className="btn-secondary" style={{ marginTop: 14 }} onClick={() => navigate("/my-tickets")}>View My Tickets</button>
          </div>
        ) : (
          <div>
            {!user && (
              <p style={{ textAlign: "center", color: "#9898a8", fontSize: 14, marginBottom: 12 }}>
                <button className="btn-secondary" onClick={() => navigate("/login")} style={{ marginRight: 8 }}>Login</button>
                to book this ticket
              </p>
            )}
            {user && !walletAddress && (
              <div style={{ background: "#1c1007", border: "1px solid #451a03", borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 13, color: "#fcd34d" }}>
                ⚠️ Connect your MetaMask wallet to book — your wallet address is stored on-chain as the ticket owner.
              </div>
            )}
            <button
              className={isSoldOut ? "btn-secondary" : "btn-primary"}
              disabled={isSoldOut || booking || !user}
              onClick={handleBook}
              style={{ width: "100%", padding: 14, fontSize: 16 }}
            >
              {booking ? <span className="spinner" /> : isSoldOut ? "Sold Out" : !walletAddress && user ? (connecting ? "Connecting..." : "🦊 Connect Wallet & Book") : "🎟 Book Ticket"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
