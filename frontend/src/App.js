import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import EventDetail from "./pages/EventDetail";
import MyTickets from "./pages/MyTickets";
import OrganizerDashboard from "./pages/OrganizerDashboard";
import CreateEvent from "./pages/CreateEvent";
import Scanner from "./pages/Scanner";

// Layout
import Navbar from "./components/common/Navbar";

const ProtectedRoute = ({ children, organizerOnly = false }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 40, textAlign: "center" }}><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (organizerOnly && user.role !== "organizer") return <Navigate to="/" />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/my-tickets" element={<ProtectedRoute><MyTickets /></ProtectedRoute>} />
        <Route path="/organizer" element={<ProtectedRoute organizerOnly><OrganizerDashboard /></ProtectedRoute>} />
        <Route path="/organizer/create" element={<ProtectedRoute organizerOnly><CreateEvent /></ProtectedRoute>} />
        <Route path="/organizer/scan" element={<ProtectedRoute organizerOnly><Scanner /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background: "#22222c", color: "#e2e2e8", border: "1px solid #2e2e3a" } }} />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
