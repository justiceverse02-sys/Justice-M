import { useEffect, useState, useCallback } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  SquarePen,
  MessageCircle,
  Gavel,
  Scale,
  BookOpen,
  Briefcase,
  Crown,
  Shield,
  LogOut,
  ChevronRight,
  X,
  Languages,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";

export const SESSIONS_CHANGED = "jv:sessions-changed";

const TOOLS = [
  { to: "/justicebot", label: "Chats", icon: MessageCircle },
  { to: "/counsel", label: "Counsel AI", icon: Gavel },
  { to: "/translate", label: "Translate", icon: Languages },
  { to: "/cases", label: "Cases & Interpretation", icon: Scale },
  { to: "/knowledge-hub", label: "Knowledge Hub", icon: BookOpen },
  { to: "/careers", label: "Careers", icon: Briefcase },
  { to: "/pricing", label: "Subscription", icon: Crown },
];

const TITLES = {
  "/justicebot": "JusticeVerse AI",
  "/counsel": "Counsel AI",
  "/translate": "Translate",
  "/cases": "Cases",
  "/database": "Cases",
  "/knowledge-hub": "Knowledge Hub",
  "/careers": "Careers",
  "/pricing": "Subscription",
  "/dashboard": "My workspace",
  "/admin": "Owner",
  "/login": "Sign in",
  "/register": "Create account",
};

export const Mark = ({ className = "w-7 h-7" }) => (
  <div
    className={`${className} rounded-full bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]/40 flex items-center justify-center shrink-0`}
    aria-hidden
  >
    <Scale className="w-[55%] h-[55%] text-[#D4AF37]" strokeWidth={1.8} />
  </div>
);

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "U";

function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sessions, setSessions] = useState([]);
  const activeSession = new URLSearchParams(location.search).get("c");

  const loadSessions = useCallback(async () => {
    if (!user) return setSessions([]);
    try {
      const { data } = await api.get("/chat/sessions");
      setSessions(Array.isArray(data) ? data : []);
    } catch {
      setSessions([]);
    }
  }, [user]);

  useEffect(() => {
    loadSessions();
    window.addEventListener(SESSIONS_CHANGED, loadSessions);
    return () => window.removeEventListener(SESSIONS_CHANGED, loadSessions);
  }, [loadSessions]);

  const newChat = () => {
    navigate("/justicebot", { state: { fresh: Date.now() } });
    onClose?.();
  };

  const handleLogout = async () => {
    await logout();
    onClose?.();
    navigate("/justicebot");
  };

  return (
    <div className="h-full flex flex-col bg-[#1A1917] text-[var(--jv-text)] safe-top" data-testid="app-sidebar">
      <div className="flex items-center justify-between px-4 h-14 shrink-0">
        <Link to="/" onClick={onClose} className="flex items-center gap-2.5" data-testid="sidebar-home">
          <Mark className="w-7 h-7" />
          <span className="font-serif text-[22px] leading-none tracking-wide">JusticeVerse</span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden w-9 h-9 -mr-2 rounded-full flex items-center justify-center text-[var(--jv-muted)] hover:bg-white/5"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="px-3 pt-1">
        <button
          onClick={newChat}
          data-testid="sidebar-new-chat"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] font-medium text-[#D4AF37] hover:bg-white/5 transition-colors"
        >
          <span className="w-7 h-7 rounded-full bg-[#D4AF37] text-[#1E1D1B] flex items-center justify-center">
            <SquarePen className="w-3.5 h-3.5" strokeWidth={2.4} />
          </span>
          New chat
        </button>
      </div>

      <nav className="px-3 mt-2 space-y-0.5">
        {TOOLS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            data-testid={`sidebar-link-${to.slice(1)}`}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] transition-colors ${
                isActive && !activeSession ? "bg-white/[0.07] text-white" : "text-[#D6D2C8] hover:bg-white/5"
              }`
            }
          >
            <Icon className="w-[18px] h-[18px] text-[var(--jv-muted)]" strokeWidth={1.8} />
            {label}
          </NavLink>
        ))}
        {user?.role === "admin" && (
          <NavLink
            to="/admin"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] transition-colors ${
                isActive ? "bg-white/[0.07] text-white" : "text-[#D6D2C8] hover:bg-white/5"
              }`
            }
          >
            <Shield className="w-[18px] h-[18px] text-[var(--jv-muted)]" strokeWidth={1.8} />
            Owner dashboard
          </NavLink>
        )}
      </nav>

      <div className="flex-1 overflow-y-auto thin-scroll px-3 mt-5 pb-3">
        {user && sessions.length > 0 && (
          <>
            <div className="px-3 pb-1.5 text-xs font-medium text-[var(--jv-muted)]">Recents</div>
            <div className="space-y-0.5" data-testid="sidebar-recents">
              {sessions.map((s) => (
                <Link
                  key={s.session_id}
                  to={`/justicebot?c=${encodeURIComponent(s.session_id)}`}
                  onClick={onClose}
                  className={`block px-3 py-2 rounded-xl text-[14px] truncate transition-colors ${
                    activeSession === s.session_id ? "bg-white/[0.07] text-white" : "text-[#CFCBC2] hover:bg-white/5"
                  }`}
                  title={s.title}
                >
                  {s.title || "Untitled chat"}
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="border-t border-[var(--jv-line)] p-3 safe-bottom shrink-0">
        {user ? (
          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              onClick={onClose}
              data-testid="sidebar-account"
              className="flex-1 min-w-0 flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/5"
            >
              <span className="w-8 h-8 rounded-full bg-[#EEEBE3] text-[#1E1D1B] text-xs font-semibold flex items-center justify-center shrink-0">
                {initials(user.name)}
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] truncate">{user.name || user.email}</span>
                <span className="block text-xs text-[var(--jv-muted)]">{(user.plan || "free").replace(/^./, (c) => c.toUpperCase())} plan</span>
              </span>
            </Link>
            <button
              onClick={handleLogout}
              data-testid="sidebar-logout"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--jv-muted)] hover:bg-white/5 hover:text-white"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            onClick={onClose}
            data-testid="sidebar-signin"
            className="flex items-center justify-between px-3 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] transition-colors"
          >
            <span>
              <span className="block text-[14px] font-medium">Sign in</span>
              <span className="block text-xs text-[var(--jv-muted)]">Unlimited chats and saved history</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[var(--jv-muted)]" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function AppShell({ children, scroll = true }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const title = TITLES[location.pathname] || "JusticeVerse";

  useEffect(() => setOpen(false), [location.pathname, location.search]);

  // The hosting badge (index.html) floats over the chat composer; hide it inside the app.
  useEffect(() => {
    const badge = document.getElementById("emergent-badge");
    if (!badge) return;
    badge.style.setProperty("display", "none", "important");
    return () => badge.style.setProperty("display", "inline-flex", "important");
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [open]);

  return (
    <div className="app-height flex bg-[var(--jv-bg)] text-[var(--jv-text)] overflow-hidden" data-testid="app-shell">
      {/* Persistent sidebar on large screens */}
      <aside className="hidden lg:block w-[280px] shrink-0 border-r border-[var(--jv-line)]">
        <Sidebar />
      </aside>

      {/* Slide-over drawer on phones / tablets */}
      <div
        className={`lg:hidden fixed inset-0 z-[70] transition-opacity duration-200 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!open}
      >
        <div className="absolute inset-0 bg-black/55" onClick={() => setOpen(false)} />
        <div
          className={`absolute inset-y-0 left-0 w-[84%] max-w-[320px] shadow-2xl transition-transform duration-250 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Sidebar onClose={() => setOpen(false)} />
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="safe-top shrink-0 bg-[var(--jv-bg)] z-40" data-testid="app-topbar">
          <div className="h-14 flex items-center justify-between px-2 sm:px-3">
            <button
              onClick={() => setOpen(true)}
              className="lg:invisible w-10 h-10 rounded-full flex items-center justify-center text-[var(--jv-text)] hover:bg-white/5"
              aria-label="Open menu"
              data-testid="topbar-menu"
            >
              <Menu className="w-[22px] h-[22px]" strokeWidth={1.8} />
            </button>
            <div className="text-[16px] font-medium truncate px-2" data-testid="topbar-title">
              {title}
            </div>
            <button
              onClick={() => navigate("/justicebot", { state: { fresh: Date.now() } })}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--jv-text)] hover:bg-white/5"
              aria-label="New chat"
              data-testid="topbar-new-chat"
            >
              <SquarePen className="w-[20px] h-[20px]" strokeWidth={1.8} />
            </button>
          </div>
        </header>

        <main className={`flex-1 min-h-0 ${scroll ? "overflow-y-auto thin-scroll" : "flex flex-col"}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
