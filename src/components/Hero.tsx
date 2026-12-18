import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';
import { AnimatedWavesCanvas } from './AnimatedWavesCanvas.tsx';

export function Hero() {
  const {
    data: { config },
  } = useStudio();

  return (
    <section className="relative overflow-hidden border-b border-black/10 bg-[var(--brand-surface)] text-[var(--brand-primary)]">
      <div className="pointer-events-none absolute inset-0 z-0 opacity-75">
        <AnimatedWavesCanvas variant="light" intensity={0.95} />
      </div>

      {/* Décor graphique discret : filets verticaux architecturaux */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-black/5 lg:block"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 pt-8 pb-14 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8 lg:pt-14 lg:pb-24">
        {/* Bandeau éditorial supérieur de couverture */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5 text-xs">
          <div className="flex items-center gap-3">
            {config.logoUrl && (
              <img
                src={config.logoUrl}
                alt={`Emblème ${config.companyName}`}
                className="h-9 w-9 rounded-full border border-[#C8A96A]/70 bg-white object-cover shrink-0"
              />
            )}
            <span className="uppercase tracking-[0.22em] font-medium text-[var(--brand-muted)]">
              Maison de Haute Couture Africaine
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] text-[var(--brand-muted)]">
            <span className="text-[var(--brand-accent)] font-medium">{config.slogan}</span>
            <span aria-hidden="true" className="hidden sm:inline text-black/20">
              |
            </span>
            <span className="hidden sm:inline">Édition Sur Mesure</span>
          </div>
        </div>

        {/* Composition typographique centrale libre & asymétrique */}
        <div className="couture-reveal pt-12 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20 space-y-12 lg:space-y-16">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="h-px w-12 bg-[var(--brand-accent)]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--brand-accent)]">
                Maison Fondatrice · Créations Contemporaines
              </span>
            </div>

            <h1
              className="font-display font-medium uppercase leading-[0.88] tracking-[-0.025em] text-[var(--brand-primary)]"
              style={{ fontSize: 'clamp(3.35rem, 10.2vw, 8.5rem)' }}
            >
              {config.companyName}
            </h1>
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Phrase signature & présentation concise décalée */}
            <div className="space-y-5 lg:col-span-6 lg:col-start-2">
              <p className="font-display headline-balance text-2xl italic leading-snug text-[var(--brand-secondary)] sm:text-3xl lg:text-4xl">
                «&nbsp;L’élégance africaine, façonnée avec passion.&nbsp;»
              </p>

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
                  className="inline-flex min-h-[48px] items-center gap-3 bg-[var(--brand-primary)] px-7 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] transition-all duration-300 hover:bg-[var(--brand-secondary)] whitespace-nowrap shrink-0"
                >
                  <span>Découvrir les créations</span>
                  <ArrowRight className="h-4 w-4 text-[#C8A96A]" />
                </Link>
                <Link
                  to="/rendez-vous"
                  className="inline-flex min-h-[48px] items-center border border-[var(--brand-primary)]/35 bg-transparent px-7 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)] transition-colors duration-300 hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-[#FAF7F2] whitespace-nowrap shrink-0"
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
        <div className="grid grid-cols-2 gap-6 border-t border-black/10 pt-6 text-xs sm:grid-cols-4">
          <Link to="/collections/homme" className="group flex items-baseline justify-between border-r border-black/8 pr-4">
            <span className="font-display text-lg font-medium text-[var(--brand-primary)] transition-colors group-hover:text-[var(--brand-accent)]">
              Homme
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--brand-muted)]">01</span>
          </Link>
          <Link to="/collections/femme" className="group flex items-baseline justify-between sm:border-r sm:border-black/8 sm:pr-4">
            <span className="font-display text-lg font-medium text-[var(--brand-primary)] transition-colors group-hover:text-[var(--brand-accent)]">
              Femme
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--brand-muted)]">02</span>
          </Link>
          <Link to="/collections/enfant" className="group flex items-baseline justify-between border-r border-black/8 pr-4">
            <span className="font-display text-lg font-medium text-[var(--brand-primary)] transition-colors group-hover:text-[var(--brand-accent)]">
              Enfant
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--brand-muted)]">03</span>
          </Link>
          <Link to="/sur-mesure" className="group flex items-baseline justify-between">
            <span className="font-display text-lg font-medium text-[var(--brand-primary)] transition-colors group-hover:text-[var(--brand-accent)]">
              Sur mesure
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--brand-accent)]">Atelier</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
