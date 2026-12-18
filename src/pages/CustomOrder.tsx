import React, { useState } from 'react';
import { CheckCircle2, ImagePlus, MessageCircle, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import { buildCustomCreationWhatsAppUrl } from '../services/whatsapp.ts';

export function CustomOrder() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('categorie') || 'Femme';
  const initialModel = searchParams.get('modele') || '';

  const {
    data: { config },
    showToast,
  } = useStudio();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [garmentCategory, setGarmentCategory] = useState(initialCategory);
  const [eventType, setEventType] = useState('Cérémonie / Gala');
  const [measurements, setMeasurements] = useState('');
  const [desiredDate, setDesiredDate] = useState('');
  const [description, setDescription] = useState(
    initialModel ? `Modèle de référence souhaité : ${initialModel}\n` : ''
  );
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{
    referenceNumber: string;
    whatsappUrl: string;
  } | null>(null);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/webp', 'image/jpeg', 'image/png'].includes(file.type)) {
      setError('Format accepté : WebP, JPEG ou PNG uniquement.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('L’image de référence ne doit pas dépasser 5 Mo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferenceImageUrl(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customerName.trim() || !customerPhone.trim() || !description.trim()) {
      setError('Veuillez renseigner votre nom, votre téléphone et la description de votre demande.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await databaseService.createCustomCreationRequest({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        garmentCategory,
        eventType,
        measurements: measurements.trim() || undefined,
        description: description.trim(),
        desiredDate: desiredDate || undefined,
        referenceImageUrl: referenceImageUrl.trim() || undefined,
      });

      const waUrl = buildCustomCreationWhatsAppUrl({
        whatsappNumber: config.contact.whatsapp,
        companyName: config.companyName,
        referenceNumber: res.referenceNumber,
        customerName: customerName.trim(),
        garmentCategory,
        eventType,
        desiredDate: desiredDate || undefined,
        description: description.trim(),
      });

      setSubmittedRef({
        referenceNumber: res.referenceNumber,
        whatsappUrl: waUrl,
      });
      showToast(`Demande sur mesure ${res.referenceNumber} enregistrée.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi de la demande.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Commander une création sur mesure"
        description={`Commandez une création sur mesure auprès de ${config.companyName} : mensurations, choix des étoffes africaines et image d’inspiration.`}
        canonicalPath="/sur-mesure"
      />

      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Atelier Sur Mesure · {config.companyName}
            </p>
            <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-heading)] sm:text-5xl">
              Commander une création sur mesure
            </h1>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">
              Décrivez la tenue que vous imaginez, indiquez l’événement et joignez si vous le souhaitez une photographie d’inspiration.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-surface-alt-glass)] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {submittedRef ? (
            <div className="border border-emerald-500/35 bg-emerald-950/40 p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-base font-semibold text-emerald-300">
                <CheckCircle2 className="h-5 w-5" />
                <span>Demande sur mesure enregistrée · {submittedRef.referenceNumber}</span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]/85">
                Votre fiche de demande a été transmise à l’atelier {config.companyName}. Vous pouvez également ouvrir WhatsApp pour poursuivre l’échange directement avec le styliste.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={submittedRef.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 bg-[#128C7E] px-5 text-sm font-medium text-white hover:bg-[#0E7468]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Envoyer sur WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setDescription('');
                    setReferenceImageUrl('');
                  }}
                  className="inline-flex h-11 items-center border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-5 text-xs font-medium text-[var(--brand-heading)] cursor-pointer"
                >
                  Faire une nouvelle demande
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 sm:p-10 space-y-6"
            >
              {error && (
                <div className="border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                    Nom du client *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Votre nom complet"
                    className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                    Téléphone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+..."
                    className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                    Catégorie de vêtement *
                  </label>
                  <select
                    value={garmentCategory}
                    onChange={(e) => setGarmentCategory(e.target.value)}
                    className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                  >
                    <option value="Femme">Femme (Robe, Ensemble, Dentelle, Wax)</option>
                    <option value="Homme">Homme (Costume africain, Boubou, Chemise)</option>
                    <option value="Enfant">Enfant (Cérémonie, Traditionnel)</option>
                    <option value="Famille">Collection assortie Famille</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                    Type d’événement *
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                  >
                    <option value="Mariage / Dot">Mariage / Dot</option>
                    <option value="Cérémonie / Gala">Cérémonie / Gala</option>
                    <option value="Soirée privée">Soirée privée</option>
                    <option value="Tenue professionnelle / Ville">Tenue professionnelle / Ville</option>
                    <option value="Fête familiale">Fête familiale</option>
                    <option value="Autre">Autre événement</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                    Date souhaitée
                  </label>
                  <input
                    type="date"
                    value={desiredDate}
                    onChange={(e) => setDesiredDate(e.target.value)}
                    className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                  Taille ou mensurations (facultatif)
                </label>
                <input
                  type="text"
                  value={measurements}
                  onChange={(e) => setMeasurements(e.target.value)}
                  placeholder="Ex. Taille M / 40, ou tour de poitrine, taille, hanches, stature..."
                  className="h-11 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3.5 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] outline-none focus:border-[var(--brand-accent)]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--brand-ink)]">
                  Description de la demande *
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Précisez la coupe souhaitée, les tissus (kente, bogolan, wax, dentelle, bazin), les couleurs et les finitions..."
                  className="w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] p-3.5 text-sm text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] outline-none focus:border-[var(--brand-accent)]"
                />
              </div>

              <div className="space-y-3 border-t border-[var(--brand-border)] pt-5">
                <label className="block text-xs font-medium text-[var(--brand-ink)]">
                  Joindre une image de référence (facultatif)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex h-10 cursor-pointer items-center gap-2 border border-[var(--brand-border-strong)] bg-[var(--brand-input-bg)] px-4 text-xs font-medium text-[var(--brand-heading)] hover:border-[var(--brand-accent)]">
                    <ImagePlus className="h-4 w-4 text-[var(--brand-accent)]" />
                    <span>Choisir une photo depuis votre appareil</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="sr-only"
                    />
                  </label>
                  <span className="text-xs text-[var(--brand-muted)]">ou URL :</span>
                  <input
                    type="url"
                    value={referenceImageUrl.startsWith('data:') ? '' : referenceImageUrl}
                    onChange={(e) => setReferenceImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-10 flex-1 min-w-[200px] border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-xs text-[var(--brand-ink)] placeholder:text-[var(--brand-muted)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>

                {referenceImageUrl && (
                  <div className="relative inline-block border border-[var(--brand-border)] bg-[var(--brand-card-solid)] p-1.5">
                    <img
                      src={referenceImageUrl}
                      alt="Aperçu de référence"
                      className="h-28 w-28 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setReferenceImageUrl('')}
                      aria-label="Retirer l’image de référence"
                      className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center bg-[#0B0B0C] text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center bg-[var(--brand-btn-bg)] px-6 text-sm font-semibold text-[var(--brand-btn-text)] transition-colors hover:bg-[var(--brand-btn-hover)] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Enregistrement en cours...' : 'Envoyer ma demande sur mesure'}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
