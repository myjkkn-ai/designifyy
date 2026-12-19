import type { Tables } from "@/integrations/supabase/types";
import type { Json } from "@/integrations/supabase/types";
import { isDesignifyLanguage, type DesignifyLanguage } from "@/lib/designify-i18n";

export type DesignType =
  | "poster"
  | "presentation"
  | "resume"
  | "cover"
  | "logo"
  | "youtube-thumbnail"
  | "instagram"
  | "instagram-story"
  | "event-banner"
  | "invitation-card"
  | "certificate"
  | "id-card"
  | "project-report"
  | "business-card"
  | "celebration-poster"
  | "photo-frame";

export type AssistantCategoryId =
  | "birthday"
  | "resume"
  | "ppt"
  | "college-events"
  | "marriage"
  | "assignment-cover"
  | "social-media";

export type TemplateLayoutStyle = "editorial" | "split" | "framed" | "centered" | "bold";
export type ProfileRow = Tables<"profiles">;
export type DesignRow = Tables<"designs">;
export type DesignActivityRow = Tables<"design_activity">;
export const DESIGN_STATUSES = ["Pending", "In Progress", "Completed"] as const;
export type DesignStatus = (typeof DESIGN_STATUSES)[number];

export function isDesignStatus(value: string): value is DesignStatus {
  return DESIGN_STATUSES.some((status) => status === value);
}

export type DesignTemplate = {
  key: string;
  type: DesignType;
  name: string;
  category: string;
  description: string;
  background: string;
  accent: string;
  ink: string;
  icon: string;
  aspectRatio?: string;
  isPremium?: boolean;
  assistantCategory?: AssistantCategoryId;
  fontFamily?: string;
  layoutStyle?: TemplateLayoutStyle;
  colorFamily?: TemplateColorFamily;
};

export type TemplateColorFamily = "Violet" | "Blue" | "Green" | "Gold" | "Warm" | "Rose" | "Neutral";

export type DesignContent = {
  headline: string;
  subtitle: string;
  body: string;
  category: string;
  backgroundColor: string;
  accentColor: string;
  fontFamily: string;
  name: string;
  role: string;
  education: string;
  skills: string;
  experience: string;
  studentName: string;
  collegeName: string;
  department: string;
  subject: string;
  registerNumber: string;
  submissionDate: string;
  imagePath: string;
  slides: Array<{ title: string; body: string }>;
};

export type DesignAdvice = {
  concept: string;
  title: string;
  caption: string;
  font: string;
  palette: Array<{ label: string; hex: string }>;
  template: string;
  layout: string;
  guidance: string[];
};

export type CreativeFieldLabels = {
  headline: string;
  subtitle: string;
  body: string;
};

export const CREATIVE_FIELD_LABELS: Partial<Record<DesignType, CreativeFieldLabels>> = {
  logo: { headline: "Brand or project name", subtitle: "Tagline", body: "Short brand description" },
  "youtube-thumbnail": { headline: "Video title", subtitle: "Hook or episode", body: "Channel or creator name" },
  instagram: { headline: "Post headline", subtitle: "Supporting line", body: "Caption or handle" },
  "instagram-story": { headline: "Story headline", subtitle: "A moment worth sharing", body: "Add a short caption or call to action" },
  "event-banner": { headline: "Event name", subtitle: "Date and time", body: "Venue or call to action" },
  "invitation-card": { headline: "Occasion", subtitle: "Host or honouree", body: "Date, time, venue, and RSVP" },
  certificate: { headline: "Certificate title", subtitle: "Recognition", body: "Achievement details" },
  "id-card": { headline: "Card heading", subtitle: "Organization or campus", body: "Contact or access details" },
  "project-report": { headline: "Report title", subtitle: "Course or project type", body: "Summary or submission details" },
  "business-card": { headline: "Studio or business name", subtitle: "Role or tagline", body: "Contact details" },
  "celebration-poster": { headline: "Celebration headline", subtitle: "Person or occasion", body: "Date, place, or message" },
  "photo-frame": { headline: "Photo caption", subtitle: "Occasion or memory", body: "A note to remember" },
};

const CREATIVE_DEFAULTS: Partial<Record<DesignType, Partial<DesignContent>>> = {
  logo: { headline: "Northstar Studio", subtitle: "Made for meaningful ideas", body: "Identity · Stories · Community", category: "Student brand" },
  "youtube-thumbnail": { headline: "Study smarter", subtitle: "5 tips in 5 minutes", body: "DESIGNIFY · NEW VIDEO", category: "YouTube" },
  instagram: { headline: "Build your portfolio", subtitle: "One idea a day", body: "Save this for your next project · @designify", category: "Instagram" },
  "instagram-story": { headline: "A little more color", subtitle: "Today on campus", body: "Tap through · @designify", category: "Instagram story" },
  "event-banner": { headline: "Create together", subtitle: "Design Week · 2026", body: "Workshops · Music · Student showcase", category: "College event" },
  "invitation-card": { headline: "You’re invited", subtitle: "The Spring Showcase", body: "Friday · 6:00 PM · Campus Hall", category: "Invitation" },
  certificate: { headline: "Certificate of Achievement", subtitle: "Presented in recognition of", body: "Outstanding dedication and creative work.", category: "Certificate" },
  "id-card": { headline: "STUDENT", subtitle: "Campus community", body: "Valid through 2026", category: "Student ID" },
  "project-report": { headline: "Project report", subtitle: "A study in sustainable systems", body: "Submitted as part of the academic programme.", subject: "Sustainable campus design", category: "Academic" },
  "business-card": { headline: "Northstar Studio", subtitle: "Student designer", body: "hello@northstar.studio · northstar.example", category: "Business" },
  "celebration-poster": { headline: "Make a wish", subtitle: "Happy birthday, Jamie!", body: "Cake · Music · Good company", category: "Celebration" },
  "photo-frame": { headline: "A day to remember", subtitle: "Birthday memories", body: "Keep your favorite moment close", category: "Photo frame" },
};

export const DESIGN_TYPES: Array<{
  type: DesignType;
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
}> = [
  {
    type: "poster",
    title: "Poster maker",
    shortTitle: "Posters",
    description: "Make a poster that gets noticed.",
    icon: "sparkles",
  },
  {
    type: "presentation",
    title: "PPT maker",
    shortTitle: "Presentations",
    description: "Build a clear, confident presentation.",
    icon: "presentation",
  },
  {
    type: "resume",
    title: "Resume builder",
    shortTitle: "Resumes",
    description: "Show your skills and experience beautifully.",
    icon: "file-user",
  },
  {
    type: "cover",
    title: "Assignment cover page",
    shortTitle: "Cover pages",
    description: "Give every submission a polished first page.",
    icon: "notebook-pen",
  },
  { type: "logo", title: "Logo maker", shortTitle: "Logos", description: "Create a visual signature for a project, club, or idea.", icon: "sparkles" },
  { type: "youtube-thumbnail", title: "Tamil thumbnail maker", shortTitle: "Tamil thumbnails", description: "Create bold, high-contrast Tamil video covers.", icon: "file-image" },
  { type: "instagram", title: "Instagram post designer", shortTitle: "Instagram posts", description: "Create share-ready square posts for campus and beyond.", icon: "palette" },
  { type: "instagram-story", title: "Instagram story designer", shortTitle: "Instagram stories", description: "Design vertical stories for announcements and celebrations.", icon: "palette" },
  { type: "event-banner", title: "College event banner", shortTitle: "Event banners", description: "Make a wide, welcoming banner for campus events.", icon: "presentation" },
  { type: "invitation-card", title: "Invitation card maker", shortTitle: "Invitations", description: "Set the tone for a celebration, showcase, or gathering.", icon: "notebook-pen" },
  { type: "certificate", title: "Certificate designer", shortTitle: "Certificates", description: "Recognize effort with a polished certificate.", icon: "graduation-cap" },
  { type: "id-card", title: "ID card designer", shortTitle: "ID cards", description: "Lay out a clear student, club, or event identity card.", icon: "file-user" },
  { type: "project-report", title: "Project report designer", shortTitle: "Reports", description: "Give academic reports a structured, professional cover.", icon: "file-text" },
  { type: "business-card", title: "Business card designer", shortTitle: "Business cards", description: "Share your contact details with a confident first impression.", icon: "folder-open" },
  { type: "celebration-poster", title: "Birthday & celebration posters", shortTitle: "Celebration posters", description: "Make birthdays and milestones feel memorable.", icon: "sparkles" },
  { type: "photo-frame", title: "Birthday photo frames", shortTitle: "Photo frames", description: "Turn favorite photos into keepsakes and greeting cards.", icon: "image" },
];

export const TEMPLATES: DesignTemplate[] = [
  {
    key: "campus-event",
    type: "poster",
    name: "Campus night",
    category: "College event",
    description: "Bold type and a lively, layered look.",
    background: "#28124b",
    accent: "#9b69f5",
    ink: "#ffffff",
    icon: "sparkles",
  },
  {
    key: "birthday-pop",
    type: "poster",
    name: "Birthday pop",
    category: "Birthday",
    description: "Bright, playful and made to celebrate.",
    background: "#fff0f4",
    accent: "#fb7185",
    ink: "#4c1d40",
    icon: "party-popper",
  },
  {
    key: "small-business",
    type: "poster",
    name: "Studio launch",
    category: "Business",
    description: "A clean introduction for a new idea.",
    background: "#eff6ff",
    accent: "#3b82f6",
    ink: "#172554",
    icon: "briefcase-business",
  },
  {
    key: "awareness-wave",
    type: "poster",
    name: "Awareness wave",
    category: "Awareness",
    description: "A calm, confident message with room to breathe.",
    background: "#e8faf6",
    accent: "#10a78b",
    ink: "#123c3a",
    icon: "heart-handshake",
  },
  {
    key: "competition-call",
    type: "poster",
    name: "Competition call",
    category: "Competition",
    description: "High-energy shapes for a big announcement.",
    background: "#fff5db",
    accent: "#f59e0b",
    ink: "#422006",
    icon: "trophy",
  },
  {
    key: "pitch-deck",
    type: "presentation",
    name: "Bright ideas",
    category: "Pitch deck",
    description: "A sharp opening slide and easy-to-follow sections.",
    background: "#f2edff",
    accent: "#7956dd",
    ink: "#261749",
    icon: "presentation",
  },
  {
    key: "research-deck",
    type: "presentation",
    name: "Research notes",
    category: "Research",
    description: "Thoughtful spacing for findings and key points.",
    background: "#eaf3ff",
    accent: "#3575d3",
    ink: "#15305d",
    icon: "flask-conical",
  },
  {
    key: "minimal-deck",
    type: "presentation",
    name: "Minimal study",
    category: "Class presentation",
    description: "Quiet, structured slides for focused topics.",
    background: "#f4f4f2",
    accent: "#303a55",
    ink: "#202433",
    icon: "book-open-check",
  },
  {
    key: "resume-modern",
    type: "resume",
    name: "Modern profile",
    category: "Professional",
    description: "A strong nameplate with a tidy two-column feel.",
    background: "#f6f1ff",
    accent: "#7553c8",
    ink: "#211b33",
    icon: "file-user",
  },
  {
    key: "resume-classic",
    type: "resume",
    name: "Classic clarity",
    category: "Graduate",
    description: "An academic layout that keeps details easy to scan.",
    background: "#f4f8ff",
    accent: "#3565ad",
    ink: "#182742",
    icon: "graduation-cap",
  },
  {
    key: "resume-creative",
    type: "resume",
    name: "Creative start",
    category: "Creative",
    description: "A little personality with a professional finish.",
    background: "#fff3eb",
    accent: "#dc7548",
    ink: "#482719",
    icon: "pen-tool",
  },
  {
    key: "cover-indigo",
    type: "cover",
    name: "Indigo line",
    category: "Academic",
    description: "A clean academic cover with a vivid focal point.",
    background: "#f3f0ff",
    accent: "#6e55c4",
    ink: "#211b3f",
    icon: "notebook-pen",
  },
  {
    key: "cover-blueprint",
    type: "cover",
    name: "Blue blueprint",
    category: "Project",
    description: "A calm, structured start for project work.",
    background: "#edf6ff",
    accent: "#367bc6",
    ink: "#16314c",
    icon: "layers-3",
  },
  {
    key: "cover-editorial",
    type: "cover",
    name: "Editorial frame",
    category: "Assignment",
    description: "A refined title treatment for written submissions.",
    background: "#faf4eb",
    accent: "#ae7a42",
    ink: "#392819",
    icon: "file-text",
  },
  { key: "logo-minimal", type: "logo", name: "Northstar mark", category: "Professional", description: "A centered, versatile identity with room to breathe.", background: "#f6f1ff", accent: "#7553c8", ink: "#211b33", icon: "sparkles", aspectRatio: "1 / 1" },
  { key: "logo-bold", type: "logo", name: "Studio signal", category: "College club", description: "A confident badge for student teams and creative clubs.", background: "#152b48", accent: "#f1b85b", ink: "#ffffff", icon: "sparkles", aspectRatio: "1 / 1" },
  { key: "thumbnail-study", type: "youtube-thumbnail", name: "Study sprint", category: "Education", description: "Strong contrast and oversized type for learning videos.", background: "#102b50", accent: "#58a1ed", ink: "#ffffff", icon: "file-image", aspectRatio: "16 / 9" },
  { key: "thumbnail-creator", type: "youtube-thumbnail", name: "Creator spotlight", category: "Social media", description: "Warm editorial color for interviews and creator stories.", background: "#3a1c53", accent: "#ffb36b", ink: "#ffffff", icon: "sparkles", aspectRatio: "16 / 9" },
  { key: "instagram-post", type: "instagram", name: "Square story note", category: "Social media", description: "A square post with a clear headline and caption space.", background: "#fff0f4", accent: "#d6538c", ink: "#422036", icon: "palette", aspectRatio: "1 / 1" },
  { key: "instagram-story", type: "instagram", name: "Vertical moment", category: "Social media", description: "A full-height story layout for announcements and takeovers.", background: "#28124b", accent: "#b48bff", ink: "#ffffff", icon: "palette", aspectRatio: "9 / 16" },
  { key: "event-banner-night", type: "event-banner", name: "Campus after dark", category: "College event", description: "A wide banner for evening events and showcases.", background: "#201138", accent: "#c27bff", ink: "#ffffff", icon: "presentation", aspectRatio: "3 / 1" },
  { key: "event-banner-fair", type: "event-banner", name: "Spring fair", category: "Festival", description: "A lively campus banner with a bright seasonal accent.", background: "#eaf7f1", accent: "#188867", ink: "#173c32", icon: "presentation", aspectRatio: "3 / 1" },
  { key: "invitation-classic", type: "invitation-card", name: "Gathering, gracefully", category: "Invitation", description: "An elegant layout for formal campus and family events.", background: "#faf4eb", accent: "#ae7a42", ink: "#392819", icon: "notebook-pen", aspectRatio: "5 / 7" },
  { key: "invitation-celebration", type: "invitation-card", name: "A little celebration", category: "Festival", description: "Warm colors for birthdays, launches, and student parties.", background: "#fff0f4", accent: "#fb7185", ink: "#4c1d40", icon: "party-popper", aspectRatio: "5 / 7" },
  { key: "certificate-merit", type: "certificate", name: "Merit & milestone", category: "Education", description: "A formal landscape certificate with a clear recipient focus.", background: "#fffdf5", accent: "#a98238", ink: "#332b1e", icon: "graduation-cap", aspectRatio: "11 / 8.5" },
  { key: "certificate-workshop", type: "certificate", name: "Workshop complete", category: "College", description: "A contemporary award for workshops and campus events.", background: "#f2edff", accent: "#7956dd", ink: "#261749", icon: "graduation-cap", aspectRatio: "11 / 8.5" },
  { key: "id-card-campus", type: "id-card", name: "Campus essential", category: "College", description: "A compact identity layout for students and campus teams.", background: "#edf6ff", accent: "#367bc6", ink: "#16314c", icon: "file-user", aspectRatio: "3 / 4" },
  { key: "id-card-creative", type: "id-card", name: "Creative crew", category: "College club", description: "An expressive member card for student organizations.", background: "#28124b", accent: "#9b69f5", ink: "#ffffff", icon: "file-user", aspectRatio: "3 / 4" },
  { key: "report-structured", type: "project-report", name: "Research framework", category: "Education", description: "A refined cover for academic reports and research work.", background: "#f3f0ff", accent: "#6e55c4", ink: "#211b3f", icon: "file-text", aspectRatio: "210 / 297" },
  { key: "report-fieldnotes", type: "project-report", name: "Field notes", category: "Project", description: "A calm, structured cover for practical project reports.", background: "#eaf3ff", accent: "#3575d3", ink: "#15305d", icon: "file-text", aspectRatio: "210 / 297" },
  { key: "business-card-studio", type: "business-card", name: "Studio contact", category: "Business", description: "A crisp landscape card for student services and portfolios.", background: "#ffffff", accent: "#7553c8", ink: "#211b33", icon: "folder-open", aspectRatio: "3.5 / 2" },
  { key: "business-card-campus", type: "business-card", name: "Campus connection", category: "College", description: "A friendly card for clubs, peer groups, and campus roles.", background: "#eff6ff", accent: "#3b82f6", ink: "#172554", icon: "folder-open", aspectRatio: "3.5 / 2" },
  { key: "celebration-birthday", type: "celebration-poster", name: "Birthday glow", category: "Birthday", description: "Bright, joyful type for a birthday worth celebrating.", background: "#fff0f4", accent: "#fb7185", ink: "#4c1d40", icon: "sparkles", aspectRatio: "4 / 5" },
  { key: "celebration-party", type: "celebration-poster", name: "Big day energy", category: "Festival", description: "Colorful, energetic artwork for parties and milestones.", background: "#fff5db", accent: "#f59e0b", ink: "#422006", icon: "sparkles", aspectRatio: "4 / 5" },
  { key: "poster-symposium", type: "poster", name: "Symposium spotlight", category: "Symposium", description: "An editorial announcement for student research and ideas.", background: "#102b50", accent: "#58a1ed", ink: "#ffffff", icon: "flask-conical", isPremium: true },
  { key: "poster-culturals", type: "poster", name: "Culturals in bloom", category: "Culturals", description: "A vibrant campus poster for music, dance, and arts.", background: "#3a1c53", accent: "#ffb36b", ink: "#ffffff", icon: "sparkles" },
  { key: "poster-workshop", type: "poster", name: "Workshop studio", category: "Workshops", description: "A hands-on invitation for a practical campus session.", background: "#eaf7f1", accent: "#188867", ink: "#173c32", icon: "presentation" },
  { key: "poster-seminar", type: "poster", name: "Seminar series", category: "Seminars", description: "A polished format for talks, panels, and lectures.", background: "#f2edff", accent: "#7956dd", ink: "#261749", icon: "book-open-check", isPremium: true },
  { key: "poster-farewell", type: "poster", name: "One last campus night", category: "Farewell", description: "A warm, celebratory farewell for a graduating class.", background: "#fff0f4", accent: "#d6538c", ink: "#422036", icon: "party-popper" },
  { key: "poster-inauguration", type: "poster", name: "A new chapter", category: "Inauguration", description: "A confident announcement for a launch or opening day.", background: "#fff5db", accent: "#d99b31", ink: "#422006", icon: "sparkles" },
  { key: "birthday-invitation", type: "invitation-card", name: "Birthday, together", category: "Birthday invitation", description: "A cheerful invitation with space for the party details.", background: "#fff0f4", accent: "#fb7185", ink: "#4c1d40", icon: "party-popper", aspectRatio: "5 / 7" },
  { key: "birthday-greeting", type: "celebration-poster", name: "A little more magic", category: "Birthday greeting", description: "A bright birthday greeting card with a personal message.", background: "#fff5db", accent: "#f59e0b", ink: "#422006", icon: "sparkles", aspectRatio: "4 / 5" },
  { key: "birthday-photo-frame", type: "photo-frame", name: "Birthday memory frame", category: "Birthday photo frame", description: "A photo-first keepsake for a favorite birthday moment.", background: "#fff0f4", accent: "#d6538c", ink: "#422036", icon: "image", aspectRatio: "4 / 5", isPremium: true },
  { key: "birthday-photo-booth", type: "photo-frame", name: "Party snapshot", category: "Birthday photo frame", description: "A playful frame for party portraits and group photos.", background: "#28124b", accent: "#b48bff", ink: "#ffffff", icon: "image", aspectRatio: "4 / 5" },
  { key: "marriage-traditional", type: "invitation-card", name: "Together, traditionally", category: "Marriage · Traditional", description: "A timeless invitation with warm, ceremonial accents.", background: "#fff5db", accent: "#a98238", ink: "#332b1e", icon: "notebook-pen", aspectRatio: "5 / 7", isPremium: true },
  { key: "marriage-modern", type: "invitation-card", name: "Modern vows", category: "Marriage · Modern", description: "A clean, contemporary layout for a modern celebration.", background: "#f4f4f2", accent: "#303a55", ink: "#202433", icon: "notebook-pen", aspectRatio: "5 / 7" },
  { key: "marriage-elegant", type: "invitation-card", name: "An elegant beginning", category: "Marriage · Elegant", description: "Refined typography and a delicate floral-inspired palette.", background: "#faf4eb", accent: "#ae7a42", ink: "#392819", icon: "sparkles", aspectRatio: "5 / 7", isPremium: true },
  { key: "ppt-technology", type: "presentation", name: "Future systems", category: "Technology", description: "A crisp technology deck for digital ideas and demos.", background: "#102b50", accent: "#58a1ed", ink: "#ffffff", icon: "presentation", aspectRatio: "16 / 9", isPremium: true },
  { key: "ppt-business", type: "presentation", name: "Business brief", category: "Business", description: "A confident, structured deck for plans and proposals.", background: "#f4f8ff", accent: "#3565ad", ink: "#182742", icon: "briefcase-business", aspectRatio: "16 / 9" },
  { key: "ppt-project", type: "presentation", name: "Project showcase", category: "Project presentation", description: "A clear flow for introducing work, process, and results.", background: "#e8faf6", accent: "#10a78b", ink: "#123c3a", icon: "layers-3", aspectRatio: "16 / 9" },
  { key: "ppt-seminar", type: "presentation", name: "Seminar notes", category: "Seminar", description: "A calm lecture-ready format for ideas and evidence.", background: "#faf4eb", accent: "#ae7a42", ink: "#392819", icon: "book-open-check", aspectRatio: "16 / 9", isPremium: true },
  { key: "ppt-education", type: "presentation", name: "Learning in focus", category: "Education", description: "A student-friendly theme for lessons and research.", background: "#f2edff", accent: "#7956dd", ink: "#261749", icon: "graduation-cap", aspectRatio: "16 / 9" },
  { key: "resume-fresher", type: "resume", name: "First opportunity", category: "Fresher", description: "A focused first résumé for new graduates and applicants.", background: "#edf6ff", accent: "#367bc6", ink: "#16314c", icon: "file-user", aspectRatio: "210 / 297" },
  { key: "resume-student", type: "resume", name: "Student portfolio", category: "Student", description: "A clean résumé for coursework, clubs, and projects.", background: "#eaf7f1", accent: "#188867", ink: "#173c32", icon: "graduation-cap", aspectRatio: "210 / 297", isPremium: true },
  { key: "resume-professional", type: "resume", name: "Professional profile", category: "Professional", description: "A polished layout for internships and early-career roles.", background: "#f4f4f2", accent: "#303a55", ink: "#202433", icon: "briefcase-business", aspectRatio: "210 / 297" },
  { key: "cover-project", type: "cover", name: "Project title page", category: "Project cover", description: "A formal cover for a college project or submission.", background: "#edf6ff", accent: "#367bc6", ink: "#16314c", icon: "layers-3", aspectRatio: "210 / 297" },
  { key: "cover-assignment", type: "cover", name: "Assignment, refined", category: "Assignment cover", description: "A balanced academic cover with room for student details.", background: "#fffdf5", accent: "#a98238", ink: "#332b1e", icon: "notebook-pen", aspectRatio: "210 / 297", isPremium: true },
  { key: "instagram-festival-post", type: "instagram", name: "Festival square", category: "Festival wishes", description: "A colorful square greeting for seasonal celebrations.", background: "#fff5db", accent: "#f59e0b", ink: "#422006", icon: "sparkles", aspectRatio: "1 / 1" },
  { key: "instagram-festival-story", type: "instagram", name: "Festival story", category: "Festival wishes", description: "A vertical celebration card for story-sized sharing.", background: "#3a1c53", accent: "#ffb36b", ink: "#ffffff", icon: "sparkles", aspectRatio: "9 / 16", isPremium: true },
  { key: "certificate-participation", type: "certificate", name: "Certificate of participation", category: "Participation", description: "A formal recognition for workshops and campus events.", background: "#fffdf5", accent: "#a98238", ink: "#332b1e", icon: "graduation-cap", aspectRatio: "11 / 8.5" },
  { key: "certificate-appreciation", type: "certificate", name: "Certificate of appreciation", category: "Appreciation", description: "A gracious certificate for contribution and service.", background: "#f2edff", accent: "#7956dd", ink: "#261749", icon: "graduation-cap", aspectRatio: "11 / 8.5", isPremium: true },
  { key: "certificate-achievement", type: "certificate", name: "Achievement award", category: "Achievement", description: "A bright, polished certificate for a meaningful milestone.", background: "#eaf7f1", accent: "#188867", ink: "#173c32", icon: "trophy", aspectRatio: "11 / 8.5" },
  { key: "photo-frame-memory", type: "photo-frame", name: "Everyday favorite", category: "Photo frame", description: "A simple frame for a cherished moment or greeting.", background: "#f6f1ff", accent: "#7553c8", ink: "#211b33", icon: "image", aspectRatio: "4 / 5", isPremium: true },
];

export const COLOR_PALETTES = [
  { name: "Violet bloom", background: "#28124b", accent: "#9b69f5", ink: "#ffffff" },
  { name: "Blue hour", background: "#102b50", accent: "#58a1ed", ink: "#ffffff" },
  { name: "Peach glow", background: "#fff0e7", accent: "#ee865c", ink: "#482719" },
  { name: "Fresh mint", background: "#e8faf6", accent: "#10a78b", ink: "#123c3a" },
  { name: "Rose day", background: "#fff0f4", accent: "#fb7185", ink: "#4c1d40" },
  { name: "Golden hour", background: "#fff5db", accent: "#f59e0b", ink: "#422006" },
];

export const AI_ASSISTANT_CATEGORIES: Array<{
  id: AssistantCategoryId;
  title: string;
  description: string;
  icon: string;
  designTypes: DesignType[];
  aspectRatios: string[];
  names: string[];
  moods: string[];
}> = [
  {
    id: "birthday",
    title: "Birthday Designs",
    description: "Invitations, posters, photo frames, and joyful party themes.",
    icon: "party-popper",
    designTypes: ["invitation-card", "celebration-poster", "photo-frame"],
    aspectRatios: ["5 / 7", "4 / 5", "4 / 5"],
    names: ["Birthday invitation", "Birthday poster", "Party photo collage", "Cute cake party", "Aesthetic candles", "Floral birthday", "Luxury celebration", "Colour-pop party", "Balloon bash", "Sweet greeting card"],
    moods: ["Cute", "Colourful", "Photo collage", "Playful", "Aesthetic", "Floral", "Luxury", "Vibrant", "Balloon-filled", "Warm"],
  },
  {
    id: "resume",
    title: "Resume Builder",
    description: "Professional, fresher, and student layouts in polished styles.",
    icon: "file-user",
    designTypes: ["resume"],
    aspectRatios: ["210 / 297"],
    names: ["Professional profile", "First opportunity", "Student portfolio", "Modern minimal", "Corporate clarity", "Creative graduate", "Internship ready", "Project-led resume", "Fresh start", "Career classic"],
    moods: ["Professional", "Fresher", "Student", "Minimal", "Corporate", "Creative", "Modern", "Editorial", "Clean", "Classic"],
  },
  {
    id: "ppt",
    title: "PPT Designs",
    description: "Ready-made seminar, project, business, education, and tech decks.",
    icon: "presentation",
    designTypes: ["presentation"],
    aspectRatios: ["16 / 9"],
    names: ["College seminar", "Project showcase", "Business brief", "Learning in focus", "Future systems", "Modern minimal deck", "Creative research", "Technology keynote", "Startup story", "Final-year review"],
    moods: ["Seminar", "Project", "Business", "Education", "Technology", "Minimal", "Creative", "Professional", "Modern", "Editorial"],
  },
  {
    id: "college-events",
    title: "College Event Designs",
    description: "Campus posters and banners for festivals, seminars, and workshops.",
    icon: "sparkles",
    designTypes: ["event-banner", "poster"],
    aspectRatios: ["3 / 1", "4 / 5"],
    names: ["Pongal celebration banner", "Symposium spotlight", "Cultural night poster", "Farewell memories", "Workshop sessions", "Campus seminar", "Inauguration day", "Freshers welcome", "Department fest", "College expo"],
    moods: ["Traditional", "Academic", "Cultural", "Celebratory", "Workshop", "Professional", "Modern", "Welcoming", "Vibrant", "Creative"],
  },
  {
    id: "marriage",
    title: "Marriage Invitations",
    description: "Traditional, floral, royal, and elegant wedding invitations.",
    icon: "heart",
    designTypes: ["invitation-card"],
    aspectRatios: ["5 / 7"],
    names: ["Traditional wedding", "Floral vows", "Royal celebration", "Simple & elegant", "Garden ceremony", "Golden heritage", "Modern union", "Blush invitation", "Classic ceremony", "Evening reception"],
    moods: ["Traditional", "Floral", "Royal", "Elegant", "Romantic", "Heritage", "Modern", "Soft", "Classic", "Celebratory"],
  },
  {
    id: "assignment-cover",
    title: "Assignment Cover Pages",
    description: "Professional academic covers for assignments, projects, and reports.",
    icon: "book-open-check",
    designTypes: ["cover", "project-report"],
    aspectRatios: ["210 / 297", "210 / 297"],
    names: ["Academic essentials", "Project title page", "Research framework", "Creative coursework", "Modern report cover", "Science project", "Business report", "Minimal submission", "Department showcase", "Field notes"],
    moods: ["Academic", "Project", "Research", "Creative", "Professional", "Science", "Business", "Minimal", "Modern", "Editorial"],
  },
  {
    id: "social-media",
    title: "Social Media Designs",
    description: "Instagram posts and stories for festivals, promotions, and daily ideas.",
    icon: "instagram",
    designTypes: ["instagram", "instagram-story"],
    aspectRatios: ["1 / 1", "9 / 16"],
    names: ["Instagram inspiration post", "Story announcement", "Festival wishes", "Student creator post", "Campus promotion", "Daily motivation", "Event countdown", "Portfolio spotlight", "Colourful celebration", "Minimal quote story"],
    moods: ["Editorial", "Vertical", "Festival", "Creative", "Promotional", "Minimal", "Energetic", "Portfolio", "Colourful", "Modern"],
  },
];

const ASSISTANT_PALETTES = [
  { background: "#FFF0F4", accent: "#E85D87", ink: "#402137" },
  { background: "#FFF5DB", accent: "#D8972E", ink: "#422D14" },
  { background: "#F4EDFF", accent: "#8157D7", ink: "#30244F" },
  { background: "#EAF7F2", accent: "#29977A", ink: "#1B3D34" },
  { background: "#EAF3FF", accent: "#3978D3", ink: "#203858" },
  { background: "#FFF0E7", accent: "#E77E59", ink: "#4A2E22" },
  { background: "#172B47", accent: "#70B9E8", ink: "#FFFFFF" },
  { background: "#3A1C53", accent: "#F3A66F", ink: "#FFFFFF" },
  { background: "#FCF8F0", accent: "#AA8147", ink: "#3B3024" },
  { background: "#F0F3F5", accent: "#435B67", ink: "#26343B" },
];
const ASSISTANT_FONTS = ["DM Sans", "Manrope", "Georgia", "Arial", "Trebuchet MS"];
const ASSISTANT_LAYOUTS: TemplateLayoutStyle[] = ["editorial", "split", "framed", "centered", "bold"];

export const AI_ASSISTANT_TEMPLATES: DesignTemplate[] = AI_ASSISTANT_CATEGORIES.flatMap((category) =>
  category.names.map((name, index) => {
    const palette = ASSISTANT_PALETTES[index % ASSISTANT_PALETTES.length]!;
    const type = category.designTypes[index % category.designTypes.length]!;
    return {
      key: `assistant-${category.id}-${index + 1}`,
      type,
      name,
      category: `${category.title} · ${category.moods[index]!}`,
      description: `${category.moods[index]} design with a coordinated palette and editable text, images, and details.`,
      background: palette.background,
      accent: palette.accent,
      ink: palette.ink,
      icon: category.icon,
      aspectRatio: category.aspectRatios[index % category.aspectRatios.length]!,
      isPremium: index === 8 || index === 9,
      assistantCategory: category.id,
      fontFamily: ASSISTANT_FONTS[index % ASSISTANT_FONTS.length]!,
      layoutStyle: ASSISTANT_LAYOUTS[index % ASSISTANT_LAYOUTS.length]!,
    };
  }),
);

TEMPLATES.push(...AI_ASSISTANT_TEMPLATES);

export const TEMPLATE_COLOR_FAMILIES: TemplateColorFamily[] = ["Violet", "Blue", "Green", "Gold", "Warm", "Rose", "Neutral"];

const GALLERY_PALETTES: Array<{ background: string; accent: string; ink: string; family: TemplateColorFamily }> = [
  { background: "#21153f", accent: "#b18cff", ink: "#ffffff", family: "Violet" },
  { background: "#f2eaff", accent: "#7652c9", ink: "#2d2145", family: "Violet" },
  { background: "#182d50", accent: "#68b9f0", ink: "#ffffff", family: "Blue" },
  { background: "#e8f3ff", accent: "#3679c8", ink: "#183252", family: "Blue" },
  { background: "#153d35", accent: "#71c5a8", ink: "#ffffff", family: "Green" },
  { background: "#e8f7ef", accent: "#298568", ink: "#18372e", family: "Green" },
  { background: "#4d351c", accent: "#e4b64e", ink: "#fffaf0", family: "Gold" },
  { background: "#fff4cf", accent: "#c88719", ink: "#473317", family: "Gold" },
  { background: "#fff0e4", accent: "#df8054", ink: "#492b20", family: "Warm" },
  { background: "#f8e7d8", accent: "#b65d3f", ink: "#42261f", family: "Warm" },
  { background: "#4d1e3b", accent: "#fa9bbd", ink: "#fff6fb", family: "Rose" },
  { background: "#fff0f5", accent: "#d6538c", ink: "#432039", family: "Rose" },
  { background: "#20252e", accent: "#c8d1df", ink: "#f8f9fb", family: "Neutral" },
  { background: "#f4f2ed", accent: "#59606a", ink: "#292c32", family: "Neutral" },
  { background: "#341c58", accent: "#fb9e63", ink: "#ffffff", family: "Violet" },
  { background: "#e9f5fb", accent: "#177da3", ink: "#173344", family: "Blue" },
  { background: "#f3eee2", accent: "#a76b37", ink: "#3d2c1e", family: "Warm" },
  { background: "#f7e7c9", accent: "#8c5f28", ink: "#392b1d", family: "Gold" },
  { background: "#e9f1e8", accent: "#5d8059", ink: "#29392a", family: "Green" },
  { background: "#f8e9e8", accent: "#b65f6d", ink: "#43272d", family: "Rose" },
];

const GALLERY_STYLE_NAMES = [
  "Editorial Muse", "Aurora Layers", "Clean Grid", "Bold Type", "Framed Story",
  "Split Focus", "Campus Glow", "Quiet Luxury", "Playful Shapes", "Modern Heritage",
  "Color Block", "Soft Bloom", "Night Signal", "Studio Mono", "Future Form",
  "Golden Hour", "Fresh Notes", "Classic Serif", "Electric Edge", "Paper Texture",
];
const GALLERY_LAYOUTS: TemplateLayoutStyle[] = ["editorial", "split", "centered", "bold", "framed"];
const GALLERY_FONTS = ["DM Sans", "Manrope", "Georgia", "Arial", "Trebuchet MS"];
const GALLERY_THEMES: Record<DesignType, string[]> = {
  poster: ["College poster", "Business advert", "Awareness poster", "Symposium", "Festival", "Campus event", "Promotion", "Education", "Typography", "Culturals"],
  presentation: ["College project", "Business deck", "Education", "Technology", "Seminar", "Research", "Minimal slides", "Creative pitch", "Final-year review", "Startup story"],
  resume: ["Professional resume", "Fresher resume", "Student resume", "Modern profile", "Corporate resume", "Creative resume", "ATS-friendly", "Internship profile", "Portfolio resume", "Simple resume"],
  cover: ["College assignment", "University cover", "Project cover", "Practical record", "Research cover", "Minimal submission", "Department cover", "Coursework", "Academic report", "Creative cover"],
  logo: ["Business logo", "Company identity", "Fashion brand", "Education logo", "Technology mark", "Creative brand", "Campus club", "Portfolio identity", "Studio emblem", "Modern monogram"],
  "youtube-thumbnail": ["Tamil education", "Cinema style", "Tamil news", "Trending topic", "Study tips", "Movie review", "Campus update", "Tamil culture", "Tech explainer", "Creator story"],
  instagram: ["Birthday post", "Festival post", "Business promo", "Quote card", "College update", "Fashion post", "Food feature", "Portfolio post", "Event countdown", "Campus life"],
  "instagram-story": ["Birthday story", "Festival story", "Business story", "Quote story", "College update", "Fashion story", "Food story", "Event invite", "Countdown", "Daily moment"],
  "event-banner": ["Symposium banner", "Cultural event", "Sports day", "College function", "Workshop", "Hackathon", "Farewell", "Graduation day", "Seminar", "Pongal celebration"],
  "invitation-card": ["Birthday invite", "Wedding invite", "College event", "Engagement", "Traditional invite", "Modern invite", "Garden ceremony", "Family celebration", "Elegant gathering", "Festival invitation"],
  certificate: ["Participation", "Achievement", "Appreciation", "Course completion", "Competition", "Workshop award", "Academic merit", "Volunteer recognition", "Leadership award", "Creative milestone"],
  "id-card": ["College ID", "Student ID", "Employee ID", "Event ID", "Club member", "Library card", "Campus crew", "Volunteer pass", "Speaker badge", "Conference pass"],
  "project-report": ["College project", "Final-year project", "Research report", "Business project", "Professional report", "Science report", "Design study", "Case study", "Field research", "Practical record"],
  "business-card": ["Personal card", "Company card", "Creative visiting card", "Corporate card", "Student designer", "Studio contact", "Consultant profile", "Club organizer", "Portfolio card", "Modern contact"],
  "celebration-poster": ["Birthday poster", "Friends celebration", "Family celebration", "Anniversary poster", "Party invitation", "Birthday greeting", "Milestone moment", "Cake celebration", "Balloon party", "Festive wishes"],
  "photo-frame": ["Birthday frame", "Friends photo", "Family memory", "Anniversary frame", "Party collage", "Floral portrait", "Cute keepsake", "Luxury frame", "Colorful snapshot", "Celebration memory"],
};
const GALLERY_RATIOS: Record<DesignType, string> = {
  poster: "4 / 5", presentation: "16 / 9", resume: "210 / 297", cover: "210 / 297",
  logo: "1 / 1", "youtube-thumbnail": "16 / 9", instagram: "1 / 1", "instagram-story": "9 / 16",
  "event-banner": "3 / 1", "invitation-card": "5 / 7", certificate: "11 / 8.5", "id-card": "3 / 4",
  "project-report": "210 / 297", "business-card": "3.5 / 2", "celebration-poster": "4 / 5", "photo-frame": "4 / 5",
};

const completeTemplateGallery = DESIGN_TYPES.flatMap(({ type, icon }) => {
  const existingNames = new Set(TEMPLATES.filter((template) => template.type === type).map((template) => template.name));
  const needed = Math.max(0, 20 - existingNames.size);
  const themes = GALLERY_THEMES[type];
  return Array.from({ length: needed }, (_, index): DesignTemplate => {
    const palette = GALLERY_PALETTES[index % GALLERY_PALETTES.length]!;
    const fontFamily = GALLERY_FONTS[index % GALLERY_FONTS.length]!;
    const layoutStyle = GALLERY_LAYOUTS[index % GALLERY_LAYOUTS.length]!;
    const theme = themes[index % themes.length] ?? "Creative design";
    const style = GALLERY_STYLE_NAMES[index % GALLERY_STYLE_NAMES.length] ?? "Studio style";
    return {
      key: `gallery-${type}-${index + 1}`,
      type,
      name: `${theme} · ${style} ${String(index + 1).padStart(2, "0")}`,
      category: theme,
      description: `${style} composition for ${theme.toLocaleLowerCase()}, with ${palette.family.toLocaleLowerCase()} tones and editable details.`,
      background: palette.background,
      accent: palette.accent,
      ink: palette.ink,
      icon,
      aspectRatio: GALLERY_RATIOS[type],
      isPremium: index % 5 === 4,
      fontFamily,
      layoutStyle,
      colorFamily: palette.family,
    };
  });
});

TEMPLATES.push(...completeTemplateGallery);

export function getTemplate(key: string): DesignTemplate {
  return TEMPLATES.find((template) => template.key === key) ?? TEMPLATES[0]!;
}

export function getDesignType(type: DesignType) {
  return DESIGN_TYPES.find((entry) => entry.type === type) ?? DESIGN_TYPES[0]!;
}

export function getTemplates(type?: DesignType | null) {
  return type ? TEMPLATES.filter((template) => template.type === type) : TEMPLATES;
}

export function getTemplateColorFamily(template: DesignTemplate): TemplateColorFamily {
  if (template.colorFamily) return template.colorFamily;
  const hex = template.background.replace("#", "").slice(0, 6);
  if (!/^[\da-f]{6}$/i.test(hex)) return "Neutral";
  const channels = [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const red = channels[0] ?? 0;
  const green = channels[1] ?? 0;
  const blue = channels[2] ?? 0;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  if (delta < 0.025) return "Neutral";
  let hue = 0;
  if (max === red) hue = 60 * (((green - blue) / delta) % 6);
  else if (max === green) hue = 60 * ((blue - red) / delta + 2);
  else hue = 60 * ((red - green) / delta + 4);
  if (hue < 0) hue += 360;
  if (hue >= 330 || hue < 15) return "Rose";
  if (hue < 45) return "Warm";
  if (hue < 75) return "Gold";
  if (hue < 165) return "Green";
  if (hue < 255) return "Blue";
  return "Violet";
}

export function createInitialContent(
  type: DesignType,
  template: DesignTemplate,
  profile: ProfileRow | null,
): DesignContent {
  const studentName = profile?.display_name || "Your name";
  const collegeName = profile?.college_name || "Your college name";
  const department = profile?.department || "Your department";

  return {
    headline:
      type === "poster"
        ? "Ideas after hours"
        : type === "presentation"
          ? "A brighter idea"
          : type === "resume"
            ? studentName
            : "Assignment title",
    subtitle:
      type === "poster"
        ? "A night for music, people & new ideas"
        : type === "presentation"
          ? "A short subtitle for your topic"
          : type === "resume"
            ? "Student · Aspiring designer"
            : "Department of your subject",
    body:
      type === "poster"
        ? "Friday, 18 October · Campus amphitheatre"
        : type === "presentation"
          ? "Add your key idea, evidence, and what you want your audience to remember."
          : type === "resume"
            ? "Curious student with a passion for learning, collaboration, and thoughtful problem solving."
            : "A clear and thoughtful exploration of the topic.",
    category: template.category,
    backgroundColor: template.background,
    accentColor: template.accent,
    fontFamily: template.fontFamily ?? "DM Sans",
    name: studentName,
    role: "Student · Aspiring professional",
    education: "Degree or programme · College name · 2022–2026",
    skills: "Communication, research, collaboration, presentation",
    experience: "Add a project, internship, volunteering role, or campus activity.",
    studentName,
    collegeName,
    department,
    subject: "Subject or project title",
    registerNumber: profile?.register_number || "Register number",
    submissionDate: new Date().toISOString().slice(0, 10),
    imagePath: "",
    slides: [
      {
        title: type === "presentation" ? "The big idea" : "A clear introduction",
        body: "Start with the context, then share the one point you want everyone to remember.",
      },
      {
        title: "What the evidence shows",
        body: "Use a few clear examples, findings, or details to support your idea.",
      },
      {
        title: "Take it forward",
        body: "Close with a useful next step, question, or conclusion.",
      },
    ],
    ...(CREATIVE_DEFAULTS[type] ?? {}),
  };
}

function asRecord(value: Json): Record<string, Json | undefined> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value;
  }
  return {};
}

export function getFavoriteTemplateKeys(preferences: Json): string[] {
  const saved = asRecord(preferences)["favorite_template_keys"];
  return Array.isArray(saved) ? saved.filter((key): key is string => typeof key === "string") : [];
}

export function getPreferredLanguage(preferences: Json): DesignifyLanguage | null {
  const language = asRecord(preferences)["language"];
  return isDesignifyLanguage(language) ? language : null;
}

export function withPreferredLanguage(preferences: Json, language: DesignifyLanguage): NonNullable<Json> {
  const next: Record<string, Json> = {};
  for (const [key, value] of Object.entries(asRecord(preferences))) {
    if (value !== undefined) next[key] = value;
  }
  next["language"] = language;
  return next;
}

export function withFavoriteTemplateKeys(preferences: Json, keys: string[]): NonNullable<Json> {
  const next: Record<string, Json> = {};
  for (const [key, value] of Object.entries(asRecord(preferences))) {
    if (value !== undefined) next[key] = value;
  }
  next["favorite_template_keys"] = [...new Set(keys)];
  return next;
}

function stringValue(record: Record<string, Json | undefined>, key: string, fallback = "") {
  const value = record[key];
  return typeof value === "string" ? value : fallback;
}

export function parseDesignContent(value: Json): DesignContent {
  const record = asRecord(value);
  const slidesValue = record["slides"];
  const slides = Array.isArray(slidesValue)
    ? slidesValue.flatMap((item) => {
        if (typeof item !== "object" || item === null || Array.isArray(item)) return [];
        const slide = item as Record<string, Json | undefined>;
        const title = stringValue(slide, "title");
        const body = stringValue(slide, "body");
        return [{ title, body }];
      })
    : [];

  return {
    headline: stringValue(record, "headline"),
    subtitle: stringValue(record, "subtitle"),
    body: stringValue(record, "body"),
    category: stringValue(record, "category"),
    backgroundColor: stringValue(record, "backgroundColor", "#28124b"),
    accentColor: stringValue(record, "accentColor", "#9b69f5"),
    fontFamily: stringValue(record, "fontFamily", "DM Sans"),
    name: stringValue(record, "name"),
    role: stringValue(record, "role"),
    education: stringValue(record, "education"),
    skills: stringValue(record, "skills"),
    experience: stringValue(record, "experience"),
    studentName: stringValue(record, "studentName"),
    collegeName: stringValue(record, "collegeName"),
    department: stringValue(record, "department"),
    subject: stringValue(record, "subject"),
    registerNumber: stringValue(record, "registerNumber"),
    submissionDate: stringValue(record, "submissionDate"),
    imagePath: stringValue(record, "imagePath"),
    slides:
      slides.length > 0
        ? slides
        : [{ title: "A clear introduction", body: "Add your key points here." }],
  };
}

export function formatDesignType(type: string) {
  return DESIGN_TYPES.find((entry) => entry.type === type)?.shortTitle ?? "Design";
}
