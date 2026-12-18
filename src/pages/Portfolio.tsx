import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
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

function getEditorialLayout(index: number, total: number, mediaType: PortfolioProject['mediaType']) {
  if (total === 1) {
    return { colSpan: 'md:col-span-12', aspect: 'aspect-[16/9]', overlay: true };
  }
  if (total === 2) {
    return {
      colSpan: 'md:col-span-6',
      aspect: mediaType === 'Atelier' || mediaType === 'Tissu & Broderie' ? 'aspect-[4/3]' : 'aspect-[3/4]',
      overlay: false,
    };
  }
  const slot = index % 7;
  if (slot === 0) {
    return { colSpan: 'md:col-span-12 lg:col-span-8', aspect: 'aspect-[16/9]', overlay: true };
  }
  if (slot === 1) {
    return { colSpan: 'md:col-span-6 lg:col-span-4', aspect: 'aspect-[3/4]', overlay: false };
  }
  if (slot === 2 || slot === 3 || slot === 4) {
    return { colSpan: 'md:col-span-6 lg:col-span-4', aspect: 'aspect-[3/4]', overlay: false };
  }
  return { colSpan: 'md:col-span-6 lg:col-span-6', aspect: 'aspect-[4/3]', overlay: false };
}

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

  const activeIndex = activeProject
    ? filteredProjects.findIndex((p) => p.id === activeProject.id)
    : -1;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!activeProject) return;
      if (e.key === 'Escape') {
        setActiveProject(null);
      } else if (e.key === 'ArrowLeft' && activeIndex > 0) {
        setActiveProject(filteredProjects[activeIndex - 1]);
      } else if (e.key === 'ArrowRight' && activeIndex < filteredProjects.length - 1) {
        setActiveProject(filteredProjects[activeIndex + 1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject, activeIndex, filteredProjects]);

  return (
    <>
      <SeoHead
        title="Galerie & Portfolio"
        description={`Galerie éditoriale de ${config.companyName} : créations Homme, Femme, Enfant, détails de tissus africains et atelier.`}
        canonicalPath="/portfolio"
      />

      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                Galerie Éditoriale · {config.companyName}
              </p>
              <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-heading)] sm:text-5xl">
                Créations, étoffes &amp; séances éditoriales
              </h1>
              <p className="text-base leading-relaxed text-[var(--brand-muted)]">
                Silhouettes de défilé, portraits haute couture, détails de broderies sur bazin, kente, bogolan et wax. Cliquez sur une photographie pour l’observer en grand format.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filtrer la galerie"
              className="flex flex-wrap items-center gap-1.5 border border-[var(--brand-border)] bg-[var(--brand-surface-alt-glass)] p-1.5"
            >
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFilter(f.id)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedFilter === f.id
                      ? 'bg-[var(--brand-btn-bg)] text-[var(--brand-btn-text)] font-semibold'
                      : 'text-[var(--brand-muted)] hover:text-[var(--brand-heading)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-surface-alt-glass)] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {filteredProjects.length === 0 ? (
            <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-12 text-center space-y-3">
              <p className="font-display text-2xl text-[var(--brand-heading)]">
                Aucune photographie dans cette catégorie pour le moment
              </p>
              <button
                type="button"
                onClick={() => setSelectedFilter('all')}
                className="inline-flex h-10 items-center bg-[var(--brand-btn-bg)] px-4 text-xs font-semibold text-[var(--brand-btn-text)] cursor-pointer"
              >
                Afficher toute la galerie
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-12">
              {filteredProjects.map((project, index) => {
                const layout = getEditorialLayout(index, filteredProjects.length, project.mediaType);
                return (
                  <div key={project.id} className={layout.colSpan}>
                    <ProjectCard
                      project={project}
                      aspectClass={layout.aspect}
                      editorialOverlay={layout.overlay}
                      onSelect={(proj) => setActiveProject(proj)}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[var(--brand-border)] bg-[var(--brand-card-solid)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--brand-border)] px-6 py-4">
              <div className="text-xs text-[var(--brand-muted)]">
                {activeProject.categoryName} · {activeProject.mediaType}
                {activeProject.isDemoVisual ? ' · Visuel d’illustration' : ''}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    activeIndex > 0 && setActiveProject(filteredProjects[activeIndex - 1])
                  }
                  disabled={activeIndex <= 0}
                  aria-label="Photographie précédente"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[var(--brand-border)] text-[var(--brand-heading)] hover:border-[var(--brand-border-strong)] disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    activeIndex < filteredProjects.length - 1 &&
                    setActiveProject(filteredProjects[activeIndex + 1])
                  }
                  disabled={activeIndex >= filteredProjects.length - 1}
                  aria-label="Photographie suivante"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[var(--brand-border)] text-[var(--brand-heading)] hover:border-[var(--brand-border-strong)] disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Fermer"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[var(--brand-border)] text-[var(--brand-heading)] hover:border-[var(--brand-border-strong)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="bg-[#0B0B0C]">
              <img
                src={activeProject.imageUrl}
                alt={activeProject.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[65vh] w-auto object-contain"
              />
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-heading)]">
                {activeProject.title}
              </h2>
              <p className="text-xs text-[var(--brand-muted)]">{activeProject.caption}</p>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">
                {activeProject.details}
              </p>
              {activeProject.fabricsUsed && (
                <div className="border-t border-[var(--brand-border)] pt-4 text-xs font-medium text-[var(--brand-accent)]">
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
