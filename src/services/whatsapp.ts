import type { OrderLineItem } from '../types/index.ts';

export function sanitizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits || '33186954210';
}

export function buildProductWhatsAppUrl(params: {
  whatsappNumber: string;
  companyName: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  customerName?: string;
  notes?: string;
}): string {
  const phone = sanitizeWhatsAppNumber(params.whatsappNumber);
  const total = params.quantity * params.unitPrice;
  const lines = [
    `Bonjour ${params.companyName},`,
    `Je souhaite passer commande depuis votre boutique :`,
    `- Produit : ${params.productName}`,
    `- Quantité : ${params.quantity}`,
    `- Prix unitaire affiché : ${params.unitPrice.toLocaleString('fr-FR')} ${params.currency}`,
    `- Total estimé : ${total.toLocaleString('fr-FR')} ${params.currency}`,
  ];
  if (params.customerName?.trim()) {
    lines.push(`- Nom du client : ${params.customerName.trim()}`);
  }
  if (params.notes?.trim()) {
    lines.push(`- Précisions : ${params.notes.trim()}`);
  }
  lines.push(`Merci de me confirmer la disponibilité et les modalités de livraison.`);
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildCartWhatsAppUrl(params: {
  whatsappNumber: string;
  companyName: string;
  items: OrderLineItem[];
  currency: string;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  notes?: string;
}): string {
  const phone = sanitizeWhatsAppNumber(params.whatsappNumber);
  const total = params.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const lines = [
    `Bonjour ${params.companyName},`,
    `Voici ma demande de commande (${params.items.length} référence${params.items.length > 1 ? 's' : ''}) :`,
    ...params.items.map(
      (item) =>
        `• ${item.productName} × ${item.quantity} — ${(item.unitPrice * item.quantity).toLocaleString('fr-FR')} ${params.currency}`
    ),
    `Total estimé : ${total.toLocaleString('fr-FR')} ${params.currency}`,
  ];
  if (params.customerName?.trim()) lines.push(`Client : ${params.customerName.trim()}`);
  if (params.customerPhone?.trim()) lines.push(`Téléphone : ${params.customerPhone.trim()}`);
  if (params.deliveryAddress?.trim()) lines.push(`Adresse : ${params.deliveryAddress.trim()}`);
  if (params.notes?.trim()) lines.push(`Notes : ${params.notes.trim()}`);
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildServiceQuoteWhatsAppUrl(params: {
  whatsappNumber: string;
  companyName: string;
  serviceTitle: string;
  priceLabel?: string;
  customerName?: string;
}): string {
  const phone = sanitizeWhatsAppNumber(params.whatsappNumber);
  const lines = [
    `Bonjour ${params.companyName},`,
    `Je souhaite demander un devis pour la prestation suivante :`,
    `- Prestation : ${params.serviceTitle}`,
    ...(params.priceLabel ? [`- Tarif indicatif affiché : ${params.priceLabel}`] : []),
    ...(params.customerName?.trim() ? [`- Nom : ${params.customerName.trim()}`] : []),
    `Merci de me recontacter afin d'échanger sur mon projet.`,
  ];
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralContactWhatsAppUrl(params: {
  whatsappNumber: string;
  companyName: string;
  message?: string;
}): string {
  const phone = sanitizeWhatsAppNumber(params.whatsappNumber);
  const text =
    params.message?.trim() ||
    `Bonjour ${params.companyName}, je souhaite échanger avec votre équipe au sujet d'un projet.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
