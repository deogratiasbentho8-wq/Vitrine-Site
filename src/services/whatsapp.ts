import type { OrderLineItem } from '../types/index.ts';

export function sanitizeWhatsAppNumber(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function hasConfiguredWhatsApp(raw: string): boolean {
  return sanitizeWhatsAppNumber(raw).length >= 8;
}

export function buildWhatsAppHref(rawNumber: string, text: string): string {
  const digits = sanitizeWhatsAppNumber(rawNumber);
  if (!digits) {
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildProductWhatsAppUrl(params: {
  whatsappNumber: string;
  companyName: string;
  productName: string;
  quantity: number;
  unitPrice: number | null;
  currency: string;
  selectedSize?: string;
  selectedColor?: string;
  customerName?: string;
  notes?: string;
}): string {
  const lines = [
    `Bonjour ${params.companyName},`,
    `Je souhaite obtenir des renseignements / commander cette création :`,
    `- Modèle : ${params.productName}`,
    `- Quantité : ${params.quantity}`,
  ];
  if (params.selectedSize) lines.push(`- Taille souhaitée : ${params.selectedSize}`);
  if (params.selectedColor) lines.push(`- Coloris : ${params.selectedColor}`);
  if (params.unitPrice !== null) {
    const total = params.quantity * params.unitPrice;
    lines.push(`- Tarif affiché : ${params.unitPrice.toLocaleString('fr-FR')} ${params.currency}`);
    lines.push(`- Total estimé : ${total.toLocaleString('fr-FR')} ${params.currency}`);
  } else {
    lines.push(`- Tarif : Sur devis`);
  }
  if (params.customerName?.trim()) lines.push(`- Nom : ${params.customerName.trim()}`);
  if (params.notes?.trim()) lines.push(`- Précisions : ${params.notes.trim()}`);
  return buildWhatsAppHref(params.whatsappNumber, lines.join('\n'));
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
  const total = params.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const lines = [
    `Bonjour ${params.companyName},`,
    `Voici ma commande depuis la boutique (${params.items.length} référence${params.items.length > 1 ? 's' : ''}) :`,
    ...params.items.map((item) => {
      const specs = [item.selectedSize, item.selectedColor].filter(Boolean).join(' · ');
      return `• ${item.productName}${specs ? ` (${specs})` : ''} × ${item.quantity} — ${(
        item.unitPrice * item.quantity
      ).toLocaleString('fr-FR')} ${params.currency}`;
    }),
    `Total estimé : ${total.toLocaleString('fr-FR')} ${params.currency}`,
  ];
  if (params.customerName?.trim()) lines.push(`Client : ${params.customerName.trim()}`);
  if (params.customerPhone?.trim()) lines.push(`Téléphone : ${params.customerPhone.trim()}`);
  if (params.deliveryAddress?.trim()) lines.push(`Adresse : ${params.deliveryAddress.trim()}`);
  if (params.notes?.trim()) lines.push(`Notes : ${params.notes.trim()}`);
  return buildWhatsAppHref(params.whatsappNumber, lines.join('\n'));
}

export function buildCustomCreationWhatsAppUrl(params: {
  whatsappNumber: string;
  companyName: string;
  referenceNumber: string;
  customerName: string;
  garmentCategory: string;
  eventType: string;
  desiredDate?: string;
  description: string;
}): string {
  const lines = [
    `Bonjour ${params.companyName},`,
    `Je viens de soumettre une demande de création sur mesure (${params.referenceNumber}) :`,
    `- Client : ${params.customerName}`,
    `- Catégorie : ${params.garmentCategory}`,
    `- Événement : ${params.eventType}`,
    ...(params.desiredDate ? [`- Date souhaitée : ${params.desiredDate}`] : []),
    `- Description : ${params.description}`,
  ];
  return buildWhatsAppHref(params.whatsappNumber, lines.join('\n'));
}

export function buildServiceInquiryWhatsAppUrl(params: {
  whatsappNumber: string;
  companyName: string;
  serviceTitle: string;
}): string {
  const lines = [
    `Bonjour ${params.companyName},`,
    `Je souhaite obtenir des renseignements concernant votre prestation : ${params.serviceTitle}.`,
  ];
  return buildWhatsAppHref(params.whatsappNumber, lines.join('\n'));
}

export function buildGeneralContactWhatsAppUrl(params: {
  whatsappNumber: string;
  companyName: string;
  message?: string;
}): string {
  const text =
    params.message?.trim() ||
    `Bonjour ${params.companyName}, je souhaite échanger avec l’atelier au sujet d’une création.`;
  return buildWhatsAppHref(params.whatsappNumber, text);
}
