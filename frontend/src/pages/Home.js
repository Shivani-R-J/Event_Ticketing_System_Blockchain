import React, { useState, useEffect } from "react";
import api from "../utils/api";
import EventCard from "../components/user/EventCard";

const CATEGORIES = ["all", "music", "tech", "sports", "art", "food", "other"];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (category !== "all") params.category = category;

    setLoading(true);
    api.get("/events", { params })
      .then(res => setEvents(res.data.events))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, category]);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "60px 24px" }}>
      {/* Hero */}
      <div style={{ textAlign: "center", marginBottom: 70 }}>
        <h1 style={{ 
          fontSize: 56, 
          fontWeight: 800, 
          letterSpacing: "-1px",
          background: "linear-gradient(135deg, var(--primary-light) 0%, var(--primary) 50%, var(--accent) 100%)", 
          WebkitBackgroundClip: "text", 
          WebkitTextFillColor: "transparent", 
          marginBottom: 16 
        }}>
          Blockchain-Verified Tickets
        </h1>
        <p style={{ color: "var(--text2)", fontSize: 18, maxWidth: 540, margin: "0 auto", lineHeight: 1.6 }}>
          Every ticket is minted on the Ethereum blockchain. Tamper-proof, verifiable, yours.
        </p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 20, marginBottom: 48, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ flex: 1, minWidth: 280, position: "relative" }}>
          <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--text2)" }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </span>
          <input
            placeholder="Search for events, artists, or venues..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ 
              paddingLeft: 44, 
              height: 52, 
              background: "rgba(255,255,255,0.03)", 
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 4px 20px rgba(0,0,0,0.2)"
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: "10px 20px",
                borderRadius: 12,
                border: "1px solid",
                borderColor: category === cat ? "var(--primary)" : "rgba(255,255,255,0.08)",
                background: category === cat ? "rgba(155, 93, 229, 0.15)" : "rgba(255,255,255,0.02)",
                color: category === cat ? "#fff" : "var(--text2)",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
                textTransform: "capitalize",
                transition: "all 0.2s",
                boxShadow: category === cat ? "0 0 15px rgba(155, 93, 229, 0.2)" : "none"
              }}
              onMouseEnter={e => {
                if (category !== cat) {
                  e.target.style.background = "rgba(255,255,255,0.05)";
                  e.target.style.borderColor = "rgba(255,255,255,0.15)";
                }
              }}
              onMouseLeave={e => {
                if (category !== cat) {
                  e.target.style.background = "rgba(255,255,255,0.02)";
                  e.target.style.borderColor = "rgba(255,255,255,0.08)";
                }
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Events grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 60 }}><div className="spinner" /></div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>No events found</h3>
          <p>Try changing your search or category filter</p>
        </div>
      ) : (
        <div className="grid-3">
          {events.map(event => <EventCard key={event._id} event={event} />)}
        </div>
      )}
    </div>
  );
}
