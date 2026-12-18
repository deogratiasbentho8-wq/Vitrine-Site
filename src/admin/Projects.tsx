import React, { useState } from 'react';
import { Eye, EyeOff, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { BOB_ASSETS } from '../config/siteConfig.ts';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import type { CategoryItem, GalleryFilter, PortfolioProject } from '../types/index.ts';

interface AdminProjectsProps {
  token: string;
  projects: PortfolioProject[];
  categories: CategoryItem[];
  onChanged: () => Promise<void>;
}

interface GalleryFormState {
  id: string;
  title: string;
  collection: GalleryFilter;
  mediaType: PortfolioProject['mediaType'];
  caption: string;
  fabricsUsed: string;
  completionDate: string;
  summary: string;
  details: string;
  imageUrl: string;
  isDemoVisual: boolean;
  published: boolean;
  featured: boolean;
}

const EMPTY_PROJECT: GalleryFormState = {
  id: '',
  title: '',
  collection: 'femme',
  mediaType: 'Création',
  caption: '',
  fabricsUsed: '',
  completionDate: '',
  summary: '',
  details: '',
  imageUrl: BOB_ASSETS.magHeroPortrait as string,
  isDemoVisual: false,
  published: true,
  featured: true,
};

const COLLECTION_NAMES: Record<GalleryFilter, string> = {
  homme: 'Homme',
  femme: 'Femme',
  enfant: 'Enfant',
  special: 'Créations spéciales',
};

export function AdminProjects({ token, projects, onChanged }: AdminProjectsProps) {
  const { showToast } = useStudio();

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<GalleryFormState>(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setForm({
      ...EMPTY_PROJECT,
      completionDate: 'Collection actuelle',
    });
    setFormOpen(true);
  };

  const openEdit = (p: PortfolioProject) => {
    setForm({
      id: p.id,
      title: p.title,
      collection: p.collection,
      mediaType: p.mediaType,
      caption: p.caption,
      fabricsUsed: p.fabricsUsed,
      completionDate: p.completionDate,
      summary: p.summary,
      details: p.details,
      imageUrl: p.imageUrl,
      isDemoVisual: p.isDemoVisual,
      published: p.published,
      featured: p.featured,
    });
    setFormOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/webp', 'image/jpeg', 'image/png'].includes(file.type)) {
      showToast('Format accepté : WebP, JPEG ou PNG uniquement.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('La photographie ne doit pas dépasser 5 Mo.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, imageUrl: reader.result as string, isDemoVisual: false }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await databaseService.saveProject(token, {
        id: form.id || undefined,
        slug: form.title
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-'),
        title: form.title.trim(),
        collection: form.collection,
        mediaType: form.mediaType,
        categoryId: `gal-${form.collection}`,
        categoryName: COLLECTION_NAMES[form.collection],
        caption: form.caption.trim(),
        fabricsUsed: form.fabricsUsed.trim(),
        completionDate: form.completionDate.trim() || 'Collection actuelle',
        summary: form.summary.trim() || form.caption.trim(),
        details: form.details.trim() || form.summary.trim(),
        imageUrl: form.imageUrl.trim() || BOB_ASSETS.heroEditorial,
        isDemoVisual: form.isDemoVisual,
        published: form.published,
        featured: form.featured,
      });
      await onChanged();
      setFormOpen(false);
      showToast(form.id ? 'Visuel mis à jour.' : 'Photographie ajoutée à la galerie.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de sauvegarde.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (p: PortfolioProject) => {
    try {
      await databaseService.saveProject(token, { ...p, published: !p.published });
      await onChanged();
      showToast(!p.published ? 'Visuel publié.' : 'Visuel masqué.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action impossible.', 'error');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    try {
      await databaseService.deleteProject(token, id);
      await onChanged();
      showToast(`Visuel « ${title} » supprimé.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Galerie &amp; Portfolio ({projects.length})
          </h2>
          <p className="text-xs text-slate-500">
            Remplacez les visuels d’illustration par vos vraies photos de créations, essayages, défilés et tissus.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[#0B0B0C] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#1E1C1A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#C8A96A]" />
          <span>Ajouter une photo</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {form.id ? 'Modifier le visuel' : 'Ajouter une photographie à la galerie'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="mb-1 block text-xs font-medium text-slate-700">Titre *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Collection</label>
              <select
                value={form.collection}
                onChange={(e) =>
                  setForm({ ...form, collection: e.target.value as GalleryFilter })
                }
                className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B0B0C]"
              >
                <option value="femme">Femme</option>
                <option value="homme">Homme</option>
                <option value="enfant">Enfant</option>
                <option value="special">Créations spéciales</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Type de visuel</label>
              <select
                value={form.mediaType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    mediaType: e.target.value as PortfolioProject['mediaType'],
                  })
                }
                className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B0B0C]"
              >
                <option value="Création">Création</option>
                <option value="Shooting">Shooting</option>
                <option value="Tissu & Broderie">Tissu &amp; Broderie</option>
                <option value="Atelier">Atelier</option>
                <option value="Défilé">Défilé</option>
                <option value="Avant / Après">Avant / Après</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 border border-slate-100 bg-slate-50/70 p-4">
            <label className="block text-xs font-medium text-slate-700">
              Photographie (import depuis votre ordinateur ou URL)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 border border-slate-300 bg-white px-4 text-xs font-medium text-slate-800 hover:border-[#0B0B0C]">
                <ImagePlus className="h-4 w-4 text-[#C8A96A]" />
                <span>Importer une photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                value={form.imageUrl.startsWith('data:') ? '' : form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="Ou coller une URL / chemin d’image..."
                className="h-10 flex-1 min-w-[220px] border border-slate-200 bg-white px-3 text-xs outline-none focus:border-[#0B0B0C]"
              />
            </div>
            {form.imageUrl && (
              <div className="flex items-center gap-3 pt-1">
                <img
                  src={form.imageUrl}
                  alt="Aperçu"
                  className="h-24 w-24 border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Supprimer cette photo</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Tissus &amp; broderies utilisés
              </label>
              <input
                type="text"
                value={form.fabricsUsed}
                onChange={(e) => setForm({ ...form, fabricsUsed: e.target.value })}
                placeholder="Kente, bogolan, wax, dentelle perlée..."
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Période / Mention
              </label>
              <input
                type="text"
                value={form.completionDate}
                onChange={(e) => setForm({ ...form, completionDate: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Légende courte</label>
            <input
              type="text"
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Notes éditoriales (affichées au clic / zoom)
            </label>
            <textarea
              rows={3}
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              <span>Publié dans la galerie</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Afficher sur la page d’accueil</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isDemoVisual}
                onChange={(e) => setForm({ ...form, isDemoVisual: e.target.checked })}
              />
              <span>Marquer comme visuel de démonstration</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="h-10 border border-slate-200 px-4 text-xs font-medium text-slate-700 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 bg-[#0B0B0C] px-5 text-xs font-medium text-[#FAF7F2] hover:bg-[#1E1C1A] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Visuel</th>
              <th className="px-4 py-3 font-medium">Collection</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium text-center">Visibilité</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="h-11 w-11 shrink-0 border border-slate-200 object-cover"
                    />
                    <div>
                      <div className="font-medium text-slate-900">{p.title}</div>
                      {p.isDemoVisual && (
                        <div className="text-xs text-amber-700">Visuel d’illustration</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{p.categoryName}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{p.mediaType}</td>
                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(p)}
                    className={`inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      p.published
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                    }`}
                  >
                    {p.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    <span>{p.published ? 'Publié' : 'Masqué'}</span>
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Modifier ${p.title}`}
                      className="p-2 text-slate-600 hover:text-[#0B0B0C] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.title)}
                      aria-label={`Supprimer ${p.title}`}
                      className="p-2 text-slate-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
