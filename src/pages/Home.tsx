import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedWavesCanvas } from '../components/AnimatedWavesCanvas.tsx';
import { Hero } from '../components/Hero.tsx';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { WhatsAppButton } from '../components/WhatsAppButton.tsx';
import { BOB_ASSETS } from '../config/siteConfig.ts';
import { useStudio } from '../context/StudioContext.tsx';
import type { PortfolioProject } from '../types/index.ts';

export function Home() {
  const {
    data: { config, services, products, projects, testimonials },
  } = useStudio();
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const featuredServices = services.filter((s) => s.featured).slice(0, 4);
  const curatedGallery = projects.slice(0, 4);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!activeProject) return;
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  const activeIndex = activeProject
    ? projects.findIndex((p) => p.id === activeProject.id)
    : -1;

  const showPrevProject = () => {
    if (activeIndex <= 0) return;
    setActiveProject(projects[activeIndex - 1]);
  };

  const showNextProject = () => {
    if (activeIndex === -1 || activeIndex >= projects.length - 1) return;
    setActiveProject(projects[activeIndex + 1]);
  };

  const hommeCol = config.collectionsOverview.find((c) => c.slug === 'homme');
  const femmeCol = config.collectionsOverview.find((c) => c.slug === 'femme');
  const enfantCol = config.collectionsOverview.find((c) => c.slug === 'enfant');

  return (
    <>
      <SeoHead
        title="Accueil"
        description={`${config.companyName} — ${config.slogan} Maison de haute couture africaine : collections Homme, Femme & Enfant, créations sur mesure.`}
        canonicalPath="/"
      />

      {/* 1. Ouverture éditoriale 100% typographique */}
      <Hero />

      {/* 2. Manifeste de la Maison & Matières Nobles (pause typographique avant l'image) */}
      <section className="relative overflow-hidden border-b border-[#C8A96A]/20 bg-[var(--brand-primary)] py-20 text-[#FAF7F2] lg:py-28">
        <div className="pointer-events-none absolute inset-0 z-0 opacity-65">
          <AnimatedWavesCanvas variant="dark" intensity={0.7} />
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="space-y-6 lg:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C8A96A]">
                Identité &amp; Matières
              </p>
              <h2 className="font-display headline-balance text-3xl font-medium leading-[1.08] text-[#FAF7F2] sm:text-4xl lg:text-5xl">
                {config.houseIntroTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#FAF7F2]/75 sm:text-base">
                {config.houseIntroText}
              </p>
              <div className="pt-2">
                <Link
                  to="/a-propos"
                  className="inline-flex items-center gap-2.5 border-b border-[#C8A96A]/60 pb-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#C8A96A] transition-colors hover:border-[#FAF7F2] hover:text-[#FAF7F2]"
                >
                  <span>Découvrir l’esprit de la maison</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 lg:col-start-7 divide-y divide-[#FAF7F2]/12 border-t border-b border-[#FAF7F2]/12">
              {config.fabricHighlights.map((fabric, idx) => (
                <div
                  key={fabric.id}
                  className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <div className="font-mono-tabular text-[11px] text-[#C8A96A] sm:col-span-1">
                    0{idx + 1}
                  </div>
                  <div className="font-display text-2xl font-medium text-[#FAF7F2] sm:col-span-5">
                    {fabric.name}
                  </div>
                  <div className="text-xs leading-relaxed text-[#FAF7F2]/70 sm:col-span-6">
                    {fabric.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Introduction progressive et asymétrique des 3 Univers : HOMME, FEMME, ENFANT */}
      <section className="border-b border-black/8 bg-white py-20 lg:py-32">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 space-y-24 lg:space-y-32">
          {/* En-tête éditorial libre */}
          <div className="grid gap-6 border-b border-black/10 pb-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[var(--brand-accent)]">
                Trois Univers · Collections Signature
              </p>
              <h2 className="font-display headline-balance text-4xl font-medium leading-[1.02] text-[var(--brand-primary)] sm:text-5xl lg:text-6xl">
                Homme, Femme &amp; Enfant
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <Link
                to="/collections"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)] transition-colors hover:text-[var(--brand-accent)]"
              >
                <span>Toutes les collections</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 01 — HOMME : Composition asymétrique texte gauche / photographie libre droite */}
          {hommeCol && (
            <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="order-2 space-y-6 lg:order-1 lg:col-span-5">
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[var(--brand-accent)]">
                  <span className="font-mono-tabular">01</span>
                  <span className="h-px w-8 bg-[var(--brand-accent)]" />
                  <span>{hommeCol.subtitle}</span>
                </div>
                <h3 className="font-display text-4xl font-medium text-[var(--brand-primary)] sm:text-5xl">
                  HOMME
                </h3>
                <p className="text-sm leading-relaxed text-[var(--brand-muted)] sm:text-base">
                  {hommeCol.description}
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-black/8 pt-4 text-xs text-[var(--brand-ink)]">
                  {hommeCol.highlights.slice(0, 4).map((item) => (
                    <span key={item}>— {item}</span>
                  ))}
                </div>
                <div className="pt-2">
                  <Link
                    to="/collections/homme"
                    className="inline-flex items-center gap-2.5 border-b border-[var(--brand-primary)] pb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)]"
                  >
                    <span>Explorer la collection Homme</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-6 lg:col-start-7">
                <Link to="/collections/homme" className="group block overflow-hidden">
                  <MediaFrame
                    src={hommeCol.imageUrl}
                    alt={`${hommeCol.title} — ${config.companyName}`}
                    aspectClass="aspect-[4/5]"
                    objectPosition="top"
                    imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </Link>
              </div>
            </article>
          )}

          {/* 02 — FEMME : Composition inversée et décalée */}
          {femmeCol && (
            <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5 lg:col-start-1">
                <Link to="/collections/femme" className="group block overflow-hidden">
                  <MediaFrame
                    src={femmeCol.imageUrl}
                    alt={`${femmeCol.title} — ${config.companyName}`}
                    aspectClass="aspect-[3/4]"
                    objectPosition="top"
                    imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </Link>
              </div>

              <div className="space-y-6 lg:col-span-5 lg:col-start-7">
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[var(--brand-accent)]">
                  <span className="font-mono-tabular">02</span>
                  <span className="h-px w-8 bg-[var(--brand-accent)]" />
                  <span>{femmeCol.subtitle}</span>
                </div>
                <h3 className="font-display text-4xl font-medium text-[var(--brand-primary)] sm:text-5xl">
                  FEMME
                </h3>
                <p className="text-sm leading-relaxed text-[var(--brand-muted)] sm:text-base">
                  {femmeCol.description}
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-black/8 pt-4 text-xs text-[var(--brand-ink)]">
                  {femmeCol.highlights.slice(0, 4).map((item) => (
                    <span key={item}>— {item}</span>
                  ))}
                </div>
                <div className="pt-2">
                  <Link
                    to="/collections/femme"
                    className="inline-flex items-center gap-2.5 border-b border-[var(--brand-primary)] pb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)]"
                  >
                    <span>Explorer la collection Femme</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* 03 — ENFANT : Composition libre avec respiration asymétrique */}
          {enfantCol && (
            <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="order-2 space-y-6 lg:order-1 lg:col-span-5 lg:col-start-2">
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[var(--brand-accent)]">
                  <span className="font-mono-tabular">03</span>
                  <span className="h-px w-8 bg-[var(--brand-accent)]" />
                  <span>{enfantCol.subtitle}</span>
                </div>
                <h3 className="font-display text-4xl font-medium text-[var(--brand-primary)] sm:text-5xl">
                  ENFANT
                </h3>
                <p className="text-sm leading-relaxed text-[var(--brand-muted)] sm:text-base">
                  {enfantCol.description}
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-black/8 pt-4 text-xs text-[var(--brand-ink)]">
                  {enfantCol.highlights.slice(0, 4).map((item) => (
                    <span key={item}>— {item}</span>
                  ))}
                </div>
                <div className="pt-2">
                  <Link
                    to="/collections/enfant"
                    className="inline-flex items-center gap-2.5 border-b border-[var(--brand-primary)] pb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)]"
                  >
                    <span>Explorer la collection Enfant</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
                <Link to="/collections/enfant" className="group block overflow-hidden">
                  <MediaFrame
                    src={enfantCol.imageUrl}
                    alt={`${enfantCol.title} — ${config.companyName}`}
                    aspectClass="aspect-[4/5]"
                    objectPosition="top"
                    imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </Link>
              </div>
            </article>
          )}
        </div>
      </section>

      {/* 4. Pièces Signature de la Boutique (grille éditoriale décalée) */}
      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-20 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-14 flex flex-col justify-between gap-6 border-b border-black/10 pb-8 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[var(--brand-accent)]">
                Sélection Boutique &amp; Sur Mesure
              </p>
              <h2 className="font-display text-4xl font-medium text-[var(--brand-primary)] sm:text-5xl">
                Créations signature
              </h2>
            </div>
            <Link
              to="/boutique"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)] transition-colors hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
            >
              <span>Voir toute la boutique</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid items-start gap-8 md:grid-cols-3">
            {featuredProducts.map((product, index) => (
              <div key={product.id} className={index === 1 ? 'md:mt-10' : ''}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Lookbook & Détail d'Atelier — Galerie libre avec agrandissement */}
      <section className="border-b border-black/8 bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="space-y-3 lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[var(--brand-accent)]">
                Lookbook &amp; Savoir-Faire
              </p>
              <h2 className="font-display text-4xl font-medium text-[var(--brand-primary)] sm:text-5xl">
                Broderie, tissage &amp; silhouettes
              </h2>
            </div>
            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)] transition-colors hover:text-[var(--brand-accent)]"
              >
                <span>Ouvrir la galerie complète</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Cliché tactile broderie & étoffes en ouverture asymétrique */}
            <div className="lg:col-span-5 space-y-4">
              <div className="overflow-hidden">
                <MediaFrame
                  src={BOB_ASSETS.magDetailBroderie}
                  alt="Broderies or sur bazin noir, kente tissé et plissé wax — BOB COUTURE"
                  aspectClass="aspect-[4/5]"
                  objectPosition="center"
                />
              </div>
              <p className="border-t border-black/10 pt-3 text-xs leading-relaxed text-[var(--brand-muted)]">
                Détail d’atelier : broderies fil champagne sur bazin riche, kente tissé main et plis architecturaux en wax.
              </p>
            </div>

            {/* Grille libre de lookbooks cliquables pour agrandissement */}
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
              {curatedGallery.map((project, idx) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setActiveProject(project)}
                  className={`group text-left cursor-pointer space-y-3 ${
                    idx % 2 === 1 ? 'sm:mt-8' : ''
                  }`}
                >
                  <div className="overflow-hidden">
                    <MediaFrame
                      src={project.imageUrl}
                      alt={project.title}
                      aspectClass="aspect-[3/4]"
                      objectPosition={project.mediaType === 'Tissu & Broderie' ? 'center' : 'top'}
                      imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="space-y-1 border-t border-black/8 pt-2.5">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                      {project.categoryName} · {project.mediaType}
                    </div>
                    <div className="font-display text-xl font-medium text-[var(--brand-primary)] transition-colors group-hover:text-[var(--brand-accent)]">
                      {project.title}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Services de l'Atelier (index éditorial aéré à filets fins) */}
      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[var(--brand-muted)]">
                Prestations Sur Mesure
              </p>
              <h2 className="font-display text-4xl font-medium text-[var(--brand-primary)]">
                Savoir-faire de l’atelier
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)] transition-colors hover:text-[var(--brand-accent)] whitespace-nowrap shrink-0"
            >
              <span>Les {services.length} prestations</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-black/10 border-t border-b border-black/10">
            {featuredServices.map((service) => (
              <div
                key={service.id}
                className="grid gap-4 py-7 transition-colors hover:bg-white/60 px-2 sm:px-4 lg:grid-cols-12 lg:items-center"
              >
                <div className="font-mono-tabular text-xs text-[var(--brand-accent)] lg:col-span-1">
                  {service.number}
                </div>
                <div className="lg:col-span-4">
                  <h3 className="font-display text-2xl font-medium text-[var(--brand-primary)]">
                    {service.title}
                  </h3>
                  <div className="mt-0.5 text-xs text-[var(--brand-muted)]">{service.category}</div>
                </div>
                <p className="text-sm leading-relaxed text-[var(--brand-muted)] lg:col-span-5">
                  {service.summary}
                </p>
                <div className="lg:col-span-2 lg:text-right">
                  <Link
                    to={`/rendez-vous?service=${encodeURIComponent(service.title)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)] hover:text-[var(--brand-accent)] whitespace-nowrap"
                  >
                    <span>Réserver</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Avis clients — affiché uniquement lorsque de véritables avis ont été publiés */}
      {testimonials.length > 0 && (
        <section className="border-b border-black/8 bg-white py-16">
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
                  className="flex flex-col justify-between border border-black/10 bg-[var(--brand-surface)] p-6 space-y-4"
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

      {/* 7. Finale : Rendez-vous privé & Commande sur mesure */}
      <section className="relative overflow-hidden bg-[var(--brand-surface-alt)] py-20 lg:py-24">
        <div className="pointer-events-none absolute inset-0 z-0 opacity-80">
          <AnimatedWavesCanvas variant="light" intensity={0.9} />
        </div>
        <div className="relative z-10 mx-auto grid max-w-[1320px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[var(--brand-accent)]">
              Rendez-vous Privé &amp; Commandes Sur Mesure
            </p>
            <h2 className="font-display headline-balance text-3xl font-medium leading-tight text-[var(--brand-primary)] sm:text-4xl lg:text-5xl">
              Prenez rendez-vous avec l’atelier pour imaginer votre prochaine création.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--brand-muted)] sm:text-base">
              Mariage, cérémonie, garde-robe professionnelle ou tenue familiale assortie : échangeons sur vos étoffes, vos mensurations et votre calendrier.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 lg:col-span-5 lg:justify-end">
            <Link
              to="/rendez-vous"
              className="inline-flex h-12 items-center gap-2.5 bg-[var(--brand-primary)] px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[var(--brand-secondary)] whitespace-nowrap"
            >
              <Calendar className="h-4 w-4 text-[#C8A96A]" />
              <span>Prendre rendez-vous</span>
            </Link>
            <Link
              to="/sur-mesure"
              className="inline-flex h-12 items-center border border-[var(--brand-primary)]/35 bg-white/70 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-primary)] whitespace-nowrap"
            >
              Sur mesure
            </Link>
            <WhatsAppButton label="WhatsApp" />
          </div>
        </div>
      </section>

      {/* Lightbox Galerie */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-[var(--brand-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
              <div className="text-xs text-[var(--brand-muted)]">
                {activeProject.categoryName} · {activeProject.mediaType}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={showPrevProject}
                  disabled={activeIndex <= 0}
                  aria-label="Photographie précédente"
                  className="inline-flex h-9 w-9 items-center justify-center border border-black/10 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={showNextProject}
                  disabled={activeIndex >= projects.length - 1}
                  aria-label="Photographie suivante"
                  className="inline-flex h-9 w-9 items-center justify-center border border-black/10 disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Fermer l’aperçu"
                  className="inline-flex h-9 w-9 items-center justify-center border border-black/10 hover:border-black/30 cursor-pointer"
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
