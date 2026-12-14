import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BookMarked, Briefcase, MessageSquare, Crown, Trash2, ChevronRight } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/ui/sonner";
import { Page, Card, Tag, SectionTitle, primaryBtn } from "@/components/AppUI";

export default function Dashboard() {
  const { user } = useAuth();
  const [saved, setSaved] = useState([]);
  const [apps, setApps] = useState([]);
  const [sessions, setSessions] = useState([]);

  const loadSaved = () => api.get("/saved").then(({ data }) => setSaved(data)).catch(() => {});

  useEffect(() => {
    loadSaved();
    api.get("/my/applications").then(({ data }) => setApps(data)).catch(() => {});
    api.get("/chat/sessions").then(({ data }) => setSessions(data)).catch(() => {});
  }, []);

  const removeSaved = async (id) => {
    try {
      await api.delete(`/saved/${id}`);
      setSaved((s) => s.filter((x) => x.id !== id));
      toast.success("Removed.");
    } catch {
      toast.error("Failed.");
    }
  };

  const planLabel = { free: "Free", student: "Student", advocate: "Advocate", lawfirm: "Law Firm" };

  const Row = ({ children, ...rest }) => (
    <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-[var(--jv-line)] first:border-t-0" {...rest}>
      {children}
    </div>
  );

  return (
    <Page data-testid="dashboard-page">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[var(--jv-text)] text-[#1E1D1B] flex items-center justify-center text-xl font-semibold shrink-0">
          {user?.name?.[0]?.toUpperCase() || "U"}
        </div>
        <div className="min-w-0">
          <h1 className="font-serif text-[28px] leading-tight truncate">{user?.name}</h1>
          <p className="text-[14px] text-[var(--jv-muted)] truncate">{user?.email}</p>
        </div>
      </div>

      <Card className="mt-5 p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Crown className="w-5 h-5 text-[#D4AF37]" />
          <div>
            <div className="text-[15px] font-medium">{planLabel[user?.plan] || "Free"} plan</div>
            <div className="text-[13px] text-[var(--jv-muted)]">
              {user?.plan === "free" || !user?.plan ? "Upgrade for unlimited research and drafting" : "Thank you for subscribing"}
            </div>
          </div>
        </div>
        {(user?.plan === "free" || !user?.plan) && (
          <Link to="/pricing" data-testid="upgrade-link" className={`${primaryBtn} h-9 px-4 shrink-0`}>
            Upgrade
          </Link>
        )}
      </Card>

      <SectionTitle icon={MessageSquare}>Recent chats</SectionTitle>
      <Card>
        {sessions.length === 0 ? (
          <Row><span className="text-[14px] text-[var(--jv-muted)]">No conversations yet.</span></Row>
        ) : (
          sessions.slice(0, 8).map((s) => (
            <Link
              key={s.session_id}
              to={`/justicebot?c=${encodeURIComponent(s.session_id)}`}
              className="flex items-center justify-between gap-3 px-4 py-3 border-t border-[var(--jv-line)] first:border-t-0 hover:bg-white/[0.03]"
              data-testid="chat-session-item"
            >
              <span className="text-[14.5px] truncate">{s.title}</span>
              <ChevronRight className="w-4 h-4 text-[var(--jv-muted)] shrink-0" />
            </Link>
          ))
        )}
      </Card>

      <SectionTitle icon={BookMarked}>Saved library</SectionTitle>
      <Card>
        {saved.length === 0 ? (
          <Row><span className="text-[14px] text-[var(--jv-muted)]">Nothing saved yet. Save cases from Cases &amp; Interpretation.</span></Row>
        ) : (
          saved.map((s) => (
            <Row key={s.id} data-testid="saved-item">
              <span className="text-[14.5px] truncate">{s.title}</span>
              <button
                onClick={() => removeSaved(s.id)}
                aria-label="Remove"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--jv-muted)] hover:text-red-300 hover:bg-white/5 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </Row>
          ))
        )}
      </Card>

      <SectionTitle icon={Briefcase}>My applications</SectionTitle>
      <Card>
        {apps.length === 0 ? (
          <Row><span className="text-[14px] text-[var(--jv-muted)]">No applications yet.</span></Row>
        ) : (
          apps.map((a) => (
            <Row key={a.id} data-testid="application-item">
              <span className="text-[14.5px] truncate">{a.vacancy_title}</span>
              <Tag gold>{a.status}</Tag>
            </Row>
          ))
        )}
      </Card>
    </Page>
  );
}
