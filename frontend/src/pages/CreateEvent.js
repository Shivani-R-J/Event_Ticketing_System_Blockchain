import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import toast from "react-hot-toast";

const CATEGORIES = ["music", "tech", "sports", "art", "food", "other"];

export default function CreateEvent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", date: "", venue: "",
    totalSeats: "", price: "0", category: "tech", imageUrl: "",
  });

  const set = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/events", form);
      toast.success("Event created successfully!");
      navigate("/organizer");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "32px 24px" }}>
      <button className="btn-secondary" onClick={() => navigate("/organizer")} style={{ marginBottom: 24, fontSize: 13 }}>← Back</button>

      <h1 className="page-title">Create New Event</h1>
      <p className="page-sub">Fill in the details — attendees can book blockchain-verified tickets instantly</p>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Title *</label>
            <input placeholder="e.g. Chennai Tech Summit 2025" value={form.title} onChange={set("title")} required />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              rows={4}
              placeholder="Describe what attendees can expect..."
              value={form.description}
              onChange={set("description")}
              required
              style={{ resize: "vertical" }}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Date & Time *</label>
              <input type="datetime-local" value={form.date} onChange={set("date")} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={set("category")}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Venue *</label>
            <input placeholder="e.g. Chennai Trade Centre, Hall 3" value={form.venue} onChange={set("venue")} required />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Total Seats *</label>
              <input type="number" min="1" placeholder="e.g. 200" value={form.totalSeats} onChange={set("totalSeats")} required />
            </div>
            <div className="form-group">
              <label>Price (₹) — 0 for free</label>
              <input type="number" min="0" placeholder="0" value={form.price} onChange={set("price")} />
            </div>
          </div>

          <div className="form-group">
            <label>Event Image URL (optional)</label>
            <input placeholder="https://..." value={form.imageUrl} onChange={set("imageUrl")} />
          </div>

          {/* Preview */}
          <div style={{ background: "#0f1f0f", border: "1px solid #14532d", borderRadius: 8, padding: 14, marginBottom: 20, fontSize: 13, color: "#86efac" }}>
            ⛓️ Each ticket booked for this event will be <strong>minted on Ethereum Sepolia</strong> and linked to the attendee's MetaMask wallet address.
          </div>

          <button className="btn-primary" type="submit" disabled={loading} style={{ width: "100%", padding: 13 }}>
            {loading ? <span className="spinner" /> : "Create Event"}
          </button>
        </form>
      </div>
    </div>
  );
}
