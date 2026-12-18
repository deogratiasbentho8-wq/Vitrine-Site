import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';

export function Hero() {
  const {
    data: { config },
  } = useStudio();

  const sloganText = config.slogan?.trim() || 'L’élégance dans la simplicité';

  return (
    <section className="relative overflow-hidden border-b border-[var(--brand-border)] bg-transparent text-[var(--brand-heading)]">
      {/* Décor graphique discret : filets verticaux architecturaux */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-[var(--brand-border)] lg:block"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 pt-8 pb-14 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8 lg:pt-14 lg:pb-24">
        {/* Bandeau éditorial supérieur de couverture */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--brand-border)] pb-5 text-xs">
          <div className="flex items-center gap-3">
            {config.logoUrl && (
              <img
                src={config.logoUrl}
                alt={`Emblème ${config.companyName}`}
                className="h-9 w-9 rounded-full border border-[#C8A96A]/70 bg-[#FAF7F2] object-cover shrink-0"
              />
            )}
            <span className="uppercase tracking-[0.22em] font-medium text-[var(--brand-muted)]">
              Maison de Haute Couture Africaine
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] text-[var(--brand-muted)]">
            <span>Édition Sur Mesure</span>
            <span aria-hidden="true" className="hidden sm:inline opacity-35">
              ·
            </span>
            <span className="hidden sm:inline text-[var(--brand-accent)] font-medium">
              Savoir-Faire &amp; Étoffes Nobles
            </span>
          </div>
        </div>

        {/* Composition typographique centrale libre & asymétrique */}
        <div className="couture-reveal pt-12 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20 space-y-10 lg:space-y-14">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="h-px w-12 bg-[var(--brand-accent)]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--brand-accent)]">
                Maison Fondatrice · Créations Contemporaines
              </span>
            </div>

            <h1
              className="font-display font-medium uppercase leading-[0.88] tracking-[-0.025em] text-[var(--brand-heading)]"
              style={{ fontSize: 'clamp(3.35rem, 10.2vw, 8.5rem)' }}
            >
              {config.companyName}
            </h1>

            {/* Mise en évidence claire de la signature : L'ÉLÉGANCE DANS LA SIMPLICITÉ */}
            <div className="pt-2 sm:pl-2">
              <p
                className="font-display headline-balance font-medium uppercase tracking-[0.14em] text-[var(--brand-accent)]"
                style={{ fontSize: 'clamp(1.35rem, 3.1vw, 2.5rem)' }}
              >
                {sloganText}
              </p>
            </div>
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Présentation concise décalée */}
            <div className="space-y-5 lg:col-span-6 lg:col-start-2">
              <div className="h-px w-20 bg-[var(--brand-accent)]/70" />

              <p className="max-w-lg text-sm leading-relaxed text-[var(--brand-muted)] sm:text-base">
                {config.heroDescription}
              </p>
            </div>

            {/* Actions principales épurées */}
            <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:col-start-9 lg:items-end">
              <div className="flex flex-wrap items-center gap-3.5 lg:justify-end">
                <Link
                  to="/boutique"
                  className="inline-flex min-h-[48px] items-center gap-3 bg-[var(--brand-btn-bg)] px-7 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-btn-text)] transition-colors duration-200 hover:bg-[var(--brand-btn-hover)] whitespace-nowrap shrink-0"
                >
                  <span>Découvrir les créations</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/rendez-vous"
                  className="inline-flex min-h-[48px] items-center border border-[var(--brand-border-strong)] bg-[var(--brand-surface-glass)] px-7 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-heading)] transition-colors duration-200 hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
                >
                  Prendre rendez-vous
                </Link>
              </div>
              <p className="text-[11px] tracking-[0.12em] text-[var(--brand-muted)] lg:text-right">
                Confection sur mesure, tenues de cérémonie &amp; conseils privés
              </p>
            </div>
          </div>
        </div>

        {/* Sommaire éditorial bas de couverture (100% typographique) */}
        <div className="grid grid-cols-2 gap-6 border-t border-[var(--brand-border)] pt-6 text-xs sm:grid-cols-4">
          <Link to="/collections/homme" className="group flex items-baseline justify-between border-r border-[var(--brand-border)] pr-4">
            <span className="font-display text-lg font-medium text-[var(--brand-heading)] transition-colors group-hover:text-[var(--brand-accent)]">
              Homme
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--brand-muted)]">01</span>
          </Link>
          <Link to="/collections/femme" className="group flex items-baseline justify-between sm:border-r sm:border-[var(--brand-border)] sm:pr-4">
            <span className="font-display text-lg font-medium text-[var(--brand-heading)] transition-colors group-hover:text-[var(--brand-accent)]">
              Femme
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--brand-muted)]">02</span>
          </Link>
          <Link to="/collections/enfant" className="group flex items-baseline justify-between border-r border-[var(--brand-border)] pr-4">
            <span className="font-display text-lg font-medium text-[var(--brand-heading)] transition-colors group-hover:text-[var(--brand-accent)]">
              Enfant
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--brand-muted)]">03</span>
          </Link>
          <Link to="/sur-mesure" className="group flex items-baseline justify-between">
            <span className="font-display text-lg font-medium text-[var(--brand-heading)] transition-colors group-hover:text-[var(--brand-accent)]">
              Sur mesure
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--brand-accent)]">Atelier</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
