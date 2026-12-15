import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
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
  WandSparkles,
} from "lucide-react";

import { useDesignifyUser } from "@/components/designify/AppShell";
import { DesignCanvas } from "@/components/designify/DesignCanvas";
import {
  COLOR_PALETTES,
  DESIGN_TYPES,
  TEMPLATES,
  formatDesignType,
  getTemplate,
  parseDesignContent,
  type DesignContent,
  type DesignRow,
  type DesignType,
} from "@/lib/designify";
import { designsQueryOptions, profileQueryOptions } from "@/lib/designify-data";
import { getDesignAdvice } from "@/lib/designify-ai.functions";
import { supabase } from "@/integrations/supabase/client";

const serviceIcons = {
  poster: FileImage,
  presentation: Presentation,
  resume: FileUser,
  cover: BookOpenCheck,
} satisfies Record<DesignType, typeof FileImage>;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en", { month: "short", day: "numeric" });
}

function MiniDesign({ design, compact = false }: { design: DesignRow; compact?: boolean }) {
  const content = parseDesignContent(design.content);
  const type = DESIGN_TYPES.find((entry) => entry.type === design.design_type)?.type ?? "poster";
  const labels: Record<DesignType, string> = {
    poster: content.category || "POSTER",
    presentation: "PRESENTATION",
    resume: "PROFILE",
    cover: content.department || "ACADEMIC PROJECT",
  };

  return (
    <div className={`mini-design mini-design-${type}${compact ? " mini-design-compact" : ""}`} style={{ backgroundColor: content.backgroundColor, color: getTemplate(design.template_key).ink }}>
      <span className="mini-design-shape" style={{ backgroundColor: content.accentColor }} />
      <span className="mini-design-label">{labels[type]}</span>
      <strong>{type === "cover" ? content.subject || design.title : type === "resume" ? content.name || design.title : content.headline || design.title}</strong>
      {!compact && <span className="mini-design-subtitle">{content.subtitle || content.body || "A fresh idea, made yours."}</span>}
      <span className="mini-design-mark">D.</span>
    </div>
  );
}

export function DashboardScreen() {
  const { id: userId, displayName } = useDesignifyUser();
  const { data: profile } = useQuery(profileQueryOptions(userId));
  const { data: designs = [], isLoading, isError } = useQuery(designsQueryOptions(userId));
  const firstName = profile?.display_name?.trim().split(/\s+/)[0] || displayName.split(/\s+/)[0] || "there";
  const recentDesigns = designs.slice(0, 3);

  return (
    <div className="workspace-page dashboard-page">
      <section className="dashboard-welcome">
        <div className="welcome-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR CREATIVE SPACE</div>
          <h1>Good ideas look<br /><span>good on you, {firstName}.</span></h1>
          <p>Pick a project, find your flow, and make something you’ll love to share.</p>
          <Link to="/editor/$type" params={{ type: "poster" }} className="button button-primary">Start creating <ArrowRight size={17} /></Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="welcome-note welcome-note-back"><span>MAKE ROOM</span><strong>FOR<br />GOOD<br /><em>IDEAS</em></strong><i>✳</i></div>
          <div className="welcome-note welcome-note-front"><span>DESIGNIFY · 01</span><strong>YOUR<br />NEXT BIG<br /><em>THING.</em></strong><div>MADE BY YOU <b>↗</b></div></div>
          <span className="welcome-art-spark">✳</span>
        </div>
        <div className="welcome-index"><span>01</span><i /> YOUR IDEAS, IN MOTION</div>
      </section>

      <section className="workspace-section">
        <div className="section-title-row">
          <div><span className="section-overline">PICK YOUR PROJECT</span><h2>What are we making today?</h2></div>
          <span className="quiet-count">04 CREATIVE TOOLS</span>
        </div>
        <div className="tool-grid">
          {DESIGN_TYPES.map((service, index) => {
            const Icon = serviceIcons[service.type];
            const template = TEMPLATES.find((item) => item.type === service.type);
            return (
              <Link key={service.type} to="/editor/$type" params={{ type: service.type }} search={template ? { template: template.key } : {}} className={`tool-card tool-card-${service.type}`}>
                <div className="tool-card-top"><span className="tool-card-number">0{index + 1}</span><span className="tool-card-icon"><Icon size={21} strokeWidth={1.7} /></span><ArrowUpRight size={17} className="tool-card-arrow" /></div>
                <div className="tool-card-art"><div className="tool-card-art-sheet"><span>{service.type === "poster" ? "CAMPUS · 2026" : service.type === "presentation" ? "FIELD NOTES" : service.type === "resume" ? "YOUR PROFILE" : "SUBMITTED BY"}</span><strong>{service.type === "poster" ? <>MAKE<br /><em>NOISE.</em></> : service.type === "presentation" ? <>Ideas<br /><em>in focus.</em></> : service.type === "resume" ? <>YOUR<br /><em>STORY.</em></> : <>A fresh<br /><em>start.</em></>}</strong><i /></div></div>
                <div className="tool-card-copy"><h3>{service.title}</h3><p>{service.description}</p></div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="workspace-section dashboard-bottom-grid">
        <div className="recent-panel">
          <div className="section-title-row compact-title-row">
            <div><span className="section-overline">PICK UP WHERE YOU LEFT OFF</span><h2>Your recent work</h2></div>
            <Link to="/my-designs" className="text-link">See all <ArrowRight size={15} /></Link>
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
  const { id: userId } = useDesignifyUser();
  const queryClient = useQueryClient();
  const { data: designs = [], isLoading, isError } = useQuery(designsQueryOptions(userId));
  const [deleteError, setDeleteError] = useState("");
  const removeDesign = useMutation({
    mutationFn: async (designId: string) => {
      const { data: existing } = await supabase.from("designs").select("content").eq("id", designId).eq("user_id", userId).maybeSingle();
      const { error } = await supabase.from("designs").delete().eq("id", designId).eq("user_id", userId);
      if (error) throw error;
      const imagePath = existing ? parseDesignContent(existing.content).imagePath : "";
      if (imagePath) await supabase.storage.from("design-uploads").remove([imagePath]);
      return designId;
    },
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ["designify", "designs", userId] }),
    onError: () => setDeleteError("We couldn't delete that design. Please try again."),
  });

  function confirmDelete(design: DesignRow) {
    if (!window.confirm(`Delete “${design.title}”? This cannot be undone.`)) return;
    setDeleteError("");
    removeDesign.mutate(design.id);
  }

  return (
    <div className="workspace-page library-page">
      <div className="page-kicker"><FolderOpen size={15} /> YOUR CREATIVE ARCHIVE</div>
      <div className="page-heading-row"><div><h1>My designs<span>.</span></h1><p>All your saved ideas, ready to keep growing.</p></div><Link to="/editor/$type" params={{ type: "poster" }} className="button button-primary"><span className="button-plus">+</span> New design</Link></div>
      <div className="library-toolbar"><span>{designs.length.toString().padStart(2, "0")} SAVED {designs.length === 1 ? "PROJECT" : "PROJECTS"}</span><span className="library-toolbar-note"><Palette size={14} /> Your work is private to your account</span></div>
      {deleteError && <p className="inline-error" role="alert">{deleteError}</p>}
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
                <div className="design-library-info"><div><span className="design-type-label">{formatDesignType(design.design_type)} · {formatDate(design.updated_at)}</span><h2>{design.title}</h2></div><button className="icon-button delete-design-button" type="button" aria-label={`Delete ${design.title}`} disabled={removeDesign.isPending} onClick={() => confirmDelete(design)}><Trash2 size={16} /></button></div>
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
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useQuery(profileQueryOptions(userId));
  const [form, setForm] = useState<StudentProfileForm>({ display_name: "", college_name: "", department: "", register_number: "" });
  const [saveMessage, setSaveMessage] = useState("");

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

  function updateField(field: keyof StudentProfileForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setSaveMessage("");
  }

  if (isLoading) return <div className="inline-loading"><LoaderCircle size={18} className="spin" /> Opening your profile…</div>;

  return (
    <div className="workspace-page profile-page">
      <div className="page-kicker"><GraduationCap size={16} /> ABOUT YOU</div>
      <div className="page-heading-row"><div><h1>Student profile<span>.</span></h1><p>Your details make new designs quicker to start.</p></div><div className="profile-avatar-large">{form.display_name.trim().charAt(0).toUpperCase() || "S"}</div></div>
      <form className="profile-form-card" onSubmit={(event) => { event.preventDefault(); setSaveMessage(""); saveProfile.mutate(); }}>
        <div className="profile-form-intro"><span className="section-overline">YOUR DETAILS</span><h2>A little context goes a long way.</h2><p>We’ll remember these details for your next resume or assignment cover.</p></div>
        <div className="profile-form-grid">
          <label className="form-field"><span>Display name</span><input value={form.display_name} onChange={(event) => updateField("display_name", event.target.value)} placeholder="Your name" required /></label>
          <label className="form-field"><span>Email address</span><input value={email} readOnly aria-readonly="true" /></label>
          <label className="form-field"><span>College or university</span><input value={form.college_name} onChange={(event) => updateField("college_name", event.target.value)} placeholder="Your college" /></label>
          <label className="form-field"><span>Department</span><input value={form.department} onChange={(event) => updateField("department", event.target.value)} placeholder="e.g. Computer Science" /></label>
          <label className="form-field profile-register-field"><span>Register number</span><input value={form.register_number} onChange={(event) => updateField("register_number", event.target.value)} placeholder="Your student number" /></label>
        </div>
        <div className="profile-form-footer"><p className={saveMessage.startsWith("We couldn't") ? "inline-error" : "profile-saved-message"} role={saveMessage.startsWith("We couldn't") ? "alert" : "status"}>{saveMessage}</p><button type="submit" className="button button-primary" disabled={saveProfile.isPending}>{saveProfile.isPending ? "Saving…" : "Save profile"}{!saveProfile.isPending && <Check size={16} />}</button></div>
      </form>
      <div className="profile-private-note"><span><Check size={15} /></span><div><strong>Your profile is just for you.</strong><p>Only your signed-in account can view or change these details.</p></div></div>
    </div>
  );
}

export function AssistantScreen() {
  const generateAdvice = useServerFn(getDesignAdvice);
  const [brief, setBrief] = useState("");
  const adviceMutation = useMutation({ mutationFn: (value: string) => generateAdvice({ data: { brief: value } }) });
  const advice = adviceMutation.data;

  const suggestions = useMemo(() => advice?.guidance ?? [], [advice]);

  return (
    <div className="workspace-page assistant-page">
      <div className="page-kicker"><Sparkles size={15} /> A CREATIVE SPARK</div>
      <div className="assistant-heading"><div><h1>Meet your AI<br /><span>design assistant.</span></h1><p>Tell it what you’re working on. Get a creative direction, a palette, and a few practical next steps.</p></div><div className="assistant-orbit" aria-hidden="true"><span>✳</span><i /><b /></div></div>
      <div className="assistant-layout">
        <form className="assistant-prompt-card" onSubmit={(event) => { event.preventDefault(); adviceMutation.mutate(brief.trim()); }}>
          <div className="assistant-card-top"><span><WandSparkles size={16} /> DESIGN BRIEF</span><span>01 / 01</span></div>
          <label htmlFor="design-brief" className="assistant-prompt-label">What are you dreaming up?</label>
          <textarea id="design-brief" value={brief} onChange={(event) => setBrief(event.target.value)} minLength={8} maxLength={1000} placeholder="I’m making a poster for our college sustainability week. I want it to feel hopeful, bold, and easy to read from across campus…" required />
          <div className="assistant-prompt-footer"><span>{brief.length}/1000 · Be as specific as you like</span><button type="submit" className="button button-primary" disabled={adviceMutation.isPending || brief.trim().length < 8}>{adviceMutation.isPending ? <><LoaderCircle size={16} className="spin" /> Thinking…</> : <>Get ideas <ArrowRight size={16} /></>}</button></div>
          {adviceMutation.isError && <p className="assistant-error" role="alert">{adviceMutation.error instanceof Error ? adviceMutation.error.message : "We couldn't create ideas right now. Your brief is still here—try again in a moment."}</p>}
        </form>
        <aside className="assistant-hint-card"><span className="assistant-hint-icon"><Sparkles size={18} /></span><span className="section-overline">A GOOD BRIEF INCLUDES</span><h2>A little detail<br />makes a big difference.</h2><ul><li><span>01</span> What you’re creating</li><li><span>02</span> Who it’s for</li><li><span>03</span> The feeling you want</li></ul><p>Powered by Designify AI. Suggestions are a starting point—make them your own.</p></aside>
      </div>
      {advice && (
        <section className="advice-results" aria-live="polite">
          <div className="advice-results-header"><div><span className="section-overline">YOUR CREATIVE DIRECTION</span><h2>{advice.concept}</h2></div><button type="button" className="text-link" onClick={() => { adviceMutation.reset(); setBrief(""); }}>New brief <ArrowRight size={15} /></button></div>
          <div className="advice-result-grid">
            <article className="advice-result-card advice-palette-card"><span className="advice-card-label"><Palette size={15} /> COLOUR PALETTE</span><div className="palette-swatches">{advice.palette.map((swatch, index) => <div key={`${swatch.hex}-${index}`} className="palette-swatch" style={{ backgroundColor: swatch.hex }} title={`${swatch.label} ${swatch.hex}`}><span>{swatch.label} {swatch.hex}</span></div>)}</div><p>Use one shade as your anchor and let the rest bring contrast.</p></article>
            <article className="advice-result-card"><span className="advice-card-label"><FileImage size={15} /> TEMPLATE DIRECTION</span><h3>{advice.template}</h3><p>{advice.layout}</p></article>
            <article className="advice-result-card advice-guidance-card"><span className="advice-card-label"><Check size={15} /> TRY THESE NEXT</span>{suggestions.map((tip, index) => <p key={`${tip}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span>{tip}</p>)}</article>
          </div>
          <div className="assistant-result-cta"><span>Ready to turn a suggestion into something real?</span><Link to="/editor/$type" params={{ type: "poster" }} className="button button-secondary">Open a poster canvas <ArrowUpRight size={15} /></Link></div>
        </section>
      )}
    </div>
  );
}

export function DesignPreview({ type, templateKey, content, imageUrl }: { type: DesignType; templateKey: string; content: DesignContent; imageUrl?: string | null }) {
  return <DesignCanvas type={type} template={getTemplate(templateKey)} content={content} imageUrl={imageUrl ?? null} />;
}
