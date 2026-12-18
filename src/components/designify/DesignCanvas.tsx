import type { CSSProperties } from "react";

import type { DesignContent, DesignTemplate, DesignType } from "@/lib/designify";

type DesignCanvasProps = {
  type: DesignType;
  template: DesignTemplate;
  content: DesignContent;
  imageUrl?: string | null;
  className?: string;
};

export function DesignCanvas({
  type,
  template,
  content,
  imageUrl = null,
  className = "",
}: DesignCanvasProps) {
  const tone: CSSProperties = {
    backgroundColor: content.backgroundColor || template.background,
    color: template.ink,
    fontFamily: content.fontFamily,
  };
  const highlight: CSSProperties = { color: content.accentColor || template.accent };

  if (type === "poster") {
    const posterStyle: CSSProperties = {
      ...tone,
      backgroundImage: imageUrl
        ? "linear-gradient(180deg, rgba(30, 20, 45, 0.16), rgba(30, 20, 45, 0.4))"
        : `radial-gradient(circle at 88% 18%, color-mix(in srgb, ${content.accentColor} 50%, transparent), transparent 34%), linear-gradient(150deg, ${content.backgroundColor}, color-mix(in srgb, ${content.backgroundColor} 55%, ${content.accentColor}))`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };

    return (
      <div className={`design-canvas poster-canvas design-layout-${template.layoutStyle ?? "editorial"} ${className}`} style={posterStyle}>
        {imageUrl && <img className="poster-background-image" src={imageUrl} alt="" aria-hidden="true" width={960} height={1200} crossOrigin="anonymous" />}
        <div className="canvas-orbit canvas-orbit-one" />
        <div className="canvas-orbit canvas-orbit-two" />
        <div className="poster-canvas-topline">
          <span className="poster-pill" style={{ backgroundColor: content.accentColor }}>
            {content.category || template.category}
          </span>
          <span className="poster-edition">DESIGNIFY · 01</span>
        </div>
        <div className="poster-canvas-copy">
          <p className="poster-kicker" style={highlight}>
            {content.subtitle || "A little something for your campus"}
          </p>
          <h2>{content.headline || "Your big idea"}</h2>
          <p className="poster-canvas-body">{content.body || "Add the details that matter."}</p>
        </div>
        <div className="poster-canvas-bottom">
          <span>MAKE SOMETHING MEMORABLE</span>
          <span className="poster-canvas-spark" style={{ color: content.accentColor }}>
            ✳
          </span>
        </div>
      </div>
    );
  }

  if (type === "logo" || type === "youtube-thumbnail" || type === "instagram" || type === "instagram-story" || type === "event-banner" || type === "invitation-card" || type === "certificate" || type === "id-card" || type === "project-report" || type === "business-card" || type === "celebration-poster" || type === "photo-frame") {
    const creativeStyle: CSSProperties = {
      ...tone,
      ...(template.aspectRatio ? { aspectRatio: template.aspectRatio } : {}),
      backgroundImage: `radial-gradient(circle at 88% 17%, color-mix(in srgb, ${content.accentColor} 34%, transparent), transparent 32%), linear-gradient(145deg, ${content.backgroundColor}, color-mix(in srgb, ${content.backgroundColor} 65%, ${content.accentColor}))`,
    };
    const mark = type === "logo"
      ? (content.headline || "D").slice(0, 1).toUpperCase()
      : type === "id-card"
        ? (content.name || "S").slice(0, 1).toUpperCase()
        : "D";
    const mainTitle = type === "id-card" || type === "business-card"
      ? content.name || content.headline
      : type === "project-report"
        ? content.subject || content.headline
        : content.headline;

    return (
      <div className={`design-canvas creative-canvas creative-canvas-${type} design-layout-${template.layoutStyle ?? "editorial"} ${className}`} style={creativeStyle}>
        <div className="creative-canvas-border" style={{ borderColor: content.accentColor }} />
        <div className="creative-canvas-topline">
          <span className="creative-canvas-tag" style={{ backgroundColor: content.accentColor, color: template.ink }}>{content.category || template.category}</span>
          <span>DESIGNIFY · 01</span>
        </div>
        <div className="creative-canvas-main">
          {imageUrl && <img className="creative-canvas-photo" src={imageUrl} alt="Uploaded design artwork" width={960} height={720} crossOrigin="anonymous" />}
          <div className={`creative-canvas-mark creative-canvas-mark-${type}`} style={{ backgroundColor: content.accentColor, borderColor: content.accentColor }}>{mark}</div>
          <div className="creative-canvas-copy">
            <p className="creative-canvas-eyebrow" style={highlight}>{content.subtitle || template.category}</p>
            <h2>{mainTitle || template.name}</h2>
            {type !== "certificate" && <p className="creative-canvas-body">{content.body || template.description}</p>}
          </div>
          {type === "certificate" && <div className="creative-canvas-recipient"><span>{content.subtitle || "Presented to"}</span><strong>{content.studentName || "Student name"}</strong><small>{content.collegeName || "Your college name"}</small></div>}
          {type === "id-card" && <div className="creative-canvas-id-details"><strong>{content.role || "Student"}</strong><span>{content.registerNumber || "Register number"}</span><small>{content.collegeName || "Your college"}</small></div>}
          {type === "project-report" && <div className="creative-canvas-report-details"><span>{content.department || "Department"}</span><strong>{content.studentName || "Student name"}</strong><small>{content.collegeName || "Your college"} · {content.submissionDate}</small></div>}
          {type === "business-card" && <div className="creative-canvas-business-details"><span>{content.role || "Student designer"}</span><small>{content.body}</small></div>}
        </div>
        <div className="creative-canvas-footer"><span>{type === "certificate" ? content.body : type === "id-card" ? content.collegeName : type === "project-report" ? content.category : content.body}</span><i style={{ color: content.accentColor }}>✳</i></div>
      </div>
    );
  }

  if (type === "presentation") {
    const slide = content.slides[0];
    return (
      <div className={`design-canvas slide-canvas design-layout-${template.layoutStyle ?? "editorial"}${imageUrl ? " slide-canvas-with-photo" : ""} ${className}`} style={tone}>
        <div className="slide-accent" style={{ backgroundColor: content.accentColor }} />
        {imageUrl && <img className="slide-canvas-photo" src={imageUrl} alt="Uploaded presentation artwork" width={480} height={360} crossOrigin="anonymous" />}
        <div className="slide-canvas-head">
          <span className="slide-brand-dot" style={{ backgroundColor: content.accentColor }} />
          <span>DESIGNIFY · PRESENTATION</span>
        </div>
        <div className="slide-canvas-copy">
          <p className="canvas-eyebrow" style={highlight}>
            A STUDENT PRESENTATION
          </p>
          <h2>{content.headline || "Your presentation title"}</h2>
          <p>{content.subtitle || "A clear subtitle for your topic"}</p>
        </div>
        <div className="slide-lower-card">
          <span className="slide-number" style={{ color: content.accentColor }}>
            01
          </span>
          <div>
            <strong>{slide?.title || "The big idea"}</strong>
            <p>{slide?.body || content.body}</p>
          </div>
        </div>
        <div className="slide-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      </div>
    );
  }

  if (type === "resume") {
    return (
      <div className={`design-canvas resume-canvas design-layout-${template.layoutStyle ?? "editorial"} ${className}`} style={tone}>
        <div className="resume-canvas-header">
          {imageUrl ? <img className="resume-initial resume-photo" src={imageUrl} alt="Uploaded resume photo" width={43} height={43} crossOrigin="anonymous" /> : <div className="resume-initial" style={{ backgroundColor: content.accentColor }}>
            {(content.name || "Y").slice(0, 1).toUpperCase()}
          </div>}
          <div>
            <h2>{content.name || "Your name"}</h2>
            <p>{content.role || "Student · Aspiring professional"}</p>
          </div>
        </div>
        <div className="resume-contact-line" style={{ borderColor: content.accentColor }}>
          <span>YOUR EMAIL</span>
          <span>YOUR CITY</span>
        </div>
        <div className="resume-section">
          <h3 style={highlight}>PROFILE</h3>
          <p>{content.body || "A short introduction about your goals and strengths."}</p>
        </div>
        <div className="resume-section">
          <h3 style={highlight}>EDUCATION</h3>
          <p>{content.education || "Degree · College · Graduation year"}</p>
        </div>
        <div className="resume-section">
          <h3 style={highlight}>EXPERIENCE & PROJECTS</h3>
          <p>{content.experience || "Add a project, internship, or campus activity."}</p>
        </div>
        <div className="resume-section">
          <h3 style={highlight}>SKILLS</h3>
          <p>{content.skills || "Research · Communication · Collaboration"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`design-canvas cover-canvas design-layout-${template.layoutStyle ?? "editorial"} ${className}`} style={tone}>
      <div className="cover-canvas-border" style={{ borderColor: content.accentColor }} />
      {imageUrl ? <img className="cover-canvas-mark cover-canvas-photo-mark" src={imageUrl} alt="Uploaded cover-page artwork" width={46} height={46} crossOrigin="anonymous" /> : <div className="cover-canvas-mark" style={{ backgroundColor: content.accentColor }}>
        D
      </div>}
      <div className="cover-canvas-center">
        <span className="canvas-eyebrow" style={highlight}>
          {content.department || "DEPARTMENT OF STUDY"}
        </span>
        <h2>{content.subject || "Assignment title"}</h2>
        <p>{content.subtitle || "Assignment / Project"}</p>
      </div>
      <div className="cover-canvas-details">
        <div>
          <span>SUBMITTED BY</span>
          <strong>{content.studentName || "Student name"}</strong>
        </div>
        <div>
          <span>REGISTER NUMBER</span>
          <strong>{content.registerNumber || "Register number"}</strong>
        </div>
        <div>
          <span>SUBMITTED TO</span>
          <strong>{content.collegeName || "College name"}</strong>
        </div>
        <div>
          <span>SUBMISSION DATE</span>
          <strong>{content.submissionDate || "Date"}</strong>
        </div>
      </div>
    </div>
  );
}
