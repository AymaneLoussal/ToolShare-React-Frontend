import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/client";
import QueryState from "../../components/catalog/QueryState";
import {
  Dialog,
  buttonClass,
  inputClass,
  secondaryClass,
} from "../../components/manager/ManagerUI";

export default function AdminStoresPage() {
  const client = useQueryClient();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const stores = useQuery({
    queryKey: ["admin", "stores", status],
    queryFn: async () =>
      (await api.get("/magasins", { params: status ? { actif: status } : {} }))
        .data.magasins,
  });
  const mutation = useMutation({
    mutationFn: async (action) =>
      action.kind === "save"
        ? action.id
          ? api.patch(
              `/magasins/${encodeURIComponent(action.id)}`,
              action.payload,
            )
          : api.post("/magasins", action.payload)
        : api.patch(
            `/magasins/${encodeURIComponent(action.id)}/${action.active ? "activer" : "desactiver"}`,
          ),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["admin"] }),
        client.invalidateQueries({ queryKey: ["stores"] }),
      ]);
      setPending(null);
      setForm(null);
    },
  });
  async function confirm() {
    if (busy.current) return;
    busy.current = true;
    setError("");
    try {
      await mutation.mutateAsync(pending);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.userMessage ||
          "Une erreur est survenue.",
      );
    } finally {
      busy.current = false;
    }
  }
  const visible =
    stores.data?.filter((store) =>
      `${store.nom} ${store.localisation || ""}`
        .toLocaleLowerCase()
        .includes(search.toLocaleLowerCase()),
    ) || [];
  return (
    <>
      <div className="flex flex-wrap justify-between gap-3">
        <h1 className="text-3xl font-bold">Gestion des magasins</h1>
        <button
          className={buttonClass}
          onClick={() => {
            setError("");
            setForm({ nom: "", localisation: "" });
          }}
        >
          Ajouter un magasin
        </button>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <label>
          Recherche
          <input
            className={inputClass}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label>
          Statut
          <select
            className={inputClass}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Tous</option>
            <option value="true">Actifs</option>
            <option value="false">Inactifs</option>
          </select>
        </label>
      </div>
      <div className="mt-6">
        <QueryState query={stores}>
          {visible.length ? (
            <div className="space-y-3">
              {visible.map((store) => (
                <article
                  key={store._id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h2 className="text-lg font-semibold">{store.nom}</h2>
                  <p>{store.localisation || "Localisation non renseignée"}</p>
                  <p className="text-sm text-slate-600">
                    {store.actif ? "Actif" : "Inactif"}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      className={secondaryClass}
                      onClick={() => {
                        setError("");
                        setForm({
                          id: store._id,
                          nom: store.nom,
                          localisation: store.localisation || "",
                        });
                      }}
                    >
                      Modifier
                    </button>
                    <button
                      className={secondaryClass}
                      onClick={() => {
                        setError("");
                        setPending({
                          kind: "status",
                          id: store._id,
                          active: !store.actif,
                          name: store.nom,
                        });
                      }}
                    >
                      {store.actif ? "Désactiver" : "Activer"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p>Aucun magasin trouvé.</p>
          )}
        </QueryState>
      </div>
      {form && !pending && (
        <Dialog
          title={form.id ? "Modifier le magasin" : "Ajouter un magasin"}
          onClose={() => setForm(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              setPending({
                kind: "save",
                id: form.id,
                payload: {
                  nom: form.nom.trim(),
                  localisation: form.localisation.trim(),
                },
              });
            }}
          >
            <label className="mt-4 block">
              Nom
              <input
                required
                maxLength={100}
                className={inputClass}
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
              />
            </label>
            <label className="mt-4 block">
              Localisation
              <input
                maxLength={200}
                className={inputClass}
                value={form.localisation}
                onChange={(e) =>
                  setForm({ ...form, localisation: e.target.value })
                }
              />
            </label>
            <button
              className={`${buttonClass} mt-4`}
              disabled={!form.nom.trim()}
            >
              Continuer
            </button>
          </form>
        </Dialog>
      )}
      {pending && (
        <Dialog
          title="Confirmer l’opération"
          onClose={() => {
            if (!mutation.isPending) setPending(null);
          }}
        >
          <p className="mt-4">{pending.payload?.nom || pending.name}</p>
          {error && (
            <p role="alert" className="mt-3 text-red-700">
              {error}
            </p>
          )}
          <button
            className={`${buttonClass} mt-4`}
            disabled={mutation.isPending}
            onClick={confirm}
          >
            Confirmer
          </button>
        </Dialog>
      )}
    </>
  );
}
