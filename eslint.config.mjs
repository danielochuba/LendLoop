import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const SOURCE = ["**/*.{ts,tsx,mts}"];

// Code that may never be imported from the browser bundle.
const SERVER_ONLY = [
  "@convex/_generated/server",
  "**/convex/_generated/server",
];

// Atomic design: a layer may only import from layers below it.
const LAYERS = ["atoms", "molecules", "organisms", "templates"];
const layerRules = LAYERS.map((layer, index) => ({
  files: [`src/components/${layer}/**/*.{ts,tsx}`],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: [
              ...LAYERS.slice(index + 1).flatMap((above) => [
                `@/components/${above}/**`,
                `**/${above}/**`,
              ]),
              ...(index < 2 ? ["@convex/_generated/**", "@/hooks/**"] : []),
              ...SERVER_ONLY,
            ],
            message: `${layer} may only import from lower layers; data access starts at organisms.`,
          },
        ],
      },
    ],
  },
}));

// Single source of truth for routes: no "/..." literals outside config/routes.ts.
const ROUTE_LITERAL = "Literal[value=/^\\x2F/]";
const routeRule = {
  files: ["src/**/*.{ts,tsx}"],
  ignores: ["src/config/routes.ts", "src/**/*.test.{ts,tsx}"],
  rules: {
    "no-restricted-syntax": [
      "error",
      {
        selector: `JSXAttribute[name.name='href'] > ${ROUTE_LITERAL}`,
        message: "Use ROUTES from @/config/routes instead of a route literal.",
      },
      {
        selector: `JSXAttribute[name.name='href'] > JSXExpressionContainer > ${ROUTE_LITERAL}`,
        message: "Use ROUTES from @/config/routes instead of a route literal.",
      },
      {
        selector: `CallExpression[callee.property.name=/^(push|replace|prefetch)$/] > ${ROUTE_LITERAL}`,
        message: "Use ROUTES from @/config/routes instead of a route literal.",
      },
      {
        selector: `CallExpression[callee.name=/^(redirect|permanentRedirect)$/] > ${ROUTE_LITERAL}`,
        message: "Use ROUTES from @/config/routes instead of a route literal.",
      },
    ],
  },
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: SOURCE,
    rules: {
      "max-lines": [
        "error",
        { max: 100, skipBlankLines: false, skipComments: false },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: SERVER_ONLY, message: "Server-only Convex code." },
          ],
        },
      ],
    },
  },
  {
    // Demo data, not logic: one readable file beats splitting the fixtures.
    files: ["convex/seed.ts"],
    rules: { "max-lines": "off" },
  },
  { files: ["convex/**/*.ts"], rules: { "no-restricted-imports": "off" } },
  ...layerRules,
  routeRule,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    "convex/_generated/**",
  ]),
]);
