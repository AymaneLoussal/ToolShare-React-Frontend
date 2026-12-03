import api from '../api/client'

export async function getStores() { const { data } = await api.get('/magasins'); return data.magasins }
export async function getStore(id) { const { data } = await api.get(`/magasins/${encodeURIComponent(id)}`); return data.magasin }
export async function getMaterials(params) { const { data } = await api.get('/materiels', { params }); return data }
export async function getMaterial(id) { const { data } = await api.get(`/materiels/${encodeURIComponent(id)}`); return data.materiel }
