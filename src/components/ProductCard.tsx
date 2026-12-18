import React from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';
import type { ProductItem } from '../types/index.ts';
import { MediaFrame } from './MediaFrame.tsx';

interface ProductCardProps {
  product: ProductItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useStudio();
  const effectivePrice = product.promoPrice ?? product.price;
  const hasPromo = Boolean(product.promoPrice && product.promoPrice < product.price);

  return (
    <article className="group flex flex-col border border-black/10 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-black/22">
      <Link to={`/boutique/${product.slug}`} className="block overflow-hidden">
        <MediaFrame
          src={product.imageUrl}
          alt={product.name}
          aspectClass="aspect-[4/3]"
          imgClassName="group-hover:scale-[1.03]"
          fallbackLabel={product.name}
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[var(--brand-muted)]">
            <span>{product.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{product.sku}</span>
            {hasPromo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[var(--brand-accent)]">Offre spéciale</span>
              </>
            )}
          </div>

          <Link to={`/boutique/${product.slug}`} className="block">
            <h3 className="font-display text-xl font-semibold leading-snug text-[var(--brand-primary)] transition-colors group-hover:text-[var(--brand-secondary)]">
              {product.name}
            </h3>
          </Link>

          <p className="line-clamp-2 text-sm leading-relaxed text-[var(--brand-muted)]">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-black/8 pt-4">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-semibold text-[var(--brand-primary)]">
              {effectivePrice.toLocaleString('fr-FR')} {product.currency}
            </span>
            {hasPromo && (
              <span className="text-xs text-[var(--brand-muted)] line-through">
                {product.price.toLocaleString('fr-FR')} {product.currency}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => addToCart(product, 1)}
              className="inline-flex h-9 items-center gap-1.5 border border-black/15 px-3 text-xs font-medium text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white disabled:opacity-45 whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{product.inStock ? 'Ajouter' : 'Épuisé'}</span>
            </button>
            <Link
              to={`/boutique/${product.slug}`}
              aria-label={`Voir ${product.name}`}
              className="inline-flex h-9 w-9 items-center justify-center border border-black/10 text-[var(--brand-primary)] transition-colors hover:border-[var(--brand-primary)]"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
