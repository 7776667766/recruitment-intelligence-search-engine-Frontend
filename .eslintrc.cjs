module.exports = {
  root: true,
  env: {
    browser: true,
    es2020: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:jsx-a11y/recommended",
    "plugin:prettier/recommended",
    "prettier",
  ],
  ignorePatterns: ["dist", ".eslintrc.cjs"],
  plugins: ["react-refresh", "react", "react-hooks", "jsx-a11y", "prettier"],
  rules: {
    "prettier/prettier": "error", // Ensures Prettier formatting is enforced
    "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    "react/prop-types": "off", // Disables prop-types since TypeScript is commonly used
    "react/react-in-jsx-scope": "off", // Not needed with Next.js
    "jsx-a11y/label-has-associated-control": "off",
    "jsx-a11y/no-noninteractive-element-interactions": "off",
    "jsx-a11y/click-events-have-key-events": "off",
    "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }], // Ignore unused variables prefixed with `_`
    "no-console": "warn", // Warns about console logs in production
  },
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: "module",
    ecmaFeatures: {
      jsx: true,
    },
  },
  settings: {
    react: {
      version: "detect", // Automatically detects React version
    },
  },
};
