// Routes are declared here so Swagger and the integration reference cover the same API.
const id = { name: 'id', in: 'path', required: true, schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' } };
const query = (name, description, schema = { type: 'string' }, required = false) => ({ name, in: 'query', description, required, schema });
const str = { type: 'string' };
const object = (properties, required = []) => ({ type: 'object', properties, ...(required.length ? { required } : {}) });
const body = (schema) => ({ required: true, content: { 'application/json': { schema } } });
const pagination = [query('page', 'Page number, default 1', { type: 'integer', minimum: 1 }), query('limit', 'Page size, default 20', { type: 'integer', minimum: 1, maximum: 100 })];
const slot = { magasin: str, materiel: str, dateDebut: { type: 'string', format: 'date-time' }, dureeHeures: { type: 'number', exclusiveMinimum: true, minimum: 0 } };
const reservationFilters = [query('materiel', 'Equipment ID'), query('statut', 'Reservation status', { type: 'string', enum: ['CONFIRMEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'] }), query('du', 'Period start'), query('au', 'Period end'), ...pagination];
const schemas = {
  user: object({ _id: str, nom: str, email: str, role: str, actif: { type: 'boolean' }, magasin: { type: 'string', nullable: true }, creePar: { type: 'string', nullable: true }, createdAt: str, updatedAt: str }),
  magasin: object({ _id: str, nom: str, localisation: str, actif: { type: 'boolean' }, createdAt: str, updatedAt: str }),
  materiel: object({ _id: str, reference: str, nom: str, description: str, magasin: str, actif: { type: 'boolean' }, disponible: { type: 'boolean' }, createdAt: str, updatedAt: str }),
  reservation: object({ _id: str, utilisateur: {}, materiel: {}, magasin: {}, dateDebut: str, dateFin: str, dureeHeures: { type: 'number' }, statut: str, dateSortieReelle: { type: 'string', nullable: true }, dateRetourReelle: { type: 'string', nullable: true }, etatConstate: { type: 'string', nullable: true }, createdAt: str, updatedAt: str }),
  pagination: object({ page: { type: 'integer' }, limit: { type: 'integer' }, total: { type: 'integer' }, pages: { type: 'integer' } }),
};
function responseSchema(description) {
  const properties = {};
  for (const key of ['user', 'admin', 'magasin', 'materiel', 'reservation', 'pagination', 'users', 'magasins', 'materiels', 'reservations', 'mouvements', 'emprunts', 'token', 'message', 'installed', 'disponible', 'dateDebut', 'dateFin', 'status', 'uptime', 'timestamp', 'database']) {
    if (!new RegExp(`\\b${key}\\b`).test(description)) continue;
    const single = { admin: 'user', users: 'user', magasins: 'magasin', materiels: 'materiel', reservations: 'reservation', mouvements: 'reservation', emprunts: 'reservation' }[key] || key;
    const schema = schemas[single] || (['installed', 'disponible'].includes(key) ? { type: 'boolean' } : key === 'uptime' ? { type: 'number' } : str);
    properties[key] = ['users', 'magasins', 'materiels', 'reservations', 'mouvements', 'emprunts'].includes(key) ? { type: 'array', items: schema } : schema;
  }
  if (description.startsWith('{disponible,')) properties.materiel = str;
  return object(properties);
}
const paths = {};
function add(path, method, roles, summary, response, options = {}) {
  const parameters = [...(path.includes('{id}') ? [id] : []), ...(options.parameters || [])];
  const responses = {};
  for (const code of options.statuses || [options.created ? 201 : 200, 400, 401, 403, 404, 409]) {
    responses[code] = { description: code === 200 || code === 201 ? response : ({ 400: 'Invalid input', 401: 'Missing or invalid credentials', 403: 'Forbidden', 404: 'Not found', 409: 'Conflict', 503: 'Unavailable' }[code]) };
    if (code === 200 || code === 201) responses[code].content = { 'application/json': { schema: responseSchema(response) } };
  }
  paths[path] ||= {};
  paths[path][method] = { summary, description: `Roles: ${roles}. ${options.description || ''}`, security: roles === 'public' ? [] : [{ bearerAuth: [] }], ...(parameters.length ? { parameters } : {}), ...(options.body ? { requestBody: body(options.body) } : {}), responses };
}
add('/health', 'get', 'public', 'Health', '{status, uptime, timestamp, database}', { statuses: [200, 503] });
add('/installation/status', 'get', 'public', 'Installation status', '{installed}', { statuses: [200] });
add('/installation', 'post', 'public', 'Initial installation', '{message, admin}', { created: true, statuses: [201, 400, 409], body: object({ nom: str, email: str, motDePasse: str }, ['nom', 'email', 'motDePasse']) });
add('/auth/login', 'post', 'public', 'Sign in', '{token, user}', { statuses: [200, 400, 401, 403], body: object({ email: str, motDePasse: str }, ['email', 'motDePasse']) });
add('/auth/me', 'get', 'all', 'Current profile', '{user}', { statuses: [200, 401, 403] });
add('/auth/me', 'patch', 'all', 'Update current profile', '{user}', { body: object({ nom: str, email: str }) });
add('/auth/me/mot-de-passe', 'patch', 'all', 'Change password', '{message}', { body: object({ ancienMotDePasse: str, nouveauMotDePasse: str }, ['ancienMotDePasse', 'nouveauMotDePasse']) });
add('/magasins', 'get', 'all', 'List stores', '{magasins: Magasin[]}', { parameters: [query('actif', 'Admin only', { type: 'boolean' })] });
add('/magasins', 'post', 'ADMIN', 'Create store', '{magasin}', { created: true, body: object({ nom: str, localisation: str }, ['nom']) });
add('/magasins/{id}', 'get', 'all', 'Store details', '{magasin}');
add('/magasins/{id}', 'patch', 'ADMIN', 'Update store', '{magasin}', { body: object({ nom: str, localisation: str }) });
for (const action of ['activer', 'desactiver']) add(`/magasins/{id}/${action}`, 'patch', 'ADMIN', action + ' store', '{magasin}');
add('/users', 'get', 'ADMIN', 'List users', '{users: User[]}', { parameters: [query('role', 'Role'), query('actif', 'Active', { type: 'boolean' })] });
add('/users', 'post', 'ADMIN, GESTIONNAIRE', 'Create user', '{user}', { created: true, body: object({ nom: str, email: str, motDePasse: str, role: { type: 'string', enum: ['GESTIONNAIRE', 'UTILISATEUR'] }, magasin: str }, ['nom', 'email', 'motDePasse']) });
add('/users/{id}', 'get', 'ADMIN', 'User details', '{user}');
add('/users/{id}', 'patch', 'ADMIN', 'Update user', '{user}', { body: object({ nom: str, email: str }) });
for (const action of ['activer', 'desactiver']) add(`/users/{id}/${action}`, 'patch', 'ADMIN', action + ' user', '{user}');
add('/admin/gestionnaires/{id}/magasin', 'patch', 'ADMIN', 'Assign manager', '{user}', { body: object({ magasin: str }, ['magasin']) });
add('/materiels', 'get', 'all', 'Equipment catalogue', '{materiels: Materiel[], pagination: {page, limit, total, pages}}', { parameters: [...pagination, query('magasin', 'Store ID'), query('disponible', 'Availability', { type: 'boolean' }), query('actif', 'Active (admin/manager)', { type: 'boolean' }), query('search', 'Literal name or reference substring', { type: 'string', minLength: 1, maxLength: 100 })] });
add('/materiels', 'post', 'ADMIN, GESTIONNAIRE', 'Create equipment', '{materiel}', { created: true, body: object({ reference: str, nom: str, description: str, magasin: str }, ['reference', 'nom']) });
add('/materiels/{id}', 'get', 'all', 'Equipment details', '{materiel}');
add('/materiels/{id}', 'patch', 'GESTIONNAIRE (own store)', 'Update equipment', '{materiel}', { body: object({ reference: str, nom: str, description: str }) });
for (const action of ['desactiver', 'indisponible', 'remise-en-service']) add(`/materiels/{id}/${action}`, 'patch', 'GESTIONNAIRE (own store)', action + ' equipment', '{materiel}');
add('/reservations', 'get', 'ADMIN, GESTIONNAIRE', 'List reservations', '{reservations: Reservation[], pagination: {page, limit, total, pages}}', { parameters: [...reservationFilters, query('magasin', 'Store ID; admin only')] });
add('/reservations', 'post', 'UTILISATEUR', 'Create reservation', '{reservation}', { created: true, body: object(slot, Object.keys(slot)) });
add('/reservations/mes-reservations', 'get', 'UTILISATEUR', 'My reservations', '{reservations: Reservation[], pagination}', { parameters: reservationFilters });
add('/reservations/disponibilite', 'get', 'UTILISATEUR', 'Check availability', '{disponible, materiel, dateDebut, dateFin}', { parameters: Object.entries(slot).map(([name, schema]) => query(name, 'Required', schema, true)) });
add('/reservations/{id}', 'get', 'ADMIN, GESTIONNAIRE (own store), UTILISATEUR (owner)', 'Reservation details', '{reservation}');
add('/reservations/{id}/annuler', 'patch', 'UTILISATEUR (owner)', 'Cancel future confirmed reservation', '{reservation}');
add('/reservations/{id}/remise', 'patch', 'GESTIONNAIRE (own store)', 'Handover: CONFIRMEE → EN_COURS', '{reservation}');
add('/reservations/{id}/retour', 'patch', 'GESTIONNAIRE (own store)', 'Return: EN_COURS → TERMINEE', '{reservation}', { body: object({ etatConstate: { type: 'string', enum: ['BON', 'ENDOMMAGE'] } }, ['etatConstate']) });
add('/mouvements', 'get', 'ADMIN, GESTIONNAIRE', 'List movements (maximum 200)', '{mouvements: Reservation[]}', { parameters: [query('magasin', 'Admin only'), query('enRetard', 'Only overdue', { type: 'boolean' })] });
add('/mouvements/retards', 'get', 'ADMIN, GESTIONNAIRE', 'List overdue movements (maximum 200)', '{emprunts: Reservation[]}', { parameters: [query('magasin', 'Admin only')] });
module.exports = paths;
