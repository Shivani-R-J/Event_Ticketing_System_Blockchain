import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useWallet } from "../../hooks/useWallet";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { walletAddress, connectWallet, connecting } = useWallet();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/login"); };

  const handleConnect = async () => {
    const addr = await connectWallet();
    if (addr) toast.success("Wallet connected: " + addr.slice(0, 6) + "..." + addr.slice(-4));
  };

  const shortAddr = walletAddress ? walletAddress.slice(0, 6) + "..." + walletAddress.slice(-4) : null;

  return (
    <nav style={{ 
      background: "rgba(10, 10, 12, 0.7)", 
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      borderBottom: "1px solid rgba(255, 255, 255, 0.05)", 
      padding: "0 24px", 
      position: "sticky", 
      top: 0, 
      zIndex: 100,
      transition: "all 0.3s ease"
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", height: 70, gap: 24 }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, var(--primary), var(--accent))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "bold", fontSize: 16 }}>B</div>
          <span style={{ fontWeight: 800, fontSize: 22, color: "#fff", letterSpacing: "-0.5px" }}>BlockTicket</span>
        </Link>

        <div style={{ flex: 1 }} />

        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          {user ? (
            <>
              {user.role === "organizer" ? (
                <>
                  <Link to="/organizer" style={{ color: "var(--text2)", fontSize: 14, fontWeight: 500 }}>Dashboard</Link>
                  <Link to="/organizer/scan" style={{ color: "var(--text2)", fontSize: 14, fontWeight: 500 }}>Scanner</Link>
                  <Link to="/organizer/create" style={{ color: "var(--text2)", fontSize: 14, fontWeight: 500 }}>+ Event</Link>
                </>
              ) : (
                <Link to="/my-tickets" style={{ color: "var(--text2)", fontSize: 14, fontWeight: 500 }}>My Tickets</Link>
              )}

              {!walletAddress ? (
                <button className="btn-outline" style={{ fontSize: 13, padding: "8px 16px", borderRadius: 8 }} onClick={handleConnect} disabled={connecting}>
                  {connecting ? "Connecting..." : "Connect Wallet"}
                </button>
              ) : (
                <span style={{ background: "rgba(34, 197, 94, 0.1)", border: "1px solid rgba(34, 197, 94, 0.2)", borderRadius: 8, padding: "6px 14px", fontSize: 13, color: "#4ade80", fontWeight: 600 }}>
                  <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#4ade80", marginRight: 6 }}></span>
                  {shortAddr}
                </span>
              )}

              <div style={{ width: 1, height: 24, background: "var(--border)", margin: "0 4px" }}></div>

              <span style={{ fontSize: 14, color: "var(--text)", fontWeight: 500 }}>{user.name}</span>
              <button className="btn-secondary" style={{ fontSize: 13, padding: "8px 16px", borderRadius: 8 }} onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: "rgba(255,255,255,0.7)", fontSize: 15, fontWeight: 500, marginRight: 8, transition: "color 0.2s" }} onMouseEnter={e=>e.target.style.color="#fff"} onMouseLeave={e=>e.target.style.color="rgba(255,255,255,0.7)"}>Login</Link>
              <Link to="/register"><button className="btn-outline" style={{ fontSize: 14, padding: "10px 24px", borderRadius: 10, borderColor: "rgba(255,255,255,0.2)", color: "#fff" }}>Register</button></Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
