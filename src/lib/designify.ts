import type { Tables } from "@/integrations/supabase/types";
import type { Json } from "@/integrations/supabase/types";

export type DesignType = "poster" | "presentation" | "resume" | "cover";
export type ProfileRow = Tables<"profiles">;
export type DesignRow = Tables<"designs">;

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
};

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
  palette: string[];
  template: string;
  layout: string;
  guidance: string[];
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
];

export const COLOR_PALETTES = [
  { name: "Violet bloom", background: "#28124b", accent: "#9b69f5", ink: "#ffffff" },
  { name: "Blue hour", background: "#102b50", accent: "#58a1ed", ink: "#ffffff" },
  { name: "Peach glow", background: "#fff0e7", accent: "#ee865c", ink: "#482719" },
  { name: "Fresh mint", background: "#e8faf6", accent: "#10a78b", ink: "#123c3a" },
  { name: "Rose day", background: "#fff0f4", accent: "#fb7185", ink: "#4c1d40" },
  { name: "Golden hour", background: "#fff5db", accent: "#f59e0b", ink: "#422006" },
];

export function getTemplate(key: string): DesignTemplate {
  return TEMPLATES.find((template) => template.key === key) ?? TEMPLATES[0]!;
}

export function getDesignType(type: DesignType) {
  return DESIGN_TYPES.find((entry) => entry.type === type) ?? DESIGN_TYPES[0]!;
}

export function getTemplates(type?: DesignType | null) {
  return type ? TEMPLATES.filter((template) => template.type === type) : TEMPLATES;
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
    fontFamily: "DM Sans",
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
  };
}

function asRecord(value: Json): Record<string, Json | undefined> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value;
  }
  return {};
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
