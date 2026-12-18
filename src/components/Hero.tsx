import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';
import { MediaFrame } from './MediaFrame.tsx';

export function Hero() {
  const {
    data: { config },
  } = useStudio();

  return (
    <section className="border-b border-black/8 bg-[var(--brand-surface)]">
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between py-2 lg:col-span-6">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <img
                  src={config.logoUrl || '/logo.svg'}
                  alt={`Logo ${config.companyName}`}
                  className="h-10 w-10 object-contain"
                />
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                  {config.slogan}
                </span>
              </div>

              <h1
                className="font-display headline-balance font-semibold leading-[1.04] tracking-tight text-[var(--brand-primary)]"
                style={{ fontSize: 'clamp(2.4rem, 4.4vw, 4rem)' }}
              >
                {config.heroTitle}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[var(--brand-muted)] sm:text-lg">
                {config.heroDescription}
              </p>
            </div>

            <div className="mt-10 space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/collections"
                  className="inline-flex h-12 items-center gap-2.5 bg-[var(--brand-primary)] px-7 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[var(--brand-secondary)] whitespace-nowrap shrink-0"
                >
                  <span>{config.heroPrimaryCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/sur-mesure"
                  className="inline-flex h-12 items-center border border-[var(--brand-primary)] px-7 text-sm font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-primary)] hover:text-[#FAF7F2] whitespace-nowrap shrink-0"
                >
                  {config.heroSecondaryCta}
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-black/10 pt-5 text-xs">
                <Link to="/collections/homme" className="group space-y-0.5">
                  <div className="font-display text-lg font-semibold text-[var(--brand-primary)] group-hover:text-[var(--brand-accent)]">
                    Homme
                  </div>
                  <div className="text-[var(--brand-muted)]">Costumes &amp; Boubous</div>
                </Link>
                <Link to="/collections/femme" className="group space-y-0.5">
                  <div className="font-display text-lg font-semibold text-[var(--brand-primary)] group-hover:text-[var(--brand-accent)]">
                    Femme
                  </div>
                  <div className="text-[var(--brand-muted)]">Soirée, Wax &amp; Dentelle</div>
                </Link>
                <Link to="/collections/enfant" className="group space-y-0.5">
                  <div className="font-display text-lg font-semibold text-[var(--brand-primary)] group-hover:text-[var(--brand-accent)]">
                    Enfant
                  </div>
                  <div className="text-[var(--brand-muted)]">Cérémonie &amp; Famille</div>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full border border-black/10 bg-[var(--brand-surface-alt)] p-2">
              <MediaFrame
                src={config.heroImageUrl}
                alt={`${config.companyName} — Haute couture africaine contemporaine (visuel éditorial d’illustration)`}
                aspectClass="aspect-[4/3] lg:h-full lg:aspect-auto min-h-[340px]"
                fallbackLabel={config.companyName}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
