module.exports = {
  collectCoverageFrom: ["**/*.{ts,tsx}", "!**/*.d.ts"],
  coverageDirectory: "<rootDir>/../coverage",
  moduleDirectories: ["node_modules"],
  moduleNameMapper: { "\\.s?css$": "identity-obj-proxy" },
  rootDir: "src",
  setupFiles: ["<rootDir>/../jest.setup.js"],
  setupFilesAfterEnv: ["@testing-library/jest-dom"],
  testEnvironment: "jsdom",
  // Jest's default, and the bare name "babel-jest", load a copy that runs
  // Babel 7.
  transform: { "\\.[jt]sx?$": require.resolve("babel-jest") },
};
