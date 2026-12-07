export function isDemoUser(user) {
  return Boolean(user?.isDemo || user?.email === 'demo.client@example.com')
}
