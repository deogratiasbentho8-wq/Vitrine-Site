import React, { useState } from 'react';
import { Eye, EyeOff, ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { BOB_ASSETS } from '../config/siteConfig.ts';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import type {
  CategoryItem,
  CollectionSlug,
  ProductAvailability,
  ProductItem,
} from '../types/index.ts';

interface AdminProductsProps {
  token: string;
  products: ProductItem[];
  categories: CategoryItem[];
  onChanged: () => Promise<void>;
}

interface ProductFormState {
  id: string;
  name: string;
  sku: string;
  collection: CollectionSlug;
  categoryId: string;
  priceOnQuote: boolean;
  price: string;
  promoPrice: string;
  currency: string;
  availability: ProductAvailability;
  stock: string;
  sizesText: string;
  colorsText: string;
  fabricsText: string;
  shortDescription: string;
  description: string;
  imageUrl: string;
  customizable: boolean;
  published: boolean;
  featured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  id: '',
  name: '',
  sku: '',
  collection: 'femme',
  categoryId: '',
  priceOnQuote: true,
  price: '',
  promoPrice: '',
  currency: 'FCFA',
  availability: 'sur_commande',
  stock: '0',
  sizesText: '36, 38, 40, 42, Sur mesure',
  colorsText: 'Noir profond, Or champagne',
  fabricsText: 'Kente, Soie',
  shortDescription: '',
  description: '',
  imageUrl: BOB_ASSETS.magFemmeWax as string,
  customizable: true,
  published: true,
  featured: true,
};

const AVAILABILITY_LABELS: Record<ProductAvailability, string> = {
  disponible: 'Disponible',
  sur_commande: 'Sur commande',
  indisponible: 'Indisponible',
};

const COLLECTION_LABELS: Record<CollectionSlug, string> = {
  homme: 'Homme',
  femme: 'Femme',
  enfant: 'Enfant',
  special: 'Créations spéciales',
};

function parseCsv(text: string): string[] {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function AdminProducts({ token, products, categories, onChanged }: AdminProductsProps) {
  const { showToast } = useStudio();
  const productCategories = categories.filter((c) => c.type === 'product');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      categoryId: productCategories[0]?.id || '',
      sku: `BC-${String(products.length + 1).padStart(3, '0')}`,
    });
    setFormOpen(true);
  };

  const openEdit = (p: ProductItem) => {
    setForm({
      id: p.id,
      name: p.name,
      sku: p.sku,
      collection: p.collection,
      categoryId: p.categoryId,
      priceOnQuote: p.price === null,
      price: p.price !== null ? String(p.price) : '',
      promoPrice: p.promoPrice ? String(p.promoPrice) : '',
      currency: p.currency || 'FCFA',
      availability: p.availability,
      stock: String(p.stock),
      sizesText: p.sizes.join(', '),
      colorsText: p.colors.join(', '),
      fabricsText: p.fabrics.join(', '),
      shortDescription: p.shortDescription,
      description: p.description,
      imageUrl: p.imageUrl,
      customizable: p.customizable,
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
        setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const cat = productCategories.find((c) => c.id === form.categoryId) || productCategories[0];
      const numericPrice =
        form.priceOnQuote || form.price.trim() === ''
          ? null
          : Math.max(0, Number(form.price) || 0);
      const numericPromo =
        !form.priceOnQuote && form.promoPrice.trim() !== ''
          ? Math.max(0, Number(form.promoPrice) || 0)
          : null;

      await databaseService.saveProduct(token, {
        id: form.id || undefined,
        slug: form.name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-'),
        sku: form.sku.trim() || 'BC-01',
        name: form.name.trim(),
        collection: form.collection,
        categoryId: cat?.id || 'cat-femme',
        categoryName: cat?.name || COLLECTION_LABELS[form.collection],
        price: numericPrice,
        promoPrice: numericPromo,
        currency: form.currency.trim() || 'FCFA',
        availability: form.availability,
        stock: Math.max(0, Number(form.stock) || 0),
        sizes: parseCsv(form.sizesText),
        colors: parseCsv(form.colorsText),
        fabrics: parseCsv(form.fabricsText),
        customizable: form.customizable,
        published: form.published,
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim() || form.shortDescription.trim(),
        imageUrl: form.imageUrl.trim() || BOB_ASSETS.collectionFemme,
        featured: form.featured,
      });
      await onChanged();
      setFormOpen(false);
      showToast(form.id ? 'Création mise à jour.' : 'Création ajoutée au catalogue.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de sauvegarde.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (p: ProductItem) => {
    try {
      await databaseService.saveProduct(token, {
        ...p,
        published: !p.published,
      });
      await onChanged();
      showToast(!p.published ? `« ${p.name} » publiée sur le site.` : `« ${p.name} » masquée.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Mise à jour impossible.', 'error');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await databaseService.deleteProduct(token, id);
      await onChanged();
      showToast(`Création « ${name} » supprimée.`);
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
            Créations &amp; Catalogue ({products.length})
          </h2>
          <p className="text-xs text-slate-500">
            Ajoutez vos pièces, importez vos photos, définissez le prix (ou « Sur devis ») et choisissez si elles sont publiées.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 bg-[#0B0B0C] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#1E1C1A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#C8A96A]" />
          <span>Nouvelle création</span>
        </button>
      </div>

      {/* Formulaire création */}
      {formOpen && (
        <form
          onSubmit={handleSave}
          className="border border-slate-200 bg-white p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {form.id ? 'Modifier la création' : 'Ajouter une nouvelle création'}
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
                Nom de la création *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex. Boubou Royal Brodé Champagne"
                className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Référence SKU</label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm font-mono-tabular outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Collection</label>
              <select
                value={form.collection}
                onChange={(e) =>
                  setForm({ ...form, collection: e.target.value as CollectionSlug })
                }
                className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B0B0C]"
              >
                <option value="homme">Homme</option>
                <option value="femme">Femme</option>
                <option value="enfant">Enfant</option>
                <option value="special">Créations spéciales</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Catégorie</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B0B0C]"
              >
                {productCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Disponibilité</label>
              <select
                value={form.availability}
                onChange={(e) =>
                  setForm({ ...form, availability: e.target.value as ProductAvailability })
                }
                className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B0B0C]"
              >
                <option value="sur_commande">Sur commande / Sur mesure</option>
                <option value="disponible">Disponible en boutique</option>
                <option value="indisponible">Indisponible</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Stock</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="h-10 w-full border border-slate-200 px-3 text-sm tabular-nums outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          <div className="border border-slate-100 bg-slate-50/70 p-4 space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={form.priceOnQuote}
                onChange={(e) => setForm({ ...form, priceOnQuote: e.target.checked })}
              />
              <span>Tarif sur devis (n’afficher aucun prix chiffré sur le site)</span>
            </label>

            {!form.priceOnQuote && (
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Prix</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="Ex. 150000"
                    className="h-10 w-full border border-slate-200 bg-white px-3 text-sm tabular-nums outline-none focus:border-[#0B0B0C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Prix promotionnel (optionnel)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.promoPrice}
                    onChange={(e) => setForm({ ...form, promoPrice: e.target.value })}
                    className="h-10 w-full border border-slate-200 bg-white px-3 text-sm tabular-nums outline-none focus:border-[#0B0B0C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Devise</label>
                  <select
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                    className="h-10 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#0B0B0C]"
                  >
                    <option value="FCFA">FCFA</option>
                    <option value="€">€ (EUR)</option>
                    <option value="$">$ (USD)</option>
                    <option value="CHF">CHF</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Tailles (séparées par des virgules)
              </label>
              <input
                type="text"
                value={form.sizesText}
                onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                placeholder="S, M, L, XL, Sur mesure"
                className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Couleurs (séparées par des virgules)
              </label>
              <input
                type="text"
                value={form.colorsText}
                onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
                placeholder="Noir profond, Or champagne"
                className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B0B0C]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Tissus / Matières (virgules)
              </label>
              <input
                type="text"
                value={form.fabricsText}
                onChange={(e) => setForm({ ...form, fabricsText: e.target.value })}
                placeholder="Kente, Bogolan, Wax, Dentelle"
                className="h-10 w-full border border-slate-200 px-3 text-xs outline-none focus:border-[#0B0B0C]"
              />
            </div>
          </div>

          <div className="space-y-3 border border-slate-100 bg-slate-50/70 p-4">
            <label className="block text-xs font-medium text-slate-700">
              Photographie de la création (import fichier ou URL)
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
                  className="h-20 w-20 border border-slate-200 object-cover"
                />
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">Aperçu actuel de la photo</div>
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Supprimer cette photo</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Résumé court (carte boutique)
            </label>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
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
              className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              <span>Publiée sur le site public</span>
            </label>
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
                checked={form.customizable}
                onChange={(e) => setForm({ ...form, customizable: e.target.checked })}
              />
              <span>Confection adaptable sur mesure</span>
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
              {saving ? 'Enregistrement...' : 'Enregistrer la création'}
            </button>
          </div>
        </form>
      )}

      {/* Tableau des créations */}
      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Création</th>
              <th className="px-4 py-3 font-medium">Collection</th>
              <th className="px-4 py-3 font-medium">Disponibilité</th>
              <th className="px-4 py-3 font-medium text-right">Tarif</th>
              <th className="px-4 py-3 font-medium text-center">Visibilité</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="h-11 w-11 shrink-0 border border-slate-200 object-cover"
                    />
                    <div>
                      <div className="font-medium text-slate-900">{p.name}</div>
                      <div className="text-xs text-slate-500 font-mono-tabular">
                        {p.sku} · {p.categoryName}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {COLLECTION_LABELS[p.collection]}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {AVAILABILITY_LABELS[p.availability]}
                  {p.availability === 'disponible' ? ` (${p.stock})` : ''}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-xs">
                  {p.price !== null ? (
                    <>
                      <span className="font-semibold text-slate-900">
                        {(p.promoPrice ?? p.price).toLocaleString('fr-FR')} {p.currency}
                      </span>
                      {p.promoPrice && (
                        <span className="ml-2 text-slate-400 line-through">
                          {p.price.toLocaleString('fr-FR')} {p.currency}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="font-medium text-slate-700">Sur devis</span>
                  )}
                </td>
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
                    <span>{p.published ? 'Publiée' : 'Masquée'}</span>
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Modifier ${p.name}`}
                      className="p-2 text-slate-600 hover:text-[#0B0B0C] cursor-pointer"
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
        <h3 className="text-sm font-semibold text-slate-900">Catégories du catalogue</h3>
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
            className="h-9 flex-1 border border-slate-200 px-3 text-xs outline-none focus:border-[#0B0B0C]"
          />
          <button
            type="submit"
            className="h-9 bg-[#0B0B0C] px-3.5 text-xs font-medium text-[#FAF7F2] cursor-pointer whitespace-nowrap"
          >
            Ajouter
          </button>
        </form>
      </div>
    </div>
  );
}
