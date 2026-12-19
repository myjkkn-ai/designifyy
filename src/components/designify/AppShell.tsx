import { useEffect, useState, createContext, useContext, type ReactNode } from "react";
import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpenCheck,
  FileImage,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Presentation,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/components/designify/LanguageProvider";
import { isDesignifyLanguage, type DesignifyMessage } from "@/lib/designify-i18n";

export type DesignifyUser = {
  id: string;
  email: string;
  displayName: string;
  language: string;
};

const DesignifyUserContext = createContext<DesignifyUser | null>(null);

export function useDesignifyUser() {
  const user = useContext(DesignifyUserContext);
  if (!user) throw new Error("A signed-in student is required for this page.");
  return user;
}

const navigation = [
  { to: "/dashboard", label: "overview", icon: LayoutDashboard },
  { to: "/my-designs", label: "myDesigns", icon: FolderOpen },
  { to: "/templates", label: "templateLibrary", icon: BookOpenCheck },
  { to: "/assistant", label: "aiAssistant", icon: Sparkles },
  { to: "/profile", label: "studentProfile", icon: UserRound },
] as const;

export function AppShell({ user, children }: { user: DesignifyUser; children?: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signOutMessage, setSignOutMessage] = useState("");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { t, setLanguage } = useLanguage();

  useEffect(() => {
    if (isDesignifyLanguage(user.language)) setLanguage(user.language);
  }, [setLanguage, user.language]);

  async function handleSignOut() {
    setSignOutMessage("");
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) {
      setSignOutMessage(t("authRequestFailed"));
      return;
    }
    await navigate({ to: "/", replace: true });
  }

  const initials = user.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <DesignifyUserContext.Provider value={user}>
      <div className="workspace-shell">
        <aside className="workspace-sidebar">
          <Link to="/dashboard" className="brand-wordmark workspace-brand">DESIGNIFY<span>.</span></Link>
          <p className="sidebar-caption">{t("creativeSpace")}</p>
          <nav className="workspace-nav" aria-label="Workspace navigation">
            {navigation.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="workspace-nav-link"
                activeProps={{ className: "workspace-nav-link workspace-nav-active" }}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{t(label as DesignifyMessage)}</span>
              </Link>
            ))}
          </nav>
          <div className="sidebar-create-card">
            <span className="create-card-spark"><Sparkles size={17} /></span>
            <strong>{t("gotNewIdea")}</strong>
            <p>{t("canvasDescription")}</p>
            <Link to="/editor/$type" params={{ type: "poster" }} className="sidebar-create-link">
              {t("createSomething")} <ArrowRight size={15} />
            </Link>
          </div>
          <div className="sidebar-account">
            <div className="user-avatar">{initials || "S"}</div>
            <div className="sidebar-account-copy"><strong>{user.displayName || "Student"}</strong><span>{user.email}</span></div>
            <button className="icon-button signout-button" type="button" aria-label={t("signOut")} onClick={handleSignOut}>
              <LogOut size={17} />
            </button>
          </div>
          {signOutMessage && <p className="sidebar-error" role="alert">{signOutMessage}</p>}
        </aside>

        <div className="workspace-main-column">
          <header className="workspace-mobile-header">
            <Link to="/dashboard" className="brand-wordmark">DESIGNIFY<span>.</span></Link>
            <button className="icon-button mobile-menu-toggle" type="button" aria-label={mobileMenuOpen ? t("closeMenu") : t("openMenu")} onClick={() => setMobileMenuOpen((open) => !open)}>
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </header>
          {mobileMenuOpen && (
            <nav className="mobile-menu" aria-label="Mobile workspace navigation">
              {navigation.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} onClick={() => setMobileMenuOpen(false)} className="workspace-nav-link">
                  <Icon size={18} /> <span>{t(label as DesignifyMessage)}</span>
                </Link>
              ))}
              <button type="button" className="workspace-nav-link mobile-signout" onClick={handleSignOut}><LogOut size={18} /><span>{t("signOut")}</span></button>
            </nav>
          )}
          <main className="workspace-main">{children ?? <Outlet />}</main>
          <nav className="workspace-bottom-nav" aria-label="Quick navigation">
            <Link to="/dashboard" activeProps={{ className: "bottom-nav-link bottom-nav-active" }} className="bottom-nav-link"><LayoutDashboard size={19} /><span>{t("home")}</span></Link>
            <Link to="/my-designs" activeProps={{ className: "bottom-nav-link bottom-nav-active" }} className="bottom-nav-link"><FolderOpen size={19} /><span>{t("designs")}</span></Link>
            <Link to="/editor/$type" params={{ type: "poster" }} className="bottom-nav-create" aria-label={t("createSomething")}><span><FileImage size={21} /></span></Link>
            <Link to="/assistant" activeProps={{ className: "bottom-nav-link bottom-nav-active" }} className="bottom-nav-link"><Sparkles size={19} /><span>{t("ideas")}</span></Link>
            <Link to="/profile" activeProps={{ className: "bottom-nav-link bottom-nav-active" }} className="bottom-nav-link"><UserRound size={19} /><span>{t("profile")}</span></Link>
          </nav>
        </div>
      </div>
    </DesignifyUserContext.Provider>
  );
}
