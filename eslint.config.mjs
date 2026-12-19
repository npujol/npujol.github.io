import js from "@eslint/js";
import globals from "globals";
import eslintConfigPrettier from "eslint-config-prettier";

// ESLint flat config (ESLint 9+).
//
// The JS equivalent of "ruff" for this repo's client-side code.
// Uses the standard ecosystem packages: @eslint/js for the recommended rule
// set, globals for browser-global awareness, and eslint-config-prettier to
// disable rules that would fight Prettier's formatter.

export default [
  // Ignore build output, vendored code, the theme, and tooling config files.
  {
    ignores: [
      "public/**",
      "themes/**",
      "node_modules/**",
      ".devenv/**",
      "content/**",
    ],
  },

  // Start from ESLint's recommended rule set.
  js.configs.recommended,

  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        matchMedia: "readonly",
        performance: "readonly",
        requestAnimationFrame: "readonly",
        cancelAnimationFrame: "readonly",
      },
    },
    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      eqeqeq: ["error", "smart"],
      "prefer-const": "error",
      "no-var": "error",
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },

  // Turn off formatting rules that conflict with Prettier (must be last).
  eslintConfigPrettier,
];
