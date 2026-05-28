import js from "@eslint/js"
import prettierConfig from "eslint-config-prettier"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import { defineConfig } from "eslint/config"
import reactPlugin from "eslint-plugin-react"
import reactHooks from "eslint-plugin-react-hooks"
import globals from "globals"
import path from "node:path"
import { fileURLToPath } from "node:url"
import tseslint from "typescript-eslint"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const higherThanShared = [
  "@/application",
  "@/application/**",
  "@/pages",
  "@/pages/**",
  "@/widgets",
  "@/widgets/**",
  "@/features",
  "@/features/**",
  "@/entities",
  "@/entities/**"
]

const higherThanEntities = [
  "@/application",
  "@/application/**",
  "@/pages",
  "@/pages/**",
  "@/widgets",
  "@/widgets/**",
  "@/features",
  "@/features/**"
]

const higherThanFeatures = [
  "@/application",
  "@/application/**",
  "@/pages",
  "@/pages/**",
  "@/widgets",
  "@/widgets/**"
]

const higherThanWidgets = [
  "@/application",
  "@/application/**",
  "@/pages",
  "@/pages/**"
]

const higherThanPages = ["@/application", "@/application/**"]

const sharedPublicSubmoduleEntryPoints = [
  "@/shared/config",
  "@/shared/config/env"
]

export default defineConfig(
  {
    ignores: [
      ".next/**",
      ".agents/**",
      ".codex/**",
      ".kiro/**",
      "AGENTS.md",
      "coverage/**",
      "docs/**",
      "dist/**",
      "eslint.config.mjs",
      "node_modules/**",
      "next-env.d.ts",
      "postcss.config.mjs",
      "progress.md",
      "public/config.js",
      "tasks.json"
    ]
  },
  js.configs.recommended,
  ...nextVitals,
  ...nextTs,
  ...tseslint.configs.recommendedTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  reactPlugin.configs.flat.recommended,
  reactPlugin.configs.flat["jsx-runtime"],
  {
    files: ["**/*.{js,mjs,cjs,ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node
      },
      parserOptions: {
        noWarnOnMultipleProjects: true,
        projectService: true,
        tsconfigRootDir: __dirname
      }
    },
    settings: {
      react: {
        version: "detect"
      },
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true,
          project: ["./tsconfig.json", "./tsconfig.node.json"]
        }
      },
      next: {
        rootDir: [__dirname]
      }
    },
    plugins: {
      "react-hooks": reactHooks
    },
    rules: {
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "react-hooks/exhaustive-deps": "warn",
      "react-hooks/rules-of-hooks": "error",
      "react/prop-types": "off",

      "import/no-cycle": "error",
      "import/no-duplicates": "error",
      "import/no-self-import": "error",
      "import/no-unresolved": "error",
      "import/no-useless-path-segments": ["error", { noUselessIndex: true }],
      "import/order": [
        "error",
        {
          alphabetize: {
            caseInsensitive: true,
            order: "asc"
          },
          groups: [
            "builtin",
            "external",
            "internal",
            ["parent", "sibling", "index"],
            "type"
          ],
          "newlines-between": "always",
          pathGroups: [
            {
              group: "internal",
              pattern: "@/**",
              position: "before"
            }
          ],
          pathGroupsExcludedImportTypes: ["builtin"]
        }
      ],

      "@typescript-eslint/consistent-type-imports": [
        "error",
        {
          fixStyle: "separate-type-imports",
          prefer: "type-imports"
        }
      ],
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": [
        "error",
        {
          checksVoidReturn: {
            attributes: false
          }
        }
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          varsIgnorePattern: "^_"
        }
      ],

      "import/no-internal-modules": [
        "error",
        {
          allow: [
            "./**",
            "../**",
            "../../**",
            "next/**",
            "react-dom/*",
            "vitest/config",
            "zod/*",
            "@testing-library/jest-dom/vitest",
            "@/application/*",
            "@/application/styles/*",
            "@/entities/*",
            "@/features/*",
            "@/pages/*",
            "@/shared/*",
            "@/widgets/*",
            ...sharedPublicSubmoduleEntryPoints
          ]
        }
      ]
    }
  },
  {
    files: [
      "src/pages/*/index.ts",
      "src/pages/*/{ui,model,api,lib,config}/index.ts",
      "src/widgets/*/index.ts",
      "src/widgets/*/{ui,model,api,lib,config}/index.ts",
      "src/features/*/index.ts",
      "src/features/*/{ui,model,api,lib,config}/index.ts",
      "src/entities/*/index.ts",
      "src/entities/*/{ui,model,api,lib,config}/index.ts"
    ],
    rules: {
      "import/no-internal-modules": "off"
    }
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: higherThanShared,
              message:
                "shared may import only shared modules and external packages"
            }
          ]
        }
      ]
    }
  },
  {
    files: ["src/entities/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: higherThanEntities,
              message: "entities must not import features/widgets/pages/app"
            }
          ]
        }
      ]
    }
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: higherThanFeatures,
              message: "features may import only entities/shared/external code"
            }
          ]
        }
      ]
    }
  },
  {
    files: ["src/widgets/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: higherThanWidgets,
              message: "widgets must not import pages/app"
            }
          ]
        }
      ]
    }
  },
  {
    files: ["src/pages/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: higherThanPages,
              message: "pages must not import app"
            }
          ]
        }
      ]
    }
  },
  prettierConfig
)
