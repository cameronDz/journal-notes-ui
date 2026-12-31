module.exports = {
  collectCoverageFrom: ["**/*.{ts,tsx}", "!**/*.d.ts"],
  coverageDirectory: "<rootDir>/../coverage",
  moduleDirectories: ["node_modules"],
  moduleNameMapper: { "\\.s?css$": "identity-obj-proxy" },
  rootDir: "src",
  setupFiles: ["<rootDir>/../jest.setup.js"],
  setupFilesAfterEnv: ["@testing-library/jest-dom"],
  testEnvironment: "jsdom",
  // The project's babel-jest, so tests compile with the project's
  // @babel/core 8. By default, and for the bare name "babel-jest", jest-config
  // uses its own babel-jest, which runs jest-config's @babel/core 7.
  transform: { "\\.[jt]sx?$": require.resolve("babel-jest") },
};
