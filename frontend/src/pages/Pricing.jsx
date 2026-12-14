import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/components/ui/sonner";
import { Page, PageHeader, Card, Tag, primaryBtn, secondaryBtn } from "@/components/AppUI";

const ORDER = ["free", "student", "advocate", "lawfirm"];

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function Pricing() {
  const [plans, setPlans] = useState({});
  const [busy, setBusy] = useState(null);
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/plans").then(({ data }) => setPlans(data.plans)).catch(() => {});
  }, []);

  const subscribe = async (planKey) => {
    if (planKey === "free") {
      navigate(user ? "/dashboard" : "/register");
      return;
    }
    if (!user) {
      toast.error("Sign in to subscribe.");
      navigate("/login");
      return;
    }
    setBusy(planKey);
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Could not load payment gateway.");
      const { data } = await api.post("/payments/create-order", { plan: planKey });
      const rzp = new window.Razorpay({
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        name: "JusticeVerse",
        description: `${data.plan_name} Plan — Monthly`,
        order_id: data.order_id,
        prefill: { name: user.name, email: user.email },
        theme: { color: "#D4AF37" },
        handler: async (resp) => {
          try {
            await api.post("/payments/verify", {
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
              plan: planKey,
            });
            await refreshUser();
            toast.success(`Subscribed to ${data.plan_name}!`);
            navigate("/dashboard");
          } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Verification failed.");
          }
        },
        modal: { ondismiss: () => setBusy(null) },
      });
      rzp.open();
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail) || e.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page className="lg:max-w-5xl" data-testid="pricing-page">
      <PageHeader title="Choose your plan" subtitle="Simple monthly pricing for students, advocates and firms. Cancel anytime." />

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        {ORDER.filter((k) => plans[k]).map((key) => {
          const p = plans[key];
          const featured = key === "advocate";
          const current = user?.plan === key;
          return (
            <Card
              key={key}
              data-testid={`plan-card-${key}`}
              className={`p-5 flex flex-col ${featured ? "border-[#D4AF37]/50" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[17px] font-semibold">{p.name}</h3>
                {current ? <Tag>Current</Tag> : featured ? <Tag gold>Popular</Tag> : null}
              </div>
              <p className="text-[13.5px] text-[var(--jv-muted)] mt-1">{p.tagline}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-serif text-[38px] leading-none">
                  {p.amount === 0 ? "₹0" : `₹${(p.amount / 100).toLocaleString("en-IN")}`}
                </span>
                {p.amount > 0 && <span className="text-[13px] text-[var(--jv-muted)]">/ month</span>}
              </div>
              <ul className="space-y-2 mt-4 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14px] text-[#CFCBC2]">
                    <Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => subscribe(key)}
                disabled={busy === key || current}
                data-testid={`subscribe-btn-${key}`}
                className={`mt-5 w-full ${featured ? primaryBtn : secondaryBtn}`}
              >
                {busy === key && <Loader2 className="w-4 h-4 animate-spin" />}
                {current ? "Current plan" : key === "free" ? "Get started" : `Choose ${p.name}`}
              </button>
            </Card>
          );
        })}
      </div>
      <p className="text-center text-[12px] text-[#7D7970] mt-6">Payments secured by Razorpay</p>
    </Page>
  );
}
