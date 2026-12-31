const babelJest = require.resolve("babel-jest");

// react-router and these dependencies of it ship only ES modules.
const esmPackages = "react-router|@remix-run[\\\\/]route-pattern|cookie-es";
const esmPackagesInStore =
  "react-router@|@remix-run\\+route-pattern@|cookie-es@";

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
  transform: {
    [`[\\\\/](${esmPackages})[\\\\/].+\\.m?js$`]: [
      babelJest,
      {
        babelrc: false,
        configFile: false,
        plugins: [require.resolve("./scripts/babel-plugin-import-meta.js")],
        presets: [["@babel/preset-env", { targets: { node: "current" } }]],
      },
    ],
    "\\.[jt]sx?$": babelJest,
  },
  transformIgnorePatterns: [
    `node_modules[\\\\/](?!\\.pnpm|(${esmPackages})[\\\\/])`,
    `node_modules[\\\\/]\\.pnpm[\\\\/](?!${esmPackagesInStore})`,
  ],
};
