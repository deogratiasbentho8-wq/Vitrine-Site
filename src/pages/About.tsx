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
        title="La Maison"
        description={`À propos de ${config.companyName} : vision, valeurs, approche de la création, savoir-faire et engagement pour la mode africaine.`}
        canonicalPath="/a-propos"
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                À propos · {config.companyName}
              </p>
              <h1 className="font-display headline-balance text-4xl font-semibold leading-tight text-[var(--brand-primary)] sm:text-5xl">
                {config.slogan}
              </h1>
              {config.founderName && (
                <p className="text-sm font-medium text-[var(--brand-ink)]">
                  Direction artistique &amp; stylisme : {config.founderName}
                </p>
              )}
              <p className="text-base leading-relaxed text-[var(--brand-muted)]">
                {config.description}
              </p>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">
                {config.aboutHistory}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/rendez-vous"
                  className="inline-flex h-11 items-center bg-[var(--brand-primary)] px-6 text-xs font-medium text-[#FAF7F2] hover:bg-[var(--brand-secondary)] whitespace-nowrap"
                >
                  Prendre rendez-vous à l’atelier
                </Link>
                <Link
                  to="/collections"
                  className="inline-flex h-11 items-center border border-black/15 px-6 text-xs font-medium text-[var(--brand-primary)] hover:border-[var(--brand-primary)] whitespace-nowrap"
                >
                  Voir les collections
                </Link>
              </div>
            </div>

            {/* Emplacement dédié pour la photo du styliste ou de son atelier */}
            <div className="lg:col-span-6">
              <div className="h-full border border-black/10 bg-white p-2 space-y-2">
                <MediaFrame
                  src={config.aboutImageUrl}
                  alt={`Atelier et étoffes de ${config.companyName}`}
                  aspectClass="aspect-[4/3] lg:h-[calc(100%-1.75rem)] lg:aspect-auto min-h-[320px]"
                  fallbackLabel={config.companyName}
                />
                <p className="px-2 pb-1 text-xs text-[var(--brand-muted)]">
                  Atelier &amp; matières nobles (photographie du styliste ou de l’atelier personnalisable depuis l’administration).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision, Approche, Savoir-faire & Engagement */}
      <section className="border-b border-black/8 bg-white py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="border border-black/10 bg-[var(--brand-surface)] p-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                Notre vision
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                Rayonnement de la haute couture africaine
              </h2>
              <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                {config.aboutVision}
              </p>
            </div>

            <div className="border border-black/10 bg-[var(--brand-surface)] p-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                Approche de la création
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                Du choix de l’étoffe au tombé final
              </h2>
              <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                {config.aboutApproach}
              </p>
            </div>

            <div className="border border-black/10 bg-[var(--brand-surface)] p-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                Savoir-faire d’atelier
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                Précision de coupe et finitions main
              </h2>
              <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                {config.aboutCraftsmanship}
              </p>
            </div>

            <div className="border border-black/10 bg-[var(--brand-surface)] p-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                Engagement culturel
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                Valorisation de la mode africaine
              </h2>
              <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                {config.aboutAfricanCommitment}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Valeurs */}
      <section className="bg-[var(--brand-surface)] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-xl space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
              Principes de la maison
            </p>
            <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
              Nos valeurs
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
    </>
  );
}
