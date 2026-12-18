import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Hero } from '../components/Hero.tsx';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProjectCard } from '../components/ProjectCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { ServiceCard } from '../components/ServiceCard.tsx';
import { WhatsAppButton } from '../components/WhatsAppButton.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import type { PortfolioProject } from '../types/index.ts';

export function Home() {
  const {
    data: { config, services, products, projects, testimonials },
  } = useStudio();
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const featuredServices = services.filter((s) => s.featured).slice(0, 3);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);

  return (
    <>
      <SeoHead
        title="Accueil"
        description={`${config.companyName} — ${config.slogan}. Site vitrine, portfolio de réalisations et boutique en ligne.`}
        canonicalPath="/"
      />

      <Hero />

      {/* Section Services */}
      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
                Savoir-faire &amp; Prestations
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
                Un accompagnement structuré à chaque étape
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
            >
              <span>Toutes nos prestations</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* Section Produits vedettes */}
      <section className="border-b border-black/8 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
                Boutique &amp; Éditions
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
                Pièces vedettes du catalogue
              </h2>
            </div>
            <Link
              to="/boutique"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
            >
              <span>Explorer tout le catalogue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Section Réalisations & Témoignages */}
      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
                Portfolio sélectionné
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
                Réalisations récentes
              </h2>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
            >
              <span>Ouvrir la galerie complète</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={(proj) => setActiveProject(proj)}
              />
            ))}
          </div>

          {/* Témoignages de démonstration placés immédiatement après les réalisations */}
          <div className="mt-16 border-t border-black/10 pt-14">
            <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
                  Retours clients (Contenu de démonstration)
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[var(--brand-primary)]">
                  Parole de clients accompagnés
                </h2>
              </div>
              <span className="text-xs text-[var(--brand-muted)]">
                Exemples fictifs destinés à illustrer la maquette commerciale
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <figure
                  key={t.id}
                  className="flex flex-col justify-between border border-black/10 bg-white p-6 space-y-5"
                >
                  <blockquote className="text-sm leading-relaxed text-[var(--brand-ink)]">
                    {t.quote}
                  </blockquote>
                  <figcaption className="border-t border-black/8 pt-4 space-y-1">
                    <div className="text-sm font-semibold text-[var(--brand-primary)]">
                      {t.authorName}
                    </div>
                    <div className="text-xs text-[var(--brand-muted)]">
                      {t.authorRole} · {t.company}
                    </div>
                    {t.outcome && (
                      <div className="pt-1 text-xs font-medium text-[var(--brand-accent)]">
                        {t.outcome}
                      </div>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Appel à l'action final */}
      <section className="bg-[var(--brand-surface-alt)] py-16">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
              Démarrer un projet ou personnaliser ce modèle
            </p>
            <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl headline-balance">
              Parlons de votre espace, de votre catalogue ou de votre prochain site vitrine.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
              Échangez directement avec notre équipe par formulaire ou WhatsApp pour recevoir une proposition structurée sous 24 heures ouvrées.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex h-11 items-center bg-[var(--brand-primary)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-secondary)] whitespace-nowrap"
            >
              Prendre contact
            </Link>
            <WhatsAppButton label="Discuter sur WhatsApp" />
          </div>
        </div>
      </section>

      {/* Modale d'étude de cas */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[var(--brand-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
              <div className="text-xs text-[var(--brand-muted)]">
                {activeProject.categoryName} · {activeProject.location} · {activeProject.completionDate}
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Fermer l’étude de cas"
                className="inline-flex h-9 w-9 items-center justify-center border border-black/10 hover:border-black/30 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <MediaFrame
              src={activeProject.imageUrl}
              alt={activeProject.title}
              aspectClass="aspect-[16/9]"
            />
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                  {activeProject.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--brand-muted)]">{activeProject.clientName}</p>
              </div>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">{activeProject.summary}</p>
              <div className="grid gap-6 sm:grid-cols-2 border-t border-black/10 pt-5">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-muted)]">
                    Enjeu initial
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--brand-ink)]">
                    {activeProject.challenge}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-muted)]">
                    Réponse architecturale
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--brand-ink)]">
                    {activeProject.solution}
                  </p>
                </div>
              </div>
              {activeProject.results.length > 0 && (
                <div className="border-t border-black/10 pt-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-muted)]">
                    Résultats observés
                  </h4>
                  <ul className="mt-3 space-y-1.5 text-sm text-[var(--brand-primary)]">
                    {activeProject.results.map((r) => (
                      <li key={r}>— {r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
