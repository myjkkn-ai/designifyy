import { useMemo, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Bookmark,
  BookmarkCheck,
  Check,
  FileImage,
  FileUser,
  FolderOpen,
  Heart,
  LoaderCircle,
  Palette,
  Presentation,
  Search,
  Share2,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { useDesignifyUser } from "@/components/designify/AppShell";
import { VoiceInput } from "@/components/designify/VoiceInput";
import { getDesignAdvice } from "@/lib/designify-ai.functions";
import { profileQueryOptions, toggleFavoriteTemplate } from "@/lib/designify-data";
import { AI_ASSISTANT_CATEGORIES, AI_ASSISTANT_TEMPLATES, getFavoriteTemplateKeys, type DesignTemplate } from "@/lib/designify";
import { useLanguage } from "@/components/designify/LanguageProvider";
import type { DesignifyMessage } from "@/lib/designify-i18n";

export type AssistantLibrarySearch = { category: string; q: string; saved: string };

type AssistantScreenProps = {
  search: AssistantLibrarySearch;
  onSearchChange: (values: Partial<AssistantLibrarySearch>) => void;
};

function AssistantTemplateArtwork({ template }: { template: DesignTemplate }) {
  const type = template.type;
  const title = template.name.length > 24 ? `${template.name.slice(0, 22)}…` : template.name;
  const category = template.category.split("·").at(-1)?.trim() ?? template.category;
  return (
    <svg className={`assistant-template-artwork assistant-artwork-${type} assistant-artwork-${template.layoutStyle ?? "editorial"}`} viewBox="0 0 320 210" role="img" aria-label={`${template.name} visual preview`} style={{ fontFamily: template.fontFamily ?? "DM Sans" }}>
      <defs><linearGradient id={`assistant-${template.key}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={template.background} /><stop offset="100%" stopColor={template.accent} stopOpacity=".75" /></linearGradient></defs>
      <rect width="320" height="210" rx="14" fill={`url(#assistant-${template.key})`} />
      <circle cx="281" cy="30" r="56" fill={template.accent} opacity=".17" />
      <circle cx="290" cy="30" r="38" fill="none" stroke={template.ink} strokeOpacity=".23" />
      <text x="20" y="26" fill={template.ink} opacity=".72" fontSize="8" fontWeight="800" letterSpacing="1.7">DESIGNIFY · {category.toUpperCase().slice(0, 22)}</text>
      {type === "resume" ? (
        <>
          <rect x="18" y="40" width="284" height="151" rx="9" fill={template.background} fillOpacity=".92" />
          <circle cx="56" cy="74" r="19" fill={template.accent} />
          <rect x="85" y="58" width="114" height="8" rx="4" fill={template.ink} opacity=".8" />
          <rect x="85" y="73" width="77" height="5" rx="2.5" fill={template.accent} />
          <rect x="32" y="109" width="74" height="4" rx="2" fill={template.accent} />
          <rect x="32" y="120" width="67" height="3" rx="1.5" fill={template.ink} opacity=".2" />
          <rect x="32" y="129" width="61" height="3" rx="1.5" fill={template.ink} opacity=".2" />
          <rect x="126" y="108" width="143" height="4" rx="2" fill={template.accent} />
          {[0, 1, 2, 3].map((line) => <rect key={line} x="126" y={120 + line * 11} width={138 - line * 10} height="3" rx="1.5" fill={template.ink} opacity=".2" />)}
        </>
      ) : type === "presentation" ? (
        <>
          <rect x="19" y="43" width="282" height="148" rx="8" fill={template.background} fillOpacity=".92" />
          <rect x="19" y="43" width="10" height="148" rx="5" fill={template.accent} />
          <text x="43" y="91" fill={template.ink} fontSize="18" fontWeight="800">{title}</text>
          <rect x="44" y="103" width="132" height="4" rx="2" fill={template.accent} />
          <rect x="44" y="117" width="150" height="3" rx="1.5" fill={template.ink} opacity=".22" />
          <rect x="44" y="127" width="122" height="3" rx="1.5" fill={template.ink} opacity=".22" />
          <path d="M213 150 L232 127 L248 139 L273 105" fill="none" stroke={template.accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="273" cy="105" r="5" fill={template.accent} />
        </>
      ) : type === "cover" || type === "project-report" ? (
        <>
          <rect x="35" y="39" width="250" height="155" rx="5" fill={template.background} fillOpacity=".9" stroke={template.accent} strokeWidth="2" />
          <rect x="50" y="53" width="220" height="127" rx="2" fill="none" stroke={template.accent} strokeOpacity=".45" />
          <circle cx="160" cy="79" r="13" fill={template.accent} opacity=".84" />
          <text x="160" y="119" fill={template.ink} fontSize="17" textAnchor="middle" fontWeight="800">{title}</text>
          <rect x="103" y="132" width="114" height="4" rx="2" fill={template.accent} />
          <rect x="117" y="145" width="86" height="3" rx="1.5" fill={template.ink} opacity=".35" />
          <rect x="130" y="160" width="60" height="3" rx="1.5" fill={template.ink} opacity=".2" />
        </>
      ) : (
        <>
          {template.assistantCategory === "birthday" && <g fill={template.accent} opacity=".72"><circle cx="48" cy="73" r="6" /><circle cx="273" cy="157" r="8" /><circle cx="252" cy="65" r="4" /><path d="M76 47v20m-4-16 8 8m0-8-8 8M240 129v20m-4-16 8 8m0-8-8 8" stroke={template.accent} strokeWidth="3" /></g>}
          {template.assistantCategory === "marriage" && <g fill="none" stroke={template.accent} strokeWidth="2" opacity=".78"><circle cx="48" cy="63" r="12" /><circle cx="48" cy="63" r="4" fill={template.accent} /><circle cx="270" cy="150" r="13" /><circle cx="270" cy="150" r="4" fill={template.accent} /><path d="M48 75c8 12 17 17 25 21m197 39c-9-10-16-17-24-20" /></g>}
          {(template.assistantCategory === "birthday" || template.assistantCategory === "marriage") ? <rect x="28" y="45" width="264" height="145" rx="54" fill={template.background} fillOpacity=".44" stroke={template.accent} strokeOpacity=".55" /> : <path d="M20 167 Q93 140 149 168 T300 159" fill="none" stroke={template.accent} strokeOpacity=".5" strokeWidth="2" />}
          {template.assistantCategory === "social-media" && <rect x="219" y="79" width="65" height="78" rx="12" fill={template.accent} opacity=".22" />}
          <rect x="32" y="64" width="46" height="4" rx="2" fill={template.accent} />
          <text x="32" y="111" fill={template.ink} fontSize={title.length > 18 ? "16" : "20"} fontWeight="800">{title.toUpperCase()}</text>
          <rect x="32" y="123" width="124" height="4" rx="2" fill={template.accent} opacity=".88" />
          <rect x="32" y="137" width="163" height="3" rx="1.5" fill={template.ink} opacity=".3" />
          <rect x="32" y="146" width="130" height="3" rx="1.5" fill={template.ink} opacity=".22" />
          {type === "invitation-card" && <text x="32" y="171" fill={template.ink} opacity=".65" fontSize="7" fontWeight="700" letterSpacing="1.3">A DAY TO REMEMBER · SAVE THE DATE</text>}
        </>
      )}
      <rect x="20" y="193" width="30" height="4" rx="2" fill={template.accent} />
      <text x="298" y="198" fill={template.ink} opacity=".68" fontSize="8" textAnchor="end" fontWeight="800">EDITABLE · 01</text>
    </svg>
  );
}

export function AssistantScreen({ search, onSearchChange }: AssistantScreenProps) {
  const { id: userId } = useDesignifyUser();
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const { data: profile } = useQuery(profileQueryOptions(userId));
  const generateAdvice = useServerFn(getDesignAdvice);
  const [brief, setBrief] = useState("");
  const [favoriteError, setFavoriteError] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const favorites = useMemo(() => new Set(getFavoriteTemplateKeys(profile?.preferences ?? {})), [profile?.preferences]);
  const activeCategory = AI_ASSISTANT_CATEGORIES.find((entry) => entry.id === search.category) ?? AI_ASSISTANT_CATEGORIES[0]!;
  const categoryMessage: Record<typeof activeCategory.id, DesignifyMessage> = {
    birthday: "birthdayDesigns",
    resume: "resumeBuilder",
    ppt: "pptDesigns",
    "college-events": "collegeEventDesigns",
    marriage: "marriageInvitation",
    "assignment-cover": "assignmentCoverPages",
    "social-media": "socialMediaDesigns",
  };
  const categoryDescriptionMessage: Record<typeof activeCategory.id, DesignifyMessage> = {
    birthday: "assistantBirthdayCategoryDescription",
    resume: "assistantResumeCategoryDescription",
    ppt: "assistantPptCategoryDescription",
    "college-events": "assistantCollegeCategoryDescription",
    marriage: "assistantMarriageCategoryDescription",
    "assignment-cover": "assistantAssignmentCategoryDescription",
    "social-media": "assistantSocialCategoryDescription",
  };
  const activeCategoryTitle = t(categoryMessage[activeCategory.id]);
  const activeCategoryDescription = t(categoryDescriptionMessage[activeCategory.id]);
  const showSavedOnly = search.saved === "saved";
  const categoryTemplates = AI_ASSISTANT_TEMPLATES.filter((template) => template.assistantCategory === activeCategory.id);
  const query = search.q.trim().toLocaleLowerCase();
  const filteredTemplates = categoryTemplates.filter((template) => {
    const matchesSearch = !query || [template.name, template.category, template.description].some((value) => value.toLocaleLowerCase().includes(query));
    return matchesSearch && (!showSavedOnly || favorites.has(template.key));
  });
  const launchTemplate = filteredTemplates[0] ?? categoryTemplates[0] ?? AI_ASSISTANT_TEMPLATES[0]!;
  const adviceMutation = useMutation({ mutationFn: (input: { brief: string; category: string; language: typeof language }) => generateAdvice({ data: input }) });
  const advice = adviceMutation.data;

  const favoriteMutation = useMutation({
    mutationFn: (templateKey: string) => toggleFavoriteTemplate(userId, templateKey),
    onSuccess: async () => {
      setFavoriteError("");
      await queryClient.invalidateQueries({ queryKey: profileQueryOptions(userId).queryKey });
    },
    onError: () => setFavoriteError(t("assistantFavoriteError")),
  });

  async function shareTemplate(template: DesignTemplate) {
    const shareUrl = new URL(`/editor/${template.type}`, window.location.origin);
    shareUrl.searchParams.set("template", template.key);
    try {
      const nativeShare = Reflect.get(navigator, "share");
      if (typeof nativeShare === "function") {
        await nativeShare.call(navigator, { title: `${template.name} — Designify`, url: shareUrl.toString() });
      } else {
        await navigator.clipboard.writeText(shareUrl.toString());
      }
      setShareMessage(typeof nativeShare === "function" ? t("galleryShareShared") : t("galleryShareCopied"));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareMessage(t("galleryShareUnavailable"));
    }
  }

  function generateDesign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = brief.trim() || `Create a polished ${activeCategoryTitle.toLowerCase()} for a college student, with an easy-to-read layout and a distinctive colour palette.`;
    adviceMutation.mutate({ brief: prompt, category: activeCategoryTitle, language });
  }

  const suggestions = advice?.guidance ?? [];

  return (
    <div className="workspace-page assistant-page">
      <div className="page-kicker"><Sparkles size={15} /> DESIGNIFY · {t("aiAssistant")}</div>
      <div className="assistant-heading"><div><h1>{t("whatMakingToday")}<span>.</span></h1><p>{t("assistantIntro")}</p></div><div className="assistant-orbit" aria-hidden="true"><span>✳</span><i /><b /></div></div>

      <section className="assistant-category-section" aria-label={t("category")}>
        <div className="assistant-section-heading"><div><span className="section-overline">{t("assistantCategoryStart")}</span><h2>{t("assistantChooseDirection")}</h2></div><span className="assistant-category-count">07 {t("assistantCollectionCount")}</span></div>
        <div className="assistant-category-grid">
          {AI_ASSISTANT_CATEGORIES.map((category, index) => {
            const Icon = category.id === "resume" ? FileUser : category.id === "ppt" ? Presentation : category.id === "college-events" ? Sparkles : category.id === "marriage" ? Heart : category.id === "assignment-cover" ? BookOpenCheck : category.id === "social-media" ? Share2 : WandSparkles;
            const count = AI_ASSISTANT_TEMPLATES.filter((template) => template.assistantCategory === category.id).length;
            const selected = category.id === activeCategory.id;
            return <button key={category.id} type="button" className={`assistant-category-card assistant-category-card-${index + 1}${selected ? " assistant-category-card-active" : ""}`} aria-pressed={selected} onClick={() => { onSearchChange({ category: category.id, q: "", saved: "all" }); adviceMutation.reset(); }}><span className="assistant-category-card-icon"><Icon size={17} /></span><span className="assistant-category-card-copy"><strong>{t(categoryMessage[category.id])}</strong><small>{count} {t("templates")}</small></span><ArrowUpRight size={15} className="assistant-category-arrow" /></button>;
          })}
        </div>
      </section>

      <section className="assistant-gallery-section" aria-label={`${activeCategoryTitle} ${t("templates")}`}>
        <div className="assistant-gallery-heading"><div><span className="section-overline">{t("assistantGalleryEyebrow")}</span><h2>{activeCategoryTitle}</h2><p>{activeCategoryDescription}</p></div><div className="assistant-gallery-heading-actions"><Link to="/my-designs" className="button button-secondary"><FolderOpen size={15} /> {t("myDesigns")}</Link><Link to="/templates" className="text-link">{t("templates")} <ArrowRight size={14} /></Link></div></div>
        <div className="assistant-gallery-toolbar">
          <label className="assistant-search-field"><Search size={16} /><input type="search" aria-label={`${t("search")} ${t("templates")}`} value={search.q} onChange={(event) => onSearchChange({ q: event.target.value })} placeholder={`${t("search")} ${activeCategoryTitle.toLowerCase()}...`} /></label>
          <button type="button" className={`assistant-saved-filter${showSavedOnly ? " assistant-saved-filter-active" : ""}`} aria-pressed={showSavedOnly} onClick={() => onSearchChange({ saved: showSavedOnly ? "all" : "saved" })}><BookmarkCheck size={15} /> {t("favourites")} <span>{favorites.size}</span></button>
        </div>
        <div className="assistant-gallery-summary"><span>{filteredTemplates.length} {t("templates")}</span><span>{t("assistantFreePremium")}</span></div>
        {favoriteError && <p className="inline-error" role="alert">{favoriteError}</p>}
        {shareMessage && <p className="template-share-status" role="status">{shareMessage}</p>}
        {filteredTemplates.length === 0 ? (
              <div className="empty-state assistant-gallery-empty"><span className="empty-state-icon"><Search size={23} /></span><span className="section-overline">{t("assistantNoMatches")}</span><h2>{showSavedOnly ? t("assistantNoFavorites") : t("noResults")}</h2><p>{showSavedOnly ? t("assistantFavoriteHint") : t("assistantSearchAnother")}</p><button type="button" className="button button-secondary" onClick={() => onSearchChange({ q: "", saved: "all" })}>{t("showAll")}</button></div>
        ) : (
          <div className="assistant-template-grid">
            {filteredTemplates.map((template) => {
              const isSaved = favorites.has(template.key);
              return (
                <article className="assistant-template-card" key={template.key}>
                  <Link to="/editor/$type" params={{ type: template.type }} search={{ template: template.key }} className="assistant-template-preview-link" aria-label={`${t("previewAndEdit")}: ${template.name}`}><AssistantTemplateArtwork template={template} /><span className="assistant-preview-overlay"><span>{t("previewAndEdit")} <ArrowUpRight size={14} /></span></span></Link>
                  <div className="assistant-template-card-copy"><div className="assistant-template-card-tags"><span>{template.category.split("·").at(-1)?.trim() ?? template.category}</span>{template.isPremium && <span className="template-premium-badge">{t("galleryPremiumBadge")}</span>}</div><h3>{template.name}</h3><p>{template.description}</p></div>
                  <div className="assistant-template-card-actions"><button type="button" className={`assistant-template-favorite${isSaved ? " assistant-template-favorite-active" : ""}`} aria-label={isSaved ? `${t("saved")}: ${template.name}` : `${t("favourites")}: ${template.name}`} disabled={favoriteMutation.isPending} onClick={() => favoriteMutation.mutate(template.key)}>{isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}</button><Link to="/editor/$type" params={{ type: template.type }} search={{ template: template.key }} className="assistant-template-use-link">{t("useDesign")} <ArrowRight size={14} /></Link><button type="button" className="assistant-template-share" aria-label={`${t("share")}: ${template.name}`} onClick={() => void shareTemplate(template)}><Share2 size={14} /></button></div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="assistant-generate-section">
        <div className="assistant-generate-intro"><span className="assistant-hint-icon"><WandSparkles size={18} /></span><span className="section-overline">{t("assistantCustomIdea")}</span><h2>{t("generateDesign")}</h2><p>{t("assistantOptionalBrief")} {activeCategoryTitle.toLowerCase()}.</p><div className="assistant-generate-perks"><span><Check size={13} /> {t("assistantPerkTitleCaption")}</span><span><Check size={13} /> {t("assistantPerkPalette")}</span><span><Check size={13} /> {t("assistantPerkLayout")}</span></div></div>
        <form className="assistant-prompt-card" onSubmit={generateDesign}>
          <div className="assistant-card-top"><span><WandSparkles size={16} /> {t("assistantGenerator")}</span><span>{activeCategoryTitle.toUpperCase()}</span></div>
          <label htmlFor="design-brief" className="assistant-prompt-label">{t("designPrompt")}</label>
          <textarea id="design-brief" value={brief} onChange={(event) => setBrief(event.target.value)} maxLength={1000} placeholder={t("assistantPromptExample")} />
          <VoiceInput label={t("designPrompt")} onApply={(text) => setBrief((current) => [current.trim(), text].filter(Boolean).join(" ").slice(0, 1000))} />
          <div className="assistant-prompt-footer"><span>{brief.length}/1000 · {t("assistantPromptCount")}</span><button type="submit" className="button button-primary" disabled={adviceMutation.isPending}>{adviceMutation.isPending ? <><LoaderCircle size={16} className="spin" /> {t("generating")}</> : <>{t("generateDesign")} <ArrowRight size={16} /></>}</button></div>
          {adviceMutation.isError && <p className="assistant-error" role="alert">{adviceMutation.error instanceof Error ? adviceMutation.error.message : t("assistantError")}</p>}
        </form>
      </section>

      {advice && (
        <section className="advice-results" aria-live="polite">
          <div className="advice-results-header"><div><span className="section-overline">{t("assistantDirection")}</span><h2>{advice.concept}</h2></div><button type="button" className="text-link" onClick={() => { adviceMutation.reset(); setBrief(""); }}>{t("assistantNewIdea")} <ArrowRight size={15} /></button></div>
          <div className="advice-result-grid">
            <article className="advice-result-card advice-copy-card"><span className="advice-card-label"><Sparkles size={15} /> {t("assistantTitleCaption")}</span><div><small>{t("assistantSuggestedTitle")}</small><h3>{advice.title}</h3></div><div><small>{t("assistantCaption")}</small><p>{advice.caption}</p></div></article>
            <article className="advice-result-card advice-palette-card"><span className="advice-card-label"><Palette size={15} /> {t("assistantPalette")}</span><div className="palette-swatches">{advice.palette.map((swatch, index) => <div key={`${swatch.hex}-${index}`} className="palette-swatch" style={{ backgroundColor: swatch.hex }} title={`${swatch.label} ${swatch.hex}`}><span>{swatch.label} {swatch.hex}</span></div>)}</div><p>{t("assistantPaletteAdvice")}</p></article>
            <article className="advice-result-card"><span className="advice-card-label"><FileImage size={15} /> {t("assistantTemplateDirection")}</span><h3>{advice.template}</h3><p>{advice.layout}</p><div className="advice-font-note"><small>{t("assistantFont")}</small><strong>{advice.font}</strong></div></article>
            <article className="advice-result-card advice-guidance-card"><span className="advice-card-label"><Check size={15} /> {t("assistantTryNext")}</span>{suggestions.map((tip, index) => <p key={`${tip}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span>{tip}</p>)}</article>
          </div>
          <div className="assistant-result-cta"><span>{t("assistantReadyCta")}</span><Link to="/editor/$type" params={{ type: launchTemplate.type }} search={{ template: launchTemplate.key }} className="button button-secondary">{t("assistantOpenDesign")} <ArrowUpRight size={15} /></Link></div>
        </section>
      )}
    </div>
  );
}