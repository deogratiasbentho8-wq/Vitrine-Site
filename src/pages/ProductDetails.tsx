import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageCircle, Minus, Plus, Scissors, ShoppingBag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import { buildProductWhatsAppUrl } from '../services/whatsapp.ts';

const AVAILABILITY_TEXT = {
  disponible: 'Disponible immédiatement',
  sur_commande: 'Confectionnée sur commande',
  indisponible: 'Actuellement indisponible',
};

export function ProductDetails() {
  const { slug } = useParams<{ slug: string }>();
  const {
    data: { config, products },
    addToCart,
    showToast,
  } = useStudio();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || '');
      setSelectedColor(product.colors[0] || '');
      setQuantity(1);
      setOrderSubmitted(null);
    }
  }, [product]);

  if (!product) {
    return (
      <section className="bg-[var(--brand-surface-glass)] py-24">
        <div className="mx-auto max-w-xl px-4 text-center space-y-4">
          <h1 className="font-display text-4xl font-semibold text-[var(--brand-heading)]">
            Création introuvable
          </h1>
          <p className="text-sm text-[var(--brand-muted)]">
            Cette création n’est plus affichée dans le catalogue.
          </p>
          <Link
            to="/boutique"
            className="inline-flex h-11 items-center bg-[var(--brand-btn-bg)] px-6 text-sm font-semibold text-[var(--brand-btn-text)]"
          >
            Retour à la boutique
          </Link>
        </div>
      </section>
    );
  }

  const hasPrice = product.price !== null && product.price >= 0;
  const effectivePrice = product.promoPrice ?? product.price;
  const hasPromo = Boolean(
    hasPrice &&
      product.promoPrice !== null &&
      product.promoPrice !== undefined &&
      product.promoPrice < (product.price ?? 0)
  );
  const canAddToCart = product.availability === 'disponible' && hasPrice;
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  const directWhatsappUrl = buildProductWhatsAppUrl({
    whatsappNumber: config.contact.whatsapp,
    companyName: config.companyName,
    productName: product.name,
    quantity,
    unitPrice: effectivePrice,
    currency: product.currency,
    selectedSize: selectedSize || undefined,
    selectedColor: selectedColor || undefined,
    customerName: customerName.trim() || undefined,
    notes: orderSubmitted ? `Référence : ${orderSubmitted}` : undefined,
  });

  const handleRecordOrder = async () => {
    if (!customerName.trim() || !customerPhone.trim()) return;
    setSending(true);
    try {
      const res = await databaseService.createOrderRequest({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        items: [
          {
            productId: product.id,
            productName: product.name,
            quantity,
            unitPrice: effectivePrice ?? 0,
            selectedSize: selectedSize || undefined,
            selectedColor: selectedColor || undefined,
          },
        ],
        currency: product.currency,
        source: 'whatsapp',
      });
      setOrderSubmitted(res.orderNumber);
      showToast(`Demande ${res.orderNumber} enregistrée.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.',
        'error'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <SeoHead
        title={product.name}
        description={product.shortDescription}
        canonicalPath={`/boutique/${product.slug}`}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          sku: product.sku,
          description: product.description,
          brand: { '@type': 'Brand', name: config.companyName },
          ...(hasPrice && effectivePrice !== null
            ? {
                offers: {
                  '@type': 'Offer',
                  price: effectivePrice,
                  priceCurrency: product.currency,
                  availability:
                    product.availability === 'disponible'
                      ? 'https://schema.org/InStock'
                      : 'https://schema.org/PreOrder',
                },
              }
            : {}),
        }}
      />

      <section className="border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] py-10 lg:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <Link
            to="/boutique"
            className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-[var(--brand-muted)] hover:text-[var(--brand-accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour à la boutique</span>
          </Link>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="border border-[var(--brand-border)] bg-[var(--brand-card)] p-2 lg:col-span-7">
              <MediaFrame
                src={product.imageUrl}
                alt={product.name}
                aspectClass="aspect-[3/4]"
                objectPosition="top"
                priority
                fallbackLabel={product.name}
              />
            </div>

            <div className="space-y-6 border border-[var(--brand-border)] bg-[var(--brand-card)] p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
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
                    {AVAILABILITY_TEXT[product.availability]}
                  </span>
                </div>

                <h1 className="font-display text-3xl font-semibold leading-tight text-[var(--brand-heading)] sm:text-4xl">
                  {product.name}
                </h1>

                <div className="pt-1 tabular-nums">
                  {hasPrice && effectivePrice !== null ? (
                    <div className="flex items-baseline gap-3">
                      <span className="text-2xl font-semibold text-[var(--brand-heading)]">
                        {effectivePrice.toLocaleString('fr-FR')} {product.currency}
                      </span>
                      {hasPromo && product.price !== null && (
                        <span className="text-base text-[var(--brand-muted)] line-through">
                          {product.price.toLocaleString('fr-FR')} {product.currency}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-[var(--brand-accent)]">
                      Tarif communiqué sur devis selon vos mesures et le choix des étoffes
                    </p>
                  )}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">
                {product.description}
              </p>

              {product.fabrics.length > 0 && (
                <div className="border-t border-[var(--brand-border)] pt-4 text-xs">
                  <span className="font-medium text-[var(--brand-muted)]">Tissus &amp; matières : </span>
                  <span className="font-medium text-[var(--brand-ink)]">
                    {product.fabrics.join(' · ')}
                  </span>
                </div>
              )}

              {product.sizes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--brand-ink)]">
                    Tailles disponibles
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`h-9 border px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          selectedSize === size
                            ? 'border-[var(--brand-accent)] bg-[var(--brand-btn-bg)] text-[var(--brand-btn-text)] font-semibold'
                            : 'border-[var(--brand-border)] bg-[var(--brand-input-bg)] text-[var(--brand-ink)] hover:border-[var(--brand-border-strong)]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.colors.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--brand-ink)]">Coloris</div>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`h-9 border px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          selectedColor === color
                            ? 'border-[var(--brand-accent)] bg-[var(--brand-btn-bg)] text-[var(--brand-btn-text)] font-semibold'
                            : 'border-[var(--brand-border)] bg-[var(--brand-input-bg)] text-[var(--brand-ink)] hover:border-[var(--brand-border-strong)]'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4 border-t border-[var(--brand-border)] pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--brand-ink)]">Quantité</span>
                  <div className="inline-flex items-center border border-[var(--brand-border)] bg-[var(--brand-input-bg)]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Diminuer la quantité"
                      className="flex h-9 w-9 items-center justify-center hover:bg-white/5 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                      aria-label="Augmenter la quantité"
                      className="flex h-9 w-9 items-center justify-center hover:bg-white/5 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-[var(--brand-muted)]">
                      Votre nom (optionnel)
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="h-9 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-xs text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--brand-muted)]">
                      Téléphone (suivi)
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="h-9 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-xs text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                    />
                  </div>
                </div>

                {orderSubmitted && (
                  <div className="flex items-center gap-2 border border-emerald-500/35 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Demande {orderSubmitted} enregistrée dans le suivi.</span>
                  </div>
                )}

                <div className="flex flex-col gap-2.5">
                  {canAddToCart && (
                    <button
                      type="button"
                      onClick={() =>
                        addToCart(product, quantity, {
                          size: selectedSize,
                          color: selectedColor,
                        })
                      }
                      className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[var(--brand-btn-bg)] px-5 text-sm font-semibold text-[var(--brand-btn-text)] transition-colors hover:bg-[var(--brand-btn-hover)] cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>Ajouter au panier</span>
                    </button>
                  )}

                  <a
                    href={directWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (!sending && customerName.trim() && customerPhone.trim() && !orderSubmitted) {
                        void handleRecordOrder();
                      }
                    }}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#128C7E] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0E7468]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {hasPrice && effectivePrice !== null
                        ? `Commander sur WhatsApp · ${(effectivePrice * quantity).toLocaleString(
                            'fr-FR'
                          )} ${product.currency}`
                        : 'Demander tarif & commande sur WhatsApp'}
                    </span>
                  </a>

                  {product.customizable && (
                    <Link
                      to={`/sur-mesure?modele=${encodeURIComponent(
                        product.name
                      )}&categorie=${encodeURIComponent(product.categoryName)}`}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[var(--brand-border-strong)] bg-[var(--brand-surface-glass)] px-5 text-sm font-medium text-[var(--brand-heading)] transition-colors hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)]"
                    >
                      <Scissors className="h-4 w-4 text-[var(--brand-accent)]" />
                      <span>Demander une personnalisation sur mesure</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-[var(--brand-surface-alt-glass)] py-14">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <h2 className="mb-8 font-display text-3xl font-semibold text-[var(--brand-heading)]">
              Autres créations de la maison
            </h2>
            <div className="grid gap-7 md:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
