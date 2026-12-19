import React, { useEffect, useState } from 'react';
import { Download, ImagePlus, RotateCcw } from 'lucide-react';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import type { SiteConfig } from '../types/index.ts';

interface AdminSettingsProps {
  token: string;
  config: SiteConfig;
  onChanged: () => Promise<void>;
}

export function AdminSettings({ token, config, onChanged }: AdminSettingsProps) {
  const { showToast } = useStudio();
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const isValidMediaFile = (file: File) => {
    const allowed = ['image/webp', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type)) {
      showToast('Format accepté : WebP, JPEG ou PNG uniquement.', 'error');
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('L’image ne doit pas dépasser 5 Mo.', 'error');
      return false;
    }
    return true;
  };

  const handleImageFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'heroImageUrl' | 'aboutImageUrl' | 'stylistPhotoUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file || !isValidMediaFile(file)) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, [field]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCollectionImageFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    slug: 'homme' | 'femme' | 'enfant'
  ) => {
    const file = e.target.files?.[0];
    if (!file || !isValidMediaFile(file)) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({
          ...prev,
          collectionsOverview: prev.collectionsOverview.map((col) =>
            col.slug === slug ? { ...col, imageUrl: reader.result as string } : col
          ),
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await databaseService.updateSiteConfig(token, draft);
      await onChanged();
      showToast('Identité, textes et coordonnées BOB COUTURE enregistrés.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bob-couture-config.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Configuration exportée en JSON.');
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Identité de la maison, Textes &amp; Coordonnées
          </h2>
          <p className="text-xs text-slate-500">
            Modifiez librement le nom du créateur, les textes de la maison, les photographies, l’adresse de l’atelier, WhatsApp et les réseaux sociaux.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-10 items-center gap-2 border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:border-slate-400 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exporter JSON</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center bg-[#0B0B0C] px-5 text-xs font-medium text-[#FAF7F2] hover:bg-[#1E1C1A] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Application...' : 'Enregistrer et publier'}
          </button>
        </div>
      </div>

      {/* Identité & Hero */}
      <div className="border border-slate-200 bg-white p-6 space-y-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Identité &amp; Page d’accueil
        </h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Nom de la maison *
            </label>
            <input
              type="text"
              required
              value={draft.companyName}
              onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Nom du créateur / styliste (facultatif)
            </label>
            <input
              type="text"
              value={draft.founderName}
              onChange={(e) => setDraft({ ...draft, founderName: e.target.value })}
              placeholder="À renseigner si souhaité"
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Slogan</label>
            <input
              type="text"
              value={draft.slogan}
              onChange={(e) => setDraft({ ...draft, slogan: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Titre principal (Hero)
            </label>
            <input
              type="text"
              value={draft.heroTitle}
              onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Sous-titre éditorial (Kicker)
            </label>
            <input
              type="text"
              value={draft.heroKicker}
              onChange={(e) => setDraft({ ...draft, heroKicker: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Texte de présentation (Hero)
          </label>
          <textarea
            rows={2}
            value={draft.heroDescription}
            onChange={(e) => setDraft({ ...draft, heroDescription: e.target.value })}
            className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Logo</label>
            <div className="flex items-center gap-2">
              <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700">
                <ImagePlus className="h-3.5 w-3.5 text-[#C8A96A]" />
                <span>Importer</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFile(e, 'logoUrl')}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={draft.logoUrl.startsWith('data:') ? '' : draft.logoUrl}
                onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                placeholder="/logo.svg"
                className="h-10 flex-1 border border-slate-200 px-2.5 text-xs outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Couverture Hero
            </label>
            <div className="flex items-center gap-2">
              <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700">
                <ImagePlus className="h-3.5 w-3.5 text-[#C8A96A]" />
                <span>Importer</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFile(e, 'heroImageUrl')}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={draft.heroImageUrl.startsWith('data:') ? '' : draft.heroImageUrl}
                onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })}
                className="h-10 flex-1 border border-slate-200 px-2.5 text-xs outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Photo Atelier (À propos)
            </label>
            <div className="flex items-center gap-2">
              <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700">
                <ImagePlus className="h-3.5 w-3.5 text-[#C8A96A]" />
                <span>Importer</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFile(e, 'aboutImageUrl')}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={draft.aboutImageUrl.startsWith('data:') ? '' : draft.aboutImageUrl}
                onChange={(e) => setDraft({ ...draft, aboutImageUrl: e.target.value })}
                className="h-10 flex-1 border border-slate-200 px-2.5 text-xs outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Portrait du Styliste (À propos)
            </label>
            <div className="flex items-center gap-2">
              <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700">
                <ImagePlus className="h-3.5 w-3.5 text-[#C8A96A]" />
                <span>Importer</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFile(e, 'stylistPhotoUrl')}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={(draft.stylistPhotoUrl || '').startsWith('data:') ? '' : draft.stylistPhotoUrl || ''}
                onChange={(e) => setDraft({ ...draft, stylistPhotoUrl: e.target.value })}
                placeholder="URL ou import fichier"
                className="h-10 flex-1 border border-slate-200 px-2.5 text-xs outline-none focus:border-[#0B0B0C]"
              />
              {draft.stylistPhotoUrl && (
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, stylistPhotoUrl: '' })}
                  className="h-10 border border-slate-200 px-2.5 text-xs text-red-700 hover:border-red-300 cursor-pointer"
                >
                  Retirer
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Photographies des 3 grandes collections */}
        <div className="border-t border-slate-100 pt-4 space-y-3">
          <div className="text-xs font-semibold text-slate-800">
            Photographies des collections (Homme, Femme, Enfant)
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {draft.collectionsOverview.map((col) => (
              <div key={col.slug} className="border border-slate-100 bg-slate-50/70 p-3 space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src={col.imageUrl}
                    alt={col.title}
                    className="h-12 w-10 shrink-0 border border-slate-200 object-cover object-top"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900">{col.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">{col.subtitle}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700">
                    <ImagePlus className="h-3.5 w-3.5 text-[#C8A96A]" />
                    <span>Remplacer</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleCollectionImageFile(e, col.slug)}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    value={col.imageUrl.startsWith('data:') ? '' : col.imageUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        collectionsOverview: prev.collectionsOverview.map((item) =>
                          item.slug === col.slug ? { ...item, imageUrl: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="URL / chemin"
                    className="h-9 flex-1 border border-slate-200 bg-white px-2 text-xs outline-none focus:border-[#0B0B0C]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Textes La Maison & À propos */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Contenus éditoriaux — La Maison &amp; À Propos
        </h3>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Titre présentation sur l’accueil
          </label>
          <input
            type="text"
            value={draft.houseIntroTitle}
            onChange={(e) => setDraft({ ...draft, houseIntroTitle: e.target.value })}
            className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Texte présentation sur l’accueil
          </label>
          <textarea
            rows={2}
            value={draft.houseIntroText}
            onChange={(e) => setDraft({ ...draft, houseIntroText: e.target.value })}
            className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Histoire &amp; parcours de la maison (page À propos)
          </label>
          <textarea
            rows={3}
            value={draft.aboutHistory}
            onChange={(e) => setDraft({ ...draft, aboutHistory: e.target.value })}
            className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Vision</label>
            <textarea
              rows={2}
              value={draft.aboutVision}
              onChange={(e) => setDraft({ ...draft, aboutVision: e.target.value })}
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Approche créative
            </label>
            <textarea
              rows={2}
              value={draft.aboutApproach}
              onChange={(e) => setDraft({ ...draft, aboutApproach: e.target.value })}
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Savoir-faire artisanal
            </label>
            <textarea
              rows={2}
              value={draft.aboutCraftsmanship}
              onChange={(e) => setDraft({ ...draft, aboutCraftsmanship: e.target.value })}
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Engagement mode africaine
            </label>
            <textarea
              rows={2}
              value={draft.aboutAfricanCommitment}
              onChange={(e) => setDraft({ ...draft, aboutAfricanCommitment: e.target.value })}
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
        </div>
      </div>

      {/* Couleurs & Typographies */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Palette de couleurs &amp; Typographie
        </h3>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { key: 'primaryColor', label: 'Noir profond' },
            { key: 'secondaryColor', label: 'Ébène secondaire' },
            { key: 'accentColor', label: 'Or champagne' },
            { key: 'surfaceColor', label: 'Blanc ivoire' },
            { key: 'surfaceAltColor', label: 'Beige sable' },
          ].map(({ key, label }) => {
            const val = draft.theme[key as keyof typeof draft.theme];
            return (
              <div key={key}>
                <label className="mb-1 block text-xs font-medium text-slate-700">{label}</label>
                <div className="flex items-center gap-2 border border-slate-200 px-2 py-1.5">
                  <input
                    type="color"
                    value={val}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        theme: { ...draft.theme, [key]: e.target.value },
                      })
                    }
                    className="h-7 w-8 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="font-mono-tabular text-xs text-slate-600">{val}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Police des titres
            </label>
            <select
              value={draft.theme.displayFont}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  theme: { ...draft.theme, displayFont: e.target.value },
                })
              }
              className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B0B0C]"
            >
              <option value="Cormorant Garamond">Cormorant Garamond (Éditorial Luxe)</option>
              <option value="Playfair Display">Playfair Display (Classique Raffiné)</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans (Contemporain)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Police du corps de texte
            </label>
            <select
              value={draft.theme.bodyFont}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  theme: { ...draft.theme, bodyFont: e.target.value },
                })
              }
              className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B0B0C]"
            >
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="DM Sans">DM Sans</option>
            </select>
          </div>
        </div>
      </div>

      {/* Coordonnées, Atelier, WhatsApp & Réseaux sociaux */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Coordonnées de l’atelier, WhatsApp &amp; Réseaux sociaux
        </h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">E-mail</label>
            <input
              type="email"
              value={draft.contact.email}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, email: e.target.value },
                })
              }
              placeholder="joachimbentho56@gmail.com"
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Téléphone(s) (séparés par /)
            </label>
            <input
              type="text"
              value={draft.contact.phone}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, phone: e.target.value },
                })
              }
              placeholder="01 97 09 49 62 / 01 94 27 28 51"
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              WhatsApp (indicatif + numéro sans +)
            </label>
            <input
              type="text"
              value={draft.contact.whatsapp}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, whatsapp: e.target.value },
                })
              }
              placeholder="Ex. 2290197094962"
              className="h-10 w-full border border-slate-200 px-3 text-sm font-mono-tabular outline-none focus:border-[#0B0B0C]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Adresse de l’atelier / maison
            </label>
            <input
              type="text"
              value={draft.contact.address}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, address: e.target.value },
                })
              }
              placeholder="Adresse de la maison de couture"
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Ville</label>
            <input
              type="text"
              value={draft.contact.city}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, city: e.target.value },
                })
              }
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Pays</label>
            <input
              type="text"
              value={draft.contact.country}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, country: e.target.value },
                })
              }
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Horaires d’accueil
          </label>
          <input
            type="text"
            value={draft.contact.hours}
            onChange={(e) =>
              setDraft({
                ...draft,
                contact: { ...draft.contact, hours: e.target.value },
              })
            }
            className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Instagram (URL)</label>
            <input
              type="url"
              value={draft.contact.socialLinks.instagram || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: {
                    ...draft.contact,
                    socialLinks: { ...draft.contact.socialLinks, instagram: e.target.value },
                  },
                })
              }
              placeholder="https://instagram.com/..."
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Facebook (URL)</label>
            <input
              type="url"
              value={draft.contact.socialLinks.facebook || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: {
                    ...draft.contact,
                    socialLinks: { ...draft.contact.socialLinks, facebook: e.target.value },
                  },
                })
              }
              placeholder="https://facebook.com/..."
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B0B0C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">TikTok (URL)</label>
            <input
              type="url"
              value={draft.contact.socialLinks.tiktok || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: {
                    ...draft.contact,
                    socialLinks: { ...draft.contact.socialLinks, tiktok: e.target.value },
                  },
                })
              }
              placeholder="https://tiktok.com/@..."
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B0B0C]"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white p-5">
        <button
          type="button"
          onClick={async () => {
            await databaseService.resetDemoData(token);
            await onChanged();
            showToast('Données de démonstration BOB COUTURE restaurées.');
          }}
          className="inline-flex h-9 items-center gap-2 border border-slate-200 px-3.5 text-xs font-medium text-slate-700 hover:border-red-300 hover:text-red-700 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Réinitialiser le modèle BOB COUTURE</span>
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center bg-[#0B0B0C] px-6 text-xs font-medium text-[#FAF7F2] hover:bg-[#1E1C1A] disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Enregistrement...' : 'Enregistrer la configuration'}
        </button>
      </div>
    </form>
  );
}
