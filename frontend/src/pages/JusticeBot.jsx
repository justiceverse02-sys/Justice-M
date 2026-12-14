import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUp, Globe, Copy, Check, ChevronDown } from "lucide-react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Markdown } from "@/lib/markdown";
import { Mark, SESSIONS_CHANGED } from "@/components/AppShell";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";

export const LANGS = [
  { code: "en", label: "English", short: "English" },
  { code: "hi", label: "हिन्दी · Hindi", short: "हिन्दी" },
  { code: "gu", label: "ગુજરાતી · Gujarati", short: "ગુજરાતી" },
  { code: "mr", label: "मराठी · Marathi", short: "मराठी" },
  { code: "ta", label: "தமிழ் · Tamil", short: "தமிழ்" },
  { code: "te", label: "తెలుగు · Telugu", short: "తెలుగు" },
  { code: "bn", label: "বাংলা · Bengali", short: "বাংলা" },
  { code: "kn", label: "ಕನ್ನಡ · Kannada", short: "ಕನ್ನಡ" },
  { code: "pa", label: "ਪੰਜਾਬੀ · Punjabi", short: "ਪੰਜਾਬੀ" },
  { code: "ml", label: "മലയാളം · Malayalam", short: "മലയാളം" },
  { code: "ur", label: "اردو · Urdu", short: "اردو" },
];

const SUGGESTIONS = [
  { title: "Explain Section 313 CrPC", prompt: "Explain Section 313 CrPC" },
  { title: "Section 223 BNSS", prompt: "Explain Section 223 BNSS" },
  { title: "Anticipatory bail", prompt: "Summarise the law on anticipatory bail" },
  { title: "Electronic evidence", prompt: "What is the rule on electronic evidence under Section 65B?" },
];

const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return "Working late";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

export function LanguagePill({ value, onChange }) {
  const current = LANGS.find((l) => l.code === value) || LANGS[0];
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className="h-8 w-auto gap-1.5 rounded-full border border-[var(--jv-line)] bg-transparent px-3 text-[13px] text-[#CFCBC2] focus:ring-0 focus:ring-offset-0 [&>svg:last-child]:hidden"
        data-testid="language-trigger"
        aria-label="Answer language"
      >
        <Globe className="w-3.5 h-3.5 text-[var(--jv-muted)]" />
        <span>{current.short}</span>
        <ChevronDown className="w-3.5 h-3.5 text-[var(--jv-muted)]" />
      </SelectTrigger>
      <SelectContent className="bg-[#2A2926] border-[var(--jv-line)] text-[var(--jv-text)] rounded-xl max-h-72">
        {LANGS.map((l) => (
          <SelectItem
            key={l.code}
            value={l.code}
            data-testid={`lang-${l.code}`}
            className="text-sm rounded-lg focus:bg-white/10 focus:text-white"
          >
            {l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function CopyButton({ text }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--jv-muted)] hover:text-white hover:bg-white/5"
      aria-label="Copy answer"
      title="Copy"
    >
      {done ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

export default function JusticeBot() {
  const { user } = useAuth();
  const location = useLocation();
  const openSession = new URLSearchParams(location.search).get("c");

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState(() => localStorage.getItem("jv_lang") || "en");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(openSession);
  const [loadingHistory, setLoadingHistory] = useState(!!openSession);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => localStorage.setItem("jv_lang", language), [language]);

  // Load a past conversation picked from the sidebar
  useEffect(() => {
    if (!openSession) return;
    let alive = true;
    setLoadingHistory(true);
    api
      .get(`/chat/${encodeURIComponent(openSession)}/messages`)
      .then(({ data }) => alive && setMessages((data || []).map((m) => ({ role: m.role, content: m.content }))))
      .catch(() => alive && setMessages([]))
      .finally(() => alive && setLoadingHistory(false));
    return () => {
      alive = false;
    };
  }, [openSession]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  // Auto-grow composer
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(el.scrollHeight, 180) + "px";
  }, [input]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content }]);
    setLoading(true);
    try {
      const { data } = await api.post("/chat", { message: content, session_id: sessionId, language });
      const isNew = !sessionId;
      setSessionId(data.session_id);
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      if (isNew) window.dispatchEvent(new Event(SESSIONS_CHANGED));
    } catch (e) {
      const status = e.response?.status;
      const msg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
      setMessages((m) => [...m, { role: "assistant", content: msg, error: true, needsAuth: status === 402 || status === 401 }]);
    } finally {
      setLoading(false);
    }
  };

  const empty = messages.length === 0 && !loadingHistory;
  const firstName = user?.name?.split(" ")[0];

  return (
    <div className="h-full flex flex-col" data-testid="justicebot-page">
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto thin-scroll" data-testid="chat-messages">
        {empty ? (
          <div className="h-full flex flex-col items-center justify-center px-6 text-center jv-in">
            <Mark className="w-12 h-12 mb-5" />
            <h1 className="font-serif text-[34px] sm:text-[40px] leading-tight text-[var(--jv-text)]">
              {greeting()}
              {firstName ? `, ${firstName}` : ""}
            </h1>
            <p className="mt-2 text-[15px] text-[var(--jv-muted)]">How can I help with your legal research today?</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-6 space-y-7">
            {loadingHistory && (
              <div className="flex justify-center py-10">
                <Mark className="w-8 h-8 jv-thinking" />
              </div>
            )}
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end jv-in" data-testid="msg-user">
                  <div className="max-w-[85%] rounded-[20px] rounded-br-md bg-[var(--jv-surface-2)] px-4 py-2.5 text-[15.5px] leading-relaxed whitespace-pre-wrap break-words">
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={i} className="jv-in" data-testid="msg-assistant">
                  <div className="flex items-start gap-3">
                    <Mark className="w-7 h-7 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      {m.error ? (
                        <div className="text-[15px] text-[#E8A598] leading-relaxed">
                          {m.content}
                          {m.needsAuth && !user && (
                            <div className="mt-3">
                              <Link
                                to="/login"
                                className="inline-flex items-center rounded-full bg-[var(--jv-text)] text-[#1E1D1B] px-4 py-2 text-sm font-medium"
                              >
                                Sign in to continue
                              </Link>
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          <Markdown text={m.content} />
                          <div className="mt-1.5 -ml-1.5 flex items-center">
                            <CopyButton text={m.content} />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )
            )}
            {loading && (
              <div className="flex items-center gap-3" data-testid="chat-thinking">
                <Mark className="w-7 h-7 jv-thinking" />
                <span className="text-[14px] text-[var(--jv-muted)]">Researching…</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 bg-[var(--jv-bg)] px-3 sm:px-6 safe-bottom">
        <div className="max-w-3xl mx-auto">
          {empty && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.title}
                  onClick={() => send(s.prompt)}
                  data-testid="suggestion-chip"
                  className="shrink-0 rounded-xl border border-[var(--jv-line)] bg-[var(--jv-surface)] hover:bg-[var(--jv-surface-2)] px-3.5 py-2 text-[13.5px] text-[#D6D2C8] transition-colors"
                >
                  {s.title}
                </button>
              ))}
            </div>
          )}

          <div className="rounded-[24px] border border-[var(--jv-line)] bg-[var(--jv-surface)] shadow-[0_2px_12px_rgba(0,0,0,0.25)] focus-within:border-white/15 transition-colors">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(min-width: 1024px)").matches) {
                  e.preventDefault();
                  send();
                }
              }}
              data-testid="chat-input"
              rows={1}
              placeholder="Ask about any law, case or section…"
              className="block w-full bg-transparent resize-none outline-none text-[16px] leading-6 text-[var(--jv-text)] placeholder:text-[#7D7970] px-4 pt-3.5 pb-1"
            />
            <div className="flex items-center justify-between px-2.5 pb-2.5 pt-1">
              <LanguagePill value={language} onChange={setLanguage} />
              <button
                onClick={() => send()}
                disabled={loading || !input.trim()}
                data-testid="chat-send-btn"
                aria-label="Send"
                className="w-9 h-9 rounded-full bg-[#D4AF37] text-[#1E1D1B] disabled:bg-white/10 disabled:text-[#7D7970] flex items-center justify-center transition-colors"
              >
                <ArrowUp className="w-[18px] h-[18px]" strokeWidth={2.4} />
              </button>
            </div>
          </div>
          <p className="text-center text-[11.5px] text-[#7D7970] pt-2" data-testid="legal-disclaimer">
            AI can make mistakes. For research only, not legal advice.
          </p>
        </div>
      </div>
    </div>
  );
}
