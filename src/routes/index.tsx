import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  FileUser,
  LayoutTemplate,
  Presentation,
  Sparkles,
} from "lucide-react";
import { LanguageSelector, useLanguage } from "@/components/designify/LanguageProvider";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Designify — Make Your Ideas Into Designs" },
      { name: "description", content: "Make polished posters, presentations, resumes, and academic covers in one easy student design studio." },
      { property: "og:title", content: "Designify — Make Your Ideas Into Designs" },
      { property: "og:description", content: "A creative studio made for student ideas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useLanguage();
  const services = [
    { icon: LayoutTemplate, label: t("designs"), color: "lavender" },
    { icon: Presentation, label: t("pptDesigns"), color: "blue" },
    { icon: FileUser, label: t("resumeBuilder"), color: "peach" },
    { icon: BookOpenCheck, label: t("assignmentCoverPages"), color: "mint" },
  ];

  return (
    <main className="landing-page">
      <header className="landing-nav shell-width">
        <Link to="/" className="brand-wordmark" aria-label="Designify home">
          DESIGNIFY<span>.</span>
        </Link>
        <nav className="landing-links" aria-label="Main navigation">
          <a href="#studio">{t("theStudio")}</a>
          <a href="#how-it-works">{t("howItWorks")}</a>
        </nav>
        <div className="landing-actions">
          <LanguageSelector id="landing-language" className="landing-language-picker" />
          <Link to="/auth" className="text-link">{t("login")}</Link>
          <Link to="/auth" className="button button-primary button-small">{t("signup")} <ArrowUpRight size={15} /></Link>
        </div>
      </header>

      <section className="landing-hero shell-width">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> {t("creativeSpace")}</div>
          <h1>{t("whatMakingToday")}</h1>
          <p className="hero-tagline">{t("landingTagline")}</p>
          <p className="hero-description">{t("welcomeDescription")}</p>
          <div className="hero-actions">
            <Link to="/auth" className="button button-primary">{t("startCreating")} <ArrowRight size={17} /></Link>
            <a href="#studio" className="button button-secondary">{t("exploreStudio")}</a>
          </div>
          <div className="hero-footnote"><span className="footnote-spark">✳</span> {t("landingFootnote")}</div>
        </div>

        <div className="hero-art" aria-label="Designify poster and presentation previews">
          <div className="art-orbit art-orbit-one" />
          <div className="art-orbit art-orbit-two" />
          <div className="art-sticker art-sticker-top">IDEAS<br />IN BLOOM</div>
          <div className="art-poster">
            <div className="art-poster-top"><span>STUDENT CULTURE CLUB</span><span>01 / 04</span></div>
            <div className="art-poster-shape" />
            <div className="art-poster-kicker">A NIGHT TO REMEMBER</div>
            <div className="art-poster-title">MAKE<br />SOME<br /><em>NOISE.</em></div>
            <div className="art-poster-footer"><span>FRIDAY · 7 PM</span><span>CAMPUS HALL</span></div>
          </div>
          <div className="art-slide">
            <div className="art-slide-label"><i /> FIELD NOTES · 2026</div>
            <div className="art-slide-title">Small steps,<br /><span>big change.</span></div>
            <div className="art-slide-line" />
            <div className="art-slide-footer">A STUDENT RESEARCH PRESENTATION</div>
          </div>
          <div className="art-sticker art-sticker-bottom">MADE<br />BY YOU <span>✳</span></div>
          <div className="art-caption"><span /> A little creativity goes a long way</div>
        </div>
      </section>

      <section className="studio-section shell-width" id="studio">
        <div className="section-heading">
          <div><span className="section-overline">{t("landingStudioEyebrow")}</span><h2>{t("landingStudioHeading")}</h2></div>
          <p>{t("landingStudioDescription")}</p>
        </div>
        <div className="service-grid">
          {services.map(({ icon: Icon, label, color }, index) => (
            <div className={`service-card service-${color}`} key={label}>
              <span className="service-number">0{index + 1}</span>
              <div className="service-icon"><Icon size={22} strokeWidth={1.7} /></div>
              <h3>{label}</h3>
              <p>{t("welcomeDescription")}</p>
              <Link to="/auth" className="service-link">{t("exploreStudio")} <ArrowUpRight size={15} /></Link>
            </div>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="shell-width how-inner">
          <div><span className="section-overline">{t("landingHowEyebrow")}</span><h2>{t("landingHowHeading")}</h2></div>
          <div className="how-steps">
            <div><span>01</span><h3>{t("landingStepStart")}</h3><p>{t("welcomeDescription")}</p></div>
            <div><span>02</span><h3>{t("landingStepCustomize")}</h3><p>{t("profileDescription")}</p></div>
            <div><span>03</span><h3>{t("landingStepSave")}</h3><p>{t("privateAccount")}</p></div>
          </div>
        </div>
      </section>

      <footer className="landing-footer shell-width">
        <Link to="/" className="brand-wordmark">DESIGNIFY<span>.</span></Link>
        <p>{t("landingFooterCaption")}</p>
        <Link to="/auth" className="footer-cta">{t("landingFooterAction")} <ArrowRight size={15} /></Link>
      </footer>
    </main>
  );
}
