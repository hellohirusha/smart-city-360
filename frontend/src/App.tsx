import { useEffect, useState } from "react";
import {
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import {
  Building2,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Menu,
  MessageSquareWarning,
  Radio,
  X,
  Users,
  LogOut,
} from "lucide-react";

import { complaintsApi } from "./api/complaints";
import { policiesApi } from "./api/policies";
import { zonesApi } from "./api/zones";
import { streetlightsApi } from "./api/streetlights";
import { OverviewPage } from "./pages/OverviewPage";
import { ComplaintsPage } from "./pages/ComplaintsPage";
import { ZonesPage } from "./pages/ZonesPage";
import { StreetlightsPage } from "./pages/StreetlightsPage";
import { PoliciesPage } from "./pages/PoliciesPage";
import { StreamsPage } from "./pages/StreamsPage";
import { LoginPage } from "./pages/LoginPage";
import { UsersPage } from "./pages/UsersPage";
import { AccountPage } from "./pages/AccountPage";
import { AccountMenu } from "./components/AccountMenu";
import { ThemeToggle } from "./components/ThemeToggle";
import { applyTheme, readTheme, type Theme } from "./theme";
import { authApi, type Session } from "./api/auth";

const nav = [
  ["Overview", LayoutDashboard],
  ["Energy streams", Radio],
  ["Smart zones", Building2],
  ["Complaints", MessageSquareWarning],
  ["Streetlights", Lightbulb],
  ["City policies", FileText],
] as const;

function clearSession(qc: QueryClient) {
  qc.setQueryData(["session"], null);
  qc.removeQueries({ predicate: (query) => query.queryKey[0] !== "session" });
}

function App() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const toggleTheme = () =>
    setTheme((current) => (current === "light" ? "dark" : "light"));
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);
  const qc = useQueryClient();
  const session = useQuery({
    queryKey: ["session"],
    queryFn: authApi.session,
    retry: false,
    staleTime: Infinity,
  });
  useEffect(() => {
    const expire = () => {
      clearSession(qc);
    };
    window.addEventListener("session-expired", expire);
    return () => window.removeEventListener("session-expired", expire);
  }, [qc]);
  if (session.isLoading)
    return (
      <main className="login-screen">
        <p>Loading workspace...</p>
      </main>
    );
  if (session.isError)
    return (
      <main className="login-screen">
        <div className="alert error" role="alert">
          Unable to connect to the server. Refresh to retry.
        </div>
      </main>
    );
  if (!session.data)
    return (
      <LoginPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogin={async () => {
          await qc.invalidateQueries({ queryKey: ["session"] });
        }}
      />
    );
  return (
    <Workspace
      theme={theme}
      onToggleTheme={toggleTheme}
      session={session.data}
      onLogout={async () => {
        await authApi.logout();
        clearSession(qc);
      }}
    />
  );
}

function Workspace({
  session,
  onLogout,
  theme,
  onToggleTheme,
}: {
  session: Session;
  onLogout: () => Promise<void>;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const [page, setPage] = useState("Overview");
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const qc = useQueryClient();
  const complaints = useQuery({
    queryKey: ["complaints"],
    queryFn: complaintsApi.list,
  });
  const policies = useQuery({
    queryKey: ["policies"],
    queryFn: policiesApi.list,
  });
  const zones = useQuery({ queryKey: ["zones"], queryFn: zonesApi.get });
  const lights = useQuery({
    queryKey: ["lights"],
    queryFn: streetlightsApi.list,
  });

  async function run(
    action: () => Promise<unknown>,
    success: string,
    keys: string[] = [],
  ) {
    setError("");
    setNotice("");
    try {
      await action();
      await Promise.all(
        keys.map((key) => qc.invalidateQueries({ queryKey: [key] })),
      );
      setNotice(success);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  const disconnected = [complaints, policies, zones, lights].some(
    (q) => q.isError,
  );
  return (
    <div className="shell">
      <aside className={"sidebar " + (menu ? "shown" : "")}>
        <div className="brand">
          <div className="brand-icon">
            <Building2 size={20} />
          </div>
          <div>
            <strong>
              SmartCity<span>360</span>
            </strong>
            <small>CITY OPERATIONS</small>
          </div>
          <button
            className="mobile-close icon-button"
            aria-label="Close navigation"
            onClick={() => setMenu(false)}
          >
            <X size={20} />
          </button>
        </div>
        <div className="side-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {[
            ...nav,
            ...(session.roles.includes("ADMIN")
              ? [["Users", Users] as const]
              : []),
          ].map(([name, Icon]) => (
            <button
              key={name}
              className={"nav-item " + (page === name ? "active" : "")}
              onClick={() => {
                setPage(name);
                setMenu(false);
                setError("");
                setNotice("");
              }}
            >
              <Icon size={17} />
              {name}
              {page === name && (
                <ChevronRight size={15} className="nav-arrow" />
              )}
            </button>
          ))}
        </nav>
        <div className="side-bottom">
          <div className="side-user">
            <div className="avatar">
              {session.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <b>{session.username}</b>
              <small>
                {session.roles.includes("ADMIN") ? "Administrator" : "Operator"}
              </small>
            </div>
          </div>
        </div>
      </aside>
      <div className="main">
        <header>
          <button
            className="menu-button icon-button"
            aria-label="Open navigation"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            Workspace <ChevronRight size={14} /> <b>{page}</b>
          </div>
          <div className="header-right">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              className="text-button"
              onClick={() => void run(onLogout, "Signed out.")}
            >
              <LogOut size={16} /> Sign out
            </button>
            <AccountMenu
              username={session.username}
              role={
                session.roles.includes("ADMIN") ? "Administrator" : "Operator"
              }
              onAccount={() => {
                setPage("My account");
                setMenu(false);
                setError("");
                setNotice("");
              }}
            />
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                CITY OPERATIONS / {page.toUpperCase()}
              </div>
              <h1>{page === "Overview" ? "City command center" : page}</h1>
              <p>
                {page === "Overview"
                  ? "A clear view of your city, all in one place."
                  : (
                      {
                        "Energy streams":
                          "Configure and inspect a protected meter stream.",
                        "Smart zones":
                          "Explore the city hierarchy and manage power.",
                        Complaints:
                          "Route resident issues to the right response team.",
                        Streetlights: "Monitor the shared lighting fleet.",
                        "City policies":
                          "Create and evaluate operational rules.",
                        Users: "Manage workspace access.",
                        "My account": "Manage your account credentials.",
                      } as Record<string, string>
                    )[page]}
              </p>
            </div>
          </div>
          {disconnected && (
            <div className="alert error" role="alert">
              Unable to load city data. Check that the backend and database are
              running.
            </div>
          )}
          {error && (
            <div className="alert error" role="alert">
              {error}
            </div>
          )}
          {notice && (
            <div className="alert success" role="status">
              {notice}
            </div>
          )}
          {page === "Overview" && (
            <OverviewPage
              zones={zones.data}
              complaints={complaints.data}
              policies={policies.data}
              lights={lights.data}
              setPage={setPage}
            />
          )}
          {page === "Complaints" && (
            <ComplaintsPage complaints={complaints.data} run={run} />
          )}
          {page === "Smart zones" && (
            <ZonesPage
              zones={zones.data}
              run={run}
              canShutdown={session.roles.includes("ADMIN")}
            />
          )}
          {page === "Streetlights" && (
            <StreetlightsPage
              lights={lights.data}
              run={run}
              canControl={session.roles.includes("ADMIN")}
            />
          )}
          {page === "City policies" && (
            <PoliciesPage policies={policies.data} run={run} />
          )}
          {page === "Energy streams" && <StreamsPage run={run} />}
          {page === "Users" && session.roles.includes("ADMIN") && (
            <UsersPage run={run} />
          )}
          {page === "My account" && (
            <AccountPage
              onPasswordChanged={() => {
                clearSession(qc);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
