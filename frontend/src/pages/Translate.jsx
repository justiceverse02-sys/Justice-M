import { useState, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpDown, Copy, Check, Download, Loader2, Languages, ChevronDown } from "lucide-react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/ui/sonner";
import { Mark } from "@/components/AppShell";
import { LANGS } from "@/pages/JusticeBot";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";

const MAX = 20000;

function LangSelect({ value, onChange, allowAuto = false, testId }) {
  const options = allowAuto ? [{ code: "auto", label: "Detect language", short: "Detect" }, ...LANGS] : LANGS;
  const current = options.find((l) => l.code === value) || options[0];
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        data-testid={testId}
        className="h-10 flex-1 min-w-0 justify-between gap-1 rounded-full border border-[var(--jv-line)] bg-[var(--jv-surface)] px-4 text-[14px] text-[var(--jv-text)] focus:ring-0 focus:ring-offset-0 [&>svg:last-child]:hidden"
      >
        <span className="truncate">{current.code === "auto" ? current.label : current.label.split(" · ").pop()}</span>
        <ChevronDown className="w-4 h-4 text-[var(--jv-muted)] shrink-0" />
      </SelectTrigger>
      <SelectContent className="bg-[#2A2926] border-[var(--jv-line)] text-[var(--jv-text)] rounded-xl max-h-72">
        {options.map((l) => (
          <SelectItem key={l.code} value={l.code} className="text-sm rounded-lg focus:bg-white/10 focus:text-white">
            {l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function Translate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [source, setSource] = useState("auto");
  const [target, setTarget] = useState(() => {
    const saved = localStorage.getItem("jv_translate_to");
    return saved && saved !== "en" ? saved : "hi";
  });
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(Math.max(el.scrollHeight, 150), 360) + "px";
  }, [text]);

  const chooseTarget = (v) => {
    setTarget(v);
    localStorage.setItem("jv_translate_to", v);
  };

  const swap = () => {
    if (source === "auto") {
      setSource(target);
      chooseTarget(target === "en" ? "hi" : "en");
    } else {
      setSource(target);
      chooseTarget(source);
    }
    if (result) {
      setText(result);
      setResult("");
    }
  };

  const run = async () => {
    if (!user) {
      toast.error("Sign in to use translation.");
      navigate("/login");
      return;
    }
    const content = text.trim();
    if (!content) {
      toast.error("Paste or type the text to translate.");
      return;
    }
    setLoading(true);
    setResult("");
    try {
      const { data } = await api.post("/translate", {
        text: content,
        target_language: target,
        source_language: source,
      });
      setResult(data.translation);
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail) || e.message);
    } finally {
      setLoading(false);
    }
  };

  const targetName = (LANGS.find((l) => l.code === target)?.label || "").split(" · ").pop();

  const copy = () => {
    navigator.clipboard?.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    const name = `Translation (${targetName}).txt`;
    if (window.JVNative?.shareText) {
      window.JVNative.shareText(name, result);
      return;
    }
    const url = URL.createObjectURL(new Blob([result], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-10" data-testid="translate-page">
      <div className="flex items-center gap-3">
        <Mark className="w-10 h-10" />
        <div>
          <h1 className="font-serif text-[28px] leading-tight">Translate</h1>
          <p className="text-[14px] text-[var(--jv-muted)]">
            Legal text, judgments and drafts across 11 languages. Sections and citations stay exact.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2">
        <LangSelect value={source} onChange={setSource} allowAuto testId="translate-from" />
        <button
          onClick={swap}
          aria-label="Swap languages"
          data-testid="translate-swap"
          className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-[var(--jv-muted)] hover:bg-white/5 hover:text-white"
        >
          <ArrowUpDown className="w-4 h-4 sm:rotate-90" />
        </button>
        <LangSelect value={target} onChange={chooseTarget} testId="translate-to" />
      </div>

      <div className="mt-3 rounded-[24px] border border-[var(--jv-line)] bg-[var(--jv-surface)] focus-within:border-white/15 transition-colors">
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          data-testid="translate-input"
          placeholder="Paste a judgment, notice, agreement or any text…"
          className="block w-full bg-transparent resize-none outline-none text-[16px] leading-6 text-[var(--jv-text)] placeholder:text-[#7D7970] px-4 pt-4 pb-2"
        />
        <div className="flex items-center justify-between px-4 pb-3">
          <span className="text-[12px] text-[#7D7970]">
            {text.length.toLocaleString("en-IN")} / {MAX.toLocaleString("en-IN")}
          </span>
          <button
            onClick={run}
            disabled={loading || !text.trim()}
            data-testid="translate-btn"
            className="h-9 rounded-full bg-[#D4AF37] text-[#1E1D1B] disabled:opacity-50 px-4 text-[14px] font-semibold flex items-center gap-2 transition-opacity"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            {loading ? "Translating…" : "Translate"}
          </button>
        </div>
      </div>

      {(loading || result) && (
        <div className="mt-6 rounded-2xl border border-[var(--jv-line)] bg-[var(--jv-surface)] overflow-hidden jv-in" data-testid="translate-output">
          <div className="flex items-center justify-between px-4 h-12 border-b border-[var(--jv-line)]">
            <div className="flex items-center gap-2 text-[14px] font-medium">
              <Languages className="w-4 h-4 text-[var(--jv-muted)]" />
              {targetName}
            </div>
            {result && (
              <div className="flex items-center gap-1">
                <button onClick={copy} data-testid="translate-copy" title="Copy" className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--jv-muted)] hover:text-white hover:bg-white/5">
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
                <button onClick={download} data-testid="translate-download" title="Save or share" className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--jv-muted)] hover:text-white hover:bg-white/5">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          <div className="p-4 sm:p-5">
            {loading ? (
              <div className="flex items-center gap-3 text-[14px] text-[var(--jv-muted)] py-4">
                <Mark className="w-7 h-7 jv-thinking" /> Translating into {targetName}…
              </div>
            ) : (
              <div className="whitespace-pre-wrap text-[15.5px] leading-[1.75]" data-testid="translate-result">
                {result}
              </div>
            )}
          </div>
        </div>
      )}

      <p className="text-center text-[11.5px] text-[#7D7970] mt-6">
        AI translation can make mistakes. Check important documents with a qualified translator.
      </p>
    </div>
  );
}
