import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.tsx';
import { WhatsAppButton } from '../components/WhatsAppButton.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';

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
        description={`Contactez ${config.companyName} par formulaire, téléphone, e-mail ou WhatsApp.`}
        canonicalPath="/contact"
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
              Contact &amp; Rendez-vous
            </p>
            <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-primary)] sm:text-5xl">
              Échanger avec notre équipe
            </h1>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">
              Demande de devis, prise de rendez-vous au studio ou renseignement sur une pièce du catalogue : nous répondons sous un jour ouvré.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Formulaire */}
            <div className="lg:col-span-7 border border-black/10 bg-[var(--brand-surface)] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                Envoyer un message
              </h2>

              {submitted ? (
                <div className="mt-6 border border-emerald-700/25 bg-emerald-50 p-6 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Message enregistré avec succès</span>
                  </div>
                  <p className="text-sm leading-relaxed text-emerald-950/80">
                    Votre demande a été enregistrée et est désormais consultable dans le tableau de bord administrateur.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="inline-flex h-10 items-center bg-[var(--brand-primary)] px-4 text-xs font-medium text-white cursor-pointer"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {error && (
                    <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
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
                        placeholder="Votre nom"
                        className="h-11 w-full border border-black/15 bg-white px-3.5 text-sm outline-none focus:border-[var(--brand-primary)]"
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
                        placeholder="nom@entreprise.fr"
                        className="h-11 w-full border border-black/15 bg-white px-3.5 text-sm outline-none focus:border-[var(--brand-primary)]"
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
                        placeholder="+33 6 00 00 00 00"
                        className="h-11 w-full border border-black/15 bg-white px-3.5 text-sm outline-none focus:border-[var(--brand-primary)]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                        Objet de la demande *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Ex. Rénovation appartement / Devis mobilier"
                        className="h-11 w-full border border-black/15 bg-white px-3.5 text-sm outline-none focus:border-[var(--brand-primary)]"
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
                      placeholder="Décrivez votre projet, vos délais souhaités ou les références qui vous intéressent..."
                      className="w-full border border-black/15 bg-white p-3.5 text-sm outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 items-center bg-[var(--brand-primary)] px-7 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-secondary)] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Envoi en cours...' : 'Envoyer le message'}
                  </button>
                </form>
              )}
            </div>

            {/* Coordonnées & WhatsApp */}
            <div className="lg:col-span-5 space-y-6">
              <div className="border border-black/10 bg-[var(--brand-surface)] p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                  Coordonnées du studio
                </h2>

                <ul className="space-y-4 text-sm text-[var(--brand-ink)]">
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <div>
                      <div className="font-medium">Adresse</div>
                      <div className="text-[var(--brand-muted)]">
                        {config.contact.address}, {config.contact.city}, {config.contact.country}
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <div>
                      <div className="font-medium">Téléphone</div>
                      <a
                        href={`tel:${config.contact.phone}`}
                        className="text-[var(--brand-muted)] hover:text-[var(--brand-primary)]"
                      >
                        {config.contact.phone}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <div>
                      <div className="font-medium">E-mail</div>
                      <a
                        href={`mailto:${config.contact.email}`}
                        className="text-[var(--brand-muted)] hover:text-[var(--brand-primary)]"
                      >
                        {config.contact.email}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                    <div>
                      <div className="font-medium">Horaires d’accueil</div>
                      <div className="text-[var(--brand-muted)]">{config.contact.hours}</div>
                    </div>
                  </li>
                </ul>

                <div className="border-t border-black/10 pt-5 space-y-3">
                  <div className="text-xs font-medium uppercase tracking-wider text-[var(--brand-muted)]">
                    Messagerie instantanée
                  </div>
                  <WhatsAppButton label="Ouvrir une conversation WhatsApp" className="w-full" />
                </div>
              </div>

              <div className="border border-black/10 bg-[var(--brand-primary)] p-6 text-white space-y-2">
                <div className="text-xs uppercase tracking-[0.14em] text-[var(--brand-accent)]">
                  Localisation
                </div>
                <div className="font-display text-2xl font-semibold">
                  {config.contact.city} · {config.contact.country}
                </div>
                <p className="text-xs leading-relaxed text-white/75">
                  {config.contact.address}. Accueil au showroom sur rendez-vous préalable pour découvrir les échantillons de matières.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
