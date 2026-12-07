import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import QueryState from "../../components/catalog/QueryState";
import { useAuth } from "../../hooks/useAuth";
import { isDemoUser } from "../../utils/isDemoUser";
import DemoReservations from "../../components/reservations/DemoReservations";
import ReservationCard from "../../components/reservations/ReservationCard";
import {
  cancelReservation,
  getMyReservations,
  getReservationMaterials,
  invalidateReservationQueries,
  reservationError,
} from "../../services/reservationService";

export default function ReservationsPage() {
  const { user } = useAuth();
  const readOnly = isDemoUser(user);
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState({ materiel: "", du: "", au: "" });
  const [filters, setFilters] = useState({});
  const [filterError, setFilterError] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const cancelling = useRef(false);
  const client = useQueryClient();
  const params = {
    page,
    limit: 12,
    ...filters,
    ...(status ? { statut: status } : {}),
  };
  const reservations = useQuery({
    queryKey: ["reservations", params],
    queryFn: () => getMyReservations(params),
  });
  const materials = useQuery({
    queryKey: ["reservations", "filter-materials"],
    queryFn: getReservationMaterials,
  });
  const cancel = useMutation({
    mutationFn: cancelReservation,
    onSuccess: async () => {
      if (
        page > 1 &&
        reservations.data?.reservations?.length === 1 &&
        status &&
        status !== "ANNULEE"
      )
        setPage((value) => value - 1);
      await invalidateReservationQueries(client);
      setSelected(null);
    },
  });
  function applyFilters(event) {
    event.preventDefault();
    const materiel = draft.materiel.trim();
    if (draft.du && draft.au && new Date(draft.du) >= new Date(draft.au)) {
      setFilterError("La date de début doit précéder la date de fin.");
      return;
    }
    setFilterError("");
    setPage(1);
    setFilters({
      ...(materiel ? { materiel } : {}),
      ...(draft.du ? { du: new Date(draft.du).toISOString() } : {}),
      ...(draft.au ? { au: new Date(draft.au).toISOString() } : {}),
    });
  }
  async function confirmCancel() {
    if (readOnly || !selected || cancelling.current) return;
    cancelling.current = true;
    setError("");
    try {
      await cancel.mutateAsync(selected._id);
    } catch (err) {
      setError(reservationError(err));
    } finally {
      cancelling.current = false;
    }
  }
  return (
    <>
      <h1 className="text-3xl font-bold">Mes réservations</h1>
      <p className="mt-2 text-slate-600">
        {readOnly ? "Consultez vos réservations en lecture seule." : "Consultez et gérez vos réservations."}
      </p>
      <label className="mt-7 block max-w-xs text-sm font-medium">
        Statut
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
        >
          <option value="">Tous les statuts</option>
          <option value="CONFIRMEE">Confirmée</option>
          <option value="EN_COURS">En cours</option>
          <option value="TERMINEE">Terminée</option>
          <option value="ANNULEE">Annulée</option>
        </select>
      </label>
      <form
        onSubmit={applyFilters}
        className="mt-5 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="text-sm font-medium">
          Matériel
          <select
            value={draft.materiel}
            onChange={(event) =>
              setDraft({ ...draft, materiel: event.target.value })
            }
            disabled={materials.isPending || materials.isError}
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">{materials.isPending ? "Chargement…" : "Tous les matériels"}</option>
            {materials.data?.map((item) => <option key={item._id} value={item._id}>{item.nom}{item.reference ? ` (${item.reference})` : ''}</option>)}
          </select>
        </label>
        {materials.isError && <div role="alert" className="text-sm text-red-700">Impossible de charger les matériels. <button type="button" onClick={() => materials.refetch()} className="font-semibold underline">Réessayer</button></div>}
        <label className="text-sm font-medium">
          Période à partir du
          <input
            type="datetime-local"
            value={draft.du}
            onChange={(event) => setDraft({ ...draft, du: event.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="text-sm font-medium">
          Période jusqu'au
          <input
            type="datetime-local"
            value={draft.au}
            onChange={(event) => setDraft({ ...draft, au: event.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <button
          type="submit"
          className="self-end rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          Appliquer les filtres
        </button>
        {filterError && (
          <p
            role="alert"
            className="text-sm text-red-700 sm:col-span-2 lg:col-span-4"
          >
            {filterError}
          </p>
        )}
        <p className="text-sm text-slate-600 sm:col-span-2 lg:col-span-4">
          Les réservations qui chevauchent la période sont affichées.
        </p>
      </form>
      <div className="mt-7">
        <QueryState query={reservations}>
          {reservations.data?.reservations?.length ? (
            <div className="space-y-4">
              {reservations.data.reservations.map((reservation) => (
                <ReservationCard
                  key={reservation._id}
                  reservation={reservation}
                  onCancel={readOnly ? undefined : (item) => {
                    setError("");
                    setSelected(item);
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
              Aucune réservation trouvée.
            </p>
          )}
          {reservations.data?.pagination?.pages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-8 flex items-center justify-between gap-4"
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm disabled:opacity-40"
              >
                Précédent
              </button>
              <span className="text-sm">
                Page {reservations.data.pagination.page} sur{" "}
                {reservations.data.pagination.pages}
              </span>
              <button
                type="button"
                disabled={page >= reservations.data.pagination.pages}
                onClick={() => setPage((value) => value + 1)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm disabled:opacity-40"
              >
                Suivant
              </button>
            </nav>
          )}
        </QueryState>
      </div>
      {readOnly && <DemoReservations />}
      {!readOnly && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 id="cancel-title" className="text-xl font-bold">
              Annuler cette réservation ?
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Cette action annule votre réservation.
            </p>
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={cancel.isPending}
                onClick={confirmCancel}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {cancel.isPending ? "Annulation…" : "Confirmer l’annulation"}
              </button>
              <button
                type="button"
                disabled={cancel.isPending}
                onClick={() => setSelected(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold"
              >
                Retour
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
