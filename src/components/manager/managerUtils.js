export const formatDate = (value) => value && !Number.isNaN(new Date(value).getTime()) ? new Date(value).toLocaleString('fr-FR') : '—'
export const displayName = (value) => typeof value === 'object' && value ? value.nom || value.reference || 'Non renseigné' : 'Non renseigné'
