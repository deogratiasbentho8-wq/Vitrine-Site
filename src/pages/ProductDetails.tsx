import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import { buildProductWhatsAppUrl } from '../services/whatsapp.ts';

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
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  if (!product) {
    return (
      <section className="bg-[var(--brand-surface)] py-24">
        <div className="mx-auto max-w-xl px-4 text-center space-y-4">
          <h1 className="font-display text-4xl font-semibold text-[var(--brand-primary)]">
            Produit introuvable
          </h1>
          <p className="text-sm text-[var(--brand-muted)]">
            Cette référence n’est plus disponible ou a été déplacée dans le catalogue.
          </p>
          <Link
            to="/boutique"
            className="inline-flex h-11 items-center bg-[var(--brand-primary)] px-6 text-sm font-medium text-white"
          >
            Retour à la boutique
          </Link>
        </div>
      </section>
    );
  }

  const effectivePrice = product.promoPrice ?? product.price;
  const hasPromo = Boolean(product.promoPrice && product.promoPrice < product.price);
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  const directWhatsappUrl = buildProductWhatsAppUrl({
    whatsappNumber: config.contact.whatsapp,
    companyName: config.companyName,
    productName: product.name,
    quantity,
    unitPrice: effectivePrice,
    currency: product.currency,
    customerName: customerName.trim() || undefined,
    notes: orderSubmitted ? `Référence enregistrée : ${orderSubmitted}` : undefined,
  });

  const handleRecordOrder = async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      return;
    }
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
            unitPrice: effectivePrice,
          },
        ],
        currency: product.currency,
        source: 'whatsapp',
      });
      setOrderSubmitted(res.orderNumber);
      showToast(`Demande ${res.orderNumber} enregistrée.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Erreur lors de l’enregistrement de la demande.',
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
          offers: {
            '@type': 'Offer',
            price: effectivePrice,
            priceCurrency: 'EUR',
            availability: product.inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        }}
      />

      <section className="border-b border-black/8 bg-[var(--brand-surface)] py-10 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Link
            to="/boutique"
            className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-[var(--brand-muted)] hover:text-[var(--brand-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour au catalogue</span>
          </Link>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Visuel principal */}
            <div className="lg:col-span-7 border border-black/10 bg-white p-2">
              <MediaFrame
                src={product.imageUrl}
                alt={product.name}
                aspectClass="aspect-[4/3]"
                fallbackLabel={product.name}
              />
            </div>

            {/* Module d'achat contigu */}
            <div className="lg:col-span-5 border border-black/10 bg-white p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-[var(--brand-muted)]">
                  <span>{product.categoryName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{product.sku}</span>
                  <span aria-hidden="true">·</span>
                  <span className={product.inStock ? 'text-emerald-800 font-medium' : 'text-red-700'}>
                    {product.inStock ? `En stock (${product.stock})` : 'Sur fabrication'}
                  </span>
                </div>

                <h1 className="font-display text-3xl font-semibold leading-tight text-[var(--brand-primary)] sm:text-4xl">
                  {product.name}
                </h1>

                <div className="flex items-baseline gap-3 pt-1 tabular-nums">
                  <span className="text-2xl font-semibold text-[var(--brand-primary)]">
                    {effectivePrice.toLocaleString('fr-FR')} {product.currency}
                  </span>
                  {hasPromo && (
                    <span className="text-base text-[var(--brand-muted)] line-through">
                      {product.price.toLocaleString('fr-FR')} {product.currency}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[var(--brand-ink)]">{product.description}</p>

              {(product.materials || product.dimensions) && (
                <dl className="space-y-2 border-t border-b border-black/8 py-4 text-xs">
                  {product.materials && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--brand-muted)]">Matériaux</dt>
                      <dd className="text-right font-medium text-[var(--brand-ink)]">
                        {product.materials}
                      </dd>
                    </div>
                  )}
                  {product.dimensions && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--brand-muted)]">Dimensions</dt>
                      <dd className="text-right font-medium text-[var(--brand-ink)] tabular-nums">
                        {product.dimensions}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {/* Sélecteur de quantité + coordonnées optionnelles */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--brand-ink)]">Quantité</span>
                  <div className="inline-flex items-center border border-black/15 bg-[var(--brand-surface)]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Diminuer la quantité"
                      className="flex h-9 w-9 items-center justify-center hover:bg-black/5 cursor-pointer"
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
                      className="flex h-9 w-9 items-center justify-center hover:bg-black/5 cursor-pointer"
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
                      placeholder="Ex. Marc Leroy"
                      className="h-9 w-full border border-black/15 bg-[var(--brand-surface)] px-3 text-xs outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--brand-muted)]">
                      Téléphone (suivi commande)
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+33 6..."
                      className="h-9 w-full border border-black/15 bg-[var(--brand-surface)] px-3 text-xs outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>
                </div>

                {orderSubmitted && (
                  <div className="flex items-center gap-2 border border-emerald-700/25 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Demande {orderSubmitted} enregistrée dans notre suivi.</span>
                  </div>
                )}

                <div className="flex flex-col gap-2.5 pt-1">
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
                      Commander sur WhatsApp · {(effectivePrice * quantity).toLocaleString('fr-FR')}{' '}
                      {product.currency}
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => addToCart(product, quantity)}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[var(--brand-primary)] bg-white px-5 text-sm font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-primary)] hover:text-white cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Ajouter au panier</span>
                  </button>
                </div>

                <p className="text-xs leading-relaxed text-[var(--brand-muted)]">
                  La demande WhatsApp pré-remplit automatiquement la référence, la quantité et le prix affiché. Aucun paiement en ligne n’est débité automatiquement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <h2 className="mb-8 font-display text-3xl font-semibold text-[var(--brand-primary)]">
              Autres pièces du catalogue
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
