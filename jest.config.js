module.exports = {
  collectCoverageFrom: ["**/*.{js,jsx}"],
  coverageDirectory: "<rootDir>/../coverage",
  moduleDirectories: ["node_modules"],
  moduleNameMapper: { "\\.s?css$": "identity-obj-proxy" },
  rootDir: "src",
  setupFilesAfterEnv: ["@testing-library/jest-dom"],
  testEnvironment: "jsdom",
};
