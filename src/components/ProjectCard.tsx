import React from 'react';
import { Maximize2 } from 'lucide-react';
import type { PortfolioProject } from '../types/index.ts';
import { MediaFrame } from './MediaFrame.tsx';

interface ProjectCardProps {
  project: PortfolioProject;
  onSelect?: (project: PortfolioProject) => void;
  aspectClass?: string;
  objectPosition?: 'top' | 'center' | 'bottom';
  editorialOverlay?: boolean;
}

export function ProjectCard({
  project,
  onSelect,
  aspectClass = 'aspect-[4/3]',
  objectPosition,
  editorialOverlay = false,
}: ProjectCardProps) {
  const resolvedObjectPosition: 'top' | 'center' | 'bottom' =
    objectPosition ||
    (project.mediaType === 'Tissu & Broderie' || project.mediaType === 'Atelier'
      ? 'center'
      : 'top');

  return (
    <article className="group flex h-full flex-col border border-[var(--brand-border)] bg-[var(--brand-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--brand-border-strong)]">
      <button
        type="button"
        onClick={() => onSelect?.(project)}
        className="relative block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)]"
      >
        <MediaFrame
          src={project.imageUrl}
          alt={`${project.title} — ${project.categoryName}`}
          aspectClass={aspectClass}
          objectPosition={resolvedObjectPosition}
          imgClassName="group-hover:scale-[1.03]"
          fallbackLabel={project.title}
        />

        {editorialOverlay && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-5 pt-12 pb-4 text-[#FAF7F2]">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C8A96A]">
              {project.categoryName} · {project.mediaType}
            </div>
            <div className="mt-0.5 font-display text-xl font-semibold leading-snug">
              {project.title}
            </div>
          </div>
        )}

        <span
          aria-hidden="true"
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center bg-black/70 text-[#FAF7F2] opacity-0 transition-opacity group-hover:opacity-100"
        >
          <Maximize2 className="h-4 w-4" />
        </span>
      </button>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--brand-muted)]">
            <span>{project.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{project.mediaType}</span>
            {project.isDemoVisual && (
              <>
                <span aria-hidden="true">·</span>
                <span>Visuel d’illustration</span>
              </>
            )}
          </div>

          {!editorialOverlay && (
            <h3 className="font-display text-2xl font-semibold leading-snug text-[var(--brand-heading)]">
              {project.title}
            </h3>
          )}

          <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{project.summary}</p>
        </div>

        <div className="mt-4 border-t border-[var(--brand-border)] pt-3.5 space-y-2">
          {project.fabricsUsed && (
            <div className="text-xs text-[var(--brand-ink)]">
              Matières : {project.fabricsUsed}
            </div>
          )}
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="text-xs font-semibold text-[var(--brand-accent)] hover:text-[var(--brand-heading)] cursor-pointer"
            >
              Agrandir la photographie
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
