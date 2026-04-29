import React from "react";
import { useNavigate } from "react-router-dom";

const CATEGORY_COLORS = {
  music: { bg: "rgba(165, 180, 252, 0.15)", color: "#a5b4fc", border: "rgba(165, 180, 252, 0.3)" },
  tech:  { bg: "rgba(94, 234, 212, 0.15)", color: "#5eead4", border: "rgba(94, 234, 212, 0.3)" },
  sports:{ bg: "rgba(251, 191, 36, 0.15)", color: "#fbbf24", border: "rgba(251, 191, 36, 0.3)" },
  art:   { bg: "rgba(232, 121, 249, 0.15)", color: "#e879f9", border: "rgba(232, 121, 249, 0.3)" },
  food:  { bg: "rgba(251, 146, 60, 0.15)", color: "#fb923c", border: "rgba(251, 146, 60, 0.3)" },
  other: { bg: "rgba(148, 163, 184, 0.15)", color: "#94a3b8", border: "rgba(148, 163, 184, 0.3)" },
};

const CATEGORY_IMAGES = {
  music: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=400&h=200",
  tech: "https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?auto=format&fit=crop&q=80&w=400&h=200",
  sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=400&h=200",
  art: "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&q=80&w=400&h=200",
  food: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=400&h=200",
  other: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=400&h=200"
};

export default function EventCard({ event }) {
  const navigate = useNavigate();
  const cat = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.other;
  const image = CATEGORY_IMAGES[event.category] || CATEGORY_IMAGES.other;
  const isSoldOut = event.availableSeats === 0;
  const eventDate = new Date(event.date);
  const seatsLeftPercentage = (event.availableSeats / event.totalSeats) * 100;

  return (
    <div
      className="card"
      onClick={() => navigate(`/events/${event._id}`)}
      style={{ 
        cursor: "pointer", 
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)", 
        position: "relative", 
        overflow: "hidden",
        padding: 0,
        background: "var(--bg2)",
        display: "flex",
        flexDirection: "column"
      }}
      onMouseEnter={e => { 
        e.currentTarget.style.borderColor = "var(--primary)"; 
        e.currentTarget.style.transform = "translateY(-4px)"; 
        e.currentTarget.style.boxShadow = "0 15px 35px rgba(0,0,0,0.4), 0 0 20px rgba(155, 93, 229, 0.15)";
      }}
      onMouseLeave={e => { 
        e.currentTarget.style.borderColor = "var(--border)"; 
        e.currentTarget.style.transform = "none"; 
        e.currentTarget.style.boxShadow = "var(--shadow)";
      }}
    >
      {/* Image Header */}
      <div style={{ height: 160, position: "relative", overflow: "hidden" }}>
        <img src={image} alt={event.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, var(--bg2) 0%, transparent 100%)" }} />
        
        <div style={{ position: "absolute", top: 16, right: 16 }}>
          {isSoldOut && <span className="badge badge-red" style={{ boxShadow: "0 4px 10px rgba(0,0,0,0.5)" }}>Sold Out</span>}
        </div>
        
        <div style={{ position: "absolute", bottom: 16, left: 16 }}>
          <span style={{ 
            background: "rgba(10, 10, 12, 0.7)", 
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            color: cat.color, 
            border: `1px solid ${cat.border}`,
            borderRadius: 8, 
            padding: "4px 12px", 
            fontSize: 12, 
            fontWeight: 700, 
            textTransform: "uppercase", 
            letterSpacing: "1px" 
          }}>
            {event.category}
          </span>
        </div>
      </div>

      <div style={{ padding: 24, flex: 1, display: "flex", flexDirection: "column" }}>
        <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12, lineHeight: 1.4, color: "var(--text)" }}>{event.title}</h3>

        <div style={{ color: "var(--text2)", fontSize: 14, display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            {eventDate.toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            {event.venue}
          </span>
        </div>

        {/* Seating Progress */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, fontWeight: 500 }}>
            <span style={{ color: "var(--text2)" }}>Availability</span>
            <span style={{ color: seatsLeftPercentage < 10 ? "var(--danger)" : "var(--text)" }}>
              {event.availableSeats} / {event.totalSeats} left
            </span>
          </div>
          <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ 
              height: "100%", 
              width: `${seatsLeftPercentage}%`, 
              background: seatsLeftPercentage < 10 ? "var(--danger)" : "linear-gradient(90deg, var(--primary), var(--accent))",
              borderRadius: 3,
              transition: "width 1s cubic-bezier(0.4, 0, 0.2, 1)"
            }} />
          </div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 16 }}>
          <span style={{ fontWeight: 800, fontSize: 22, color: event.price === 0 ? "var(--success)" : "#fff" }}>
            {event.price === 0 ? "Free" : `₹${event.price}`}
          </span>
          <button
            className={isSoldOut ? "btn-secondary" : "btn-primary"}
            style={{ 
              fontSize: 14, 
              padding: "10px 20px",
              opacity: isSoldOut ? 0.5 : 1,
              background: isSoldOut ? "rgba(255,255,255,0.05)" : "var(--primary)"
            }}
            disabled={isSoldOut}
            onClick={e => { e.stopPropagation(); navigate(`/events/${event._id}`); }}
          >
            {isSoldOut ? "Sold Out" : "Book Now"}
          </button>
        </div>
      </div>
    </div>
  );
}
