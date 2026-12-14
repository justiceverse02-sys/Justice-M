import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Building2, Loader2 } from "lucide-react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/ui/sonner";
import { Page, PageHeader, Chips, Card, Tag, Empty, Sheet, inputCls, primaryBtn } from "@/components/AppUI";

const TYPES = [
  { key: "all", label: "All" },
  { key: "internship", label: "Internships" },
  { key: "clerkship", label: "Clerkships" },
  { key: "associate", label: "Associate" },
  { key: "government", label: "Government" },
  { key: "judiciary", label: "Judiciary" },
  { key: "exam", label: "Exams" },
];

export default function Careers() {
  const [vacancies, setVacancies] = useState([]);
  const [type, setType] = useState("all");
  const [applyTo, setApplyTo] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", resume_url: "", cover_note: "" });
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const params = type === "all" ? "" : `?type=${type}`;
    api.get(`/vacancies${params}`).then(({ data }) => setVacancies(data)).catch(() => {});
  }, [type]);

  const openApply = (v) => {
    if (!user) {
      toast.error("Sign in to apply.");
      navigate("/login");
      return;
    }
    setForm({ name: user.name || "", email: user.email || "", resume_url: "", cover_note: "" });
    setApplyTo(v);
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      await api.post("/applications", { vacancy_id: applyTo.id, ...form });
      toast.success("Application submitted successfully.");
      setApplyTo(null);
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail) || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Page data-testid="careers-page">
      <PageHeader title="Careers" subtitle="Internships, clerkships, associate roles, government vacancies and exams." />

      <Chips items={TYPES} value={type} onChange={setType} testPrefix="career-filter" />

      <div className="mt-5 space-y-3">
        {vacancies.length === 0 && <Empty>No openings in this category right now.</Empty>}
        {vacancies.map((v) => (
          <Card key={v.id} className="p-4" data-testid="vacancy-card">
            <div className="flex items-center gap-1.5 text-[13px] text-[var(--jv-muted)] flex-wrap">
              <Building2 className="w-3.5 h-3.5" /> {v.organization}
              <span>·</span>
              <MapPin className="w-3.5 h-3.5" /> {v.location}
            </div>
            <h3 className="text-[16px] font-semibold leading-snug mt-2">{v.title}</h3>
            <p className="text-[14px] text-[#BDB9AF] leading-relaxed mt-1.5">{v.description}</p>
            {(v.tags || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {v.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </div>
            )}
            <div className="flex items-center justify-between gap-3 mt-4">
              <span className="text-[14px] text-[#E2C66A]">{v.stipend || "As per norms"}</span>
              <button onClick={() => openApply(v)} data-testid="quick-apply-btn" className={`${primaryBtn} h-9 px-4`}>
                Apply
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Sheet open={!!applyTo} onClose={() => setApplyTo(null)} title={applyTo ? `Apply: ${applyTo.title}` : ""} testId="apply-modal">
        <div className="space-y-3 pt-1">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="apply-name" placeholder="Full name" className={inputCls} />
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="apply-email" placeholder="Email" className={inputCls} />
          <input value={form.resume_url} onChange={(e) => setForm({ ...form, resume_url: e.target.value })} data-testid="apply-resume" placeholder="Resume link (optional)" className={inputCls} />
          <textarea value={form.cover_note} onChange={(e) => setForm({ ...form, cover_note: e.target.value })} data-testid="apply-note" rows={3} placeholder="Cover note (optional)" className={`${inputCls} resize-none`} />
          <button onClick={submit} disabled={submitting || !form.name || !form.email} data-testid="submit-application-btn" className={`${primaryBtn} w-full h-11`}>
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />} Submit application
          </button>
        </div>
      </Sheet>
    </Page>
  );
}
