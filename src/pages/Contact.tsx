import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';
import { WhatsAppButton } from '../components/WhatsAppButton.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import {
  buildGeneralContactWhatsAppUrl,
  parsePhoneNumbers,
  sanitizeWhatsAppNumber,
} from '../services/whatsapp.ts';

export function Contact() {
  const {
    data: { config },
    showToast,
  } = useStudio();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addressDisplay = [config.contact.address, config.contact.city, config.contact.country]
    .filter(Boolean)
    .join(', ');
  const phoneEntries = parsePhoneNumbers(config.contact.phone);
  const whatsappDigits = sanitizeWhatsAppNumber(config.contact.whatsapp);
  const whatsappDirectUrl = buildGeneralContactWhatsAppUrl({
    whatsappNumber: config.contact.whatsapp,
    companyName: config.companyName,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Veuillez compléter tous les champs obligatoires.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    setSubmitting(true);
    try {
      await databaseService.submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      showToast('Votre message a bien été transmis.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi du message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact"
        description={`Contactez ${config.companyName} : formulaire de contact, WhatsApp, adresse de l’atelier et réseaux sociaux.`}
        canonicalPath="/contact"
      />

      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Contact &amp; Atelier · {config.companyName}
            </p>
            <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-heading)] sm:text-5xl">
              Contacter la maison
            </h1>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">
              Pour toute demande d’information, collaboration, commande internationale ou question sur nos créations.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-surface-alt-glass)] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 sm:p-8 lg:col-span-7">
              <h2 className="font-display text-2xl font-semibold text-[var(--brand-heading)]">
                Envoyer un message
              </h2>

              {submitted ? (
                <div className="mt-6 border border-emerald-500/35 bg-emerald-950/40 p-6 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Message enregistré avec succès</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--brand-ink)]/85">
                    Votre message a été transmis et apparaît dans l’espace administrateur.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="inline-flex h-10 items-center bg-[var(--brand-btn-bg)] px-4 text-xs font-semibold text-[var(--brand-btn-text)] cursor-pointer"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {error && (
                    <div className="border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                        Nom complet *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                        Adresse e-mail *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                        Téléphone
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                        Objet *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] p-3.5 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 items-center bg-[var(--brand-btn-bg)] px-7 text-sm font-semibold text-[var(--brand-btn-text)] transition-colors hover:bg-[var(--brand-btn-hover)] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Envoi en cours...' : 'Envoyer le message'}
                  </button>
                </form>
              )}
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-heading)]">
                  Coordonnées de l’atelier
                </h2>

                <ul className="space-y-4 text-sm text-[var(--brand-ink)]">
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <div>
                      <div className="font-medium">Adresse de l’atelier</div>
                      <div className="text-[var(--brand-muted)]">
                        {addressDisplay || 'À renseigner depuis l’espace administrateur'}
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <div>
                      <div className="font-medium">Téléphone</div>
                      {phoneEntries.length > 0 ? (
                        <div className="flex flex-col gap-1">
                          {phoneEntries.map((entry) => (
                            <a
                              key={entry.href}
                              href={entry.href}
                              className="text-[var(--brand-muted)] hover:text-[var(--brand-accent)] tabular-nums"
                            >
                              {entry.display}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[var(--brand-muted)]">À configurer dans l’administration</span>
                      )}
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <div>
                      <div className="font-medium">E-mail</div>
                      {config.contact.email ? (
                        <a
                          href={`mailto:${config.contact.email}`}
                          className="text-[var(--brand-muted)] hover:text-[var(--brand-accent)]"
                        >
                          {config.contact.email}
                        </a>
                      ) : (
                        <span className="text-[var(--brand-muted)]">À configurer dans l’administration</span>
                      )}
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <div>
                      <div className="font-medium">Horaires</div>
                      <div className="text-[var(--brand-muted)]">{config.contact.hours}</div>
                    </div>
                  </li>
                </ul>

                <div className="border-t border-[var(--brand-border)] pt-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-medium uppercase tracking-wider text-[var(--brand-muted)]">
                    <span>WhatsApp direct</span>
                    {whatsappDigits && (
                      <a
                        href={whatsappDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-tabular normal-case text-[var(--brand-accent)] hover:underline"
                      >
                        +{whatsappDigits}
                      </a>
                    )}
                  </div>
                  <WhatsAppButton
                    label="Écrire directement sur WhatsApp"
                    className="w-full"
                  />
                </div>
              </div>

              <div className="border border-[var(--brand-border)] bg-[var(--brand-primary)]/90 p-6 text-[#FAF7F2] space-y-3">
                <div className="text-xs uppercase tracking-[0.14em] text-[#C8A96A]">
                  Réseaux sociaux officiels
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  {config.contact.socialLinks.instagram ? (
                    <a
                      href={config.contact.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-white/25 px-3.5 py-2 hover:border-[#C8A96A]"
                    >
                      Instagram
                    </a>
                  ) : (
                    <span className="border border-white/15 px-3.5 py-2 text-white/55">
                      Instagram (à configurer)
                    </span>
                  )}
                  {config.contact.socialLinks.facebook ? (
                    <a
                      href={config.contact.socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-white/25 px-3.5 py-2 hover:border-[#C8A96A]"
                    >
                      Facebook
                    </a>
                  ) : (
                    <span className="border border-white/15 px-3.5 py-2 text-white/55">
                      Facebook (à configurer)
                    </span>
                  )}
                  {config.contact.socialLinks.tiktok ? (
                    <a
                      href={config.contact.socialLinks.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-white/25 px-3.5 py-2 hover:border-[#C8A96A]"
                    >
                      TikTok
                    </a>
                  ) : (
                    <span className="border border-white/15 px-3.5 py-2 text-white/55">
                      TikTok (à configurer)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
