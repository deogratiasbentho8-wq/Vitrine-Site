import React from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';
import { buildServiceInquiryWhatsAppUrl } from '../services/whatsapp.ts';
import type { ServiceItem } from '../types/index.ts';
import { MediaFrame } from './MediaFrame.tsx';

interface ServiceCardProps {
  service: ServiceItem;
  showImage?: boolean;
}

export function ServiceCard({ service, showImage = false }: ServiceCardProps) {
  const {
    data: { config },
  } = useStudio();

  const whatsappUrl = buildServiceInquiryWhatsAppUrl({
    whatsappNumber: config.contact.whatsapp,
    companyName: config.companyName,
    serviceTitle: service.title,
  });

  return (
    <article className="flex flex-col justify-between border border-[var(--brand-border)] bg-[var(--brand-card)] transition-colors duration-150 hover:border-[var(--brand-border-strong)]">
      <div>
        {showImage && service.imageUrl && (
          <MediaFrame
            src={service.imageUrl}
            alt={service.title}
            aspectClass="aspect-[16/9]"
            fallbackLabel={service.title}
          />
        )}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 text-xs text-[var(--brand-muted)]">
            <span>{service.category}</span>
            {service.duration && <span className="font-mono-tabular">{service.duration}</span>}
          </div>

          <h3 className="font-display text-2xl font-semibold leading-tight text-[var(--brand-heading)]">
            {service.number}. {service.title}
          </h3>

          <p className="text-sm leading-relaxed text-[var(--brand-muted)]">
            {showImage ? service.description : service.summary}
          </p>

          {service.deliverables.length > 0 && (
            <ul className="space-y-2 border-t border-[var(--brand-border)] pt-4 text-sm text-[var(--brand-ink)]">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--brand-border)] bg-[var(--brand-surface-glass)] px-6 py-4">
        <Link
          to={`/rendez-vous?service=${encodeURIComponent(service.title)}`}
          className="text-xs font-semibold text-[var(--brand-heading)] hover:text-[var(--brand-accent)] whitespace-nowrap"
        >
          Prendre rendez-vous
        </Link>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1.5 bg-[var(--brand-btn-bg)] px-4 text-xs font-semibold text-[var(--brand-btn-text)] transition-colors hover:bg-[var(--brand-btn-hover)] whitespace-nowrap shrink-0"
        >
          <span>Demander des renseignements</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}
