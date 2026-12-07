import { useEffect, useState } from "react";
import ReservationStatusBadge from "./ReservationStatusBadge";
function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Non renseignée"
    : date.toLocaleString("fr-FR");
}
function name(value, fallback) {
  return typeof value === "object" && value
    ? value.nom || value.reference || fallback
    : fallback;
}
export default function ReservationCard({ reservation, onCancel }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const canCancel =
    typeof onCancel === "function" && reservation.statut === "CONFIRMEE" &&
    new Date(reservation.dateDebut).getTime() > now;
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {name(reservation.materiel, "Matériel non renseigné")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {name(reservation.magasin, "Magasin non renseigné")}
          </p>
        </div>
        <ReservationStatusBadge status={reservation.statut} />
      </div>
      <dl className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
        <div>
          <dt>Début</dt>
          <dd>{formatDate(reservation.dateDebut)}</dd>
        </div>
        <div>
          <dt>Fin</dt>
          <dd>{formatDate(reservation.dateFin)}</dd>
        </div>
        <div>
          <dt>Durée</dt>
          <dd>{reservation.dureeHeures} h</dd>
        </div>
      </dl>
      {canCancel && (
        <button
          type="button"
          onClick={() => onCancel(reservation)}
          className="mt-5 text-sm font-semibold text-red-700 underline"
        >
          Annuler la réservation
        </button>
      )}
    </article>
  );
}
