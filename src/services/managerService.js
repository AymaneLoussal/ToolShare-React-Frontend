import api from "../api/client";

export async function managerMaterials(params) {
  return (await api.get("/materiels", { params })).data;
}
export async function managerReservations(params) {
  return (await api.get("/reservations", { params })).data;
}
export async function managerOverdue() {
  return (await api.get("/mouvements/retards")).data.emprunts;
}
export async function allPages(fetchPage, key, params = {}) {
  const first = await fetchPage({ ...params, page: 1, limit: 100 });
  const items = [...first[key]];
  for (let page = 2; page <= first.pagination.pages; page++) {
    const result = await fetchPage({ ...params, page, limit: 100 });
    items.push(...result[key]);
  }
  return items;
}
export async function saveMaterial({ id, payload }) {
  return id
    ? api.patch(`/materiels/${encodeURIComponent(id)}`, payload)
    : api.post("/materiels", payload);
}
export async function materialAction({ id, action }) {
  return api.patch(`/materiels/${encodeURIComponent(id)}/${action}`);
}
export async function reservationAction({ id, action, condition }) {
  return api.patch(
    `/reservations/${encodeURIComponent(id)}/${action}`,
    action === "retour" ? { etatConstate: condition } : undefined,
  );
}
export function managerError(error) {
  
  if (error?.response?.status === 409)
    return (
      error.response.data?.message ||
      "La situation a changé. Actualisez et réessayez."
    );
  return (
    error?.response?.data?.message ||
    error?.userMessage ||
    "Une erreur est survenue. Veuillez réessayer."
  );
}
export function invalidateManager(client) {
  return Promise.all(
    ["manager", "materials", "material", "reservations", "availability"].map(
      (key) => client.invalidateQueries({ queryKey: [key] }),
    ),
  );
}
