import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';

export function Shop() {
  const {
    data: { config, products, categories },
  } = useStudio();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'disponible' | 'sur_commande'>('all');

  const productCategories = categories.filter((c) => c.type === 'product');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (availabilityFilter !== 'all' && p.availability !== availabilityFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.shortDescription.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.fabrics.join(' ').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, search, selectedCategory, availabilityFilter]);

  return (
    <>
      <SeoHead
        title="Boutique"
        description={`Boutique et créations sur commande ${config.companyName} : modèles Homme, Femme, Enfant et créations spéciales.`}
        canonicalPath="/boutique"
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--brand-muted)]">
                Boutique &amp; Éditions · {config.companyName}
              </p>
              <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-primary)] sm:text-5xl">
                Créations &amp; commandes sur mesure
              </h1>
              <p className="text-base leading-relaxed text-[var(--brand-muted)]">
                Les pièces disponibles à l’achat immédiat s’ajoutent directement au panier ; les modèles sur commande ou personnalisés se demandent sur devis ou via WhatsApp.
              </p>
            </div>

            <Link
              to="/sur-mesure"
              className="inline-flex h-11 items-center bg-[var(--brand-primary)] px-6 text-xs font-medium text-[#FAF7F2] hover:bg-[var(--brand-secondary)] whitespace-nowrap shrink-0"
            >
              Demander une création sur mesure
            </Link>
          </div>

          <div className="mt-8 flex flex-col gap-4 border-t border-black/10 pt-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5 bg-[var(--brand-surface-alt)] p-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-white text-[var(--brand-primary)] shadow-sm'
                    : 'text-[var(--brand-muted)] hover:text-[var(--brand-primary)]'
                }`}
              >
                Tout voir ({products.length})
              </button>
              {productCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-white text-[var(--brand-primary)] shadow-sm'
                      : 'text-[var(--brand-muted)] hover:text-[var(--brand-primary)]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-64 sm:flex-none">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--brand-muted)]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher modèle, tissu, SKU..."
                  aria-label="Rechercher dans la boutique"
                  className="h-10 w-full border border-black/15 bg-white pl-9 pr-3 text-sm outline-none focus:border-[var(--brand-primary)]"
                />
              </div>

              <select
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(e.target.value as typeof availabilityFilter)
                }
                aria-label="Filtrer par disponibilité"
                className="h-10 border border-black/15 bg-white px-3 text-xs font-medium text-[var(--brand-ink)] outline-none focus:border-[var(--brand-primary)]"
              >
                <option value="all">Toutes disponibilités</option>
                <option value="disponible">Disponibles en boutique</option>
                <option value="sur_commande">Sur commande / Sur mesure</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {filteredProducts.length === 0 ? (
            <div className="border border-black/10 bg-[var(--brand-surface)] p-12 text-center space-y-3">
              <p className="font-display text-2xl text-[var(--brand-primary)]">
                Aucune création ne correspond à votre sélection
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                  setAvailabilityFilter('all');
                }}
                className="inline-flex h-10 items-center bg-[var(--brand-primary)] px-4 text-xs font-medium text-[#FAF7F2] cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
