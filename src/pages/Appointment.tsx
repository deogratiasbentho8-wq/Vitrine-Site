import React, { useState } from 'react';
import { Calendar, CheckCircle2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.tsx';
import { WhatsAppButton } from '../components/WhatsAppButton.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';

export function Appointment() {
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || 'Confection sur mesure';

  const {
    data: { config, services },
    showToast,
  } = useStudio();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [serviceType, setServiceType] = useState(initialService);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customerName.trim() || !customerPhone.trim() || !preferredDate) {
      setError('Veuillez renseigner votre nom, téléphone et la date souhaitée.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await databaseService.createAppointmentRequest({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        preferredDate,
        serviceType,
        notes: notes.trim() || undefined,
      });
      setConfirmedRef(res.referenceNumber);
      setCustomerName('');
      setCustomerPhone('');
      setPreferredDate('');
      setNotes('');
      showToast(`Rendez-vous ${res.referenceNumber} enregistré.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Prendre rendez-vous"
        description={`Planifiez un rendez-vous privé avec le styliste de ${config.companyName}.`}
        canonicalPath="/rendez-vous"
      />

      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Rendez-vous Privé · {config.companyName}
            </p>
            <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-heading)] sm:text-5xl">
              Prendre rendez-vous avec le styliste
            </h1>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">
              Essayage, prise de mesures, sélection de tissus ou conception d’une tenue de mariage : choisissez votre créneau souhaité.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-surface-alt-glass)] py-16">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            {confirmedRef ? (
              <div className="border border-emerald-500/35 bg-emerald-950/40 p-8 space-y-4">
                <div className="flex items-center gap-2 text-base font-semibold text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Demande de rendez-vous enregistrée · {confirmedRef}</span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--brand-ink)]/85">
                  Votre demande a été enregistrée dans notre agenda administrateur. L’atelier vous confirmera l’horaire exact par téléphone ou WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmedRef(null)}
                  className="inline-flex h-10 items-center bg-[var(--brand-btn-bg)] px-4 text-xs font-semibold text-[var(--brand-btn-text)] cursor-pointer"
                >
                  Planifier un autre rendez-vous
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 sm:p-8 space-y-5"
              >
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
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                      Date souhaitée *
                    </label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                      Type de prestation *
                    </label>
                    <select
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="Autre demande">Autre demande</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                    Message complémentaire
                  </label>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Précisez vos disponibilités horaires, le nombre de tenues ou l’événement prévu..."
                    className="w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] p-3.5 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 items-center gap-2 bg-[var(--brand-btn-bg)] px-6 text-sm font-semibold text-[var(--brand-btn-text)] hover:bg-[var(--brand-btn-hover)] disabled:opacity-60 cursor-pointer"
                >
                  <Calendar className="h-4 w-4" />
                  <span>{submitting ? 'Enregistrement...' : 'Demander ce rendez-vous'}</span>
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[var(--brand-heading)]">
                Déroulement d’un rendez-vous
              </h2>
              <ol className="space-y-3 text-sm text-[var(--brand-muted)]">
                <li>01. Échange sur l’événement, la silhouette et les inspirations.</li>
                <li>02. Découverte des étoffes (kente, bogolan, wax, dentelle, soie).</li>
                <li>03. Prise de mesures et validation du calendrier d’essayages.</li>
              </ol>
              <div className="border-t border-[var(--brand-border)] pt-4">
                <p className="mb-3 text-xs text-[var(--brand-muted)]">
                  Besoin d’une confirmation rapide de disponibilité ?
                </p>
                <WhatsAppButton label="Écrire sur WhatsApp" className="w-full" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
