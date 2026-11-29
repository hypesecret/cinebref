import { useEffect, useState } from "react";

import { fetchPreviewCatalog, PreviewCatalog, PreviewDrama } from "./api";
import { PosterImage, formatPlays } from "./ui";

/**
 * Website trial surface: public data only - for every category the first few
 * séries that have épisodes gratuits. Free episodes play here; épisodes verrouillés and
 * "view all" send users to the app.
 */
function PreviewCard({ drama }: { drama: PreviewDrama }) {
  const locked = Math.max(0, drama.episode_count - drama.free_playable_count);
  const meta = [
    drama.tags.slice(0, 2).join(" · "),
    drama.play_count > 0 ? `${formatPlays(drama.play_count)} vues` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <a className="poster preview-card" href={`#watch/${drama.id}`}>
      <span className="poster-frame">
        <PosterImage src={drama.cover_url} alt={`${drama.title} cover`} />
        <span className="preview-badge">
          {drama.free_playable_count === 1 ? "1 épisode gratuit" : `${drama.free_playable_count} épisodes gratuits`}
        </span>
        <span className="poster-overlay">
          <span className="poster-overlay-play">▶ Regarder gratuitement</span>
          {locked > 0 && (
            <span className="poster-overlay-note">
              {locked === 1 ? "1 épisode verrouillé" : `${locked} épisodes verrouillés`} dans l’application
            </span>
          )}
        </span>
      </span>
      <span className="poster-title">{drama.title}</span>
      {meta && <span className="poster-meta">{meta}</span>}
    </a>
  );
}

export default function PreviewPage() {
  const [data, setData] = useState<PreviewCatalog | null>(null);
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    fetchPreviewCatalog()
      .then(setData)
      .catch(() => setError("Impossible de charger l’aperçu gratuit. Vérifiez la connexion et réessayez."));
  };

  useEffect(() => {
    load();
  }, []);

  const loading = !data && !error;
  // Categories only surface as their own row when they can fill it; single-show
  // genres still reach viewers through the "Toutes les séries" row.
  const rows = (data?.categories ?? []).filter((category) => category.id === 0 || category.total >= 2);

  return (
    <main className="preview-page">
      <section className="section preview-hero">
        <div className="shell">
          <a className="back-link" href="#home">
            ← Retour à l’accueil
          </a>
          <span className="eyebrow">Aperçu gratuit</span>
          <h1>Watch épisodes gratuits online</h1>
          <p className="section-sub preview-lede">
            Les {data?.limit ?? 7} premières séries de chaque catégorie sont accessibles gratuitement dans votre navigateur.
            Les épisodes payants et le catalogue complet sont accessibles sur CineBref.
          </p>
          <ul className="preview-notes">
            <li>
              <span className="preview-note-icon" aria-hidden="true">
                ▶
              </span>
              Les épisodes gratuits sont accessibles immédiatement, sans compte.
            </li>
            <li>
              <span className="preview-note-icon" aria-hidden="true">
                🔒
              </span>
              Paid episodes stay dans l’application
            </li>
            <li>
              <span className="preview-note-icon" aria-hidden="true">
                ↓
              </span>
              Téléchargez l’application pour regarder tous les épisodes
            </li>
          </ul>
        </div>
      </section>

      {error && (
        <div className="shell">
          <div className="error-banner">
            <span>{error}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
              Réessayer
            </button>
          </div>
        </div>
      )}

      {loading &&
        Array.from({ length: 3 }, (_, row) => (
          <section className="section preview-row" key={row}>
            <div className="shell">
              <div className="section-head">
                <div>
                  <span className="skeleton preview-heading-skeleton" />
                </div>
              </div>
              <div className="poster-grid preview-grid">
                {Array.from({ length: 6 }, (_, index) => (
                  <div className="poster" key={index}>
                    <span className="skeleton poster-skeleton" />
                    <span className="skeleton poster-title-skeleton" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}

      {!loading &&
        !error &&
        rows.map((category) => (
          <section className="section preview-row" key={category.id}>
            <div className="shell">
              <div className="section-head">
                <div>
                  <h2>{category.name}</h2>
                  <p className="section-sub">
                    {category.total > category.dramas.length
                      ? `Affichage des ${category.dramas.length} sur ${category.total} séries — le reste est disponible dans l’application`
                      : `${category.total} ${category.total === 1 ? "show" : "shows"} with épisodes gratuits`}
                  </p>
                </div>
                <a className="text-link" href="#download">
                  View all dans l’application →
                </a>
              </div>
              <div className="poster-grid preview-grid">
                {category.dramas.map((drama) => (
                  <PreviewCard key={drama.id} drama={drama} />
                ))}
              </div>
            </div>
          </section>
        ))}

      {!loading && !error && rows.length === 0 && (
        <div className="shell">
          <p className="empty-state">No épisodes gratuits are live yet. Check back after the next release.</p>
        </div>
      )}

      {!loading && !error && rows.length > 0 && (
        <section className="section preview-footer-cta">
          <div className="shell">
            <div className="download-card">
              <div className="download-copy">
                <span className="eyebrow">Envie d’aller plus loin ?</span>
                <h2>Unlock every episode dans l’application</h2>
                <p>
                  Les pièces ou l’abonnement donnent accès aux épisodes payants et au catalogue complet. Les aperçus gratuits restent accessibles ici.
                </p>
                <div className="store-buttons">
                  <a className="btn btn-primary" href="#download">
                    Découvrir CineBref
                  </a>
                  <a className="btn btn-ghost" href="#premium">
                    Voir les offres
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
