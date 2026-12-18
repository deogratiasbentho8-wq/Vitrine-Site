import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStudio } from '../context/StudioContext.tsx';
import { buildGeneralContactWhatsAppUrl } from '../services/whatsapp.ts';

interface WhatsAppButtonProps {
  message?: string;
  label?: string;
  floating?: boolean;
  className?: string;
}

export function WhatsAppButton({
  message,
  label = 'Contacter sur WhatsApp',
  floating = false,
  className = '',
}: WhatsAppButtonProps) {
  const {
    data: { config },
  } = useStudio();

  const href = buildGeneralContactWhatsAppUrl({
    whatsappNumber: config.contact.whatsapp,
    companyName: config.companyName,
    message,
  });

  if (floating) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className="fixed right-4 bottom-4 z-30 inline-flex h-11 items-center gap-2 border border-white/20 bg-[var(--brand-primary)] px-4 text-xs font-medium text-white shadow-lg transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[var(--brand-secondary)] whitespace-nowrap"
      >
        <MessageCircle className="h-4 w-4 text-[var(--brand-accent)]" />
        <span>WhatsApp</span>
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex h-11 items-center justify-center gap-2 bg-[#128C7E] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#0E7468] whitespace-nowrap shrink-0 ${className}`}
    >
      <MessageCircle className="h-4 w-4" />
      <span>{label}</span>
    </a>
  );
}
