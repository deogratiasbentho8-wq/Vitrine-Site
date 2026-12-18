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
        className="fixed right-4 bottom-4 z-30 inline-flex h-11 items-center gap-2 border border-[#C8A96A]/45 bg-[#0B0B0C] px-4 text-xs font-medium text-[#FAF7F2] shadow-lg transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#1E1C1A] whitespace-nowrap"
      >
        <MessageCircle className="h-4 w-4 text-[#C8A96A]" />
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
