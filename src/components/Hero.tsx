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
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6 py-2">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--brand-muted)]">
                {config.heroKicker}
              </p>
              <h1
                className="font-display headline-balance font-semibold leading-[1.06] tracking-tight text-[var(--brand-primary)]"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.85rem)' }}
              >
                {config.heroTitle}
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[var(--brand-muted)] sm:text-lg">
                {config.heroDescription}
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                to="/boutique"
                className="inline-flex h-12 items-center gap-2.5 bg-[var(--brand-primary)] px-7 text-sm font-medium text-white transition-all duration-150 hover:bg-[var(--brand-secondary)] whitespace-nowrap shrink-0"
              >
                <span>{config.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/portfolio"
                className="inline-flex h-12 items-center border border-black/15 px-6 text-sm font-medium text-[var(--brand-primary)] transition-colors duration-150 hover:border-[var(--brand-primary)] whitespace-nowrap shrink-0"
              >
                Voir les réalisations
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full border border-black/10 bg-[var(--brand-surface-alt)] p-2">
              <MediaFrame
                src={config.heroImageUrl}
                alt={`${config.companyName} — ${config.slogan}`}
                aspectClass="aspect-[16/10] lg:h-full lg:aspect-auto min-h-[320px]"
                fallbackLabel={config.companyName}
              />
            </div>
          </div>
        </div>

        {/* Bandeau de chiffres clés pleine largeur sous le split Hero */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-black/10 pt-8 lg:grid-cols-4">
          {config.keyFigures.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="font-display text-3xl font-semibold text-[var(--brand-primary)] tabular-nums sm:text-4xl">
                {item.value}
              </div>
              <div className="text-sm font-medium text-[var(--brand-ink)]">{item.label}</div>
              <div className="text-xs text-[var(--brand-muted)]">{item.context}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
