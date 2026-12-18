import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Bookmark, BookmarkCheck, LoaderCircle, Search, Share2, Sparkles } from "lucide-react";

import { useDesignifyUser } from "@/components/designify/AppShell";
import { DESIGN_TYPES, TEMPLATES, formatDesignType, getFavoriteTemplateKeys } from "@/lib/designify";
import { profileQueryOptions, toggleFavoriteTemplate } from "@/lib/designify-data";

export type TemplateLibrarySearch = {
  q: string;
  type: string;
  collection: string;
  saved: string;
  tier: string;
};

type TemplateLibraryScreenProps = {
  search: TemplateLibrarySearch;
  onSearchChange: (values: Partial<TemplateLibrarySearch>) => void;
};

export function TemplateLibraryScreen({ search, onSearchChange }: TemplateLibraryScreenProps) {
  const { id: userId } = useDesignifyUser();
  const queryClient = useQueryClient();
  const { data: profile, isLoading, isError } = useQuery(profileQueryOptions(userId));
  const [favoriteError, setFavoriteError] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const favorites = useMemo(() => new Set(getFavoriteTemplateKeys(profile?.preferences ?? {})), [profile?.preferences]);
  const categories = useMemo(() => [...new Set(TEMPLATES.map((template) => template.category))].sort(), []);
  const safeType = DESIGN_TYPES.some((entry) => entry.type === search.type) ? search.type : "all";
  const safeCollection = categories.includes(search.collection) ? search.collection : "all";
  const showSavedOnly = search.saved === "saved";
  const safeTier = search.tier === "free" || search.tier === "premium" ? search.tier : "all";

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
        && (!showSavedOnly || favorites.has(template.key));
    });
  }, [favorites, safeCollection, safeTier, safeType, search.q, showSavedOnly]);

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
      <div className="page-kicker"><Sparkles size={15} /> THE DESIGN LIBRARY</div>
      <div className="page-heading-row template-library-heading">
        <div><h1>Find your next look<span>.</span></h1><p>Start with a polished template, then make every detail yours.</p></div>
        <div className="template-library-heading-actions"><Link to="/my-designs" className="button button-secondary">My designs</Link><Link to="/editor/$type" params={{ type: "poster" }} className="button button-primary">Start from scratch <ArrowRight size={16} /></Link></div>
      </div>

      <section className="template-library-tools" aria-label="Search and filter templates">
        <label className="template-search-field"><Search size={17} /><input aria-label="Search templates" type="search" value={search.q} onChange={(event) => onSearchChange({ q: event.target.value })} placeholder="Search templates, tools, or styles" /></label>
        <label className="template-filter-field"><span>Design tool</span><select aria-label="Filter by design tool" value={safeType} onChange={(event) => onSearchChange({ type: event.target.value })}><option value="all">All design tools</option>{DESIGN_TYPES.map((entry) => <option key={entry.type} value={entry.type}>{entry.title}</option>)}</select></label>
        <label className="template-filter-field"><span>Collection</span><select aria-label="Filter by collection" value={safeCollection} onChange={(event) => onSearchChange({ collection: event.target.value })}><option value="all">All collections</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
        <label className="template-filter-field"><span>Access</span><select aria-label="Filter by access" value={safeTier} onChange={(event) => onSearchChange({ tier: event.target.value })}><option value="all">Free &amp; premium</option><option value="free">Free templates</option><option value="premium">Premium templates</option></select></label>
        <button type="button" className={`template-saved-filter${showSavedOnly ? " template-saved-filter-active" : ""}`} aria-pressed={showSavedOnly} onClick={() => onSearchChange({ saved: showSavedOnly ? "all" : "saved" })}><BookmarkCheck size={15} /> Saved <span>{favorites.size}</span></button>
      </section>

      <div className="template-library-summary"><span>{filteredTemplates.length} {filteredTemplates.length === 1 ? "template" : "templates"}</span><span>{TEMPLATES.length} ready-to-edit designs · all available to use</span></div>
      {favoriteError && <p className="inline-error" role="alert">{favoriteError}</p>}
      {shareMessage && <p className="template-share-status" role="status">{shareMessage}</p>}
      {filteredTemplates.length === 0 ? (
        <div className="empty-state template-library-empty"><span className="empty-state-icon"><Search size={24} /></span><span className="section-overline">NO MATCHES YET</span><h2>{showSavedOnly ? "No saved templates here yet." : "Try a different search."}</h2><p>{showSavedOnly ? "Save a template with the bookmark button and it will be waiting here." : "Clear a filter or search for another style."}</p><button type="button" className="button button-secondary" onClick={() => onSearchChange({ q: "", type: "all", collection: "all", saved: "all", tier: "all" })}>Clear filters</button></div>
      ) : (
        <div className="template-library-grid">
          {filteredTemplates.map((template) => {
            const tool = DESIGN_TYPES.find((entry) => entry.type === template.type);
            const isSaved = favorites.has(template.key);
            const previewTitle = template.type === "logo" || template.type === "business-card" ? "MAKE YOUR MARK" : template.name.toUpperCase();
            return (
              <article className="template-library-card" key={template.key}>
                <Link to="/editor/$type" params={{ type: template.type }} search={{ template: template.key }} className="template-card-open" aria-label={`Use ${template.name} template`}>
                  <div className={`template-preview template-preview-${template.type}`} style={{ backgroundColor: template.background, color: template.ink }}>
                    <div className="template-preview-meta"><span className="template-preview-tag">{formatDesignType(template.type)}</span>{template.isPremium && <span className="template-premium-badge">Premium</span>}</div>
                    <strong>{previewTitle}</strong>
                    <small>{template.category} · DESIGNIFY</small>
                    <i aria-hidden="true" style={{ borderColor: template.accent }} />
                  </div>
                  <div className="template-card-copy"><span>{tool?.shortTitle ?? "Design"} <i /> {template.category}</span><h2>{template.name}</h2><p>{template.description}</p></div>
                </Link>
                <div className="template-card-actions"><button type="button" className={`template-favorite-button${isSaved ? " template-favorite-active" : ""}`} aria-label={isSaved ? `Remove ${template.name} from saved templates` : `Save ${template.name} template`} disabled={favoriteMutation.isPending} onClick={() => { setFavoriteError(""); favoriteMutation.mutate(template.key); }}>
                  {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{isSaved ? "Saved" : "Save template"}
                </button><button type="button" className="template-share-button" aria-label={`Share ${template.name} template`} onClick={() => void shareTemplate(template.key, template.type, template.name)}><Share2 size={15} /><span>Share</span></button></div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}