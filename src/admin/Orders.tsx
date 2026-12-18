import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import type {
  AppointmentRequest,
  ContactMessage,
  CustomCreationRequest,
  OrderRequest,
  OrderStatus,
} from '../types/index.ts';

interface AdminOrdersProps {
  token: string;
  orders: OrderRequest[];
  customOrders: CustomCreationRequest[];
  appointments: AppointmentRequest[];
  messages: ContactMessage[];
  onChanged: () => Promise<void>;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  nouvelle: 'Nouvelle',
  en_cours: 'En atelier',
  confirmee: 'Confirmée',
  annulee: 'Annulée',
};

const APPOINTMENT_STATUS_LABELS: Record<AppointmentRequest['status'], string> = {
  en_attente: 'En attente',
  confirme: 'Confirmé',
  termine: 'Terminé',
  annule: 'Annulé',
};

export function AdminOrders({
  token,
  orders,
  customOrders,
  appointments,
  messages,
  onChanged,
}: AdminOrdersProps) {
  const { showToast } = useStudio();
  const [zoomedRefImage, setZoomedRefImage] = useState<string | null>(null);

  const handleOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      await databaseService.updateOrderStatus(token, id, status);
      await onChanged();
      showToast('Statut de commande mis à jour.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de mise à jour.', 'error');
    }
  };

  const handleCustomOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      await databaseService.updateCustomOrderStatus(token, id, status);
      await onChanged();
      showToast('Statut de la demande sur mesure mis à jour.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de mise à jour.', 'error');
    }
  };

  const handleAppointmentStatus = async (id: string, status: AppointmentRequest['status']) => {
    try {
      await databaseService.updateAppointmentStatus(token, id, status);
      await onChanged();
      showToast('Statut du rendez-vous mis à jour.');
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
    <div className="space-y-12">
      {/* 1. Commandes sur mesure */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Demandes sur mesure ({customOrders.length})
          </h2>
          <p className="text-xs text-slate-500">
            Demandes envoyées depuis le formulaire Sur Mesure avec événement, mensurations et photo d’inspiration.
          </p>
        </div>

        {customOrders.length === 0 ? (
          <div className="border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Aucune demande sur mesure enregistrée pour le moment.
          </div>
        ) : (
          <div className="space-y-3">
            {customOrders.map((req) => (
              <div
                key={req.id}
                className="border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start"
              >
                <div className="flex gap-4">
                  {req.referenceImageUrl && (
                    <button
                      type="button"
                      onClick={() => setZoomedRefImage(req.referenceImageUrl || null)}
                      className="h-20 w-20 shrink-0 border border-slate-200 overflow-hidden cursor-pointer"
                      aria-label="Agrandir l’image d’inspiration"
                    >
                      <img
                        src={req.referenceImageUrl}
                        alt="Inspiration client"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        {req.referenceNumber}
                      </span>
                      <span>·</span>
                      <span className="font-medium text-slate-800">{req.customerName}</span>
                      <span>·</span>
                      <span>{req.customerPhone}</span>
                      {req.desiredDate && (
                        <>
                          <span>·</span>
                          <span>Souhaité pour le {req.desiredDate}</span>
                        </>
                      )}
                    </div>
                    <div className="text-xs font-semibold text-[#C8A96A]">
                      {req.garmentCategory} · {req.eventType}
                    </div>
                    {req.measurements && (
                      <div className="text-xs text-slate-600">
                        Mensurations / Taille : {req.measurements}
                      </div>
                    )}
                    <p className="text-sm text-slate-700">{req.description}</p>
                  </div>
                </div>

                <select
                  value={req.status}
                  onChange={(e) => handleCustomOrderStatus(req.id, e.target.value as OrderStatus)}
                  className="h-9 shrink-0 border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#0B0B0C]"
                >
                  {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Rendez-vous styliste */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Rendez-vous styliste ({appointments.length})
          </h2>
          <p className="text-xs text-slate-500">
            Demandes de rendez-vous privé pour essayage, prise de mesures ou conseil.
          </p>
        </div>

        {appointments.length === 0 ? (
          <div className="border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Aucun rendez-vous programmé pour le moment.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Référence</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Date souhaitée</th>
                  <th className="px-4 py-3 font-medium">Prestation</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((rdv) => (
                  <tr key={rdv.id} className="align-top">
                    <td className="px-4 py-3 font-mono-tabular text-xs font-semibold text-slate-900">
                      {rdv.referenceNumber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{rdv.customerName}</div>
                      <div className="text-xs text-slate-600">{rdv.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{rdv.preferredDate}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div className="font-medium">{rdv.serviceType}</div>
                      {rdv.notes && <div className="text-slate-500">{rdv.notes}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={rdv.status}
                        onChange={(e) =>
                          handleAppointmentStatus(
                            rdv.id,
                            e.target.value as AppointmentRequest['status']
                          )
                        }
                        className="h-8 border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 outline-none focus:border-[#0B0B0C]"
                      >
                        {(
                          Object.keys(APPOINTMENT_STATUS_LABELS) as AppointmentRequest['status'][]
                        ).map((st) => (
                          <option key={st} value={st}>
                            {APPOINTMENT_STATUS_LABELS[st]}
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

      {/* 3. Commandes Boutique & WhatsApp */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Commandes Boutique &amp; WhatsApp ({orders.length})
          </h2>
          <p className="text-xs text-slate-500">
            Commandes initiées depuis les fiches créations ou la sélection panier.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Aucune commande enregistrée pour l’instant.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Référence</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Pièces</th>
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
                          {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                          {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                        </div>
                      ))}
                      {order.notes && (
                        <div className="text-slate-500 italic">Note : {order.notes}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">
                      {order.totalLabel === 'sur devis'
                        ? 'Sur devis'
                        : order.totalAmount > 0
                          ? `${order.totalAmount.toLocaleString('fr-FR')} ${order.currency}`
                          : 'Sur devis'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="h-8 border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 outline-none focus:border-[#0B0B0C]"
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

      {/* 4. Messages visiteurs */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Messages visiteurs ({messages.length})
          </h2>
          <p className="text-xs text-slate-500">
            Messages reçus depuis le formulaire de la page Contact.
          </p>
        </div>

        {messages.length === 0 ? (
          <div className="border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            Aucun message reçu pour le moment.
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
                  <div className="text-sm font-semibold text-[#0B0B0C]">{msg.subject}</div>
                  <p className="text-sm leading-relaxed text-slate-600">{msg.message}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleMessageStatus(msg.id, msg.status === 'nouveau' ? 'traite' : 'nouveau')
                  }
                  className={`h-8 shrink-0 border px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    msg.status === 'traite'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  {msg.status === 'traite' ? 'Traité' : 'Marquer comme traité'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {zoomedRefImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="relative max-w-2xl bg-white p-2">
            <button
              type="button"
              onClick={() => setZoomedRefImage(null)}
              aria-label="Fermer l’aperçu"
              className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center bg-[#0B0B0C] text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={zoomedRefImage}
              alt="Image d’inspiration client"
              className="max-h-[80vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
