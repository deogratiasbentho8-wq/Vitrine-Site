import React from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';
import { buildGeneralContactWhatsAppUrl } from '../services/whatsapp.ts';

export function Footer() {
  const {
    data: { config },
  } = useStudio();

  const whatsappUrl = buildGeneralContactWhatsAppUrl({
    whatsappNumber: config.contact.whatsapp,
    companyName: config.companyName,
  });

  return (
    <footer className="border-t border-black/8 bg-[var(--brand-primary)] text-[#FAF8F4]">
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="font-display text-3xl font-semibold tracking-tight text-white">
              {config.companyName}
            </Link>
            <p className="text-sm leading-relaxed text-white/75 max-w-sm">
              {config.slogan} — {config.sector}
            </p>
            <p className="text-xs leading-relaxed text-white/60 max-w-sm">
              Plateforme vitrine, portfolio et boutique de démonstration propulsée par Premium Web Studio.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="hover:text-white transition-colors">
                  À propos
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-white transition-colors">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link to="/boutique" className="hover:text-white transition-colors">
                  Boutique
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
              Coordonnées
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                <span>
                  {config.contact.address}, {config.contact.city}, {config.contact.country}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                <a href={`tel:${config.contact.phone}`} className="hover:text-white transition-colors">
                  {config.contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                <a href={`mailto:${config.contact.email}`} className="hover:text-white transition-colors">
                  {config.contact.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
              Échange direct &amp; Gestion
            </h3>
            <div className="flex flex-col gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-between border border-white/20 px-4 text-sm font-medium text-white transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] whitespace-nowrap"
              >
                <span>Écrire sur WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                to="/contact"
                className="inline-flex h-10 items-center justify-between border border-white/20 px-4 text-sm font-medium text-white transition-colors hover:border-white/50 whitespace-nowrap"
              >
                <span>Formulaire de contact</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/admin"
                className="inline-flex h-10 items-center justify-between bg-white/8 px-4 text-sm font-medium text-white/90 transition-colors hover:bg-white/14 whitespace-nowrap"
              >
                <span>Espace administrateur</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/12 pt-8 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {config.companyName}. Modèle réutilisable · Édition {config.templateTier}.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {config.contact.socialLinks.instagram && (
              <a
                href={config.contact.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram
              </a>
            )}
            {config.contact.socialLinks.linkedin && (
              <a
                href={config.contact.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
            )}
            {config.contact.socialLinks.pinterest && (
              <a
                href={config.contact.socialLinks.pinterest}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Pinterest
              </a>
            )}
            <Link to="/sitemap.xml" className="hover:text-white transition-colors">
              Plan du site
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
