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
        description={`Prestations de haute couture ${config.companyName} : confection sur mesure, tenues de cérémonie, mariage, stylisme personnalisé, retouches et collections familiales.`}
        canonicalPath="/services"
      />

      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Prestations de l’atelier · {config.companyName}
            </p>
            <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-heading)] sm:text-5xl">
              Confection sur mesure &amp; accompagnement stylistique
            </h1>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">
              De la première esquisse aux derniers ajustements, chaque prestation est pensée pour offrir une tenue d’exception adaptée à votre événement et à votre morphologie.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-surface-alt-glass)] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {services.length === 0 ? (
            <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-12 text-center">
              <p className="font-display text-2xl text-[var(--brand-heading)]">
                Aucun service publié pour le moment
              </p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} showImage />
              ))}
            </div>
          )}

          <div className="mt-14 flex flex-col items-start justify-between gap-6 border border-[var(--brand-border)] bg-[var(--brand-card)] p-8 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-semibold text-[var(--brand-heading)]">
                Vous préparez un mariage, une cérémonie ou une commande familiale ?
              </h2>
              <p className="text-sm text-[var(--brand-muted)]">
                Réservez un créneau avec le styliste ou soumettez directement votre projet sur mesure.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/sur-mesure"
                className="inline-flex h-11 items-center bg-[var(--brand-btn-bg)] px-5 text-sm font-semibold text-[var(--brand-btn-text)] hover:bg-[var(--brand-btn-hover)] whitespace-nowrap"
              >
                Commander sur mesure
              </Link>
              <Link
                to="/rendez-vous"
                className="inline-flex h-11 items-center border border-[var(--brand-border-strong)] bg-[var(--brand-surface-glass)] px-5 text-sm font-medium text-[var(--brand-heading)] hover:border-[var(--brand-accent)] whitespace-nowrap"
              >
                Prendre rendez-vous
              </Link>
              <WhatsAppButton label="Renseignements WhatsApp" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
