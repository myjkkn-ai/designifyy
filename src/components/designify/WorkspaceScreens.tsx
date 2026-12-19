import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  Copy,
  Download,
  FileImage,
  FileText,
  FileUser,
  FolderOpen,
  GraduationCap,
  LoaderCircle,
  Palette,
  Presentation,
  Sparkles,
  Trash2,
} from "lucide-react";

import { useDesignifyUser } from "@/components/designify/AppShell";
import { DesignCanvas } from "@/components/designify/DesignCanvas";
import {
  COLOR_PALETTES,
  DESIGN_TYPES,
  TEMPLATES,
  formatDesignType,
  getFavoriteTemplateKeys,
  getTemplate,
  isDesignStatus,
  parseDesignContent,
  type DesignActivityRow,
  type DesignContent,
  type DesignRow,
  type DesignType,
} from "@/lib/designify";
import { designActivityQueryOptions, designStatsQueryOptions, designsQueryOptions, profileQueryOptions, recordDesignActivity } from "@/lib/designify-data";
import { supabase } from "@/integrations/supabase/client";
import { LanguageSelector, useLanguage } from "@/components/designify/LanguageProvider";
import { savePreferredLanguage } from "@/lib/designify-data";

const serviceIcons = {
  poster: FileImage,
  presentation: Presentation,
  resume: FileUser,
  cover: BookOpenCheck,
  logo: Sparkles,
  "youtube-thumbnail": FileImage,
  instagram: Palette,
  "instagram-story": Palette,
  "event-banner": Presentation,
  "invitation-card": BookOpenCheck,
  certificate: GraduationCap,
  "id-card": FileUser,
  "project-report": FileText,
  "business-card": FolderOpen,
  "celebration-poster": Sparkles,
  "photo-frame": FileImage,
} satisfies Record<DesignType, typeof FileImage>;

const serviceArt = {
  poster: { tag: "CAMPUS · 2026", main: "MAKE", accent: "NOISE." },
  presentation: { tag: "FIELD NOTES", main: "Ideas", accent: "in focus." },
  resume: { tag: "YOUR PROFILE", main: "YOUR", accent: "STORY." },
  cover: { tag: "SUBMITTED BY", main: "A fresh", accent: "start." },
  logo: { tag: "BRAND STUDIO", main: "MAKE", accent: "YOUR MARK." },
  "youtube-thumbnail": { tag: "YOUTUBE · NEW", main: "WATCH", accent: "THIS." },
  instagram: { tag: "SOCIAL · 01", main: "POST", accent: "WITH PURPOSE." },
  "instagram-story": { tag: "STORY · 01", main: "SHARE", accent: "THE MOMENT." },
  "event-banner": { tag: "CAMPUS EVENT", main: "CREATE", accent: "TOGETHER." },
  "invitation-card": { tag: "YOU’RE INVITED", main: "A DAY", accent: "TO REMEMBER." },
  certificate: { tag: "RECOGNITION", main: "WELL", accent: "DESERVED." },
  "id-card": { tag: "STUDENT ID", main: "YOUR", accent: "CAMPUS ID." },
  "project-report": { tag: "PROJECT REPORT", main: "A CLEAR", accent: "START." },
  "business-card": { tag: "CONTACT · 01", main: "MAKE", accent: "A CONNECTION." },
  "celebration-poster": { tag: "CELEBRATION", main: "MAKE", accent: "A WISH." },
  "photo-frame": { tag: "BIRTHDAY MEMORIES", main: "FRAME", accent: "YOUR FAVORITE." },
} satisfies Record<DesignType, { tag: string; main: string; accent: string }>;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en", { month: "short", day: "numeric" });
}

function describeActivity(activity: DesignActivityRow) {
  if (activity.event_type === "created") return `Created ${activity.design_title}`;
  if (activity.event_type === "updated") return `Updated ${activity.design_title}`;
  if (activity.event_type === "duplicated") return `Duplicated ${activity.design_title}`;
  if (activity.event_type === "downloaded") return `Downloaded ${activity.design_title}`;
  return `Worked on ${activity.design_title}`;
}

function MiniDesign({ design, compact = false }: { design: DesignRow; compact?: boolean }) {
  const content = parseDesignContent(design.content);
  const type = DESIGN_TYPES.find((entry) => entry.type === design.design_type)?.type ?? "poster";
  const labels: Record<DesignType, string> = {
    poster: content.category || "POSTER",
    presentation: "PRESENTATION",
    resume: "PROFILE",
    cover: content.department || "ACADEMIC PROJECT",
    logo: "LOGO IDENTITY",
    "youtube-thumbnail": "VIDEO THUMBNAIL",
    instagram: "SOCIAL DESIGN",
    "instagram-story": "INSTAGRAM STORY",
    "event-banner": "COLLEGE EVENT",
    "invitation-card": "INVITATION",
    certificate: "CERTIFICATE",
    "id-card": "STUDENT ID",
    "project-report": "PROJECT REPORT",
    "business-card": "BUSINESS CARD",
    "celebration-poster": "CELEBRATION",
    "photo-frame": "PHOTO FRAME",
  };
  const headline = type === "cover" || type === "project-report"
    ? content.subject || content.headline || design.title
    : type === "resume" || type === "id-card" || type === "business-card"
      ? content.name || content.headline || design.title
      : content.headline || design.title;

  return (
    <div className={`mini-design mini-design-${type}${compact ? " mini-design-compact" : ""}`} style={{ backgroundColor: content.backgroundColor, color: getTemplate(design.template_key).ink }}>
      <span className="mini-design-shape" style={{ backgroundColor: content.accentColor }} />
      <span className="mini-design-label">{labels[type]}</span>
      <strong>{headline}</strong>
      {!compact && <span className="mini-design-subtitle">{content.subtitle || content.body || "A fresh idea, made yours."}</span>}
      <span className="mini-design-mark">D.</span>
    </div>
  );
}

export function DashboardScreen() {
  const { t } = useLanguage();
  const { id: userId, displayName } = useDesignifyUser();
  const { data: profile } = useQuery(profileQueryOptions(userId));
  const { data: designs = [], isLoading, isError } = useQuery(designsQueryOptions(userId));
  const { data: stats, isLoading: statsLoading, isError: statsError } = useQuery(designStatsQueryOptions(userId));
  const { data: activities = [], isLoading: activityLoading, isError: activityError } = useQuery(designActivityQueryOptions(userId));
  const firstName = profile?.display_name?.trim().split(/\s+/)[0] || displayName.split(/\s+/)[0] || "there";
  const recentDesigns = designs.slice(0, 3);
  const favoriteTemplates = getFavoriteTemplateKeys(profile?.preferences ?? {}).flatMap((key) => {
    const template = TEMPLATES.find((item) => item.key === key);
    return template ? [template] : [];
  }).slice(0, 3);
  const statCards = [
    { label: "Designs created", value: stats?.total ?? 0, icon: <FileImage size={16} /> },
    { label: "In progress", value: stats?.inProgress ?? 0, icon: <Sparkles size={16} /> },
    { label: "Pending", value: stats?.pending ?? 0, icon: <LoaderCircle size={16} /> },
    { label: "Completed", value: stats?.completed ?? 0, icon: <Check size={16} /> },
    { label: "Downloads", value: stats?.downloads ?? 0, icon: <Download size={16} /> },
  ];

  return (
    <div className="workspace-page dashboard-page">
      <section className="dashboard-welcome">
        <div className="welcome-copy">
          <div className="eyebrow"><Sparkles size={14} /> {t("creativeSpace")}</div>
          <h1>{t("whatMakingToday")}<br /><span>{firstName}.</span></h1>
          <p>{t("welcomeDescription")}</p>
          <Link to="/editor/$type" params={{ type: "poster" }} className="button button-primary">{t("startCreating")} <ArrowRight size={17} /></Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="welcome-note welcome-note-back"><span>MAKE ROOM</span><strong>FOR<br />GOOD<br /><em>IDEAS</em></strong><i>✳</i></div>
          <div className="welcome-note welcome-note-front"><span>DESIGNIFY · 01</span><strong>YOUR<br />NEXT BIG<br /><em>THING.</em></strong><div>MADE BY YOU <b>↗</b></div></div>
          <span className="welcome-art-spark">✳</span>
        </div>
        <div className="welcome-index"><span>01</span><i /> YOUR IDEAS, IN MOTION</div>
      </section>

      <section className="dashboard-stats-grid" aria-label="Project progress">
        {statCards.map((stat) => <article className="dashboard-stat-card" key={stat.label}><span className="dashboard-stat-icon">{stat.icon}</span><strong>{statsLoading ? "…" : statsError ? "—" : stat.value.toLocaleString()}</strong><span>{stat.label}</span></article>)}
      </section>

      <section className="workspace-section">
        <div className="section-title-row">
          <div><span className="section-overline">{t("pickProject")}</span><h2>{t("whatMakingToday")}</h2></div>
          <div className="dashboard-tool-actions"><span className="quiet-count">{DESIGN_TYPES.length.toString().padStart(2, "0")} {t("allTools")}</span><Link to="/templates" className="text-link">{t("browseTemplates")} <ArrowRight size={14} /></Link></div>
        </div>
        <div className="tool-grid">
          {DESIGN_TYPES.map((service, index) => {
            const Icon = serviceIcons[service.type];
            const template = TEMPLATES.find((item) => item.type === service.type) ?? TEMPLATES[0]!;
            const art = serviceArt[service.type];
            return (
              <Link key={service.type} to="/editor/$type" params={{ type: service.type }} search={template ? { template: template.key } : {}} className={`tool-card tool-card-${service.type}`}>
                <div className="tool-card-top"><span className="tool-card-number">0{index + 1}</span><span className="tool-card-icon"><Icon size={21} strokeWidth={1.7} /></span><ArrowUpRight size={17} className="tool-card-arrow" /></div>
                <div className="tool-card-art"><div className="tool-card-art-sheet" style={{ backgroundColor: template.background, color: template.ink }}><span>{art.tag}</span><strong>{art.main}<br /><em style={{ color: template.accent }}>{art.accent}</em></strong><i /></div></div>
                <div className="tool-card-copy"><h3>{service.title}</h3><p>{service.description}</p></div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="workspace-section dashboard-bottom-grid">
        <div className="recent-panel">
          <div className="section-title-row compact-title-row">
            <div><span className="section-overline">{t("recentWork")}</span><h2>{t("recentWork")}</h2></div>
            <Link to="/my-designs" className="text-link">{t("seeAll")} <ArrowRight size={15} /></Link>
          </div>
          {isLoading ? <div className="inline-loading"><LoaderCircle size={18} className="spin" /> Loading your designs…</div> : isError ? <p className="inline-error">Your saved designs couldn't be loaded. Refresh and try again.</p> : recentDesigns.length > 0 ? (
            <div className="recent-design-grid">
              {recentDesigns.map((design) => (
                <Link key={design.id} to="/editor/$type" params={{ type: (DESIGN_TYPES.find((entry) => entry.type === design.design_type)?.type ?? "poster") }} search={{ id: design.id, template: design.template_key }} className="recent-design-card">
                  <MiniDesign design={design} compact />
                  <div className="recent-design-meta"><div><strong>{design.title}</strong><span>{formatDesignType(design.design_type)} · {formatDate(design.updated_at)}</span></div><ArrowUpRight size={16} /></div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-recent"><span className="empty-recent-icon"><FolderOpen size={22} /></span><div><strong>Your first design is waiting.</strong><p>Choose a tool above and save your first project here.</p></div><Link to="/editor/$type" params={{ type: "poster" }} className="text-link">Start now <ArrowRight size={15} /></Link></div>
          )}
          <section className="dashboard-detail-section">
            <div className="section-title-row compact-title-row"><div><span className="section-overline">YOUR LATEST MOVES</span><h2>Recent activity</h2></div></div>
            {activityLoading ? <div className="inline-loading"><LoaderCircle size={16} className="spin" /> Loading activity…</div> : activityError ? <p className="inline-error">Your activity couldn't be loaded right now.</p> : activities.length === 0 ? <p className="dashboard-quiet-empty">Save, update, or download a design to start your activity history.</p> : <div className="dashboard-activity-list">{activities.slice(0, 5).map((activity) => <div className="dashboard-activity-row" key={activity.id}><span className="dashboard-activity-mark" /><div><strong>{describeActivity(activity)}</strong><span>{formatDesignType(activity.design_type)} · {formatDate(activity.created_at)}</span></div></div>)}</div>}
          </section>
          <section className="dashboard-detail-section saved-template-section">
            <div className="section-title-row compact-title-row"><div><span className="section-overline">READY WHEN YOU ARE</span><h2>Saved templates</h2></div><Link to="/templates" search={{ saved: "saved" }} className="text-link">Browse all <ArrowRight size={14} /></Link></div>
            {favoriteTemplates.length === 0 ? <p className="dashboard-quiet-empty">Bookmark a template to keep it close for your next project.</p> : <div className="dashboard-saved-templates">{favoriteTemplates.map((template) => <Link key={template.key} to="/editor/$type" params={{ type: template.type }} search={{ template: template.key }} className="dashboard-saved-template" style={{ backgroundColor: template.background, color: template.ink }}><span>{template.category}</span><strong>{template.name}</strong></Link>)}</div>}
          </section>
        </div>
        <Link to="/assistant" className="assistant-promo">
          <span className="assistant-promo-overline"><Sparkles size={14} /> NEED A LITTLE INSPIRATION?</span>
          <span className="assistant-promo-title">A creative<br />nudge can go<br /><em>a long way.</em></span>
          <span className="assistant-promo-link">Ask the AI assistant <ArrowUpRight size={16} /></span>
          <span className="assistant-promo-orbit" aria-hidden="true">✳</span>
        </Link>
      </section>
      <footer className="workspace-footer"><span>DESIGNIFY · YOUR IDEAS, IN MOTION</span><span>Made for the next generation of great work.</span></footer>
    </div>
  );
}

export function MyDesignsScreen() {
  const { t } = useLanguage();
  const { id: userId } = useDesignifyUser();
  const queryClient = useQueryClient();
  const { data: designs = [], isLoading, isError } = useQuery(designsQueryOptions(userId));
  const [deleteError, setDeleteError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const duplicateDesign = useMutation({
    mutationFn: async (design: DesignRow) => {
      const title = `${design.title} copy`;
      const { data, error } = await supabase.from("designs").insert({
        user_id: userId,
        title,
        design_type: design.design_type,
        template_key: design.template_key,
        content: design.content,
        status: "Pending",
      }).select("*").single();
      if (error) throw error;
      let activityRecorded = true;
      try {
        await recordDesignActivity(userId, data.id, "duplicated", data.title, data.design_type);
      } catch {
        activityRecorded = false;
      }
      return { design: data, activityRecorded };
    },
    onSuccess: async ({ activityRecorded }) => {
      setActionMessage(activityRecorded ? "A copy was added to My designs." : "A copy was added, but its activity couldn't be recorded.");
      setActionError("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["designify", "designs", userId] }),
        queryClient.invalidateQueries({ queryKey: ["designify", "stats", userId] }),
        queryClient.invalidateQueries({ queryKey: ["designify", "activity", userId] }),
      ]);
    },
    onError: () => { setActionMessage(""); setActionError("We couldn't duplicate that design. Please try again."); },
  });
  const removeDesign = useMutation({
    mutationFn: async (designId: string) => {
      const { data: existing } = await supabase.from("designs").select("content").eq("id", designId).eq("user_id", userId).maybeSingle();
      const { error } = await supabase.from("designs").delete().eq("id", designId).eq("user_id", userId);
      if (error) throw error;
      const imagePath = existing ? parseDesignContent(existing.content).imagePath : "";
      if (imagePath) await supabase.storage.from("design-uploads").remove([imagePath]);
      return designId;
    },
    onSuccess: async () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ["designify", "designs", userId] }),
      queryClient.invalidateQueries({ queryKey: ["designify", "stats", userId] }),
    ]),
    onError: () => setDeleteError("We couldn't delete that design. Please try again."),
  });

  function confirmDelete(design: DesignRow) {
    if (!window.confirm(`Delete “${design.title}”? This cannot be undone.`)) return;
    setDeleteError("");
    removeDesign.mutate(design.id);
  }

  return (
    <div className="workspace-page library-page">
      <div className="page-kicker"><FolderOpen size={15} /> {t("myDesigns")}</div>
      <div className="page-heading-row"><div><h1>{t("myDesigns")}<span>.</span></h1><p>{t("privateAccount")}</p></div><Link to="/editor/$type" params={{ type: "poster" }} className="button button-primary"><span className="button-plus">+</span> {t("newDesign")}</Link></div>
      <div className="library-toolbar"><span>{designs.length.toString().padStart(2, "0")} {t("projects")}</span><span className="library-toolbar-note"><Palette size={14} /> {t("privateAccount")}</span></div>
      {deleteError && <p className="inline-error" role="alert">{deleteError}</p>}
      {actionError && <p className="inline-error" role="alert">{actionError}</p>}
      {actionMessage && <p className="project-action-message" role="status">{actionMessage}</p>}
      {isLoading ? <div className="inline-loading"><LoaderCircle size={18} className="spin" /> Loading your designs…</div> : isError ? <div className="empty-state"><FolderOpen size={28} /><h2>We couldn't open your archive.</h2><p>Please refresh and try again.</p></div> : designs.length === 0 ? (
        <div className="empty-state"><span className="empty-state-icon"><FolderOpen size={28} /></span><span className="section-overline">A FRESH PAGE</span><h2>Your archive is ready.</h2><p>Save your first poster, presentation, resume, or cover page, and it will show up here.</p><Link to="/editor/$type" params={{ type: "poster" }} className="button button-primary">Create a design <ArrowRight size={16} /></Link></div>
      ) : (
        <div className="design-library-grid">
          {designs.map((design) => {
            const type = DESIGN_TYPES.find((entry) => entry.type === design.design_type)?.type ?? "poster";
            return (
              <article className="design-library-card" key={design.id}>
                <Link to="/editor/$type" params={{ type }} search={{ id: design.id, template: design.template_key }} className="design-library-preview-link" aria-label={`Edit ${design.title}`}>
                  <MiniDesign design={design} />
                  <span className="library-edit-chip">Edit <ArrowUpRight size={14} /></span>
                </Link>
                <div className="design-library-info"><div><span className="design-type-label">{formatDesignType(design.design_type)} · {formatDate(design.updated_at)}</span><h2>{design.title}</h2><span className={`project-status-badge project-status-${(isDesignStatus(design.status) ? design.status : "Pending").toLowerCase().replace(/\s+/g, "-")}`}>{isDesignStatus(design.status) ? design.status : "Pending"}</span></div><div className="design-card-actions"><button className="icon-button" type="button" aria-label={`Duplicate ${design.title}`} disabled={duplicateDesign.isPending} onClick={() => { setActionMessage(""); setActionError(""); duplicateDesign.mutate(design); }}><Copy size={15} /></button><button className="icon-button delete-design-button" type="button" aria-label={`Delete ${design.title}`} disabled={removeDesign.isPending} onClick={() => confirmDelete(design)}><Trash2 size={16} /></button></div></div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

type StudentProfileForm = { display_name: string; college_name: string; department: string; register_number: string };

export function ProfileScreen() {
  const { id: userId, email } = useDesignifyUser();
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useQuery(profileQueryOptions(userId));
  const [form, setForm] = useState<StudentProfileForm>({ display_name: "", college_name: "", department: "", register_number: "" });
  const [saveMessage, setSaveMessage] = useState("");
  const [languageMessage, setLanguageMessage] = useState("");

  useEffect(() => {
    if (!profile) return;
    setForm({
      display_name: profile.display_name,
      college_name: profile.college_name,
      department: profile.department,
      register_number: profile.register_number,
    });
  }, [profile]);

  const saveProfile = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.from("profiles").update(form).eq("user_id", userId).select("*").single();
      if (error) throw error;
      return data;
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(profileQueryOptions(userId).queryKey, data);
      setSaveMessage("Your student profile is up to date.");
    },
    onError: () => setSaveMessage("We couldn't save your changes. Please try again."),
  });

  const saveLanguage = useMutation({
    mutationFn: (nextLanguage: typeof language) => savePreferredLanguage(userId, nextLanguage),
    onSuccess: async (data) => {
      queryClient.setQueryData(profileQueryOptions(userId).queryKey, data);
      setLanguageMessage(t("languageSaved"));
    },
    onError: () => setLanguageMessage(t("languageSaveError")),
  });

  function updateField(field: keyof StudentProfileForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setSaveMessage("");
  }

  if (isLoading) return <div className="inline-loading"><LoaderCircle size={18} className="spin" /> Opening your profile…</div>;

  return (
    <div className="workspace-page profile-page">
      <div className="page-kicker"><GraduationCap size={16} /> {t("aboutYou")}</div>
      <div className="page-heading-row"><div><h1>{t("studentProfile")}<span>.</span></h1><p>Your details make new designs quicker to start.</p></div><div className="profile-avatar-large">{form.display_name.trim().charAt(0).toUpperCase() || "S"}</div></div>
      <section className="profile-language-card" aria-labelledby="profile-language-heading">
        <div className="profile-language-copy"><span className="section-overline">{t("settings")}</span><h2 id="profile-language-heading">{t("language")}</h2><p>{t("languageSettingsHint")}</p></div>
        <LanguageSelector id="profile-language" onChange={(nextLanguage) => { setLanguageMessage(""); saveLanguage.mutate(nextLanguage); }} />
        <p className={languageMessage.startsWith("We couldn't") ? "inline-error" : "profile-saved-message"} role={languageMessage.startsWith("We couldn't") ? "alert" : "status"}>{saveLanguage.isPending ? t("saving") : languageMessage}</p>
      </section>
      <form className="profile-form-card" onSubmit={(event) => { event.preventDefault(); setSaveMessage(""); saveProfile.mutate(); }}>
        <div className="profile-form-intro"><span className="section-overline">{t("studentDetails")}</span><h2>{t("profileIntro")}</h2><p>{t("profileDescription")}</p></div>
        <div className="profile-form-grid">
          <label className="form-field"><span>{t("displayName")}</span><input value={form.display_name} onChange={(event) => updateField("display_name", event.target.value)} placeholder={t("yourName")} required /></label>
          <label className="form-field"><span>{t("emailAddress")}</span><input value={email} readOnly aria-readonly="true" /></label>
          <label className="form-field"><span>{t("college")}</span><input value={form.college_name} onChange={(event) => updateField("college_name", event.target.value)} placeholder={t("college")} /></label>
          <label className="form-field"><span>{t("department")}</span><input value={form.department} onChange={(event) => updateField("department", event.target.value)} placeholder={t("department")} /></label>
          <label className="form-field profile-register-field"><span>{t("registerNumber")}</span><input value={form.register_number} onChange={(event) => updateField("register_number", event.target.value)} placeholder={t("registerNumber")} /></label>
        </div>
        <div className="profile-form-footer"><p className={saveMessage.startsWith("We couldn't") ? "inline-error" : "profile-saved-message"} role={saveMessage.startsWith("We couldn't") ? "alert" : "status"}>{saveMessage}</p><button type="submit" className="button button-primary" disabled={saveProfile.isPending}>{saveProfile.isPending ? t("saving") : t("saveProfile")}{!saveProfile.isPending && <Check size={16} />}</button></div>
      </form>
      <div className="profile-private-note"><span><Check size={15} /></span><div><strong>Your profile is just for you.</strong><p>Only your signed-in account can view or change these details.</p></div></div>
    </div>
  );
}

export { AssistantScreen } from "./AssistantScreen";

export function DesignPreview({ type, templateKey, content, imageUrl }: { type: DesignType; templateKey: string; content: DesignContent; imageUrl?: string | null }) {
  return <DesignCanvas type={type} template={getTemplate(templateKey)} content={content} imageUrl={imageUrl ?? null} />;
}
