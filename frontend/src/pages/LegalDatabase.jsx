import { useState, useEffect, useCallback } from "react";
import { Search, FileText, Scale, Loader2, BookMarked } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/ui/sonner";
import { Page, PageHeader, Chips, Card, Tag, Empty, inputCls } from "@/components/AppUI";

const FILTERS = ["All", "Supreme Court", "High Court", "Statutes", "Corporate"];

export default function LegalDatabase() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category !== "All") params.set("category", category);
      const { data } = await api.get(`/legal?${params.toString()}`);
      setItems(data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [q, category]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const save = async (item) => {
    if (!user) {
      toast.error("Sign in to save judgments to your library.");
      return;
    }
    try {
      await api.post("/saved", { item_type: "judgment", item_id: item.id, title: item.title });
      toast.success("Saved to your library.");
    } catch {
      toast.error("Could not save.");
    }
  };

  return (
    <Page data-testid="legal-database-page">
      <PageHeader title="Cases & Interpretation" subtitle="Search judgments, statutes and regulations indexed from 1947 onwards." />

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--jv-muted)]" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          data-testid="db-search-input"
          placeholder="Search cases, acts or orders"
          className={`${inputCls} pl-11`}
        />
      </div>

      <div className="mt-3" data-testid="db-filters">
        <Chips items={FILTERS} value={category} onChange={setCategory} />
      </div>

      <div className="mt-5 space-y-3">
        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--jv-muted)]" />
          </div>
        ) : items.length === 0 ? (
          <Empty>No documents found.</Empty>
        ) : (
          items.map((d) => (
            <Card key={d.id} className="p-4" data-testid="legal-result-card">
              <div className="flex items-center gap-2 flex-wrap text-[12.5px] text-[var(--jv-muted)]">
                <Tag>{d.category}</Tag>
                {d.citation && <Tag gold>{d.citation}</Tag>}
                {d.date && <span>{d.date}</span>}
              </div>
              <h3 className="text-[16px] font-semibold leading-snug mt-2.5 flex items-start gap-2">
                {d.doc_type === "statute" ? (
                  <Scale className="w-4 h-4 text-[var(--jv-muted)] mt-1 shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-[var(--jv-muted)] mt-1 shrink-0" />
                )}
                {d.title}
              </h3>
              <p className="text-[14px] text-[#BDB9AF] leading-relaxed mt-1.5">{d.summary}</p>
              <div className="flex items-center justify-between gap-3 mt-3">
                <span className="text-[12.5px] text-[var(--jv-muted)] truncate">{d.source}</span>
                <button
                  onClick={() => save(d)}
                  data-testid="save-judgment-btn"
                  className="shrink-0 h-8 px-3 rounded-full flex items-center gap-1.5 text-[13px] text-[var(--jv-text)] hover:bg-white/5"
                >
                  <BookMarked className="w-4 h-4" /> Save
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </Page>
  );
}
