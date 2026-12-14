import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { SEOMeta } from "@/components/SEOMeta";
import { trpc } from "@/lib/trpc";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [setupNeeded, setSetupNeeded] = useState(false);

  useEffect(() => {
    fetch("/api/admin/status")
      .then((r) => r.json())
      .then((data) => {
        if (!data.adminReady) setSetupNeeded(true);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || data.error || `Login failed (${res.status})`);
      }
      const verify = await fetch("/api/auth/me", { credentials: "include" });
      const verifyData = await verify.json().catch(() => ({}));
      if (!verify.ok || !verifyData.user) {
        throw new Error("Login succeeded but session cookie was not saved. Check browser cookie settings.");
      }
      await utils.auth.me.invalidate();
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-scope" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--adm-bg-soft)" }}>
      <div style={{ width: "100%", maxWidth: 440, padding: "clamp(1rem, 5vw, 2rem)", minWidth: 0, overflowWrap: "anywhere" }}>
        <form
          onSubmit={handleSubmit}
          style={{
            width: "100%",
            padding: "clamp(1rem, 6vw, 2rem)",
            background: "var(--card)",
            borderRadius: 8,
            border: "1px solid var(--border)",
            fontFamily: "var(--U)",
          }}
        >
          <SEOMeta title="Administrator sign in" description="Sign in to manage LiveWell." noindex />
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, color: "var(--ink)" }}>Admin Login</h1>
          <p style={{ fontSize: 14, color: "var(--ink-muted)", marginBottom: 24 }}>Enter your admin password to continue.</p>

          {setupNeeded && (
            <div style={{
              padding: "16px",
              marginBottom: 20,
              background: "var(--adm-warn-bg)",
              border: "1px solid var(--adm-warn-border)",
              borderRadius: 6,
              fontSize: 13,
              lineHeight: 1.5,
              color: "var(--adm-warn-ink)",
            }}>
              <strong>Setup required:</strong> Admin environment variables are not configured.
              <br /><br />
              In your <strong>Vercel dashboard</strong> → Settings → Environment Variables, add:
              <ul style={{ margin: "8px 0 0 16px", padding: 0 }}>
                <li><code>JWT_SECRET</code> — any random 32+ character string</li>
                <li><code>ADMIN_PASSWORD_HASH</code> — a bcrypt hash of your desired password</li>
              </ul>
              <br />
              Generate the hash by running locally:
              <br />
              <code style={{ display: "block", background: "var(--bone)", padding: "8px", marginTop: 6, borderRadius: 4, wordBreak: "break-all" }}>
                node scripts/generate-admin-hash.mjs YourPassword
              </code>
              <br />
              Then redeploy the site.
            </div>
          )}

          <label style={{ display: "block", fontSize: 14, fontWeight: 500, marginBottom: 6 }} htmlFor="admin-password">
            Password
          </label>
          <input
            aria-describedby={error ? "login-error" : undefined}
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(null); }}
            required
            style={{ width: "100%", minHeight: 46, padding: "10px 12px", fontSize: 16, border: "1px solid var(--ink-muted)", borderRadius: 6, marginBottom: 16, boxSizing: "border-box" }}
          />
          {error && (
            <div id="login-error" role="alert" style={{ color: "var(--adm-error)", fontSize: 14, marginBottom: 12 }}>{error}</div>
          )}
          <button
            type="submit"
            disabled={loading || !password}
            style={{
              width: "100%",
              padding: "10px 12px",
              fontSize: 16,
              minHeight: 46,
              fontWeight: 600,
              color: "white",
              background: loading ? "var(--adm-gray-dim)" : "var(--ink)",
              border: "none",
              borderRadius: 6,
              cursor: loading ? "default" : "pointer",
            }}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
