import { useState } from "react";
import { Building2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { authApi } from "../api/auth";
import { ThemeToggle } from "../components/ThemeToggle";
import type { Theme } from "../theme";
export function LoginPage({
  onLogin,
  theme,
  onToggleTheme,
}: {
  onLogin: () => Promise<void>;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <main className="login-screen">
      <section className="login-card">
        <div className="login-theme-toggle">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <div className="login-brand">
          <span className="brand-icon">
            <Building2 size={20} />
          </span>
          <strong>
            SmartCity<span>360</span>
          </strong>
        </div>
        <h1>Sign in</h1>
        <p className="login-intro">Access the city operations workspace.</p>
        {error && (
          <div className="alert error" role="alert">
            {error}
          </div>
        )}
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            setError("");
            setPending(true);
            try {
              await authApi.login(
                String(data.get("username")),
                String(data.get("password")),
              );
              form.reset();
              await onLogin();
            } catch {
              setError(
                "Unable to sign in. Check your credentials and try again.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          <label>
            Username
            <input
              name="username"
              autoComplete="username"
              required
              maxLength={64}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              maxLength={72}
            />
          </label>
          <Button type="submit" disabled={pending}>
            {pending ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </section>
    </main>
  );
}
