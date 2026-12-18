import React from 'react';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import type { ContactMessage, OrderRequest, OrderStatus } from '../types/index.ts';

interface AdminOrdersProps {
  token: string;
  orders: OrderRequest[];
  messages: ContactMessage[];
  onChanged: () => Promise<void>;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  nouvelle: 'Nouvelle',
  en_cours: 'En traitement',
  confirmee: 'Confirmée',
  annulee: 'Annulée',
};

export function AdminOrders({ token, orders, messages, onChanged }: AdminOrdersProps) {
  const { showToast } = useStudio();

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      await databaseService.updateOrderStatus(token, id, status);
      await onChanged();
      showToast('Statut de commande mis à jour.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de mise à jour.', 'error');
    }
  };

  const handleMessageStatus = async (id: string, status: ContactMessage['status']) => {
    try {
      await databaseService.updateMessageStatus(token, id, status);
      await onChanged();
      showToast('Statut du message mis à jour.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de mise à jour.', 'error');
    }
  };

  return (
    <div className="space-y-10">
      {/* Commandes WhatsApp & Boutique */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Commandes &amp; Demandes WhatsApp ({orders.length})
          </h2>
          <p className="text-xs text-slate-500">
            Chaque commande envoyée depuis le panier ou une fiche produit est consignée ici pour suivi commercial.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="border border-slate-200 bg-white p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900">Aucune commande enregistrée pour l’instant</p>
            <p className="text-xs text-slate-500">
              Testez le panier ou la commande WhatsApp depuis la page Boutique pour voir apparaître une demande ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Référence</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Articles</th>
                  <th className="px-4 py-3 font-medium text-right">Montant</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="align-top hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="font-mono-tabular text-xs font-semibold text-slate-900">
                        {order.orderNumber}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{order.customerName}</div>
                      <div className="text-xs text-slate-600">{order.customerPhone}</div>
                      {order.deliveryAddress && (
                        <div className="text-xs text-slate-500">{order.deliveryAddress}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 space-y-1">
                      {order.items.map((item, idx) => (
                        <div key={`${item.productId}-${idx}`}>
                          {item.productName} × {item.quantity}
                        </div>
                      ))}
                      {order.notes && (
                        <div className="text-slate-500 italic">Note : {order.notes}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">
                      {order.totalAmount.toLocaleString('fr-FR')} {order.currency}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="h-8 border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 outline-none focus:border-[#0B172A]"
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Messages de contact */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Messages du formulaire de contact ({messages.length})
          </h2>
          <p className="text-xs text-slate-500">
            Demandes de devis et prises de contact envoyées depuis la page Contact.
          </p>
        </div>

        {messages.length === 0 ? (
          <div className="border border-slate-200 bg-white p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900">Aucun message reçu pour le moment</p>
            <p className="text-xs text-slate-500">
              Les messages soumis via le formulaire Contact apparaîtront dans cette liste.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">{msg.name}</span>
                    <span>·</span>
                    <span>{msg.email}</span>
                    {msg.phone && (
                      <>
                        <span>·</span>
                        <span>{msg.phone}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{new Date(msg.createdAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#0B172A]">{msg.subject}</div>
                  <p className="text-sm leading-relaxed text-slate-600">{msg.message}</p>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleMessageStatus(msg.id, msg.status === 'nouveau' ? 'traite' : 'nouveau')
                    }
                    className={`h-8 border px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      msg.status === 'traite'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    {msg.status === 'traite' ? 'Traité' : 'Marquer comme traité'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
