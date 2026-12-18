import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { PortfolioProject } from '../types/index.ts';
import { MediaFrame } from './MediaFrame.tsx';

interface ProjectCardProps {
  project: PortfolioProject;
  onSelect?: (project: PortfolioProject) => void;
}

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  return (
    <article className="group flex flex-col border border-black/10 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-black/22">
      <button
        type="button"
        onClick={() => onSelect?.(project)}
        className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)]"
      >
        <MediaFrame
          src={project.imageUrl}
          alt={`${project.title} — ${project.location}`}
          aspectClass="aspect-[4/3]"
          imgClassName="group-hover:scale-[1.03]"
          fallbackLabel={project.title}
        />
      </button>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-[var(--brand-muted)]">
            <span>{project.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{project.location}</span>
            <span aria-hidden="true">·</span>
            <span>{project.completionDate}</span>
          </div>

          <h3 className="font-display text-2xl font-semibold leading-snug text-[var(--brand-primary)]">
            {project.title}
          </h3>

          <p className="text-sm leading-relaxed text-[var(--brand-muted)]">{project.summary}</p>
        </div>

        {project.results.length > 0 && (
          <div className="mt-5 border-t border-black/8 pt-4">
            <div className="text-xs font-medium text-[var(--brand-ink)]">
              {project.results[0]}
            </div>
            {onSelect && (
              <button
                type="button"
                onClick={() => onSelect(project)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] transition-colors hover:text-[var(--brand-accent)] cursor-pointer"
              >
                <span>Consulter l’étude de cas</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
