import { useState, useEffect } from "react";
import { ChevronRight } from "lucide-react";
import api from "@/lib/api";
import { Markdown } from "@/lib/markdown";
import { Page, PageHeader, Chips, Card, Tag, Empty, Sheet } from "@/components/AppUI";

export default function KnowledgeHub() {
  const [articles, setArticles] = useState([]);
  const [news, setNews] = useState([]);
  const [active, setActive] = useState(null);
  const [newsFilter, setNewsFilter] = useState("All");

  useEffect(() => {
    api.get("/articles").then(({ data }) => setArticles(data)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = newsFilter === "All" ? "" : `?category=${encodeURIComponent(newsFilter)}`;
    api.get(`/news${params}`).then(({ data }) => setNews(data)).catch(() => {});
  }, [newsFilter]);

  const NEWS_FILTERS = ["All", "Supreme Court", "High Court", "Statutes", "Corporate"];
  const [tab, setTab] = useState("articles");

  return (
    <Page data-testid="knowledge-hub-page">
      <PageHeader title="Knowledge Hub" subtitle="Legal analysis, explainers and the daily news digest." />

      <div className="inline-flex p-1 rounded-full bg-[var(--jv-surface)] border border-[var(--jv-line)] mb-4">
        {[
          { key: "articles", label: "Articles" },
          { key: "news", label: "News" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            data-testid={`hub-tab-${t.key}`}
            className={`h-8 px-4 rounded-full text-[14px] transition-colors ${
              tab === t.key ? "bg-[var(--jv-surface-2)] text-white font-medium" : "text-[var(--jv-muted)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "articles" ? (
        <div className="space-y-3">
          {articles.length === 0 && <Empty>No articles yet.</Empty>}
          {articles.map((a) => (
            <Card
              as="button"
              key={a.id}
              onClick={() => setActive(a)}
              className="w-full text-left p-4 hover:bg-[var(--jv-surface-2)] transition-colors"
              data-testid="article-card"
            >
              <div className="flex items-center justify-between text-[12.5px] text-[var(--jv-muted)]">
                <Tag gold>{a.category}</Tag>
                <span>{a.read_time}</span>
              </div>
              <h3 className="font-serif text-[22px] leading-snug mt-2.5">{a.title}</h3>
              <p className="text-[14px] text-[#BDB9AF] leading-relaxed mt-1.5 line-clamp-3">{a.excerpt}</p>
              <div className="flex items-center justify-between mt-3 text-[13px]">
                <span className="text-[var(--jv-muted)]">{a.author}</span>
                <span className="flex items-center gap-1 text-[var(--jv-text)]" data-testid="read-paper-btn">
                  Read <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <>
          <Chips items={NEWS_FILTERS} value={newsFilter} onChange={setNewsFilter} testPrefix="news-filter" />
          <div className="mt-4 space-y-3">
            {news.length === 0 && <Empty>No news in this category.</Empty>}
            {news.map((n) => (
              <Card key={n.id} className="p-4" data-testid="news-card">
                <div className="flex items-center gap-2 text-[12.5px] text-[var(--jv-muted)]">
                  <Tag>{n.category}</Tag>
                  <span>{n.date}</span>
                </div>
                <h3 className="text-[16px] font-semibold leading-snug mt-2.5">{n.title}</h3>
                <p className="text-[14px] text-[#BDB9AF] leading-relaxed mt-1.5">{n.summary}</p>
                {n.source && <div className="text-[12.5px] text-[var(--jv-muted)] mt-3">{n.source}</div>}
              </Card>
            ))}
          </div>
        </>
      )}

      <Sheet open={!!active} onClose={() => setActive(null)} title={active?.title} testId="article-modal">
        {active && (
          <>
            <div className="flex items-center gap-2 text-[13px] text-[var(--jv-muted)]">
              <Tag gold>{active.category}</Tag>
              <span>
                {active.author} · {active.read_time}
              </span>
            </div>
            <Markdown className="mt-4" text={active.content || active.excerpt} />
          </>
        )}
      </Sheet>
    </Page>
  );
}
