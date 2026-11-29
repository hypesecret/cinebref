/** Full web app (the H5 build on its own domain). Anything that leaves the
 * marketing site goes through this constant so the URL is never typed twice. */
export const WEB_APP_URL = "/app";

/** Operator console. Linked from the footer so the public nav stays clean. */
export const ADMIN_URL = "/admin";

type NavItem = { label: string; href: string; external?: boolean };

const nav: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "Séries", href: "#shows" },
  { label: "Aperçu gratuit", href: "#preview" },
  { label: "Regarder en ligne", href: WEB_APP_URL, external: true },
  { label: "Premium", href: "#premium" },
  { label: "À propos", href: "#about" },
  { label: "Télécharger l’application", href: "#download" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <a className="brand" href="#home">
          <img className="brand-mark" src="/brand/minitv-icon.png" alt="" aria-hidden="true" />
          CineBref
        </a>
        <nav className="site-nav" aria-label="Main">
          {nav.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={item.external ? "site-nav-external" : undefined}
              {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {item.label}
              {item.external && (
                <span className="nav-ext" aria-hidden="true">
                  ↗
                </span>
              )}
            </a>
          ))}
        </nav>
        <a className="btn btn-primary btn-sm" href="#download">
          Découvrir CineBref
        </a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#home">
              <img className="brand-mark" src="/brand/minitv-icon.png" alt="" aria-hidden="true" />
              CineBref
            </a>
            <p>Le cinéma africain, en format court.</p>
          </div>
          <div className="footer-col">
            <h4>Offre</h4>
            <a href="#shows">Séries</a>
            <a href="#preview">Aperçu gratuit</a>
            <a href={WEB_APP_URL} target="_blank" rel="noopener noreferrer">
              Regarder en ligne ↗
            </a>
            <a href="#premium">Premium</a>
            <a href="#download">Télécharger l’application</a>
          </div>
          <div className="footer-col">
            <h4>Entreprise</h4>
            <a href="#about">À propos</a>
            <a href="#home">Contact</a>
          </div>
          <div className="footer-col">
            <h4>Informations légales</h4>
            <a href="/terms" onClick={(event) => event.preventDefault()}>
              Conditions d’utilisation
            </a>
            <a href="/privacy.html">Confidentialité</a>
            <a href="/cookies" onClick={(event) => event.preventDefault()}>
              Paramètres des cookies
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CineBref. Tous droits réservés.</span>
          <div className="footer-bottom-meta">
            <span>Les conditions tarifaires seront précisées au lancement.</span>
            <a
              className="footer-admin"
              href={ADMIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="CineBref admin console"
            >
              Administration
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
