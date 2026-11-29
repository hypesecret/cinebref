import { useEffect, useRef, useState } from "react";

import { fetchMarketing, fetchPreviewCatalog, Marketing, Plan, PreviewDrama } from "./api";
import { ANDROID_APK, ANDROID_MIN } from "./downloads";
import { SiteFooter, SiteHeader, WEB_APP_URL } from "./layout";
import PreviewPage from "./preview";
import { parseRoute, Route, scrollToRoute } from "./routes";
import { PosterImage, formatPlays } from "./ui";
import WatchPage from "./watch";

type FeatureIcon = "swipe" | "coins" | "diamond";

const features: { icon: FeatureIcon; title: string; body: string }[] = [
  {
    icon: "swipe",
    title: "Lecture verticale",
    body: "Chaque épisode est pensé pour le téléphone. Faites glisser vers le haut pour passer au suivant, sans rotation ni attente.",
  },
  {
    icon: "coins",
    title: "Pièces",
    body: "Regardez des épisodes gratuitement, puis utilisez vos pièces pour débloquer la suite de vos séries préférées.",
  },
  {
    icon: "diamond",
    title: "Abonnement",
    body: "Accédez à tout le catalogue sans pièces et sans publicité, jusqu’en 1080p.",
  },
];

function FeatureGlyph({ name }: { name: FeatureIcon }) {
  if (name === "swipe") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="7" y="3" width="10" height="18" rx="3" />
        <path d="M12 16.5h.01" />
        <path d="M12 7.2v4.6" />
        <path d="M10.2 8.8 12 7l1.8 1.8" />
      </svg>
    );
  }
  if (name === "coins") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <ellipse cx="12" cy="6.5" rx="7" ry="3" />
        <path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
        <path d="M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5 4 9l8 11.5L20 9z" />
      <path d="M4 9h16" />
      <path d="M9.5 9 12 3.7 14.5 9" />
      <path d="M9.5 9 12 20.2 14.5 9" />
    </svg>
  );
}

const faqs = [
  {
    q: "CineBref est-il gratuit ?",
    a: "Oui. De nombreux épisodes sont accessibles gratuitement. Les épisodes verrouillés se débloquent avec des pièces ou un abonnement.",
  },
  {
    q: "Puis-je regarder les séries sur le site ?",
    a: "Oui. La page Aperçu gratuit diffuse les premiers épisodes directement dans votre navigateur, sans compte. Les épisodes payants et les séries complètes sont accessibles dans l’application.",
  },
  {
    q: "Où télécharger l’application ?",
    a: "L’application Android est disponible : appuyez sur Télécharger l’APK dans la section dédiée, puis autorisez l’installation lorsque votre téléphone le demande. La version iOS arrivera prochainement. En attendant, regardez les épisodes gratuits et utilisez CineBref directement dans votre navigateur.",
  },
  {
    q: "Comment fonctionnent les pièces ?",
    a: "Gagnez des pièces grâce aux récompenses quotidiennes, puis utilisez-les pour débloquer des épisodes. Les abonnés Premium n’ont pas besoin de pièces.",
  },
  {
    q: "Puis-je résilier à tout moment ?",
    a: "Oui. Vous pouvez résilier depuis Mon compte → Abonnement. Vos avantages restent actifs jusqu’à la fin de la période payée.",
  },
];

const planUnit: Record<string, string> = {
  weekly: "semaine",
  monthly: "mois",
  yearly: "an",
};

function HomePage() {
  const [data, setData] = useState<Marketing | null>(null);
  const [error, setError] = useState("");
  const [teaser, setTeaser] = useState<PreviewDrama[]>([]);
  // The store listings are not live yet: the badges stay, the click explains
  // why and points people at the APK / browser build instead.
  const [storeNotice, setStoreNotice] = useState("");
  const noticeTimer = useRef<number | null>(null);

  const showStoreNotice = (message: string) => {
    setStoreNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setStoreNotice(""), 6000);
  };

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const load = () => {
    setError("");
    fetchMarketing()
      .then(setData)
      .catch(() => setError("Impossible de charger CineBref. Vérifiez la connexion et réessayez."));
  };

  useEffect(() => {
    load();
    fetchPreviewCatalog()
      .then((catalog) => setTeaser(catalog.categories.find((category) => category.id === 0)?.dramas.slice(0, 6) ?? []))
      .catch(() => setTeaser([]));
  }, []);

  // Async sections (stats, plans, teaser row) change the page height, which
  // can strand a #download / #premium anchor; re-anchor once content settles.
  useEffect(() => {
    if (data) scrollToRoute(parseRoute(), { instant: true });
  }, [data, teaser]);

  const stats = data?.stats ?? [];
  const rating = stats.find((stat) => stat.label.toLowerCase().includes("rating"));
  const downloads = stats.find((stat) => stat.label.toLowerCase().includes("download"));
  const trending = data?.trending ?? [];
  const plans: Plan[] = data?.plans ?? [];
  const planNames: Record<string, string> = { weekly: "Hebdomadaire", monthly: "Mensuel", yearly: "Annuel" };
  const testimonials = data?.testimonials ?? [];
  const loading = !data && !error;

  return (
    <main>
      <section id="home" className="hero">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Séries courtes · De nouveaux épisodes chaque jour</span>
            <h1>
              Des séries courtes, <em>à portée de doigt.</em>
            </h1>
            <p className="lede">
              Regardez gratuitement les premiers épisodes sur le site. Débloquez la suite et tout le catalogue sur CineBref.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#preview">
                Voir les épisodes gratuits
              </a>
              <a className="btn btn-ghost" href="#download">
                Télécharger l’application
              </a>
              <a className="btn btn-ghost" href="#premium">
                Voir les offres
              </a>
            </div>
            <p className="hero-web-link">
              Vous préférez le navigateur ?{" "}
              <a href={WEB_APP_URL} target="_blank" rel="noopener noreferrer">
                Ouvrir CineBref ↗
              </a>
            </p>
            {stats.length > 0 && (
              <ul className="hero-meta">
                {rating && (
                  <li>
                    <strong>★★★★★</strong>
                    {rating.value} de moyenne
                  </li>
                )}
                {downloads && <li>{downloads.value} téléchargements dans le monde</li>}
              </ul>
            )}
          </div>
          <div className="hero-art">
            <div className="phone">
              <img src="/ph_feed.png" alt="Une série CineBref en lecture sur mobile" />
            </div>
            {rating && <div className="chip chip-top">★ {rating.value} note</div>}
            {downloads && <div className="chip chip-bottom">{downloads.value} téléchargements</div>}
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="shell">
          <div className="stats-grid">
            {loading
              ? Array.from({ length: 4 }, (_, index) => (
                  <div className="stat" key={index}>
                    <span className="skeleton stat-value-skeleton" />
                    <span className="skeleton stat-label-skeleton" />
                  </div>
                ))
              : stats.map((stat) => (
                  <div className="stat" key={stat.label}>
                    <div className="stat-value">{stat.value}</div>
                    <div className="stat-label">{stat.label}</div>
                  </div>
                ))}
          </div>
          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
                Réessayer
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="about" className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow">Pourquoi CineBref</span>
              <h2>Le format court, pensé pour vous</h2>
              <p className="section-sub">
                Des histoires courtes en format vertical, avec un épisode toujours à portée de doigt.
              </p>
            </div>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature" key={feature.title}>
                <span className="feature-icon">
                  <FeatureGlyph name={feature.icon} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="shows" className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow">Séries</span>
              <h2>À l’affiche</h2>
              <p className="section-sub">Les séries que notre public aime retrouver.</p>
            </div>
            <a className="text-link" href="#download">
              Regarder sur CineBref →
            </a>
          </div>
          <div className="poster-grid">
            {loading
              ? Array.from({ length: 6 }, (_, index) => (
                  <div className="poster" key={index}>
                    <span className="skeleton poster-skeleton" />
                    <span className="skeleton poster-title-skeleton" />
                  </div>
                ))
              : trending.map((drama) => (
                  <a className="poster" key={drama.id} href="#download">
                    <span className="poster-frame">
                      <PosterImage src={drama.cover_url} alt={`${drama.title} cover`} />
                      <span className="poster-overlay">Ouvrir sur CineBref</span>
                    </span>
                    <span className="poster-title">{drama.title}</span>
                    {drama.play_count > 0 && (
                      <span className="poster-meta">{formatPlays(drama.play_count)} vues</span>
                    )}
                  </a>
                ))}
          </div>
          {!loading && !error && trending.length === 0 && (
            <p className="empty-state">Aucune série publiée pour le moment. Revenez bientôt découvrir les nouveautés.</p>
          )}
        </div>
      </section>

      {teaser.length > 0 && (
        <section className="section">
          <div className="shell">
            <div className="section-head">
              <div>
                <span className="eyebrow">Aperçu gratuit</span>
                <h2>Voir les épisodes gratuits online</h2>
                <p className="section-sub">
                  The first episodes of our shows stream gratuits in your browser — no app
                  needed. Paid episodes unlock in the CineBref app.
                </p>
              </div>
              <a className="text-link" href="#preview">
                Accéder à l’aperçu gratuit →
              </a>
            </div>
            <div className="poster-grid">
              {teaser.map((drama) => (
                <a className="poster" key={drama.id} href={`#watch/${drama.id}`}>
                  <span className="poster-frame">
                    <PosterImage src={drama.cover_url} alt={`${drama.title} cover`} />
                    <span className="preview-badge preview-badge-compact">
                      {drama.free_playable_count} gratuits
                    </span>
                    <span className="poster-overlay">Watch gratuits</span>
                  </span>
                  <span className="poster-title">{drama.title}</span>
                  <span className="poster-meta">Épisodes gratuits sur le site</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="section">
          <div className="shell">
            <div className="section-head">
              <div>
                <span className="eyebrow">Ils aiment CineBref</span>
                <h2>Ce que disent nos spectateurs</h2>
              </div>
            </div>
            <div className="quote-grid">
              {testimonials.map((item) => (
                <blockquote className="quote" key={item.author}>
                  <span className="quote-stars" aria-label="5 out of 5 stars">
                    ★★★★★
                  </span>
                  <p>{item.body}</p>
                  <footer>{item.author}</footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="premium" className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow">Premium</span>
              <h2>Choisissez votre accès</h2>
              <p className="section-sub">
                Same three plans everywhere. S’abonner sur le site with a card (secure
                checkout by Stripe) or in the app through the App Store or Google Play.
              </p>
            </div>
          </div>
          <div className="plan-grid">
            {loading
              ? Array.from({ length: 3 }, (_, index) => (
                  <div className="plan" key={index}>
                    <span className="skeleton stat-label-skeleton" />
                    <span className="skeleton stat-value-skeleton" />
                    <span className="skeleton stat-label-skeleton" />
                  </div>
                ))
              : plans.map((plan) => (
                  <article
                    className={plan.benefits?.best ? "plan best" : "plan"}
                    key={plan.code}
                  >
                    {plan.benefits?.best && <span className="plan-badge">Le plus populaire</span>}
                    <h3 className="plan-name">{`Offre ${planNames[plan.code] ?? plan.name_en}`}</h3>
                    <p className="plan-price">
                      <strong>${(plan.price_cents / 100).toFixed(2)}</strong>
                      <span>/ {planUnit[plan.code] ?? "période"}</span>
                    </p>
                    <ul className="plan-benefits">
                      {(plan.benefits?.items ?? []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <a
                      className={
                        plan.benefits?.best
                          ? "btn btn-primary btn-block plan-cta"
                          : "btn btn-ghost btn-block plan-cta"
                      }
                      href={WEB_APP_URL}
                    >
                      S’abonner sur le site
                    </a>
                  </article>
                ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow">FAQ</span>
              <h2>Questions fréquentes</h2>
            </div>
          </div>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details className="faq-item" key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="download" className="section">
        <div className="shell">
          <div className="download-card">
            <div className="download-copy">
              <span className="eyebrow">Téléchargement</span>
              <h2>Retrouvez CineBref sur votre téléphone</h2>
              <p>
                Install the app to unlock every episode, download shows, and manage your
                subscription. The Android build is ready — install the APK below. iOS is
                still on the way; until then, gratuits previews and the full web app work
                right here in your browser.
              </p>
              <div className="store-buttons">
                <a
                  className="store-btn store-btn-apk"
                  href={ANDROID_APK.url}
                  download={`CineBref-${ANDROID_APK.version}.apk`}
                >
                  <svg className="icon-stroke" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3.6v10.4" />
                    <path d="m7.4 9.9 4.6 4.6 4.6-4.6" />
                    <path d="M4.6 17.3v1.3a1.8 1.8 0 0 0 1.8 1.8h11.2a1.8 1.8 0 0 0 1.8-1.8v-1.3" />
                  </svg>
                  <span>
                    <small>
                      Android {ANDROID_MIN}+ · {ANDROID_APK.size}
                    </small>
                    <strong>Téléchargement APK</strong>
                  </span>
                </a>
                <a
                  className="store-btn store-btn-web"
                  href={WEB_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg className="icon-stroke" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="8.4" />
                    <path d="M3.6 12h16.8" />
                    <path d="M12 3.6c2.4 2.5 2.4 14.4 0 16.8M12 3.6c-2.4 2.5-2.4 14.4 0 16.8" />
                  </svg>
                  <span>
                    <small>Sans installation</small>
                    <strong>Regarder en ligne</strong>
                  </span>
                </a>
              </div>
              <p className="apk-hint">
                v{ANDROID_APK.version} · The first install asks you to allow installs from
                this browser — tap Settings, allow, then Install.
              </p>
              <div className="store-buttons store-buttons-soon">
                <button
                  type="button"
                  className="store-btn"
                  onClick={() =>
                    showStoreNotice(
                      "L’application iOS arrive prochainement. En attendant, regardez CineBref dans votre navigateur.",
                    )
                  }
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                  <span>
                    <small>Bientôt disponible</small>
                    <strong>App Store</strong>
                  </span>
                </button>
                <button
                  type="button"
                  className="store-btn"
                  onClick={() =>
                    showStoreNotice(
                      "Google Play sera disponible prochainement. Utilisez le fichier APK pour installer l’application Android.",
                    )
                  }
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3.61 1.81 13.79 12 3.61 22.19a1 1 0 0 1-.61-.92V2.73a1 1 0 0 1 .61-.92zM14.5 12.7l2.3 2.3-10.94 6.34 8.64-8.64zm3.2-3.2 2.8 1.63a1 1 0 0 1 0 1.73l-2.8 1.63-2.5-2.49 2.5-2.5zM5.95 3.06l10.94 6.33-2.3 2.3-8.64-8.63z" />
                  </svg>
                  <span>
                    <small>Bientôt disponible</small>
                    <strong>Google Play</strong>
                  </span>
                </button>
              </div>
              {storeNotice && (
                <p className="store-note" role="status" aria-live="polite">
                  {storeNotice}
                </p>
              )}
            </div>
            <div className="qr-block">
              <div className="qr-tile">
                <img src="/qr-web.png" alt="Code QR pour regarder CineBref dans votre navigateur" />
              </div>
              <p className="qr-caption">Scannez pour regarder en ligne</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute());
  const previousKind = useRef<Route["kind"] | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    // Page switches jump; anchors within the homepage keep smooth scrolling.
    const instant = previousKind.current !== null && previousKind.current !== route.kind;
    previousKind.current = route.kind;
    scrollToRoute(route, { instant });
  }, [route]);

  return (
    <div className="page">
      <SiteHeader />
      {route.kind === "home" && <HomePage />}
      {route.kind === "preview" && <PreviewPage />}
      {route.kind === "watch" && <WatchPage dramaId={route.dramaId} />}
      <SiteFooter />
    </div>
  );
}
