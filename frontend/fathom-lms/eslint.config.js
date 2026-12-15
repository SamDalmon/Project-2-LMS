import js from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import stylistic from "@stylistic/eslint-plugin";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    plugins: {
      "@stylistic": stylistic,
    },
    files: ["**/*.{js,jsx}", "**/*.test.jsx"],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.jest,
        ...vitest.environments.env.globals,
      },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      "@stylistic/linebreak-style": ["error", "unix"],
    },
  },
  {
    files: ["scripts/**/*.js"],
    languageOptions: {
      globals: globals.node,
    },
  },
]);
