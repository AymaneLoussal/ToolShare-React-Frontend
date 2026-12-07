const { test, mock } = require('node:test');
const assert = require('node:assert/strict');
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-never-deployed';
const authService = require('../src/services/auth.service');
const authenticate = require('../src/middlewares/authenticate');
const { signToken, verifyToken } = require('../src/utils/token');
const demo = { _id: 'demo-id', role: 'UTILISATEUR', email: 'demo.client@example.com', isDemo: true };
async function request(method, originalUrl, user) {
  const stub = mock.method(authService, 'getUserFromToken', async () => user);
  let nextCalled = false;
  try {
    await authenticate({ headers: { authorization: 'Bearer fake' }, method, originalUrl }, {}, () => { nextCalled = true; });
    return nextCalled;
  } finally { stub.mock.restore(); }
}
test('demo permits approved reads only and denies writes, admin routes and other reservations', async () => {
  process.env.DEMO_ENABLED = 'true';
  for (const path of ['/api/auth/me', '/api/magasins', '/api/materiels/abc', '/api/reservations/disponibilite?materiel=abc']) {
    assert.equal(await request('GET', path, demo), true);
  }
  for (const [method, path] of [['POST','/api/reservations'],['PATCH','/api/auth/me'],['PATCH','/api/auth/me/mot-de-passe'],['GET','/api/users'],['GET','/api/reservations/abc']]) {
    await assert.rejects(request(method, path, demo), { statusCode: 403 });
  }
  await assert.rejects(request('GET','/api/materiels',{...demo,role:'ADMIN'}),{statusCode:403});
  assert.equal(await request('POST','/api/reservations',{email:'normal@example.test',role:'UTILISATEUR'}),true);
  process.env.DEMO_ENABLED = 'false';
  await assert.rejects(request('GET','/api/materiels',demo),{statusCode:403});
});
test('demo token expires after 30 minutes', () => {
  const payload = verifyToken(signToken(demo));
  assert.equal(payload.exp-payload.iat,1800);
});
test('role middleware rejects unauthorized roles', () => {
  const authorize = require('../src/middlewares/authorize');
  assert.throws(() => authorize('ADMIN')({user:demo},{},()=>{}), {statusCode:403});
});
