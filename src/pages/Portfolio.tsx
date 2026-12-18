import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProjectCard } from '../components/ProjectCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import type { PortfolioProject } from '../types/index.ts';

export function Portfolio() {
  const {
    data: { config, projects, categories, testimonials },
  } = useStudio();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const portfolioCategories = categories.filter((c) => c.type === 'portfolio');
  const filteredProjects =
    selectedCategory === 'all'
      ? projects
      : projects.filter((p) => p.categoryId === selectedCategory);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <SeoHead
        title="Portfolio"
        description={`Galerie des réalisations et études de cas de ${config.companyName}.`}
        canonicalPath="/portfolio"
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
                Portfolio &amp; Études de cas
              </p>
              <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-primary)] sm:text-5xl">
                Réalisations sélectionnées
              </h1>
              <p className="text-base leading-relaxed text-[var(--brand-muted)]">
                Explorez nos projets par typologie de lieu et consultez les enjeux techniques, partis pris et résultats obtenus.
              </p>
            </div>

            {/* Filtres interactifs par catégorie */}
            <div
              role="group"
              aria-label="Filtrer les réalisations par catégorie"
              className="flex flex-wrap items-center gap-1.5 bg-[var(--brand-surface-alt)] p-1.5"
            >
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-white text-[var(--brand-primary)] shadow-sm'
                    : 'text-[var(--brand-muted)] hover:text-[var(--brand-primary)]'
                }`}
              >
                Toutes ({projects.length})
              </button>
              {portfolioCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-white text-[var(--brand-primary)] shadow-sm'
                      : 'text-[var(--brand-muted)] hover:text-[var(--brand-primary)]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {filteredProjects.length === 0 ? (
            <div className="border border-black/10 bg-[var(--brand-surface)] p-12 text-center space-y-3">
              <p className="font-display text-2xl text-[var(--brand-primary)]">
                Aucun projet dans cette catégorie
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="inline-flex h-10 items-center bg-[var(--brand-primary)] px-4 text-xs font-medium text-white cursor-pointer"
              >
                Afficher toutes les réalisations
              </button>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={(proj) => setActiveProject(proj)}
                />
              ))}
            </div>
          )}

          {/* Témoignages associés */}
          {testimonials.length > 0 && (
            <div className="mt-16 border-t border-black/10 pt-14">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
                Appréciations clients (Démonstration)
              </p>
              <div className="mt-6 grid gap-6 md:grid-cols-3">
                {testimonials.map((t) => (
                  <figure
                    key={t.id}
                    className="border border-black/10 bg-[var(--brand-surface)] p-6 space-y-4"
                  >
                    <blockquote className="text-sm leading-relaxed text-[var(--brand-ink)]">
                      {t.quote}
                    </blockquote>
                    <figcaption className="text-xs text-[var(--brand-muted)]">
                      <span className="font-semibold text-[var(--brand-primary)]">
                        {t.authorName}
                      </span>{' '}
                      · {t.company}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[var(--brand-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
              <div className="text-xs text-[var(--brand-muted)]">
                {activeProject.categoryName} · {activeProject.location} · {activeProject.completionDate}
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Fermer"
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
                <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                  {activeProject.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--brand-muted)]">{activeProject.clientName}</p>
              </div>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">{activeProject.summary}</p>
              <div className="grid gap-6 sm:grid-cols-2 border-t border-black/10 pt-5">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-muted)]">
                    Défi du projet
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--brand-ink)]">
                    {activeProject.challenge}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-muted)]">
                    Solution déployée
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--brand-ink)]">
                    {activeProject.solution}
                  </p>
                </div>
              </div>
              {activeProject.results.length > 0 && (
                <div className="border-t border-black/10 pt-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-muted)]">
                    Résultats clés
                  </h3>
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
