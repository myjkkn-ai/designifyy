import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  FileDown,
  FileImage,
  ImagePlus,
  LoaderCircle,
  Palette,
  Plus,
  Presentation,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { DesignCanvas } from "@/components/designify/DesignCanvas";
import { VoiceInput } from "@/components/designify/VoiceInput";
import { COLOR_PALETTES, CREATIVE_FIELD_LABELS, DESIGN_STATUSES, DESIGN_TYPES, createInitialContent, getTemplate, getTemplates, isDesignStatus, parseDesignContent, type DesignContent, type DesignTemplate, type DesignStatus, type DesignType, type ProfileRow } from "@/lib/designify";
import { designQueryOptions, profileQueryOptions, recordDesignActivity } from "@/lib/designify-data";
import { buildExportFiles, deliverFile, type PreparedDesignFiles } from "@/lib/designify-export";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { useLanguage } from "@/components/designify/LanguageProvider";
import type { DesignifyMessage } from "@/lib/designify-i18n";

type EditorScreenProps = { type: DesignType; userId: string; designId: string | null; initialTemplateKey: string | null };

const FONT_OPTIONS = ["DM Sans", "Manrope", "Georgia", "Arial", "Trebuchet MS"];
const PALETTE_MESSAGE_KEYS: Record<string, DesignifyMessage> = {
  "Violet bloom": "paletteVioletBloom",
  "Blue hour": "paletteBlueHour",
  "Peach glow": "palettePeachGlow",
  "Fresh mint": "paletteFreshMint",
  "Rose day": "paletteRoseDay",
  "Golden hour": "paletteGoldenHour",
};

function safeFileName(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "designify-project";
}

function appendSpokenText(current: string, spoken: string) {
  return current.trim() ? `${current.trim()} ${spoken}` : spoken;
}

function VoiceTextField({
  id,
  label,
  value,
  onValueChange,
  placeholder,
  multiline = false,
  rows = 3,
}: {
  id: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div className="form-field voice-text-field">
      <div className="voice-text-field-heading">
        <label htmlFor={id}>{label}</label>
        <VoiceInput label={label} onApply={(spoken) => onValueChange(appendSpokenText(value, spoken))} />
      </div>
      {multiline
        ? <textarea id={id} rows={rows} value={value} onChange={(event) => onValueChange(event.target.value)} placeholder={placeholder} />
        : <input id={id} value={value} onChange={(event) => onValueChange(event.target.value)} placeholder={placeholder} />}
    </div>
  );
}

export function EditorScreen({ type, userId, designId, initialTemplateKey }: EditorScreenProps) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [templateKey, setTemplateKey] = useState(initialTemplateKey ?? getTemplates(type)[0]?.key ?? "campus-event");
  const selectedTemplate = useMemo(() => getTemplate(templateKey), [templateKey]);
  const { data: profile } = useQuery(profileQueryOptions(userId));
  const designQuery = useQuery({
    ...designQueryOptions(designId ?? "new-design", userId),
    enabled: Boolean(designId),
  });
  const initialContent = useMemo(() => createInitialContent(type, selectedTemplate, profile ?? null), [type, selectedTemplate, profile]);
  const [content, setContent] = useState<DesignContent>(initialContent);
  const [title, setTitle] = useState(initialContent.headline || t("fieldUntitledDesign"));
  const [status, setStatus] = useState<DesignStatus>("Pending");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [savingMessage, setSavingMessage] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preparedFiles, setPreparedFiles] = useState<PreparedDesignFiles | null>(null);
  const [exportError, setExportError] = useState("");
  const availableTemplates = useMemo(() => getTemplates(type), [type]);
  const currentDesign = designQuery.data;

  useEffect(() => {
    setTemplateKey(initialTemplateKey ?? getTemplates(type)[0]?.key ?? "campus-event");
  }, [initialTemplateKey, type]);

  useEffect(() => {
    if (!designId) {
      setContent(initialContent);
      setTitle(initialContent.headline || t("fieldUntitledDesign"));
      setStatus("Pending");
      return;
    }
    if (!currentDesign || currentDesign.id !== designId) return;
    const loadedContent = parseDesignContent(currentDesign.content);
    setContent(loadedContent);
    setTitle(currentDesign.title);
    setStatus(isDesignStatus(currentDesign.status) ? currentDesign.status : "Pending");
    setTemplateKey(currentDesign.template_key);
  }, [currentDesign, designId, initialContent]);

  useEffect(() => {
    let cancelled = false;
    if (!content.imagePath) {
      setImageUrl(null);
      return;
    }
    void supabase.storage.from("design-uploads").createSignedUrl(content.imagePath, 3600).then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        setImageUrl(null);
        setUploadMessage(t("uploadImage"));
        return;
      }
      setImageUrl(data.signedUrl);
    });
    return () => { cancelled = true; };
  }, [content.imagePath]);

  useEffect(() => {
    let cancelled = false;
    setPreparedFiles(null);
    setExportError("");
    const timer = window.setTimeout(() => {
      const node = canvasRef.current;
      if (!node) return;
      void buildExportFiles(node, type, content, title).then((files) => {
        if (!cancelled) setPreparedFiles(files);
      }).catch(() => {
        if (!cancelled) setExportError(t("authRequestFailed"));
      });
    }, 650);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [content, title, type, templateKey, imageUrl]);

  const saveDesign = useMutation({
    mutationFn: async () => {
      const savedContent: Json = {
        ...content,
        slides: content.slides.map((slide) => ({ title: slide.title, body: slide.body })),
      };
      const values = {
        user_id: userId,
        title: title.trim() || t("fieldUntitledDesign"),
        design_type: type,
        template_key: selectedTemplate.key,
        content: savedContent,
        status,
        updated_at: new Date().toISOString(),
      };
      const result = designId
        ? await supabase.from("designs").update(values).eq("id", designId).eq("user_id", userId).select("*").maybeSingle()
        : await supabase.from("designs").insert(values).select("*").single();
      if (result.error) throw result.error;
      if (!result.data) throw new Error(t("authRequestFailed"));
      let activityRecorded = true;
      try {
        await recordDesignActivity(userId, result.data.id, designId ? "updated" : "created", result.data.title, type);
      } catch {
        activityRecorded = false;
      }
      return { design: result.data, activityRecorded };
    },
    onSuccess: async ({ design: saved, activityRecorded }) => {
      setSavingMessage(activityRecorded ? t("saved") : t("saved"));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["designify", "designs", userId] }),
        queryClient.invalidateQueries({ queryKey: ["designify", "design", userId] }),
        queryClient.invalidateQueries({ queryKey: ["designify", "stats", userId] }),
        queryClient.invalidateQueries({ queryKey: ["designify", "activity", userId] }),
      ]);
      if (saved.id !== designId) {
        await navigate({ to: "/editor/$type", params: { type }, search: { id: saved.id, template: selectedTemplate.key } });
      }
    },
    onError: () => setSavingMessage(t("authRequestFailed")),
  });

  function updateContent<K extends keyof DesignContent>(key: K, value: DesignContent[K]) {
    setContent((current) => ({ ...current, [key]: value }));
    setSavingMessage("");
  }

  function chooseTemplate(template: DesignTemplate) {
    setTemplateKey(template.key);
    setContent((current) => ({
      ...current,
      category: template.category,
      backgroundColor: template.background,
      accentColor: template.accent,
      fontFamily: template.fontFamily ?? current.fontFamily,
    }));
    setSavingMessage("");
  }

  async function uploadImage(file: File | undefined) {
    if (!file) return;
    setUploadMessage("");
    if (!file.type.startsWith("image/")) {
      setUploadMessage(t("uploadImage"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadMessage(t("uploadImage"));
      return;
    }
    setUploading(true);
    const path = `${userId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
    try {
      const { error } = await supabase.storage.from("design-uploads").upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      const { data, error: signedUrlError } = await supabase.storage.from("design-uploads").createSignedUrl(path, 3600);
      if (signedUrlError) throw signedUrlError;
      const oldPath = content.imagePath;
      setContent((current) => ({ ...current, imagePath: path }));
      setImageUrl(data.signedUrl);
      setUploadMessage(t("saved"));
      if (oldPath) void supabase.storage.from("design-uploads").remove([oldPath]);
    } catch {
      setUploadMessage(t("authRequestFailed"));
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }

  async function removeImage() {
    const oldPath = content.imagePath;
    setContent((current) => ({ ...current, imagePath: "" }));
    setImageUrl(null);
    setUploadMessage(t("delete"));
    if (oldPath) await supabase.storage.from("design-uploads").remove([oldPath]);
  }

  function updateSlide(index: number, field: "title" | "body", value: string) {
    setContent((current) => ({
      ...current,
      slides: current.slides.map((slide, slideIndex) => slideIndex === index ? { ...slide, [field]: value } : slide),
    }));
  }

  function downloadExport(format: "png" | "pdf" | "pptx") {
    const file = preparedFiles?.[format];
    if (!file) return;
    void deliverFile(file, `${titleForFile}.${format}`);
    void recordDesignActivity(userId, designId, "downloaded", title.trim() || "Untitled design", type, { format })
      .then(() => Promise.all([
        queryClient.invalidateQueries({ queryKey: ["designify", "stats", userId] }),
        queryClient.invalidateQueries({ queryKey: ["designify", "activity", userId] }),
      ]))
      .catch(() => setSavingMessage(t("editorDownloadActivityWarning")));
  }

  const titleForFile = safeFileName(title);
  const pageType = DESIGN_TYPES.find((entry) => entry.type === type);
  const creativeFields = CREATIVE_FIELD_LABELS[type];
  const editorTitle = type === "poster" ? t("editorPosterTitle")
    : type === "presentation" ? t("editorPresentationTitle")
      : type === "resume" ? t("editorResumeTitle")
        : type === "cover" ? t("editorCoverTitle")
          : pageType?.title ?? t("editorPosterTitle");
  const previewFormat = type === "presentation" ? t("editorFormatPresentation")
    : type === "poster" ? t("editorFormatPoster")
      : type === "resume" ? t("editorFormatResume")
        : type === "cover" ? t("editorFormatCover")
      : type === "logo" ? "SQUARE LOGO"
        : type === "youtube-thumbnail" ? "16:9 THUMBNAIL"
          : type === "instagram-story" ? "9:16 STORY"
            : type === "instagram" ? "1:1 POST"
            : type === "event-banner" ? "WIDE EVENT BANNER"
              : type === "invitation-card" ? "INVITATION CARD"
                : type === "certificate" ? "LANDSCAPE CERTIFICATE"
                  : type === "id-card" ? "STUDENT ID CARD"
                    : type === "project-report" ? "A4 PROJECT REPORT"
        : type === "business-card" ? "BUSINESS CARD"
                        : type === "celebration-poster" ? "CELEBRATION POSTER"
                          : type === "photo-frame" ? "PHOTO FRAME" : "A4 PORTRAIT";

  if (designId && designQuery.isLoading) return <div className="route-pending">{t("saving")}</div>;
  if (designId && !currentDesign) return <div className="editor-not-found"><span className="section-overline">{t("preview")}</span><h1>{t("noResults")}</h1><p>{t("privateAccount")}</p><Link to="/my-designs" className="button button-primary">{t("myDesigns")} <ArrowRight size={16} /></Link></div>;

  return (
    <div className="workspace-page editor-page">
      <div className="editor-topbar">
        <Link to="/dashboard" className="editor-back-link"><ArrowLeft size={16} /> {t("overview")}</Link>
        <div className="editor-topbar-title"><span className="editor-type-icon">{type === "presentation" ? <Presentation size={16} /> : <FileImage size={16} />}</span><span>{editorTitle}</span></div>
        <div className="editor-top-actions">
          <span className="editor-save-status" role="status">{saveDesign.isPending ? <><LoaderCircle size={14} className="spin" /> {t("saving")}</> : savingMessage}</span>
          <button type="button" className="button button-primary editor-save-button" disabled={saveDesign.isPending} onClick={() => saveDesign.mutate()}><Save size={16} /> {t("save")}</button>
        </div>
      </div>

      <div className="editor-title-row"><div><span className="section-overline">{t("edit")}</span><h1>{title}</h1></div><span className="editor-private-chip"><span /> {t("privateAccount")}</span></div>
      <div className="editor-workspace">
        <section className="editor-controls">
          <div className="editor-control-block">
            <div className="editor-block-heading"><span>01</span><div><h2>{t("templates")}</h2><p>{t("previewAndEdit")}</p></div><ChevronDown size={16} /></div>
            <div className="template-picker">
              {availableTemplates.map((template) => (
                <button key={template.key} type="button" className={`template-choice${templateKey === template.key ? " template-choice-selected" : ""}`} onClick={() => chooseTemplate(template)} aria-pressed={templateKey === template.key}>
                  <span className="template-choice-preview" style={{ backgroundColor: template.background }}><i style={{ backgroundColor: template.accent }} /><b>{template.type === "poster" ? "Aa" : template.type === "presentation" ? "01" : template.type === "resume" ? "CV" : template.type === "cover" ? "A+" : "✦"}</b></span>
                  <span className="template-choice-copy"><strong>{template.name}</strong><small>{template.category}</small></span>
                  {templateKey === template.key && <Check size={15} className="template-choice-check" />}
                </button>
              ))}
            </div>
          </div>

          <div className="editor-control-block">
            <div className="editor-block-heading"><span>02</span><div><h2>{t("studentDetails")}</h2><p>{t("profileIntro")}</p></div></div>
            <div className="editor-form-fields">
              <VoiceTextField id="design-title" label={t("fieldProjectName")} value={title} onValueChange={(value) => { setTitle(value); setSavingMessage(""); }} placeholder={t("fieldUntitledDesign")} />
              <label className="form-field"><span>{t("projectStatus")}</span><select value={status} onChange={(event) => { if (isDesignStatus(event.target.value)) setStatus(event.target.value); }}>{DESIGN_STATUSES.map((value) => <option key={value} value={value}>{value === "Pending" ? t("pending") : value === "In Progress" ? t("inProgress") : t("completed")}</option>)}</select></label>
              {type === "poster" && <>
                <VoiceTextField id="poster-headline" label={t("fieldHeadline")} value={content.headline} onValueChange={(value) => updateContent("headline", value)} placeholder={t("fieldBigIdea")} />
                <VoiceTextField id="poster-subtitle" label={t("fieldShortDescription")} value={content.subtitle} onValueChange={(value) => updateContent("subtitle", value)} placeholder={t("fieldEventDetails")} />
                <VoiceTextField id="poster-details" label={t("fieldDetails")} value={content.body} onValueChange={(value) => updateContent("body", value)} placeholder={t("fieldEventDetails")} multiline />
                <VoiceTextField id="poster-category" label={t("category")} value={content.category} onValueChange={(value) => updateContent("category", value)} placeholder={t("fieldEventCategory")} />
              </>}
              {type === "presentation" && <>
                <VoiceTextField id="presentation-title" label={t("fieldPresentationTitle")} value={content.headline} onValueChange={(value) => updateContent("headline", value)} placeholder={t("fieldPresentationTitle")} />
                <VoiceTextField id="presentation-subtitle" label={t("fieldSubtitle")} value={content.subtitle} onValueChange={(value) => updateContent("subtitle", value)} placeholder={t("fieldShortTopic")} />
                <div className="slide-editor-list"><div className="slide-editor-title"><span>{t("fieldYourSlides")}</span><button type="button" onClick={() => updateContent("slides", [...content.slides, { title: t("fieldNewSlide"), body: t("fieldAudiencePoint") }])}><Plus size={14} /> {t("fieldAddSlide")}</button></div>
                  {content.slides.map((slide, index) => <div className="slide-editor-card" key={`${index}-${slide.title}`}>
                    <div className="slide-editor-card-top"><span>{t("fieldSlideTitle")} {String(index + 1).padStart(2, "0")}</span>{content.slides.length > 1 && <button type="button" aria-label={`${t("delete")} ${index + 1}`} onClick={() => updateContent("slides", content.slides.filter((_item, slideIndex) => slideIndex !== index))}><X size={14} /></button>}</div>
                    <VoiceTextField id={`slide-${index + 1}-title`} label={`${t("fieldSlideTitle")} ${index + 1}`} value={slide.title} onValueChange={(value) => updateSlide(index, "title", value)} />
                    <VoiceTextField id={`slide-${index + 1}-body`} label={`${t("fieldSlideDetails")} ${index + 1}`} value={slide.body} onValueChange={(value) => updateSlide(index, "body", value)} multiline rows={2} />
                  </div>)}
                </div>
              </>}
              {type === "resume" && <>
                <VoiceTextField id="resume-name" label={t("yourName")} value={content.name} onValueChange={(value) => updateContent("name", value)} placeholder={t("yourName")} />
                <VoiceTextField id="resume-role" label={t("fieldRoleHeadline")} value={content.role} onValueChange={(value) => updateContent("role", value)} placeholder={t("studentProfile")} />
                <VoiceTextField id="resume-profile" label={t("studentProfile")} value={content.body} onValueChange={(value) => updateContent("body", value)} placeholder={t("profileDescription")} multiline />
                <VoiceTextField id="resume-education" label={t("fieldEducation")} value={content.education} onValueChange={(value) => updateContent("education", value)} placeholder={t("college")} multiline rows={2} />
                <VoiceTextField id="resume-experience" label={t("fieldExperienceProjects")} value={content.experience} onValueChange={(value) => updateContent("experience", value)} placeholder={t("projects")} multiline />
                <VoiceTextField id="resume-skills" label={t("fieldSkills")} value={content.skills} onValueChange={(value) => updateContent("skills", value)} placeholder={t("aboutYou")} multiline rows={2} />
              </>}
              {type === "cover" && <>
                <VoiceTextField id="cover-subject" label={t("fieldSubjectProjectTitle")} value={content.subject} onValueChange={(value) => updateContent("subject", value)} placeholder={t("assignmentCoverPages")} />
                <VoiceTextField id="cover-department" label={t("department")} value={content.department} onValueChange={(value) => updateContent("department", value)} placeholder={t("editorDepartmentPlaceholder")} />
                <VoiceTextField id="cover-student" label={t("displayName")} value={content.studentName} onValueChange={(value) => updateContent("studentName", value)} placeholder={t("yourName")} />
                <VoiceTextField id="cover-register" label={t("registerNumber")} value={content.registerNumber} onValueChange={(value) => updateContent("registerNumber", value)} placeholder={t("registerNumber")} />
                <VoiceTextField id="cover-college" label={t("college")} value={content.collegeName} onValueChange={(value) => updateContent("collegeName", value)} placeholder={t("college")} />
                <label className="form-field"><span>{t("fieldSubmissionDate")}</span><input type="date" value={content.submissionDate} onChange={(event) => updateContent("submissionDate", event.target.value)} /></label>
                <VoiceTextField id="cover-type" label={t("fieldProjectType")} value={content.subtitle} onValueChange={(value) => updateContent("subtitle", value)} placeholder={t("assignmentCoverPages")} />
              </>}
              {creativeFields && <>
                <VoiceTextField id="creative-headline" label={t("fieldHeadline")} value={content.headline} onValueChange={(value) => updateContent("headline", value)} />
                <VoiceTextField id="creative-subtitle" label={t("fieldSubtitle")} value={content.subtitle} onValueChange={(value) => updateContent("subtitle", value)} />
                <VoiceTextField id="creative-body" label={t("fieldDetails")} value={content.body} onValueChange={(value) => updateContent("body", value)} multiline />
                <VoiceTextField id="creative-category" label={t("fieldCollectionLabel")} value={content.category} onValueChange={(value) => updateContent("category", value)} />
                {(type === "certificate" || type === "project-report") && <VoiceTextField id="creative-student" label={t("displayName")} value={content.studentName} onValueChange={(value) => updateContent("studentName", value)} />}
                {(type === "certificate" || type === "project-report" || type === "id-card") && <VoiceTextField id="creative-college" label={t("fieldCollegeOrganization")} value={content.collegeName} onValueChange={(value) => updateContent("collegeName", value)} />}
                {(type === "certificate" || type === "project-report") && <VoiceTextField id="creative-department" label={t("department")} value={content.department} onValueChange={(value) => updateContent("department", value)} />}
                {(type === "certificate" || type === "project-report") && <label className="form-field"><span>{t("fieldDate")}</span><input type="date" value={content.submissionDate} onChange={(event) => updateContent("submissionDate", event.target.value)} /></label>}
                {(type === "id-card" || type === "business-card") && <VoiceTextField id="creative-name" label={t("fieldName")} value={content.name} onValueChange={(value) => updateContent("name", value)} />}
                {(type === "id-card" || type === "business-card") && <VoiceTextField id="creative-role" label={t("fieldRoleTitle")} value={content.role} onValueChange={(value) => updateContent("role", value)} />}
                {(type === "id-card" || type === "project-report") && <VoiceTextField id="creative-register" label={t("registerNumber")} value={content.registerNumber} onValueChange={(value) => updateContent("registerNumber", value)} />}
                {type === "project-report" && <VoiceTextField id="creative-subject" label={t("fieldSubjectProjectTitle")} value={content.subject} onValueChange={(value) => updateContent("subject", value)} />}
              </>}
            </div>
          </div>

          <div className="editor-control-block">
            <div className="editor-block-heading"><span>03</span><div><h2>{t("fontStyle")}</h2><p>{t("editorMoodDescription")}</p></div><Palette size={16} /></div>
            <div className="palette-quick-picks">{COLOR_PALETTES.map((palette) => { const paletteLabel = PALETTE_MESSAGE_KEYS[palette.name] ? t(PALETTE_MESSAGE_KEYS[palette.name]!) : palette.name; return <button key={palette.name} type="button" title={paletteLabel} aria-label={`${paletteLabel} palette`} onClick={() => setContent((current) => ({ ...current, backgroundColor: palette.background, accentColor: palette.accent }))} className="quick-palette"><i style={{ backgroundColor: palette.background }} /><i style={{ backgroundColor: palette.accent }} /><span>{paletteLabel}</span></button>; })}</div>
            <div className="color-control-row"><label><span>{t("background")}</span><input type="color" value={content.backgroundColor} onChange={(event) => updateContent("backgroundColor", event.target.value)} /></label><label><span>{t("accent")}</span><input type="color" value={content.accentColor} onChange={(event) => updateContent("accentColor", event.target.value)} /></label><label className="font-select-field"><span>{t("fontStyle")}</span><select value={content.fontFamily} onChange={(event) => updateContent("fontFamily", event.target.value)}>{FONT_OPTIONS.map((font) => <option key={font} value={font}>{font}</option>)}</select></label></div>
          </div>

          <div className="editor-control-block upload-block"><div className="editor-block-heading"><span>04</span><div><h2>{t("uploadImage")}</h2><p>{t("privateAccount")} · 10 MB</p></div></div>
            <input ref={imageInputRef} className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/gif" aria-label={t("uploadImage")} onChange={(event) => void uploadImage(event.target.files?.[0])} />
            {imageUrl ? <div className="uploaded-image-row"><img src={imageUrl} alt={t("uploadImage")} width={68} height={68} /><span>{uploadMessage || t("saved")}</span><button type="button" aria-label={t("delete")} onClick={() => void removeImage()}><Trash2 size={15} /></button></div> : <button type="button" className="upload-dropzone" disabled={uploading} onClick={() => imageInputRef.current?.click()}>{uploading ? <LoaderCircle size={20} className="spin" /> : <ImagePlus size={20} />}<span><strong>{uploading ? t("saving") : t("uploadImage")}</strong><small>PNG, JPG, WebP, GIF</small></span><Upload size={16} /></button>}
            {uploadMessage && !imageUrl && <p className="upload-message" role="status">{uploadMessage}</p>}
          </div>
        </section>

        <section className="editor-preview-column" aria-label={`${t("previewAndEdit")} · ${t("download")} `}>
          <div className="preview-toolbar"><div><span className="preview-live-dot" /><span>{t("preview")}</span></div><span>{previewFormat}</span></div>
          <div className={`canvas-stage canvas-stage-${type}`}>
            <div className="canvas-stage-glow" />
            <div ref={canvasRef} className={`canvas-export-frame canvas-export-${type}`}>
              <DesignCanvas type={type} template={selectedTemplate} content={content} imageUrl={imageUrl} />
            </div>
          </div>
          <div className="preview-under-note"><span>{t("preview")}</span><i /> {t("save")} · {t("download")}</div>
          <div className="download-panel">
            <div className="download-panel-heading"><div><span className="section-overline">{t("download")}</span><h2>{t("previewAndEdit")}</h2></div><span className="download-heading-icon"><FileDown size={18} /></span></div>
            <p>{t("saved")}</p>
            <div className="download-button-row">
              <button type="button" className="download-action-button" disabled={!preparedFiles?.png} onClick={() => downloadExport("png")}><span><FileImage size={16} /> PNG</span>{preparedFiles?.png ? <Download size={16} /> : <LoaderCircle size={15} className="spin" />}</button>
              <button type="button" className="download-action-button" disabled={!preparedFiles?.pdf} onClick={() => downloadExport("pdf")}><span><FileDown size={16} /> PDF</span>{preparedFiles?.pdf ? <Download size={16} /> : <LoaderCircle size={15} className="spin" />}</button>
              {type === "presentation" && <button type="button" className="download-action-button" disabled={!preparedFiles?.pptx} onClick={() => downloadExport("pptx")}><span><Presentation size={16} /> PowerPoint</span>{preparedFiles?.pptx ? <Download size={16} /> : <LoaderCircle size={15} className="spin" />}</button>}
            </div>
            {exportError ? <p className="export-status export-error" role="alert">{exportError}</p> : <p className="export-status" role="status">{preparedFiles ? t("download") : t("saving")}</p>}
          </div>
          <div className="preview-private-note"><span><Check size={14} /></span> {t("privateAccount")}</div>
        </section>
      </div>
    </div>
  );
}
