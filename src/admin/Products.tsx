import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { GENERATED_ASSETS } from '../config/siteConfig.ts';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import type { CategoryItem, ProductItem } from '../types/index.ts';

interface AdminProductsProps {
  token: string;
  products: ProductItem[];
  categories: CategoryItem[];
  onChanged: () => Promise<void>;
}

const EMPTY_FORM = {
  id: '',
  name: '',
  sku: '',
  categoryId: '',
  price: '0',
  promoPrice: '',
  stock: '5',
  shortDescription: '',
  description: '',
  materials: '',
  dimensions: '',
  imageUrl: GENERATED_ASSETS.productLamp as string,
  featured: true,
  inStock: true,
};

export function AdminProducts({ token, products, categories, onChanged }: AdminProductsProps) {
  const { showToast } = useStudio();
  const productCategories = categories.filter((c) => c.type === 'product');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      categoryId: productCategories[0]?.id || '',
      sku: `MV-${String(products.length + 1).padStart(3, '0')}`,
    });
    setFormOpen(true);
  };

  const openEdit = (p: ProductItem) => {
    setForm({
      id: p.id,
      name: p.name,
      sku: p.sku,
      categoryId: p.categoryId,
      price: String(p.price),
      promoPrice: p.promoPrice ? String(p.promoPrice) : '',
      stock: String(p.stock),
      shortDescription: p.shortDescription,
      description: p.description,
      materials: p.materials || '',
      dimensions: p.dimensions || '',
      imageUrl: p.imageUrl,
      featured: p.featured,
      inStock: p.inStock,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const cat = productCategories.find((c) => c.id === form.categoryId) || productCategories[0];
      await databaseService.saveProduct(token, {
        id: form.id || undefined,
        slug: form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sku: form.sku.trim() || 'SKU-01',
        name: form.name.trim(),
        categoryId: cat?.id || 'cat-mobilier',
        categoryName: cat?.name || 'Mobilier',
        price: Math.max(0, Number(form.price) || 0),
        promoPrice: form.promoPrice ? Math.max(0, Number(form.promoPrice)) : null,
        currency: '€',
        stock: Math.max(0, Number(form.stock) || 0),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim() || form.shortDescription.trim(),
        materials: form.materials.trim(),
        dimensions: form.dimensions.trim(),
        imageUrl: form.imageUrl.trim() || GENERATED_ASSETS.productLamp,
        featured: form.featured,
        inStock: form.inStock,
      });
      await onChanged();
      setFormOpen(false);
      showToast(form.id ? 'Produit mis à jour.' : 'Produit ajouté au catalogue.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de sauvegarde.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await databaseService.deleteProduct(token, id);
      await onChanged();
      showToast(`Produit « ${name} » supprimé.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Suppression impossible.', 'error');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await databaseService.createCategory(token, {
        name: newCategoryName.trim(),
        slug: newCategoryName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        type: 'product',
      });
      setNewCategoryName('');
      await onChanged();
      showToast('Catégorie ajoutée.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur catégorie.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Gestion des produits ({products.length})
          </h2>
          <p className="text-xs text-slate-500">
            Ajoutez, modifiez ou retirez les références affichées dans la boutique.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[#0B172A] px-4 text-xs font-medium text-white hover:bg-[#15253F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Nouveau produit</span>
        </button>
      </div>

      {/* Formulaire produit */}
      {formOpen && (
        <form
          onSubmit={handleSave}
          className="border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {form.id ? 'Modifier le produit' : 'Ajouter un nouveau produit'}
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
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Nom du produit *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Référence SKU</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm font-mono-tabular outline-none focus:border-[#0B172A]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Catégorie</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B172A]"
              >
                {productCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Prix (€) *</label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm tabular-nums outline-none focus:border-[#0B172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Prix promotionnel (€)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.promoPrice}
                onChange={(e) => setForm({ ...form, promoPrice: e.target.value })}
                placeholder="Optionnel"
                className="h-10 w-full border border-slate-200 px-3 text-sm tabular-nums outline-none focus:border-[#0B172A]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Stock</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm tabular-nums outline-none focus:border-[#0B172A]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Matériaux</label>
                <input
                  type="text"
                  value={form.materials}
                  onChange={(e) => setForm({ ...form, materials: e.target.value })}
                  className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Dimensions</label>
                <input
                  type="text"
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                  className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Résumé court (carte catalogue)
            </label>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Description détaillée
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B172A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Mettre en vedette sur l’accueil</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
              />
              <span>Disponible à la commande</span>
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
              className="h-10 bg-[#0B172A] px-5 text-xs font-medium text-white hover:bg-[#15253F] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer le produit'}
            </button>
          </div>
        </form>
      )}

      {/* Tableau des produits */}
      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Produit</th>
              <th className="px-4 py-3 font-medium">Catégorie</th>
              <th className="px-4 py-3 font-medium text-right">Prix</th>
              <th className="px-4 py-3 font-medium text-right">Stock</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-500 font-mono-tabular">{p.sku}</div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{p.categoryName}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <span className="font-medium text-slate-900">
                    {(p.promoPrice ?? p.price).toLocaleString('fr-FR')} {p.currency}
                  </span>
                  {p.promoPrice && (
                    <span className="ml-2 text-xs text-slate-400 line-through">
                      {p.price.toLocaleString('fr-FR')} {p.currency}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-xs">
                  {p.inStock ? `${p.stock} en stock` : 'Épuisé'}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Modifier ${p.name}`}
                      className="p-2 text-slate-600 hover:text-[#0B172A] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      aria-label={`Supprimer ${p.name}`}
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

      {/* Catégories boutique */}
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Catégories de la boutique</h3>
        <div className="flex flex-wrap gap-3">
          {productCategories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700"
            >
              <span>{cat.name}</span>
              <button
                type="button"
                onClick={async () => {
                  await databaseService.deleteCategory(token, cat.id);
                  await onChanged();
                  showToast('Catégorie supprimée.');
                }}
                aria-label={`Supprimer la catégorie ${cat.name}`}
                className="text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddCategory} className="flex max-w-sm gap-2">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Nouvelle catégorie..."
            className="h-9 flex-1 border border-slate-200 px-3 text-xs outline-none focus:border-[#0B172A]"
          />
          <button
            type="submit"
            className="h-9 bg-[#0B172A] px-3.5 text-xs font-medium text-white cursor-pointer whitespace-nowrap"
          >
            Ajouter
          </button>
        </form>
      </div>
    </div>
  );
}
