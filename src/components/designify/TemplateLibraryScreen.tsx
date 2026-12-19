import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Bookmark, BookmarkCheck, Eye, LoaderCircle, Search, Share2, Sparkles, X } from "lucide-react";

import { useDesignifyUser } from "@/components/designify/AppShell";
import { DesignCanvas } from "@/components/designify/DesignCanvas";
import { createInitialContent, DESIGN_TYPES, TEMPLATE_COLOR_FAMILIES, TEMPLATES, formatDesignType, getFavoriteTemplateKeys, getTemplateColorFamily, type DesignTemplate } from "@/lib/designify";
import { profileQueryOptions, toggleFavoriteTemplate } from "@/lib/designify-data";
import { useLanguage } from "@/components/designify/LanguageProvider";

export type TemplateLibrarySearch = {
  q: string;
  type: string;
  collection: string;
  saved: string;
  tier: string;
  color: string;
};

type TemplateLibraryScreenProps = {
  search: TemplateLibrarySearch;
  onSearchChange: (values: Partial<TemplateLibrarySearch>) => void;
};

function previewContent(template: DesignTemplate, compact = false) {
  const initial = createInitialContent(template.type, template, null);
  return {
    ...initial,
    headline: compact ? template.category : template.name,
    subtitle: compact ? "CAMPUS · 26" : template.category,
    body: compact ? " " : template.description,
    category: template.category,
    name: compact ? "Your name" : template.name,
    role: compact ? "Student" : template.category,
    education: compact ? "Degree · College" : initial.education,
    skills: compact ? "Research · Design" : initial.skills,
    experience: compact ? "Projects · Campus work" : initial.experience,
    studentName: compact ? "Your name" : initial.studentName,
    collegeName: compact ? "Your college" : initial.collegeName,
    department: compact ? "Your department" : initial.department,
    registerNumber: compact ? "Student ID" : initial.registerNumber,
    subject: compact ? template.category : template.name,
    backgroundColor: template.background,
    accentColor: template.accent,
    fontFamily: template.fontFamily ?? initial.fontFamily,
    slides: [{ title: template.category, body: compact ? " " : template.description }],
  };
}

export function TemplateLibraryScreen({ search, onSearchChange }: TemplateLibraryScreenProps) {
  const { t } = useLanguage();
  const { id: userId } = useDesignifyUser();
  const queryClient = useQueryClient();
  const { data: profile, isLoading, isError } = useQuery(profileQueryOptions(userId));
  const [favoriteError, setFavoriteError] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState<DesignTemplate | null>(null);
  const favorites = useMemo(() => new Set(getFavoriteTemplateKeys(profile?.preferences ?? {})), [profile?.preferences]);
  const categories = useMemo(() => [...new Set(TEMPLATES.map((template) => template.category))].sort(), []);
  const safeType = DESIGN_TYPES.some((entry) => entry.type === search.type) ? search.type : "all";
  const safeCollection = categories.includes(search.collection) ? search.collection : "all";
  const showSavedOnly = search.saved === "saved";
  const safeTier = search.tier === "free" || search.tier === "premium" ? search.tier : "all";
  const safeColor = TEMPLATE_COLOR_FAMILIES.find((family) => family === search.color) ?? "all";

  const favoriteMutation = useMutation({
    mutationFn: (templateKey: string) => toggleFavoriteTemplate(userId, templateKey),
    onSuccess: async () => {
      setFavoriteError("");
      await queryClient.invalidateQueries({ queryKey: profileQueryOptions(userId).queryKey });
    },
    onError: () => setFavoriteError("We couldn't update your saved templates. Please try again."),
  });

  const filteredTemplates = useMemo(() => {
    const query = search.q.trim().toLocaleLowerCase();
    return TEMPLATES.filter((template) => {
      const tool = DESIGN_TYPES.find((entry) => entry.type === template.type);
      const matchesQuery = !query || [template.name, template.description, template.category, tool?.title ?? ""]
        .some((value) => value.toLocaleLowerCase().includes(query));
      return matchesQuery
        && (safeType === "all" || template.type === safeType)
        && (safeCollection === "all" || template.category === safeCollection)
        && (safeTier === "all" || (safeTier === "premium" ? template.isPremium === true : template.isPremium !== true))
        && (safeColor === "all" || getTemplateColorFamily(template) === safeColor)
        && (!showSavedOnly || favorites.has(template.key));
    });
  }, [favorites, safeCollection, safeColor, safeTier, safeType, search.q, showSavedOnly]);

  async function shareTemplate(templateKey: string, templateType: string, templateName: string) {
    const shareUrl = new URL(`/editor/${templateType}`, window.location.origin);
    shareUrl.searchParams.set("template", templateKey);
    try {
      const nativeShare = Reflect.get(navigator, "share");
      if (typeof nativeShare === "function") {
        await nativeShare.call(navigator, { title: `${templateName} — Designify`, url: shareUrl.toString() });
      } else {
        await navigator.clipboard.writeText(shareUrl.toString());
      }
      setShareMessage(typeof nativeShare === "function" ? "Template link shared." : "Template link copied to your clipboard.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareMessage("Sharing isn’t available here. Open the template to use it instead.");
    }
  }

  if (isLoading) return <div className="inline-loading"><LoaderCircle size={18} className="spin" /> Loading your template library…</div>;
  if (isError || !profile) return <div className="empty-state"><Bookmark size={27} /><h2>Your template library couldn't load.</h2><p>Please refresh and try again.</p></div>;

  return (
    <div className="workspace-page template-library-page">
      <div className="page-kicker"><Sparkles size={15} /> {t("templateLibrary")}</div>
      <div className="page-heading-row template-library-heading">
        <div><h1>{t("browseTemplates")}<span>.</span></h1><p>Start with a polished template, then make every detail yours.</p></div>
        <div className="template-library-heading-actions"><Link to="/my-designs" className="button button-secondary">{t("myDesigns")}</Link><Link to="/editor/$type" params={{ type: "poster" }} className="button button-primary">{t("startCreating")} <ArrowRight size={16} /></Link></div>
      </div>

      <section className="template-library-tools" aria-label="Search and filter templates">
        <label className="template-search-field"><Search size={17} /><input aria-label={`${t("search")} ${t("templates")}`} type="search" value={search.q} onChange={(event) => onSearchChange({ q: event.target.value })} placeholder={`${t("search")} ${t("templates")}`} /></label>
        <label className="template-filter-field"><span>{t("allTools")}</span><select aria-label={`${t("category")} ${t("templates")}`} value={safeType} onChange={(event) => onSearchChange({ type: event.target.value })}><option value="all">{t("allTools")}</option>{DESIGN_TYPES.map((entry) => <option key={entry.type} value={entry.type}>{entry.title}</option>)}</select></label>
        <label className="template-filter-field"><span>Collection</span><select aria-label="Filter by collection" value={safeCollection} onChange={(event) => onSearchChange({ collection: event.target.value })}><option value="all">All collections</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
        <label className="template-filter-field"><span>Access</span><select aria-label="Filter by access" value={safeTier} onChange={(event) => onSearchChange({ tier: event.target.value })}><option value="all">Free &amp; premium</option><option value="free">Free templates</option><option value="premium">Premium templates</option></select></label>
        <label className="template-filter-field"><span>Colour</span><select aria-label="Filter by colour" value={safeColor} onChange={(event) => onSearchChange({ color: event.target.value })}><option value="all">All colours</option>{TEMPLATE_COLOR_FAMILIES.map((family) => <option key={family} value={family}>{family}</option>)}</select></label>
        <button type="button" className={`template-saved-filter${showSavedOnly ? " template-saved-filter-active" : ""}`} aria-pressed={showSavedOnly} onClick={() => onSearchChange({ saved: showSavedOnly ? "all" : "saved" })}><BookmarkCheck size={15} /> {t("saved")} <span>{favorites.size}</span></button>
      </section>

      <div className="template-library-summary"><span>{filteredTemplates.length} {filteredTemplates.length === 1 ? "template" : "templates"}</span><span>{TEMPLATES.length} ready-to-edit designs · 20 or more in every design tool</span></div>
      {favoriteError && <p className="inline-error" role="alert">{favoriteError}</p>}
      {shareMessage && <p className="template-share-status" role="status">{shareMessage}</p>}
      {filteredTemplates.length === 0 ? (
        <div className="empty-state template-library-empty"><span className="empty-state-icon"><Search size={24} /></span><span className="section-overline">NO MATCHES YET</span><h2>{showSavedOnly ? "No saved templates here yet." : "Try a different search."}</h2><p>{showSavedOnly ? "Save a template with the bookmark button and it will be waiting here." : "Clear a filter or search for another style."}</p><button type="button" className="button button-secondary" onClick={() => onSearchChange({ q: "", type: "all", collection: "all", saved: "all", tier: "all", color: "all" })}>Clear filters</button></div>
      ) : (
        <div className="template-library-grid">
          {filteredTemplates.map((template) => {
            const tool = DESIGN_TYPES.find((entry) => entry.type === template.type);
            const isSaved = favorites.has(template.key);
            const content = previewContent(template, true);
            return (
              <article className="template-library-card" key={template.key}>
                <div className="template-card-art" style={{ backgroundColor: template.background }}>
                  <DesignCanvas type={template.type} template={template} content={content} className="template-gallery-preview-canvas template-gallery-compact-canvas" />
                  {template.isPremium && <span className="template-premium-badge template-gallery-premium">Premium</span>}
                  <button type="button" className="template-preview-action" aria-label={`${t("preview")}: ${template.name}`} onClick={() => setPreviewTemplate(template)}><Eye size={15} /> {t("preview")}</button>
                </div>
                <div className="template-card-copy"><span>{tool?.shortTitle ?? "Design"} <i /> {template.category} <i /> {getTemplateColorFamily(template)}</span><h2>{template.name}</h2><p>{template.description}</p></div>
                <div className="template-card-actions"><button type="button" className={`template-favorite-button${isSaved ? " template-favorite-active" : ""}`} aria-label={isSaved ? `Remove ${template.name} from saved templates` : `Save ${template.name} template`} disabled={favoriteMutation.isPending} onClick={() => { setFavoriteError(""); favoriteMutation.mutate(template.key); }}>
                  {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{isSaved ? t("saved") : t("save")}
                </button><button type="button" className="template-share-button" aria-label={`${t("share")}: ${template.name}`} onClick={() => void shareTemplate(template.key, template.type, template.name)}><Share2 size={15} /><span>{t("share")}</span></button></div>
                <Link to="/editor/$type" params={{ type: template.type }} search={{ template: template.key }} className="template-use-link">{t("useDesign")} <ArrowRight size={14} /></Link>
              </article>
            );
          })}
        </div>
      )}
      {previewTemplate && (
        <div className="template-preview-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setPreviewTemplate(null); }}>
          <section className="template-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="template-preview-title" onKeyDown={(event) => { if (event.key === "Escape") setPreviewTemplate(null); }}>
            <div className="template-preview-dialog-head"><div><span className="section-overline">{formatDesignType(previewTemplate.type)} · {getTemplateColorFamily(previewTemplate)}</span><h2 id="template-preview-title">{previewTemplate.name}</h2><p>{previewTemplate.description}</p></div><button type="button" className="icon-button" aria-label="Close preview" onClick={() => setPreviewTemplate(null)}><X size={18} /></button></div>
            <div className="template-preview-dialog-art" style={{ backgroundColor: previewTemplate.background }}><DesignCanvas type={previewTemplate.type} template={previewTemplate} content={previewContent(previewTemplate)} className="template-gallery-preview-canvas" /></div>
            <div className="template-preview-dialog-actions"><button type="button" className="button button-secondary" onClick={() => setPreviewTemplate(null)}>{t("browseTemplates")}</button><Link to="/editor/$type" params={{ type: previewTemplate.type }} search={{ template: previewTemplate.key }} className="button button-primary">{t("useDesign")} <ArrowRight size={15} /></Link></div>
          </section>
        </div>
      )}
    </div>
  );
}