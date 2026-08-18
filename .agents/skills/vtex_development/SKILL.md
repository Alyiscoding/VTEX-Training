---
name: vtex_development
description: Guidelines and version rules for compiling and linking VTEX IO applications containing react and node builders cleanly.
---

# VTEX IO Development Skill

Use this skill when developing or debugging VTEX IO store themes, custom react components, or backend Node.js services.

## 1. Builder Compatibility Matrix
To avoid TypeScript syntax incompatibilities during `vtex link`, use the following version combinations in `manifest.json`:

* **Preferred (Modern)**:
  * `"node": "7.x"` (uses Node 20.x, TypeScript 5.5.3)
  * `"react": "3.x"`
  * In `node/package.json` devDependencies: `"typescript": "^5.0.0"`, `"@types/node": "^20.0.0"`
* **Legacy (Avoid if possible)**:
  * `"node": "6.x"` (uses Node 16.x, TypeScript 3.9.7 - Decommissioned)
  * If forced to use `6.x`, ensure `@types/node` is pinned to `"12.12.0"` exactly (without `^`) to prevent pulling in modern `undici-types` which cause compilation failures.

## 2. Package Management Guidelines
* **Never add `@vtex/api` to npm `dependencies`**: It is a scoped platform package resolved internally by VTEX builder-hub. Placing it in `dependencies` causes npm registry lookup failures. It must reside in `devDependencies`.
* **Remove VTEX platform apps from `react/package.json`**: Platform apps like `vtex.styleguide` must be declared in `manifest.json` under `"dependencies"`, never inside npm `package.json` devDependencies.

## 3. React DOM/Type Safety
In React components compiled under VTEX IO builders, always use state-based flags (e.g. `logoError` state) instead of casting event targets to DOM elements in `onError` handlers, to prevent `TS2339` errors in older loaders.
