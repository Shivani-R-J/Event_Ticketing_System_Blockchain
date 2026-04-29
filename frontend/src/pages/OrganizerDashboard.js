import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);

  useEffect(() => {
    api.get("/events/organizer/my")
      .then(res => setEvents(res.data.events))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const loadTickets = async (eventId) => {
    setSelectedEvent(eventId);
    setTicketsLoading(true);
    try {
      const res = await api.get(`/tickets/event/${eventId}`);
      setTickets(res.data.tickets);
    } catch {
      toast.error("Failed to load tickets");
    } finally {
      setTicketsLoading(false);
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Deactivate this event?")) return;
    try {
      await api.delete(`/events/${eventId}`);
      setEvents(prev => prev.filter(e => e._id !== eventId));
      toast.success("Event deactivated");
    } catch {
      toast.error("Failed to deactivate");
    }
  };

  const totalTicketsSold = events.reduce((sum, e) => sum + (e.totalSeats - e.availableSeats), 0);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="page-title">Organizer Dashboard</h1>
          <p className="page-sub">Welcome, {user?.name}</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-secondary" onClick={() => navigate("/organizer/scan")} style={{ fontSize: 14 }}>
            📷 Open Scanner
          </button>
          <button className="btn-primary" onClick={() => navigate("/organizer/create")} style={{ fontSize: 14 }}>
            + Create Event
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Total Events", value: events.length, icon: "🎪" },
          { label: "Tickets Sold", value: totalTicketsSold, icon: "🎟" },
          { label: "Active Events", value: events.filter(e => e.isActive && new Date(e.date) > new Date()).length, icon: "✅" },
        ].map(({ label, value, icon }) => (
          <div key={label} className="card" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: "#818cf8" }}>{value}</div>
            <div style={{ fontSize: 13, color: "#9898a8", marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Events list */}
      <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Your Events</h2>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40 }}><div className="spinner" /></div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎪</div>
          <h3>No events yet</h3>
          <p>Create your first event to start selling blockchain-verified tickets</p>
          <button className="btn-primary" onClick={() => navigate("/organizer/create")} style={{ marginTop: 16 }}>Create Event</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {events.map(event => {
            const sold = event.totalSeats - event.availableSeats;
            const pct = Math.round((sold / event.totalSeats) * 100);
            const isSelected = selectedEvent === event._id;

            return (
              <div key={event._id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{event.title}</h3>
                      <span className={`badge ${event.isActive ? "badge-green" : "badge-gray"}`}>
                        {event.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div style={{ color: "#9898a8", fontSize: 13, display: "flex", gap: 16, flexWrap: "wrap" }}>
                      <span>📅 {new Date(event.date).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
                      <span>📍 {event.venue}</span>
                      <span>💰 {event.price === 0 ? "Free" : `₹${event.price}`}</span>
                    </div>

                    {/* Progress bar */}
                    <div style={{ marginTop: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9898a8", marginBottom: 4 }}>
                        <span>{sold} sold</span>
                        <span>{event.availableSeats} remaining</span>
                      </div>
                      <div style={{ background: "#2e2e3a", borderRadius: 99, height: 6 }}>
                        <div style={{ background: pct === 100 ? "#ef4444" : "#6366f1", height: 6, borderRadius: 99, width: `${pct}%`, transition: "width 0.3s" }} />
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <button className="btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => isSelected ? setSelectedEvent(null) : loadTickets(event._id)}>
                      {isSelected ? "Hide Tickets" : "View Tickets"}
                    </button>
                    <button className="btn-danger" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => handleDelete(event._id)}>
                      Delete
                    </button>
                  </div>
                </div>

                {/* Ticket list for this event */}
                {isSelected && (
                  <div style={{ marginTop: 20, borderTop: "1px solid #2e2e3a", paddingTop: 16 }}>
                    <h4 style={{ fontSize: 14, marginBottom: 12 }}>Tickets for this event</h4>
                    {ticketsLoading ? (
                      <div style={{ textAlign: "center", padding: 20 }}><div className="spinner" /></div>
                    ) : tickets.length === 0 ? (
                      <p style={{ color: "#9898a8", fontSize: 13 }}>No tickets booked yet.</p>
                    ) : (
                      <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                          <thead>
                            <tr style={{ color: "#9898a8", borderBottom: "1px solid #2e2e3a" }}>
                              {["Ticket ID", "Attendee", "Wallet", "Status", "TX Hash"].map(h => (
                                <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 500 }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tickets.map(t => (
                              <tr key={t._id} style={{ borderBottom: "1px solid #2e2e3a" }}>
                                <td style={{ padding: "10px 12px", fontFamily: "monospace", fontSize: 12 }}>#{t.ticketId?.toString().slice(-6)}</td>
                                <td style={{ padding: "10px 12px" }}>
                                  <div>{t.user?.name}</div>
                                  <div style={{ color: "#9898a8", fontSize: 11 }}>{t.user?.email}</div>
                                </td>
                                <td style={{ padding: "10px 12px", fontFamily: "monospace", fontSize: 11, color: "#86efac" }}>
                                  {t.walletAddress ? t.walletAddress.slice(0, 8) + "..." + t.walletAddress.slice(-6) : "—"}
                                </td>
                                <td style={{ padding: "10px 12px" }}>
                                  <span className={`badge ${t.isUsed ? "badge-red" : t.mintStatus === "minted" ? "badge-green" : "badge-yellow"}`}>
                                    {t.isUsed ? "Used" : t.mintStatus}
                                  </span>
                                </td>
                                <td style={{ padding: "10px 12px" }}>
                                  {t.txHash ? (
                                    <a href={`https://sepolia.etherscan.io/tx/${t.txHash}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: "#818cf8" }}>
                                      {t.txHash.slice(0, 10)}...
                                    </a>
                                  ) : "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
