import React from 'react';
import { Scissors } from 'lucide-react';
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
        description={`À propos de ${config.companyName} : atelier de couture africain, portrait du styliste, vision, savoir-faire et engagement pour la mode africaine.`}
        canonicalPath="/a-propos"
      />

      {/* Section Atelier de couture africain */}
      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] py-14 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                La Maison &amp; L’Atelier · {config.companyName}
              </p>
              <h1 className="font-display headline-balance text-4xl font-semibold leading-tight text-[var(--brand-heading)] sm:text-5xl">
                {config.slogan}
              </h1>
              <p className="text-base leading-relaxed text-[var(--brand-muted)]">
                {config.description}
              </p>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">
                {config.aboutHistory}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/rendez-vous"
                  className="inline-flex h-11 items-center bg-[var(--brand-btn-bg)] px-6 text-xs font-semibold text-[var(--brand-btn-text)] hover:bg-[var(--brand-btn-hover)] whitespace-nowrap"
                >
                  Prendre rendez-vous à l’atelier
                </Link>
                <Link
                  to="/collections"
                  className="inline-flex h-11 items-center border border-[var(--brand-border-strong)] px-6 text-xs font-medium text-[var(--brand-heading)] hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] whitespace-nowrap"
                >
                  Voir les collections
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full border border-[var(--brand-border)] bg-[var(--brand-card)] p-2 space-y-2">
                <MediaFrame
                  src={config.aboutImageUrl}
                  alt={`Atelier de haute couture africaine ${config.companyName}`}
                  aspectClass="aspect-[4/3] lg:h-[calc(100%-2rem)] lg:aspect-auto min-h-[340px]"
                  objectPosition="center"
                  fallbackLabel={config.companyName}
                />
                <p className="px-2 pb-1 text-xs text-[var(--brand-muted)]">
                  L’atelier {config.companyName} — drapage du pagne indigo et du kente champagne sur buste de coupe.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Espace dédié pour la véritable photographie du styliste */}
      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-alt-glass)] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-2">
                {config.stylistPhotoUrl ? (
                  <MediaFrame
                    src={config.stylistPhotoUrl}
                    alt={
                      config.founderName
                        ? `${config.founderName} — Styliste ${config.companyName}`
                        : `Styliste ${config.companyName}`
                    }
                    aspectClass="aspect-[3/4]"
                    objectPosition="top"
                    fallbackLabel={config.companyName}
                  />
                ) : (
                  <div className="flex aspect-[3/4] flex-col items-center justify-center border border-dashed border-[#C8A96A]/55 bg-[#12100F] p-8 text-center text-[#FAF7F2]">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center border border-[#C8A96A]/45 text-[#C8A96A]">
                      <Scissors className="h-6 w-6" strokeWidth={1.5} />
                    </div>
                    <div className="font-display text-2xl font-semibold tracking-wide text-[#FAF7F2]">
                      Portrait du Styliste
                    </div>
                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#FAF7F2]/70">
                      Emplacement réservé à la véritable photographie du créateur ou de la créatrice {config.companyName}. Importez votre portrait depuis l’espace administrateur.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                  Direction Artistique &amp; Stylisme
                </p>
                <h2 className="font-display text-3xl font-semibold text-[var(--brand-heading)] sm:text-4xl">
                  {config.founderName || `${config.companyName} — Direction de création`}
                </h2>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                    Notre vision
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[var(--brand-heading)]">
                    Rayonnement international
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                    {config.aboutVision}
                  </p>
                </div>

                <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                    Approche de la création
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[var(--brand-heading)]">
                    Du tissu au tombé final
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                    {config.aboutApproach}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Savoir-faire & Engagement mode africaine */}
      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                Savoir-faire d’atelier
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-heading)]">
                Précision de coupe et finitions main
              </h2>
              <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                {config.aboutCraftsmanship}
              </p>
            </div>

            <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                Engagement culturel
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-heading)]">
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
      <section className="bg-[var(--brand-surface-alt-glass)] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-xl space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
              Principes de la maison
            </p>
            <h2 className="font-display text-3xl font-semibold text-[var(--brand-heading)]">
              Nos valeurs
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {config.aboutValues.map((val, index) => (
              <div
                key={val.title}
                className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 space-y-3"
              >
                <div className="font-mono-tabular text-xs font-medium text-[var(--brand-accent)]">
                  0{index + 1}
                </div>
                <h3 className="font-display text-2xl font-semibold text-[var(--brand-heading)]">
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
