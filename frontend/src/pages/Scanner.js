import React, { useState, useEffect, useRef } from "react";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import api from "../utils/api";
import toast from "react-hot-toast";

const STATUS = { IDLE: "idle", SCANNING: "scanning", LOADING: "loading", SUCCESS: "success", ERROR: "error" };

export default function Scanner() {
  const [status, setStatus] = useState(STATUS.IDLE);
  const [result, setResult] = useState(null);
  const scannerRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    return () => {
      if (instanceRef.current) {
        instanceRef.current.clear().catch(() => {});
      }
    };
  }, []);

  const startScanner = () => {
    setStatus(STATUS.SCANNING);
    setResult(null);

    setTimeout(() => {
      const scanner = new Html5QrcodeScanner("qr-reader", {
        fps: 10,
        qrbox: { width: 280, height: 280 },
        aspectRatio: 1.0,
      }, false);

      scanner.render(
        async (decodedText) => {
          await scanner.clear();
          instanceRef.current = null;
          await verifyToken(decodedText);
        },
        (err) => {} // ignore scan errors silently
      );

      instanceRef.current = scanner;
    }, 100);
  };

  const stopScanner = () => {
    if (instanceRef.current) {
      instanceRef.current.clear().catch(() => {});
      instanceRef.current = null;
    }
    setStatus(STATUS.IDLE);
  };

  const verifyToken = async (token) => {
    setStatus(STATUS.LOADING);
    try {
      const res = await api.post("/verify/scan", { qrToken: token });
      setResult({ ...res.data, isSuccess: true });
      setStatus(STATUS.SUCCESS);
      toast.success("Ticket verified successfully!");
    } catch (err) {
      const data = err.response?.data || {};
      setResult({ ...data, isSuccess: false });
      setStatus(STATUS.ERROR);
      toast.error(data.message || "Verification failed");
    }
  };

  const reset = () => {
    setStatus(STATUS.IDLE);
    setResult(null);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setStatus(STATUS.LOADING);
    // Note: We use a separate hidden element to avoid conflicts with the camera scanner
    const html5QrCode = new Html5Qrcode("qr-reader-file");
    
    try {
      const decodedText = await html5QrCode.scanFile(file, true);
      await verifyToken(decodedText);
    } catch (err) {
      toast.error("No QR code found in this image. Make sure the QR is clear and well-lit.");
      setStatus(STATUS.IDLE);
    }
  };

  return (

    <div style={{ maxWidth: 700, margin: "0 auto", padding: "32px 24px" }}>
      <h1 className="page-title">QR Ticket Scanner</h1>
      <p className="page-sub">Scan attendee QR codes to verify and mark tickets as used</p>

      {/* Scanner area */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div id="qr-reader-file" style={{ display: "none" }} />
        {status === STATUS.IDLE && (

          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📷</div>
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>Ready to scan</h3>
            <p style={{ color: "#9898a8", fontSize: 14, marginBottom: 24 }}>
              Point your camera at an attendee's QR code. The system will verify on-chain and mark it as used instantly.
            </p>
            <button className="btn-primary" onClick={startScanner} style={{ padding: "12px 32px", fontSize: 15 }}>
              Start Camera Scanner
            </button>
            
            <div style={{ margin: "20px 0", color: "#9898a8", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <div style={{ height: 1, background: "#2e2e3a", flex: 1 }} />
              <span>OR UPLOAD IMAGE</span>
              <div style={{ height: 1, background: "#2e2e3a", flex: 1 }} />
            </div>

            <label className="btn-secondary" style={{ display: "inline-block", cursor: "pointer", padding: "12px 24px", width: "auto" }}>
              📁 Select Ticket File
              <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: "none" }} />
            </label>
          </div>


        )}

        {status === STATUS.SCANNING && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e", display: "inline-block", animation: "pulse 1.5s infinite" }} />
                <span style={{ fontSize: 14, color: "#22c55e", fontWeight: 500 }}>Camera active — waiting for QR code</span>
              </div>
              <button className="btn-secondary" onClick={stopScanner} style={{ fontSize: 13 }}>Stop</button>
            </div>
            <div id="qr-reader" style={{ width: "100%" }} />
          </div>
        )}

        {status === STATUS.LOADING && (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3, margin: "0 auto 16px" }} />
            <div style={{ color: "#9898a8" }}>Verifying on blockchain...</div>
          </div>
        )}

        {(status === STATUS.SUCCESS || status === STATUS.ERROR) && result && (
          <div>
            {/* Result banner */}
            <div style={{
              background: result.isSuccess ? "#052e16" : "#450a0a",
              border: `1px solid ${result.isSuccess ? "#166534" : "#991b1b"}`,
              borderRadius: 10,
              padding: 20,
              marginBottom: 20,
              textAlign: "center",
            }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>{result.isSuccess ? "✅" : "❌"}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: result.isSuccess ? "#86efac" : "#fca5a5", marginBottom: 4 }}>
                {result.isSuccess ? "Ticket Valid" : "Ticket Invalid"}
              </div>
              <div style={{ fontSize: 14, color: "#9898a8" }}>{result.message}</div>
            </div>

            {/* Ticket details */}
            {result.ticket && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
                <h4 style={{ fontSize: 15, fontWeight: 600 }}>Ticket Details</h4>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[
                    { label: "Attendee", value: result.ticket.attendee?.name },
                    { label: "Email", value: result.ticket.attendee?.email },
                    { label: "Event", value: result.ticket.event?.title },
                    { label: "Ticket ID", value: `#${result.ticket.ticketId?.toString().slice(-6)}` },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ background: "#22222c", borderRadius: 8, padding: 12 }}>
                      <div style={{ fontSize: 11, color: "#9898a8", marginBottom: 4 }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{value || "—"}</div>
                    </div>
                  ))}
                </div>

                {/* Wallet address - prominent */}
                {result.ticket.attendee?.walletAddress && (
                  <div style={{ background: "#0f1f0f", border: "1px solid #14532d", borderRadius: 8, padding: 14 }}>
                    <div style={{ fontSize: 11, color: "#9898a8", marginBottom: 6 }}>⛓️ Blockchain Owner (Wallet Address)</div>
                    <div style={{ fontFamily: "monospace", fontSize: 13, color: "#86efac", wordBreak: "break-all" }}>
                      {result.ticket.attendee.walletAddress}
                    </div>
                    <a
                      href={`https://sepolia.etherscan.io/address/${result.ticket.attendee.walletAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 12, color: "#818cf8", display: "inline-block", marginTop: 6 }}
                    >
                      View on Etherscan →
                    </a>
                  </div>
                )}

                {/* Blockchain data */}
                {result.blockchain && (
                  <div style={{ background: "#1a1a2e", border: "1px solid #2e2e4a", borderRadius: 8, padding: 14 }}>
                    <div style={{ fontSize: 12, color: "#9898a8", marginBottom: 8, fontWeight: 600 }}>On-chain Data</div>
                    <div style={{ fontSize: 12, display: "flex", flexDirection: "column", gap: 6, fontFamily: "monospace" }}>
                      <div><span style={{ color: "#9898a8" }}>Owner: </span><span style={{ color: "#86efac" }}>{result.blockchain.owner?.slice(0, 12)}...{result.blockchain.owner?.slice(-8)}</span></div>
                      <div><span style={{ color: "#9898a8" }}>Used: </span><span style={{ color: result.blockchain.isUsed ? "#fca5a5" : "#86efac" }}>{result.blockchain.isUsed ? "Yes" : "No"}</span></div>
                      {result.txHash && (
                        <div>
                          <span style={{ color: "#9898a8" }}>TX: </span>
                          <a href={`https://sepolia.etherscan.io/tx/${result.txHash}`} target="_blank" rel="noopener noreferrer" style={{ color: "#818cf8" }}>
                            {result.txHash.slice(0, 14)}...
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-primary" onClick={startScanner} style={{ flex: 1 }}>Scan Next Ticket</button>
              <button className="btn-secondary" onClick={reset} style={{ flex: 1 }}>Reset</button>
            </div>
          </div>
        )}
      </div>

      {/* Manual check */}
      <ManualCheck />

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        #qr-reader { border-radius: 8px; overflow: hidden; }
        #qr-reader video { border-radius: 8px; }
        #qr-reader__scan_region { border-radius: 8px; }
      `}</style>
    </div>
  );
}

function ManualCheck() {
  const [ticketId, setTicketId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!ticketId.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await api.get(`/verify/check/${ticketId.trim()}`);
      setResult(res.data);
    } catch (err) {
      setResult({ success: false, message: err.response?.data?.message || "Not found" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Manual Ticket Lookup</h3>
      <form onSubmit={handleCheck} style={{ display: "flex", gap: 10, marginBottom: result ? 16 : 0 }}>
        <input
          placeholder="Enter Ticket ID..."
          value={ticketId}
          onChange={e => setTicketId(e.target.value)}
          style={{ flex: 1 }}
        />
        <button className="btn-primary" type="submit" disabled={loading} style={{ whiteSpace: "nowrap" }}>
          {loading ? <span className="spinner" /> : "Check"}
        </button>
      </form>

      {result && (
        <div style={{ background: "#22222c", borderRadius: 8, padding: 14, fontSize: 13 }}>
          {result.ticket ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div><span style={{ color: "#9898a8" }}>Attendee: </span>{result.ticket.attendee?.name} ({result.ticket.attendee?.email})</div>
              <div><span style={{ color: "#9898a8" }}>Event: </span>{result.ticket.event?.title}</div>
              <div><span style={{ color: "#9898a8" }}>Status: </span>
                <span className={`badge ${result.ticket.isUsed ? "badge-red" : "badge-green"}`}>
                  {result.ticket.isUsed ? "Already Used" : "Valid"}
                </span>
              </div>
              {result.ticket.attendee?.walletAddress && (
                <div style={{ fontFamily: "monospace", color: "#86efac", fontSize: 12 }}>
                  Wallet: {result.ticket.attendee.walletAddress}
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: "#fca5a5" }}>{result.message}</div>
          )}
        </div>
      )}
    </div>
  );
}
