import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { getMaterials, getStores } from "../../services/catalogService";
import MaterialCard from "../../components/catalog/MaterialCard";
import QueryState from "../../components/catalog/QueryState";

export function MaterialListing({ storeId }) {
  const [filters, setFilters] = useState({
    search: "",
    magasin: "",
    disponible: "",
  });
  const [page, setPage] = useState(1);
  const stores = useQuery({ queryKey: ["stores"], queryFn: getStores });
  const params = {
    page,
    limit: 12,
    ...(storeId || filters.magasin
      ? { magasin: storeId || filters.magasin }
      : {}),
    ...(filters.disponible !== ""
      ? { disponible: filters.disponible === "true" }
      : {}),
    ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
  };
  const materials = useQuery({
    queryKey: ["materials", params],
    queryFn: () => getMaterials(params),
  });
  function changeFilter(name, value) {
    setFilters((previous) => ({ ...previous, [name]: value }));
    setPage(1);
  }
  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100";
  return (
    <>
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-medium">
          Recherche
          <div className="relative">
            <input
              className={`${inputClass} pl-10`}
              value={filters.search}
              maxLength={100}
              onChange={(event) => changeFilter("search", event.target.value)}
              placeholder="Nom ou référence"
            />
            <Search
              className="absolute left-3 top-5 text-slate-400"
              size={18}
            />
          </div>
        </label>
        {!storeId && (
          <label className="text-sm font-medium">
            Magasin
            <select
              className={inputClass}
              value={filters.magasin}
              onChange={(event) => changeFilter("magasin", event.target.value)}
            >
              <option value="">Tous les magasins</option>
              {stores.data?.map((store) => (
                <option value={store._id} key={store._id}>
                  {store.nom}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="text-sm font-medium">
          Disponibilité
          <select
            className={inputClass}
            value={filters.disponible}
            onChange={(event) => changeFilter("disponible", event.target.value)}
          >
            <option value="">Toutes les disponibilités</option>
            <option value="true">Disponible</option>
            <option value="false">Indisponible</option>
          </select>
        </label>
      </div>
      <div className="mt-7">
        <QueryState query={stores}>
          <QueryState query={materials}>
            {materials.data?.materiels?.length ? (
              <>
                <p className="mb-4 text-sm text-slate-500">
                  {materials.data.pagination.total} résultat(s)
                </p>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {materials.data.materiels.map((material) => (
                    <MaterialCard
                      key={material._id}
                      material={material}
                      stores={stores.data}
                    />
                  ))}
                </div>
              </>
            ) : (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
                Aucun matériel ne correspond à votre recherche.
              </p>
            )}
            {materials.data?.pagination?.pages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-8 flex items-center justify-between gap-4"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium disabled:opacity-40"
                >
                  Précédent
                </button>
                <span className="text-sm text-slate-600">
                  Page {materials.data.pagination.page} sur{" "}
                  {materials.data.pagination.pages}
                </span>
                <button
                  type="button"
                  disabled={page >= materials.data.pagination.pages}
                  onClick={() => setPage((value) => value + 1)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium disabled:opacity-40"
                >
                  Suivant
                </button>
              </nav>
            )}
          </QueryState>
        </QueryState>
      </div>
    </>
  );
}
export default function CataloguePage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Catalogue matériel</h1>
      <p className="mb-8 mt-2 text-slate-600">
        Trouvez le matériel adapté à vos besoins.
      </p>
      <MaterialListing />
    </>
  );
}
