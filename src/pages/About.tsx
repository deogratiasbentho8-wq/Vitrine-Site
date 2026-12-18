import React from 'react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';

export function About() {
  const {
    data: { config },
  } = useStudio();

  return (
    <>
      <SeoHead
        title="À propos"
        description={`Histoire, mission, vision, valeurs et équipe de ${config.companyName}.`}
        canonicalPath="/a-propos"
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
                À propos · {config.sector}
              </p>
              <h1 className="font-display headline-balance text-4xl font-semibold leading-tight text-[var(--brand-primary)] sm:text-5xl">
                {config.companyName} : {config.slogan}
              </h1>
              <p className="text-base leading-relaxed text-[var(--brand-muted)]">
                {config.aboutHistory}
              </p>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">
                {config.description}
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full border border-black/10 bg-white p-2">
                <MediaFrame
                  src={config.aboutImageUrl}
                  alt={`L’atelier et les matériaux de ${config.companyName}`}
                  aspectClass="aspect-[4/3] lg:h-full lg:aspect-auto min-h-[300px]"
                  fallbackLabel={config.companyName}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-b border-black/8 bg-white py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="border border-black/10 bg-[var(--brand-surface)] p-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                Notre mission
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                Allier rigueur technique et justesse esthétique
              </h2>
              <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                {config.aboutMission}
              </p>
            </div>

            <div className="border border-black/10 bg-[var(--brand-surface)] p-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                Notre vision
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                Une présence digitale à la hauteur du savoir-faire
              </h2>
              <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                {config.aboutVision}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Valeurs */}
      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-xl space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
              Engagements fondamentaux
            </p>
            <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
              Nos valeurs de travail
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {config.aboutValues.map((val, index) => (
              <div key={val.title} className="border border-black/10 bg-white p-6 space-y-3">
                <div className="font-mono-tabular text-xs font-medium text-[var(--brand-accent)]">
                  0{index + 1}
                </div>
                <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                  {val.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Équipe */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
                Équipe de direction (Profils de démonstration)
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                Les interlocuteurs de votre projet
              </h2>
            </div>
            <Link
              to="/contact"
              className="inline-flex h-10 items-center bg-[var(--brand-primary)] px-5 text-xs font-medium text-white hover:bg-[var(--brand-secondary)] whitespace-nowrap shrink-0"
            >
              Rencontrer l’équipe
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {config.team.map((member) => (
              <article
                key={member.id}
                className="border border-black/10 bg-[var(--brand-surface)] p-6 space-y-4"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-[var(--brand-primary)] font-display text-2xl font-semibold text-[var(--brand-accent)]">
                    {member.initials}
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                      {member.name}
                    </h3>
                    <p className="text-xs text-[var(--brand-muted)]">{member.role}</p>
                  </div>
                </div>

                <div className="border-t border-black/8 pt-4 space-y-2">
                  <div className="text-xs font-medium text-[var(--brand-ink)]">
                    Spécialité : {member.specialty}
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
