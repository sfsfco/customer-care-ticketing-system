// @ts-check

import eslint from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["coverage"], "non-project files"),
  globalIgnores(["src/queries/**/*.queries.ts"], "pgtyped"),
  eslint.configs.recommended,
  tseslint.configs.strict,
  {
    extends: tseslint.configs.strictTypeChecked,
    ignores: ["test/**/*.spec.ts"], // test files are executed
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ["eslint.config.mjs"],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      "@stylistic/max-statements-per-line": "off",
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/no-deprecated": "warn",
      "@typescrit-eslint/restrict-template-expressions": "off",
    },
  },
);
