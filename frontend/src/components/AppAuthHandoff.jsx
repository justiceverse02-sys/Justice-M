import { useEffect } from "react";
import { Mark } from "@/components/AppShell";

// Opened in the phone's browser after Google sign-in started from the Android app.
// Passes the one-time session id back to the app, which finishes signing in.
export const AppAuthHandoff = () => {
  const hash = window.location.hash || "";
  const ok = /session_id=/.test(hash);
  const appUrl = `justiceverse://auth${hash}`;

  useEffect(() => {
    if (ok) window.location.href = appUrl;
  }, [ok, appUrl]);

  return (
    <div className="app-height flex flex-col items-center justify-center px-6 text-center bg-[var(--jv-bg)] text-[var(--jv-text)]" data-testid="app-auth-handoff">
      <Mark className="w-12 h-12 mb-5" />
      <h1 className="font-serif text-[30px] leading-tight">{ok ? "You're signed in" : "Sign-in didn't finish"}</h1>
      <p className="mt-2 text-[15px] text-[var(--jv-muted)] max-w-xs">
        {ok ? "Tap below to go back to the JusticeVerse app." : "Go back to the app and try again."}
      </p>
      <a
        href={ok ? appUrl : "justiceverse://open"}
        className="mt-6 inline-flex items-center justify-center h-11 px-6 rounded-full bg-[#D4AF37] text-[#1E1D1B] text-[15px] font-semibold"
      >
        Open JusticeVerse app
      </a>
    </div>
  );
};

export default AppAuthHandoff;
