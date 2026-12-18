import React from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';
import type { ProductItem } from '../types/index.ts';
import { MediaFrame } from './MediaFrame.tsx';

interface ProductCardProps {
  product: ProductItem;
}

const AVAILABILITY_LABELS: Record<ProductItem['availability'], string> = {
  disponible: 'Disponible',
  sur_commande: 'Sur commande',
  indisponible: 'Indisponible',
};

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useStudio();
  const hasPrice = product.price !== null && product.price >= 0;
  const effectivePrice = product.promoPrice ?? product.price;
  const hasPromo = Boolean(
    hasPrice &&
      product.promoPrice !== null &&
      product.promoPrice !== undefined &&
      product.promoPrice < (product.price ?? 0)
  );
  const canAddToCart = product.availability === 'disponible' && hasPrice;

  return (
    <article className="group flex flex-col border border-[var(--brand-border)] bg-[var(--brand-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--brand-border-strong)]">
      <Link to={`/boutique/${product.slug}`} className="block overflow-hidden">
        <MediaFrame
          src={product.imageUrl}
          alt={product.name}
          aspectClass="aspect-[3/4]"
          objectPosition="top"
          imgClassName="group-hover:scale-[1.03]"
          fallbackLabel={product.name}
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--brand-muted)]">
            <span>{product.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{product.sku}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                product.availability === 'disponible'
                  ? 'font-medium text-emerald-400'
                  : 'font-medium text-[var(--brand-accent)]'
              }
            >
              {AVAILABILITY_LABELS[product.availability]}
            </span>
          </div>

          <Link to={`/boutique/${product.slug}`} className="block">
            <h3 className="font-display text-2xl font-semibold leading-snug text-[var(--brand-heading)] transition-colors group-hover:text-[var(--brand-accent)]">
              {product.name}
            </h3>
          </Link>

          <p className="line-clamp-2 text-sm leading-relaxed text-[var(--brand-muted)]">
            {product.shortDescription}
          </p>

          {product.fabrics.length > 0 && (
            <p className="text-xs text-[var(--brand-muted)]">
              Tissus : {product.fabrics.join(' · ')}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--brand-border)] pt-4">
          <div className="tabular-nums">
            {hasPrice && effectivePrice !== null ? (
              <div className="flex items-baseline gap-2">
                <span className="text-base font-semibold text-[var(--brand-heading)]">
                  {effectivePrice.toLocaleString('fr-FR')} {product.currency}
                </span>
                {hasPromo && product.price !== null && (
                  <span className="text-xs text-[var(--brand-muted)] line-through">
                    {product.price.toLocaleString('fr-FR')} {product.currency}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-xs font-medium uppercase tracking-wider text-[var(--brand-accent)]">
                Tarif sur devis
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canAddToCart ? (
              <button
                type="button"
                onClick={() => addToCart(product, 1)}
                className="inline-flex h-9 items-center gap-1.5 bg-[var(--brand-btn-bg)] px-3 text-xs font-semibold text-[var(--brand-btn-text)] transition-colors hover:bg-[var(--brand-btn-hover)] whitespace-nowrap cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Ajouter</span>
              </button>
            ) : (
              <Link
                to={`/sur-mesure?modele=${encodeURIComponent(product.name)}&categorie=${encodeURIComponent(product.categoryName)}`}
                className="inline-flex h-9 items-center border border-[var(--brand-border-strong)] px-3 text-xs font-medium text-[var(--brand-heading)] transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] whitespace-nowrap"
              >
                Sur mesure
              </Link>
            )}
            <Link
              to={`/boutique/${product.slug}`}
              aria-label={`Découvrir ${product.name}`}
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--brand-border)] text-[var(--brand-heading)] transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)]"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
