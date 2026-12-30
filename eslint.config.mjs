import js from "@eslint/js";
import eslintReact from "@eslint-react/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import importX, { createNodeResolver } from "eslint-plugin-import-x";
import prettier from "eslint-plugin-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";

// @eslint-react ships its own copies of the react-hooks rules. Keep React's
// official ones and turn the copies off, so each problem is reported once.
const eslintReactHooksCopiesOff = Object.fromEntries(
  Object.keys(
    eslintReact.configs["disable-conflict-eslint-plugin-react-hooks"].rules,
  ).map((rule) => [rule.replace(/^react-hooks\//, "@eslint-react/"), "off"]),
);

export default [
  {
    // Global ignores (replaces .eslintignore). node_modules is ignored by default.
    ignores: ["dist/", "src/assets/", "**/*.html"],
  },
  {
    files: ["**/*.{js,jsx,mjs,ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
      },
    },
    plugins: {
      "@eslint-react": eslintReact,
      "react-hooks": reactHooks,
      "import-x": importX,
      prettier,
    },
    settings: {
      "import-x/extensions": [".js", ".jsx", ".mjs", ".ts", ".tsx"],
      "import-x/parsers": {
        "@typescript-eslint/parser": [".ts", ".tsx"],
      },
      "import-x/resolver-next": [
        createNodeResolver({
          extensions: [".js", ".jsx", ".ts", ".tsx", ".json"],
        }),
      ],
    },
    rules: {
      ...js.configs.recommended.rules,
      ...eslintReact.configs.recommended.rules,
      ...eslintReactHooksCopiesOff,
      "@eslint-react/dom-no-unknown-property": "error",
      "@eslint-react/dom-no-unsafe-target-blank": "error",
      ...reactHooks.configs.recommended.rules,
      // New in react-hooks 7 and @eslint/js 10. The existing code breaks
      // them, so they warn until that code is refactored.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/globals": "warn",
      "react-hooks/immutability": "warn",
      "no-useless-assignment": "warn",
      "import-x/no-unresolved": "error",
      "import-x/named": "error",
      "import-x/default": "error",
      "import-x/namespace": "error",
      "import-x/no-absolute-path": "error",
      "import-x/no-dynamic-require": "error",
      "import-x/no-self-import": "error",
      "import-x/no-cycle": "error",
      "import-x/no-useless-path-segments": "error",
      "prettier/prettier": "error",
      "no-self-compare": "off",
      semi: ["error", "always"],
      "semi-spacing": [
        "error",
        {
          before: false,
          after: true,
        },
      ],
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-console": "warn",
      "prefer-const": "error",
      "no-var": "error",
      "object-shorthand": "error",
      "prefer-template": "error",
      "template-curly-spacing": "error",
      "arrow-spacing": "error",
      "comma-dangle": ["error", "always-multiline"],
      "eol-last": "error",
      indent: ["error", 2],
      quotes: ["error", "double", { avoidEscape: true }],
      "jsx-quotes": ["error", "prefer-double"],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
    },
    rules: {
      ...eslintReact.configs["recommended-typescript"].rules,
      ...eslintReactHooksCopiesOff,
      "import-x/named": "off",
      // Prettier indents `case` inside `switch`, which `indent` (SwitchCase
      // 0) rejects. prettier/prettier already checks indentation.
      indent: "off",
      // tsc reports undefined names, and no-undef doesn't know TypeScript's
      // DOM types (RequestInit), as typescript-eslint's docs explain.
      "no-undef": "off",
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["**/*.{js,mjs}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXElement, JSXFragment",
          message: "Put JSX in a .jsx or .tsx file.",
        },
      ],
    },
  },
  {
    files: ["**/*.test.{js,jsx,ts,tsx}", "**/__tests__/**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
    rules: {
      "no-console": "off",
    },
  },
  {
    files: [
      "webpack/**/*.mjs",
      "scripts/**/*.js",
      "smoke/**/*.js",
      "*.config.{js,mjs}",
    ],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ["webpack/**/*.mjs", "*.config.{js,mjs}"],
    rules: {
      "no-console": "off",
    },
  },
];
