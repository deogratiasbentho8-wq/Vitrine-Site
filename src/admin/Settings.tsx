import React, { useState } from 'react';
import { Download, Palette, RotateCcw } from 'lucide-react';
import { CLIENT_PRESETS } from '../config/siteConfig.ts';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import type { SiteConfig, TemplateTier } from '../types/index.ts';

interface AdminSettingsProps {
  token: string;
  config: SiteConfig;
  onChanged: () => Promise<void>;
}

export function AdminSettings({ token, config, onChanged }: AdminSettingsProps) {
  const { showToast } = useStudio();
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [saving, setSaving] = useState(false);

  const applyPreset = (presetId: string) => {
    const preset = CLIENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setDraft((prev) => ({
      ...prev,
      ...preset.configPatch,
      theme: {
        ...prev.theme,
        ...(preset.configPatch.theme || {}),
      },
    }));
    showToast(`Modèle « ${preset.label} » chargé dans le formulaire. Enregistrez pour appliquer.`);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await databaseService.updateSiteConfig(token, draft);
      await onChanged();
      showToast('Identité et configuration du site enregistrées.');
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
    a.download = `siteConfig-${draft.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Configuration exportée en JSON.');
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Personnalisation multi-client &amp; Identité
          </h2>
          <p className="text-xs text-slate-500">
            Adaptez l’intégralité du site (logo, couleurs, typographie, coordonnées, WhatsApp) pour chaque client.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-10 items-center gap-2 border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:border-slate-400 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exporter siteConfig.json</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center bg-[#0B172A] px-5 text-xs font-medium text-white hover:bg-[#15253F] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {saving ? 'Application...' : 'Enregistrer et publier'}
          </button>
        </div>
      </div>

      {/* Sélecteur rapide de modèle sectoriel */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Palette className="h-4 w-4 text-[#C6A25A]" />
          <span>Préréglages client (Démonstration multi-secteurs)</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CLIENT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-colors hover:border-[#0B172A] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 border border-black/10"
                  style={{ backgroundColor: preset.configPatch.theme?.primaryColor || '#0B172A' }}
                />
                <span className="text-xs font-semibold text-slate-900 truncate">{preset.label}</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{preset.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Identité & Offre */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Identité de l’entreprise</h3>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Nom de l’entreprise *
            </label>
            <input
              type="text"
              required
              value={draft.companyName}
              onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Secteur</label>
            <input
              type="text"
              value={draft.sector}
              onChange={(e) => setDraft({ ...draft, sector: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Formule du modèle</label>
            <select
              value={draft.templateTier}
              onChange={(e) =>
                setDraft({ ...draft, templateTier: e.target.value as TemplateTier })
              }
              className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B172A]"
            >
              <option value="Starter">Starter (Vitrine)</option>
              <option value="Business">Business (Vitrine + Portfolio)</option>
              <option value="Premium">Premium (3-en-1 + Boutique)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Slogan</label>
            <input
              type="text"
              value={draft.slogan}
              onChange={(e) => setDraft({ ...draft, slogan: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Chemin du logo</label>
            <input
              type="text"
              value={draft.logoUrl}
              onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Titre principal (Hero)
          </label>
          <input
            type="text"
            value={draft.heroTitle}
            onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
            className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Description d’introduction (Hero)
          </label>
          <textarea
            rows={2}
            value={draft.heroDescription}
            onChange={(e) => setDraft({ ...draft, heroDescription: e.target.value })}
            className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B172A]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Image Hero (URL ou chemin local)
            </label>
            <input
              type="text"
              value={draft.heroImageUrl}
              onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Image À propos (URL ou chemin local)
            </label>
            <input
              type="text"
              value={draft.aboutImageUrl}
              onChange={(e) => setDraft({ ...draft, aboutImageUrl: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
            />
          </div>
        </div>
      </div>

      {/* Couleurs & Typographies */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Palette de couleurs &amp; Typographie</h3>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { key: 'primaryColor', label: 'Couleur principale' },
            { key: 'secondaryColor', label: 'Couleur secondaire' },
            { key: 'accentColor', label: 'Doré / Accent' },
            { key: 'surfaceColor', label: 'Fond principal' },
            { key: 'surfaceAltColor', label: 'Fond secondaire' },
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
              className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B172A]"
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
              className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B172A]"
            >
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="DM Sans">DM Sans</option>
            </select>
          </div>
        </div>
      </div>

      {/* Coordonnées, WhatsApp & Réseaux sociaux */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Coordonnées, WhatsApp &amp; Réseaux sociaux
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
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Téléphone</label>
            <input
              type="text"
              value={draft.contact.phone}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, phone: e.target.value },
                })
              }
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Numéro WhatsApp (format international sans +)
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
              placeholder="33612345678"
              className="h-10 w-full border border-slate-200 px-3 text-sm font-mono-tabular outline-none focus:border-[#0B172A]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Adresse</label>
            <input
              type="text"
              value={draft.contact.address}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, address: e.target.value },
                })
              }
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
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
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Horaires</label>
            <input
              type="text"
              value={draft.contact.hours}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: { ...draft.contact, hours: e.target.value },
                })
              }
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Instagram</label>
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
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">LinkedIn</label>
            <input
              type="url"
              value={draft.contact.socialLinks.linkedin || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: {
                    ...draft.contact,
                    socialLinks: { ...draft.contact.socialLinks, linkedin: e.target.value },
                  },
                })
              }
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Pinterest</label>
            <input
              type="url"
              value={draft.contact.socialLinks.pinterest || ''}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contact: {
                    ...draft.contact,
                    socialLinks: { ...draft.contact.socialLinks, pinterest: e.target.value },
                  },
                })
              }
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border border-slate-200 bg-white p-5">
        <button
          type="button"
          onClick={async () => {
            await databaseService.resetDemoData(token);
            await onChanged();
            showToast('Données de démonstration réinitialisées.');
          }}
          className="inline-flex h-9 items-center gap-2 border border-slate-200 px-3.5 text-xs font-medium text-slate-700 hover:border-red-300 hover:text-red-700 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Réinitialiser le modèle de démonstration</span>
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center bg-[#0B172A] px-6 text-xs font-medium text-white hover:bg-[#15253F] disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Enregistrement...' : 'Enregistrer la configuration'}
        </button>
      </div>
    </form>
  );
}
