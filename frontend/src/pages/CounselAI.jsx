import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Copy, Download, Sparkles, FileText } from "lucide-react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Markdown } from "@/lib/markdown";
import { Mark } from "@/components/AppShell";
import { LanguagePill } from "@/pages/JusticeBot";
import { toast } from "@/components/ui/sonner";
import { Select, SelectContent, SelectGroup, SelectLabel, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const DRAFT_GROUPS = [
  { group: "Criminal", items: ["Bail Application", "Anticipatory Bail Application", "Discharge Application", "Revision Petition", "Criminal Appeal"] },
  { group: "Civil", items: ["Plaint", "Written Statement", "Injunction Application"] },
  { group: "Constitutional", items: ["Writ Petition", "Special Leave Petition (SLP)"] },
  { group: "Corporate", items: ["Non-Disclosure Agreement (NDA)", "Shareholder Agreement", "Employment Agreement"] },
];


export default function CounselAI() {
  const [draftType, setDraftType] = useState("Bail Application");
  const [language, setLanguage] = useState("en");
  const [details, setDetails] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const generate = async () => {
    if (!user) {
      toast.error("Sign in to use Counsel AI drafting.");
      navigate("/login");
      return;
    }
    if (!details.trim()) {
      toast.error("Add the matter details first.");
      return;
    }
    setLoading(true);
    setResult("");
    try {
      const { data } = await api.post("/draft", { draft_type: draftType, details, language });
      setResult(data.draft);
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail) || e.message);
    } finally {
      setLoading(false);
    }
  };

  const copy = () => { navigator.clipboard.writeText(result); toast.success("Copied to clipboard."); };
  const download = () => {
    // Inside the Android app, hand the draft to the share sheet (save to Files/Drive, WhatsApp, email…).
    if (window.JVNative?.shareText) {
      window.JVNative.shareText(`${draftType}.txt`, result);
      return;
    }
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${draftType.replace(/[^a-z0-9]/gi, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-10" data-testid="counsel-ai-page">
      <div className="flex items-center gap-3">
        <Mark className="w-10 h-10" />
        <div>
          <h1 className="font-serif text-[28px] leading-tight">Draft a legal document</h1>
          <p className="text-[14px] text-[var(--jv-muted)]">Applications, petitions, pleadings and agreements in seconds.</p>
        </div>
      </div>

      <div className="mt-6 space-y-5" data-testid="draft-composer">
        <div>
          <div className="text-[13px] text-[var(--jv-muted)] mb-2">Document type</div>
          <Select value={draftType} onValueChange={setDraftType}>
            <SelectTrigger className="h-12 rounded-2xl bg-[var(--jv-surface)] border-[var(--jv-line)] text-[15px] text-[var(--jv-text)] focus:ring-0 focus:ring-offset-0" data-testid="draft-type-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#2A2926] border-[var(--jv-line)] text-[var(--jv-text)] rounded-xl max-h-80">
              {DRAFT_GROUPS.map((g) => (
                <SelectGroup key={g.group}>
                  <SelectLabel className="text-[var(--jv-muted)] text-xs font-medium">{g.group}</SelectLabel>
                  {g.items.map((it) => (
                    <SelectItem key={it} value={it} className="text-sm rounded-lg focus:bg-white/10 focus:text-white">{it}</SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-[24px] border border-[var(--jv-line)] bg-[var(--jv-surface)] focus-within:border-white/15 transition-colors">
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            data-testid="draft-details"
            rows={6}
            placeholder="Describe the parties, facts, court and grounds. e.g. Anticipatory bail for accused in FIR No. 123/2026 u/s 420 BNS, Sessions Court Delhi…"
            className="block w-full bg-transparent resize-none outline-none text-[16px] leading-6 text-[var(--jv-text)] placeholder:text-[#7D7970] px-4 pt-4 pb-2"
          />
          <div className="flex items-center justify-between px-2.5 pb-2.5">
            <LanguagePill value={language} onChange={setLanguage} />
            <button
              onClick={generate}
              disabled={loading}
              data-testid="generate-draft-btn"
              className="h-9 rounded-full bg-[#D4AF37] text-[#1E1D1B] disabled:opacity-50 px-4 text-[14px] font-semibold flex items-center gap-2 transition-opacity"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? "Drafting…" : "Generate"}
            </button>
          </div>
        </div>
      </div>

      {(loading || result) && (
        <div className="mt-8 rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface)] overflow-hidden jv-in" data-testid="draft-output">
          <div className="flex items-center justify-between px-4 h-12 border-b border-[var(--jv-line)]">
            <div className="flex items-center gap-2 text-[14px] font-medium min-w-0">
              <FileText className="w-4 h-4 text-[var(--jv-muted)] shrink-0" />
              <span className="truncate">{draftType}</span>
            </div>
            {result && (
              <div className="flex items-center gap-1">
                <button onClick={copy} data-testid="copy-draft-btn" className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--jv-muted)] hover:text-white hover:bg-white/5" title="Copy"><Copy className="w-4 h-4" /></button>
                <button onClick={download} data-testid="download-draft-btn" className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--jv-muted)] hover:text-white hover:bg-white/5" title="Download"><Download className="w-4 h-4" /></button>
              </div>
            )}
          </div>
          <div className="p-4 sm:p-5">
            {loading ? (
              <div className="flex items-center gap-3 text-[14px] text-[var(--jv-muted)] py-6">
                <Mark className="w-7 h-7 jv-thinking" /> Composing your {draftType.toLowerCase()}…
              </div>
            ) : (
              <div data-testid="draft-text"><Markdown text={result} /></div>
            )}
          </div>
        </div>
      )}

      <p className="text-center text-[11.5px] text-[#7D7970] mt-6" data-testid="legal-disclaimer">
        AI can make mistakes. For research only, not legal advice.
      </p>
    </div>
  );
}
