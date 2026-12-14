import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthCallback } from "@/components/AuthCallback";
import { AppAuthHandoff } from "@/components/AppAuthHandoff";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppShell } from "@/components/AppShell";

import Home from "@/pages/Home";
import JusticeBot from "@/pages/JusticeBot";
import CounselAI from "@/pages/CounselAI";
import Translate from "@/pages/Translate";
import LegalDatabase from "@/pages/LegalDatabase";
import KnowledgeHub from "@/pages/KnowledgeHub";
import Careers from "@/pages/Careers";
import Pricing from "@/pages/Pricing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import AdminDashboard from "@/pages/AdminDashboard";

const Layout = ({ children, hideChrome = false }) => (
  <div className="App min-h-screen grain">
    {!hideChrome && <Navbar />}
    <main className={hideChrome ? "" : "pt-20"}>{children}</main>
    {!hideChrome && <Footer />}
  </div>
);

// Inside the Android/iOS app wrapper (Median adds "median" to the user agent)
// we open straight into the chat, like a native assistant app.
const IS_NATIVE_APP = typeof navigator !== "undefined" && /median/i.test(navigator.userAgent);

function AppRouter() {
  const location = useLocation();
  if (location.pathname === "/app-auth") {
    return <AppAuthHandoff />;
  }
  if (location.hash?.includes("session_id=")) {
    return <AuthCallback />;
  }
  const chatKey = `${location.search}|${location.state?.fresh || ""}`;
  return (
    <Routes>
      <Route path="/" element={IS_NATIVE_APP ? <Navigate to="/justicebot" replace /> : <Layout><Home /></Layout>} />
      <Route path="/home" element={<Layout><Home /></Layout>} />
      <Route path="/justicebot" element={<AppShell scroll={false}><JusticeBot key={chatKey} /></AppShell>} />
      <Route path="/counsel" element={<AppShell><CounselAI /></AppShell>} />
      <Route path="/translate" element={<AppShell><Translate /></AppShell>} />
      <Route path="/cases" element={<AppShell><LegalDatabase /></AppShell>} />
      <Route path="/database" element={<AppShell><LegalDatabase /></AppShell>} />
      <Route path="/knowledge-hub" element={<AppShell><KnowledgeHub /></AppShell>} />
      <Route path="/careers" element={<AppShell><Careers /></AppShell>} />
      <Route path="/pricing" element={<AppShell><Pricing /></AppShell>} />
      <Route path="/login" element={<AppShell><Login /></AppShell>} />
      <Route path="/register" element={<AppShell><Register /></AppShell>} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppShell><Dashboard /></AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AppShell><AdminDashboard /></AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
        <Toaster position="top-center" theme="dark" />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
