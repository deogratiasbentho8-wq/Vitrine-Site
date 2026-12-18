import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';

export function Shop() {
  const {
    data: { config, products, categories },
  } = useStudio();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [promoOnly, setPromoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const productCategories = categories.filter((c) => c.type === 'product');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (promoOnly && !(p.promoPrice && p.promoPrice < p.price)) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.shortDescription.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.categoryName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const pa = a.promoPrice ?? a.price;
      const pb = b.promoPrice ?? b.price;
      if (sortBy === 'price-asc') return pa - pb;
      if (sortBy === 'price-desc') return pb - pa;
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, search, selectedCategory, promoOnly, sortBy]);

  return (
    <>
      <SeoHead
        title="Boutique"
        description={`Catalogue en ligne de ${config.companyName} : pièces éditées, tarifs et commande directe par WhatsApp.`}
        canonicalPath="/boutique"
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-14 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--brand-muted)]">
              Boutique &amp; Éditions
            </p>
            <h1 className="font-display headline-balance text-4xl font-semibold text-[var(--brand-primary)] sm:text-5xl">
              Catalogue des pièces disponibles
            </h1>
            <p className="text-base leading-relaxed text-[var(--brand-muted)]">
              Ajoutez vos références au panier ou transmettez une demande immédiate sur WhatsApp depuis chaque fiche produit.
            </p>
          </div>

          {/* Barre de filtres et recherche */}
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
                  placeholder="Rechercher un produit, SKU..."
                  aria-label="Rechercher dans le catalogue"
                  className="h-10 w-full border border-black/15 bg-white pl-9 pr-3 text-sm outline-none focus:border-[var(--brand-primary)]"
                />
              </div>

              <button
                type="button"
                onClick={() => setPromoOnly((prev) => !prev)}
                className={`h-10 border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  promoOnly
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                    : 'border-black/15 bg-white text-[var(--brand-ink)] hover:border-black/30'
                }`}
              >
                Promotions
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Trier les produits"
                className="h-10 border border-black/15 bg-white px-3 text-xs font-medium text-[var(--brand-ink)] outline-none focus:border-[var(--brand-primary)]"
              >
                <option value="featured">Mise en avant</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {filteredProducts.length === 0 ? (
            <div className="border border-black/10 bg-[var(--brand-surface)] p-12 text-center space-y-3">
              <p className="font-display text-2xl text-[var(--brand-primary)]">
                Aucun produit ne correspond à votre recherche
              </p>
              <p className="text-sm text-[var(--brand-muted)]">
                Modifiez vos filtres ou réinitialisez la recherche pour afficher tout le catalogue.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                  setPromoOnly(false);
                }}
                className="inline-flex h-10 items-center bg-[var(--brand-primary)] px-4 text-xs font-medium text-white cursor-pointer"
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
