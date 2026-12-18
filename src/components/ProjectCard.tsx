import React from 'react';
import { Maximize2 } from 'lucide-react';
import type { PortfolioProject } from '../types/index.ts';
import { MediaFrame } from './MediaFrame.tsx';

interface ProjectCardProps {
  project: PortfolioProject;
  onSelect?: (project: PortfolioProject) => void;
}

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  return (
    <article className="group flex flex-col border border-black/10 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-black/25">
      <button
        type="button"
        onClick={() => onSelect?.(project)}
        className="relative block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)]"
      >
        <MediaFrame
          src={project.imageUrl}
          alt={`${project.title} — ${project.categoryName}`}
          aspectClass="aspect-[4/3]"
          imgClassName="group-hover:scale-[1.03]"
          fallbackLabel={project.title}
        />
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center bg-black/65 text-white opacity-0 transition-opacity group-hover:opacity-100"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </span>
      </button>

      <div className="flex flex-1 flex-col justify-between p-6">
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

          <h3 className="font-display text-2xl font-semibold leading-snug text-[var(--brand-primary)]">
            {project.title}
          </h3>

          <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{project.summary}</p>
        </div>

        <div className="mt-5 border-t border-black/8 pt-4 space-y-2">
          {project.fabricsUsed && (
            <div className="text-xs text-[var(--brand-ink)]">
              Matières : {project.fabricsUsed}
            </div>
          )}
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-accent)] cursor-pointer"
            >
              Agrandir et voir les détails
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
