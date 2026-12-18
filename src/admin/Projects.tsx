import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { GENERATED_ASSETS } from '../config/siteConfig.ts';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import type { CategoryItem, PortfolioProject } from '../types/index.ts';

interface AdminProjectsProps {
  token: string;
  projects: PortfolioProject[];
  categories: CategoryItem[];
  onChanged: () => Promise<void>;
}

const EMPTY_PROJECT = {
  id: '',
  title: '',
  categoryId: '',
  clientName: '',
  location: '',
  completionDate: '',
  summary: '',
  challenge: '',
  solution: '',
  resultsText: '',
  imageUrl: GENERATED_ASSETS.portfolioPenthouse as string,
  featured: true,
};

export function AdminProjects({ token, projects, categories, onChanged }: AdminProjectsProps) {
  const { showToast } = useStudio();
  const portfolioCategories = categories.filter((c) => c.type === 'portfolio');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setForm({
      ...EMPTY_PROJECT,
      categoryId: portfolioCategories[0]?.id || '',
      completionDate: 'Décembre 2026',
    });
    setFormOpen(true);
  };

  const openEdit = (p: PortfolioProject) => {
    setForm({
      id: p.id,
      title: p.title,
      categoryId: p.categoryId,
      clientName: p.clientName,
      location: p.location,
      completionDate: p.completionDate,
      summary: p.summary,
      challenge: p.challenge,
      solution: p.solution,
      resultsText: p.results.join('\n'),
      imageUrl: p.imageUrl,
      featured: p.featured,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const cat = portfolioCategories.find((c) => c.id === form.categoryId) || portfolioCategories[0];
      await databaseService.saveProject(token, {
        id: form.id || undefined,
        slug: form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: form.title.trim(),
        categoryId: cat?.id || 'cat-residentiel',
        categoryName: cat?.name || 'Résidentiel',
        clientName: form.clientName.trim() || 'Client confidentiel',
        location: form.location.trim() || 'Paris',
        completionDate: form.completionDate.trim() || '2026',
        summary: form.summary.trim(),
        challenge: form.challenge.trim(),
        solution: form.solution.trim(),
        results: form.resultsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        imageUrl: form.imageUrl.trim() || GENERATED_ASSETS.portfolioPenthouse,
        featured: form.featured,
      });
      await onChanged();
      setFormOpen(false);
      showToast(form.id ? 'Réalisation mise à jour.' : 'Réalisation ajoutée au portfolio.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de sauvegarde.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    try {
      await databaseService.deleteProject(token, id);
      await onChanged();
      showToast(`Projet « ${title} » supprimé.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Gestion du portfolio ({projects.length})
          </h2>
          <p className="text-xs text-slate-500">
            Publiez vos réalisations, photos, dates et résultats obtenus.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[#0B172A] px-4 text-xs font-medium text-white hover:bg-[#15253F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau projet</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {form.id ? 'Modifier le projet' : 'Ajouter un projet au portfolio'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Titre de la réalisation *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Catégorie</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B172A]"
              >
                {portfolioCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Client</label>
              <input
                type="text"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Localisation</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Date de livraison
              </label>
              <input
                type="text"
                value={form.completionDate}
                onChange={(e) => setForm({ ...form, completionDate: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              URL ou chemin d’image
            </label>
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Résumé</label>
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Enjeu initial</label>
              <textarea
                rows={3}
                value={form.challenge}
                onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Solution déployée
              </label>
              <textarea
                rows={3}
                value={form.solution}
                onChange={(e) => setForm({ ...form, solution: e.target.value })}
                className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B172A]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Résultats obtenus (un par ligne)
            </label>
            <textarea
              rows={3}
              value={form.resultsText}
              onChange={(e) => setForm({ ...form, resultsText: e.target.value })}
              placeholder="210 m² rénovés en 5 mois&#10;18 pièces de menuiserie sur mesure"
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <span>Afficher sur la page d’accueil</span>
          </label>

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
              className="h-10 bg-[#0B172A] px-5 text-xs font-medium text-white hover:bg-[#15253F] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer le projet'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Réalisation</th>
              <th className="px-4 py-3 font-medium">Catégorie</th>
              <th className="px-4 py-3 font-medium">Lieu</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium text-slate-900">{p.title}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{p.categoryName}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{p.location}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{p.completionDate}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Modifier ${p.title}`}
                      className="p-2 text-slate-600 hover:text-[#0B172A] cursor-pointer"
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
