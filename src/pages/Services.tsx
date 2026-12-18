import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.tsx';
import { ServiceCard } from '../components/ServiceCard.tsx';
import { WhatsAppButton } from '../components/WhatsAppButton.tsx';
import { useStudio } from '../context/StudioContext.tsx';

export function Services() {
  const {
    data: { config, services },
  } = useStudio();

  return (
    <>
      <SeoHead
        title="Services"
        description={`Découvrez les prestations et tarifs indicatifs de ${config.companyName} avec demande de devis directe.`}
        canonicalPath="/services"
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
              Prestations &amp; Accompagnement
            </p>
            <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-primary)] sm:text-5xl">
              Des prestations modulables adaptées à l’envergure de votre projet
            </h1>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">
              Chaque mission fait l’objet d’une proposition claire détaillant les livrables, le calendrier et l’estimation budgétaire avant tout engagement.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {services.length === 0 ? (
            <div className="border border-black/10 bg-[var(--brand-surface)] p-12 text-center">
              <p className="font-display text-2xl text-[var(--brand-primary)]">
                Aucun service publié pour le moment
              </p>
              <p className="mt-2 text-sm text-[var(--brand-muted)]">
                Ajoutez vos prestations depuis l’espace administrateur.
              </p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} showImage />
              ))}
            </div>
          )}

          <div className="mt-14 flex flex-col items-start justify-between gap-6 border border-black/10 bg-[var(--brand-surface)] p-8 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                Besoin d’un chiffrage sur mesure ou d’une visite préalable ?
              </h2>
              <p className="text-sm text-[var(--brand-muted)]">
                Transmettez vos plans ou contraintes par message, ou démarrez une conversation WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/contact"
                className="inline-flex h-11 items-center bg-[var(--brand-primary)] px-5 text-sm font-medium text-white hover:bg-[var(--brand-secondary)] whitespace-nowrap"
              >
                Formulaire de devis
              </Link>
              <WhatsAppButton label="Devis via WhatsApp" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
