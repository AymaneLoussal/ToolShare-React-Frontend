export const rolePaths = Object.freeze({ UTILISATEUR: '/client', GESTIONNAIRE: '/gestionnaire', ADMIN: '/administrateur' })
export function rolePath(role) { return rolePaths[role] || '/403' }
