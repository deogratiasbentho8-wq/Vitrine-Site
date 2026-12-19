import React from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';
import { buildGeneralContactWhatsAppUrl, parsePhoneNumbers } from '../services/whatsapp.ts';

export function Footer() {
  const {
    data: { config },
  } = useStudio();

  const whatsappUrl = buildGeneralContactWhatsAppUrl({
    whatsappNumber: config.contact.whatsapp,
    companyName: config.companyName,
  });

  const addressDisplay = [config.contact.address, config.contact.city, config.contact.country]
    .filter(Boolean)
    .join(', ');
  const phoneEntries = parsePhoneNumbers(config.contact.phone);

  return (
    <footer className="border-t border-[var(--brand-border)] bg-[var(--brand-primary)]/95 text-[#FAF7F2]">
      <div className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-3 font-display text-3xl font-semibold tracking-[0.06em] text-white"
            >
              {config.logoUrl && (
                <img
                  src={config.logoUrl}
                  alt={`Logo ${config.companyName}`}
                  className="h-11 w-11 rounded-full border border-[#C8A96A]/70 bg-[#FAF7F2] object-cover shrink-0"
                />
              )}
              <span>{config.companyName}</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#C8A96A]">{config.slogan}</p>
            <p className="max-w-sm text-xs leading-relaxed text-white/70">
              {config.description}
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-[#C8A96A]">
              Maison &amp; Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/collections/homme" className="hover:text-white transition-colors">
                  Collection Homme
                </Link>
              </li>
              <li>
                <Link to="/collections/femme" className="hover:text-white transition-colors">
                  Collection Femme
                </Link>
              </li>
              <li>
                <Link to="/collections/enfant" className="hover:text-white transition-colors">
                  Collection Enfant
                </Link>
              </li>
              <li>
                <Link to="/boutique" className="hover:text-white transition-colors">
                  Boutique
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-white transition-colors">
                  Galerie &amp; Portfolio
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-[#C8A96A]">
              Atelier &amp; Contact
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96A]" />
                <span>
                  {addressDisplay || 'Adresse de l’atelier à renseigner dans l’administration'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A96A]" />
                {phoneEntries.length > 0 ? (
                  <div className="flex flex-col gap-1">
                    {phoneEntries.map((entry) => (
                      <a
                        key={entry.href}
                        href={entry.href}
                        className="hover:text-white transition-colors tabular-nums"
                      >
                        {entry.display}
                      </a>
                    ))}
                  </div>
                ) : (
                  <span className="text-white/60">Téléphone à configurer</span>
                )}
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C8A96A]" />
                {config.contact.email ? (
                  <a href={`mailto:${config.contact.email}`} className="hover:text-white transition-colors">
                    {config.contact.email}
                  </a>
                ) : (
                  <span className="text-white/60">E-mail à configurer</span>
                )}
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-[#C8A96A]">
              Services &amp; Gestion
            </h3>
            <div className="flex flex-col gap-2.5">
              <Link
                to="/sur-mesure"
                className="inline-flex h-10 items-center justify-between border border-white/20 px-4 text-xs font-medium text-white transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] whitespace-nowrap"
              >
                <span>Commander sur mesure</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                to="/rendez-vous"
                className="inline-flex h-10 items-center justify-between border border-white/20 px-4 text-xs font-medium text-white transition-colors hover:border-[#C8A96A] hover:text-[#C8A96A] whitespace-nowrap"
              >
                <span>Prendre rendez-vous</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-between border border-white/20 px-4 text-xs font-medium text-white transition-colors hover:border-[#C8A96A] whitespace-nowrap"
              >
                <span>Contacter sur WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                to="/admin"
                className="inline-flex h-10 items-center justify-between bg-white/8 px-4 text-xs font-medium text-white/90 transition-colors hover:bg-white/15 whitespace-nowrap"
              >
                <span>Espace Administrateur</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/12 pt-8 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {config.companyName} · {config.slogan}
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
            {config.contact.socialLinks.facebook && (
              <a
                href={config.contact.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Facebook
              </a>
            )}
            {config.contact.socialLinks.tiktok && (
              <a
                href={config.contact.socialLinks.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                TikTok
              </a>
            )}
            <Link to="/a-propos" className="hover:text-white transition-colors">
              À propos
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
