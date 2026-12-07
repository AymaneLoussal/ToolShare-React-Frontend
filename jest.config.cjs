module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/test'],
  moduleNameMapper: { '^.*config/demo$': '<rootDir>/test/demo-config.cjs' },
  setupFiles: ['<rootDir>/test/polyfills.cjs'],
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  clearMocks: true,
}
