import React, { useState } from 'react';
import { ArrowRight, Calendar, X } from 'lucide-react';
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

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const featuredServices = services.filter((s) => s.featured).slice(0, 4);
  const galleryPreview = projects.slice(0, 3);

  return (
    <>
      <SeoHead
        title="Accueil"
        description={`${config.companyName} — ${config.slogan} Maison de haute couture africaine : collections Homme, Femme & Enfant, créations sur mesure.`}
        canonicalPath="/"
      />

      <Hero />

      {/* Présentation de la maison & Identité textile africaine */}
      <section className="border-b border-black/8 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                La Maison {config.companyName}
              </p>
              <h2 className="font-display headline-balance text-3xl font-semibold leading-tight text-[var(--brand-primary)] sm:text-4xl">
                {config.houseIntroTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--brand-muted)] sm:text-base">
                {config.houseIntroText}
              </p>
              <Link
                to="/a-propos"
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent)]"
              >
                <span>Découvrir la maison et notre démarche</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {config.fabricHighlights.map((fabric) => (
                <div
                  key={fabric.id}
                  className="border border-black/10 bg-[var(--brand-surface)] p-5 space-y-2"
                >
                  <div className="text-xs font-medium text-[var(--brand-accent)]">
                    {fabric.origin}
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                    {fabric.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--brand-muted)]">
                    {fabric.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Aperçu des 3 grandes collections */}
      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                Collections Signature
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
                Homme, Femme &amp; Enfant
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
            >
              <span>Explorer toutes les collections</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {config.collectionsOverview.map((col) => (
              <Link
                key={col.slug}
                to={`/collections/${col.slug}`}
                className="group flex flex-col border border-black/10 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-black/25"
              >
                <MediaFrame
                  src={col.imageUrl}
                  alt={`${col.title} — ${config.companyName}`}
                  aspectClass="aspect-[4/3]"
                  imgClassName="group-hover:scale-[1.03]"
                />
                <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs text-[var(--brand-muted)]">{col.subtitle}</div>
                    <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                      {col.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
                      {col.description}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] group-hover:text-[var(--brand-accent)]">
                    <span>Découvrir la collection</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Créations vedettes */}
      <section className="border-b border-black/8 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                Boutique &amp; Sur Mesure
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
                Créations vedettes
              </h2>
            </div>
            <Link
              to="/boutique"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
            >
              <span>Voir toute la boutique</span>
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

      {/* Services de confection */}
      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                Savoir-faire de l’atelier
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
                Nos services de confection
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand-primary)] hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
            >
              <span>Les {services.length} prestations de la maison</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {featuredServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* Galerie photographique */}
      <section className="border-b border-black/8 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                Galerie &amp; Lookbook
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
                Univers visuel &amp; matières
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

          <div className="grid gap-7 md:grid-cols-3">
            {galleryPreview.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={(proj) => setActiveProject(proj)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Avis clients — affiché uniquement lorsque de véritables avis ont été publiés */}
      {testimonials.length > 0 && (
        <section className="border-b border-black/8 bg-[var(--brand-surface)] py-16">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="mb-8 space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                Témoignages vérifiés
              </p>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                Parole de nos clients
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <figure
                  key={t.id}
                  className="flex flex-col justify-between border border-black/10 bg-white p-6 space-y-4"
                >
                  <blockquote className="text-sm leading-relaxed text-[var(--brand-ink)]">
                    « {t.quote} »
                  </blockquote>
                  <figcaption className="border-t border-black/8 pt-4 text-xs">
                    <div className="font-semibold text-[var(--brand-primary)]">{t.authorName}</div>
                    <div className="text-[var(--brand-muted)]">
                      {t.authorRole}
                      {t.occasion ? ` · ${t.occasion}` : ''}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Appel à prendre rendez-vous */}
      <section className="bg-[var(--brand-surface-alt)] py-16">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
              Rendez-vous privé &amp; Commandes sur mesure
            </p>
            <h2 className="font-display headline-balance text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
              Prenez rendez-vous avec le styliste pour imaginer votre prochaine création.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
              Mariage, cérémonie, garde-robe professionnelle ou tenue familiale assortie : échangeons sur vos étoffes, vos mensurations et votre calendrier.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/rendez-vous"
              className="inline-flex h-11 items-center gap-2 bg-[var(--brand-primary)] px-6 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[var(--brand-secondary)] whitespace-nowrap"
            >
              <Calendar className="h-4 w-4 text-[#C8A96A]" />
              <span>Prendre rendez-vous</span>
            </Link>
            <WhatsAppButton label="Écrire sur WhatsApp" />
          </div>
        </div>
      </section>

      {/* Lightbox Galerie */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto bg-[var(--brand-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
              <div className="text-xs text-[var(--brand-muted)]">
                {activeProject.categoryName} · {activeProject.mediaType}
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Fermer l’aperçu"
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
            <div className="p-6 sm:p-8 space-y-3">
              <h3 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
                {activeProject.title}
              </h3>
              <p className="text-xs text-[var(--brand-muted)]">{activeProject.caption}</p>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">
                {activeProject.details}
              </p>
              {activeProject.fabricsUsed && (
                <p className="border-t border-black/10 pt-3 text-xs font-medium text-[var(--brand-primary)]">
                  Tissus &amp; ornements : {activeProject.fabricsUsed}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
