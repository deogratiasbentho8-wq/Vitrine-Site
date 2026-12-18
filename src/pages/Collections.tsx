import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProjectCard } from '../components/ProjectCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import type { PortfolioProject } from '../types/index.ts';

export function Collections() {
  const { slug } = useParams<{ slug?: 'homme' | 'femme' | 'enfant' }>();
  const navigate = useNavigate();
  const {
    data: { config, products, projects },
  } = useStudio();

  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const selectedSlug: 'all' | 'homme' | 'femme' | 'enfant' =
    slug === 'homme' || slug === 'femme' || slug === 'enfant' ? slug : 'all';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const visibleCollections =
    selectedSlug === 'all'
      ? config.collectionsOverview
      : config.collectionsOverview.filter((c) => c.slug === selectedSlug);

  const activeCollectionObj =
    selectedSlug !== 'all'
      ? config.collectionsOverview.find((c) => c.slug === selectedSlug)
      : undefined;

  return (
    <>
      <SeoHead
        title={activeCollectionObj ? activeCollectionObj.title : 'Nos Collections'}
        description={
          activeCollectionObj
            ? activeCollectionObj.description
            : 'Collections Homme, Femme et Enfant de BOB COUTURE — Haute couture africaine contemporaine.'
        }
        canonicalPath={selectedSlug === 'all' ? '/collections' : `/collections/${selectedSlug}`}
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                Maison {config.companyName} · Haute Couture Africaine
              </p>
              <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-primary)] sm:text-5xl">
                {activeCollectionObj ? activeCollectionObj.title : 'Nos Collections'}
              </h1>
              <p className="text-base leading-relaxed text-[var(--brand-muted)]">
                {activeCollectionObj
                  ? activeCollectionObj.description
                  : 'Trois univers complémentaires façonnés autour des étoffes africaines nobles — wax, bogolan, kente, pagne tissé et dentelles — et d’une coupe contemporaine.'}
              </p>
            </div>

            <div
              role="group"
              aria-label="Naviguer entre les collections"
              className="flex flex-wrap items-center gap-1.5 bg-[var(--brand-surface-alt)] p-1.5"
            >
              {[
                { key: 'all', label: 'Toutes', path: '/collections' },
                { key: 'homme', label: 'Homme', path: '/collections/homme' },
                { key: 'femme', label: 'Femme', path: '/collections/femme' },
                { key: 'enfant', label: 'Enfant', path: '/collections/enfant' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => navigate(tab.path)}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedSlug === tab.key
                      ? 'bg-white text-[var(--brand-primary)] shadow-sm'
                      : 'text-[var(--brand-muted)] hover:text-[var(--brand-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="divide-y divide-black/10 bg-white">
        {visibleCollections.map((col) => {
          const colProducts = products.filter((p) => p.collection === col.slug);
          const colGallery = projects.filter((g) => g.collection === col.slug);

          return (
            <section key={col.slug} id={col.slug} className="py-16">
              <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 space-y-12">
                {/* Présentation éditoriale de la collection */}
                <div className="grid items-stretch gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-6 border border-black/10 bg-[var(--brand-surface)] p-2">
                    <MediaFrame
                      src={col.imageUrl}
                      alt={`${col.title} — ${config.companyName}`}
                      aspectClass="aspect-[3/4]"
                      objectPosition="top"
                    />
                  </div>

                  <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-6">
                    <div className="space-y-4">
                      <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                        {col.subtitle}
                      </p>
                      <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
                        {col.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-[var(--brand-muted)] sm:text-base">
                        {col.description}
                      </p>

                      <ul className="grid gap-2.5 border-t border-black/10 pt-5 sm:grid-cols-2">
                        {col.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-sm text-[var(--brand-ink)]"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <Link
                        to={`/sur-mesure?categorie=${encodeURIComponent(col.title)}`}
                        className="inline-flex h-11 items-center gap-2 bg-[var(--brand-primary)] px-6 text-xs font-medium text-[#FAF7F2] hover:bg-[var(--brand-secondary)] whitespace-nowrap"
                      >
                        <span>Commander une création {col.title.replace('Collection ', '')}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to="/rendez-vous"
                        className="inline-flex h-11 items-center border border-black/15 px-5 text-xs font-medium text-[var(--brand-primary)] hover:border-[var(--brand-primary)] whitespace-nowrap"
                      >
                        Prendre rendez-vous
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Créations de la collection */}
                {colProducts.length > 0 && (
                  <div className="space-y-5">
                    <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                      Pièces associées — {col.title}
                    </h3>
                    <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                      {colProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Galerie photo de la collection */}
                {colGallery.length > 0 && (
                  <div className="space-y-5">
                    <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                      Galerie {col.title.replace('Collection ', '')}
                    </h3>
                    <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                      {colGallery.map((project) => (
                        <ProjectCard
                          key={project.id}
                          project={project}
                          onSelect={(p) => setActiveProject(p)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[var(--brand-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
              <div className="text-xs text-[var(--brand-muted)]">
                {activeProject.categoryName} · {activeProject.mediaType}
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Fermer"
                className="inline-flex h-9 w-9 items-center justify-center border border-black/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <MediaFrame
              src={activeProject.imageUrl}
              alt={activeProject.title}
              aspectClass="aspect-[16/10]"
            />
            <div className="p-6 space-y-2">
              <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                {activeProject.title}
              </h3>
              <p className="text-xs text-[var(--brand-muted)]">{activeProject.caption}</p>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">
                {activeProject.details}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
