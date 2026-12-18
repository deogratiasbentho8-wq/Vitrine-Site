import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import { buildCartWhatsAppUrl } from '../services/whatsapp.ts';
import { MediaFrame } from './MediaFrame.tsx';

export function CartDrawer() {
  const {
    data: { config },
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    showToast,
  } = useStudio();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    whatsappUrl: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const currency = cart[0]?.product.currency || 'FCFA';

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Veuillez renseigner votre nom et votre numéro de téléphone.');
      return;
    }

    const lineItems = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      quantity: item.quantity,
      unitPrice: item.product.promoPrice ?? item.product.price ?? 0,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
    }));

    setSubmitting(true);
    try {
      const res = await databaseService.createOrderRequest({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        notes: notes.trim(),
        items: lineItems,
        currency,
        source: 'whatsapp',
      });

      const waUrl = buildCartWhatsAppUrl({
        whatsappNumber: config.contact.whatsapp,
        companyName: config.companyName,
        items: lineItems,
        currency,
        customerName,
        customerPhone,
        deliveryAddress,
        notes: notes ? `${notes} (Réf. ${res.orderNumber})` : `Réf. ${res.orderNumber}`,
      });

      setConfirmedOrder({
        orderNumber: res.orderNumber,
        whatsappUrl: waUrl,
      });
      clearCart();
      showToast(`Commande ${res.orderNumber} enregistrée.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panier et commande"
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-[var(--brand-border)] bg-[var(--brand-card-solid)] text-[var(--brand-ink)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--brand-border)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[var(--brand-accent)]" />
            <h2 className="font-display text-2xl font-semibold text-[var(--brand-heading)]">
              Votre sélection
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setIsCartOpen(false);
            }}
            aria-label="Fermer le panier"
            className="inline-flex h-10 w-10 items-center justify-center border border-[var(--brand-border)] text-[var(--brand-ink)] hover:border-[var(--brand-border-strong)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrder ? (
            <div className="border border-emerald-500/35 bg-emerald-950/40 p-6 space-y-4">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                <span>Demande enregistrée · {confirmedOrder.orderNumber}</span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--brand-ink)]/85">
                Votre commande est enregistrée dans notre suivi atelier. Transmettez-la sur WhatsApp ci-dessous pour finaliser la confirmation et la livraison.
              </p>
              <div className="flex flex-col gap-2.5">
                <a
                  href={confirmedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 bg-[#128C7E] px-4 text-sm font-medium text-white hover:bg-[#0E7468]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Ouvrir WhatsApp avec ma commande</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setIsCartOpen(false);
                  }}
                  className="inline-flex h-10 items-center justify-center border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-4 text-xs font-medium text-[var(--brand-heading)] cursor-pointer"
                >
                  Continuer la visite
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-display text-2xl text-[var(--brand-heading)]">Votre panier est vide</p>
              <p className="text-sm text-[var(--brand-muted)]">
                Les créations marquées « Disponible » avec tarif défini peuvent être ajoutées au panier. Pour une tenue personnalisée, utilisez l’espace Sur mesure.
              </p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[var(--brand-border)]">
                {cart.map(({ product, quantity, selectedSize, selectedColor }) => {
                  const unit = product.promoPrice ?? product.price ?? 0;
                  return (
                    <li
                      key={`${product.id}-${selectedSize || ''}-${selectedColor || ''}`}
                      className="flex gap-4 py-4"
                    >
                      <div className="w-20 shrink-0">
                        <MediaFrame
                          src={product.imageUrl}
                          alt={product.name}
                          aspectClass="aspect-square"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-[var(--brand-heading)]">
                              {product.name}
                            </h3>
                            {(selectedSize || selectedColor) && (
                              <p className="text-xs text-[var(--brand-muted)]">
                                {[selectedSize, selectedColor].filter(Boolean).join(' · ')}
                              </p>
                            )}
                            <p className="text-xs text-[var(--brand-muted)] tabular-nums">
                              {unit.toLocaleString('fr-FR')} {product.currency} / unité
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id, selectedSize, selectedColor)}
                            aria-label={`Retirer ${product.name}`}
                            className="p-1 text-[var(--brand-muted)] hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[var(--brand-border)] bg-[var(--brand-input-bg)]">
                            <button
                              type="button"
                              aria-label="Diminuer la quantité"
                              onClick={() =>
                                updateCartQuantity(product.id, quantity - 1, selectedSize, selectedColor)
                              }
                              className="flex h-8 w-8 items-center justify-center hover:bg-white/5 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Augmenter la quantité"
                              onClick={() =>
                                updateCartQuantity(product.id, quantity + 1, selectedSize, selectedColor)
                              }
                              className="flex h-8 w-8 items-center justify-center hover:bg-white/5 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[var(--brand-heading)] tabular-nums">
                            {(unit * quantity).toLocaleString('fr-FR')} {product.currency}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <form onSubmit={handleSubmitOrder} className="space-y-3 border-t border-[var(--brand-border)] pt-5">
                <h3 className="text-sm font-semibold text-[var(--brand-heading)]">
                  Finaliser la demande par WhatsApp
                </h3>

                {formError && (
                  <p className="border border-red-400/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                    {formError}
                  </p>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--brand-ink)]">
                    Nom complet *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="h-10 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--brand-ink)]">
                    Téléphone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="h-10 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--brand-ink)]">
                    Adresse de livraison (optionnel)
                  </label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="h-10 w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] px-3 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--brand-ink)]">
                    Précisions
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border border-[var(--brand-border)] bg-[var(--brand-input-bg)] p-3 text-sm text-[var(--brand-ink)] outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-[var(--brand-border)] pt-4 text-base font-semibold text-[var(--brand-heading)] tabular-nums">
                  <span>Total estimé</span>
                  <span>
                    {cartSubtotal.toLocaleString('fr-FR')} {currency}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#128C7E] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0E7468] disabled:opacity-60 cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{submitting ? 'Enregistrement...' : 'Envoyer la commande via WhatsApp'}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
