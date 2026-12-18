import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProjectCard } from '../components/ProjectCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import type { GalleryFilter, PortfolioProject } from '../types/index.ts';

const FILTERS: { id: 'all' | GalleryFilter; label: string }[] = [
  { id: 'all', label: 'Tout voir' },
  { id: 'homme', label: 'Homme' },
  { id: 'femme', label: 'Femme' },
  { id: 'enfant', label: 'Enfant' },
  { id: 'special', label: 'Créations spéciales' },
];

export function Portfolio() {
  const {
    data: { config, projects },
  } = useStudio();
  const [selectedFilter, setSelectedFilter] = useState<'all' | GalleryFilter>('all');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const filteredProjects =
    selectedFilter === 'all'
      ? projects
      : projects.filter((p) => p.collection === selectedFilter);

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
        title="Galerie & Portfolio"
        description={`Galerie éditoriale de ${config.companyName} : créations Homme, Femme, Enfant, détails de tissus africains et atelier.`}
        canonicalPath="/portfolio"
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                Galerie &amp; Portfolio · {config.companyName}
              </p>
              <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-primary)] sm:text-5xl">
                Créations, étoffes &amp; séances éditoriales
              </h1>
              <p className="text-base leading-relaxed text-[var(--brand-muted)]">
                Parcourez notre sélection de silhouettes, détails de broderies, textiles traditionnels et clichés d’atelier. Cliquez sur une photographie pour l’agrandir.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filtrer la galerie"
              className="flex flex-wrap items-center gap-1.5 bg-[var(--brand-surface-alt)] p-1.5"
            >
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFilter(f.id)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedFilter === f.id
                      ? 'bg-white text-[var(--brand-primary)] shadow-sm'
                      : 'text-[var(--brand-muted)] hover:text-[var(--brand-primary)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {filteredProjects.length === 0 ? (
            <div className="border border-black/10 bg-[var(--brand-surface)] p-12 text-center space-y-3">
              <p className="font-display text-2xl text-[var(--brand-primary)]">
                Aucune photographie dans cette catégorie pour le moment
              </p>
              <button
                type="button"
                onClick={() => setSelectedFilter('all')}
                className="inline-flex h-10 items-center bg-[var(--brand-primary)] px-4 text-xs font-medium text-[#FAF7F2] cursor-pointer"
              >
                Afficher toute la galerie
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
        </div>
      </section>

      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-[var(--brand-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
              <div className="text-xs text-[var(--brand-muted)]">
                {activeProject.categoryName} · {activeProject.mediaType}
                {activeProject.isDemoVisual ? ' · Visuel d’illustration' : ''}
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
              aspectClass="aspect-[16/10]"
            />
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                {activeProject.title}
              </h2>
              <p className="text-xs text-[var(--brand-muted)]">{activeProject.caption}</p>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">
                {activeProject.details}
              </p>
              {activeProject.fabricsUsed && (
                <div className="border-t border-black/10 pt-4 text-xs font-medium text-[var(--brand-primary)]">
                  Tissus &amp; savoir-faire : {activeProject.fabricsUsed}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
