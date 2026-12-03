export function storeName(store, stores = []) { return (typeof store === 'object' && store ? store.nom : stores.find((item) => item._id === store)?.nom) || 'Magasin non renseigné' }
