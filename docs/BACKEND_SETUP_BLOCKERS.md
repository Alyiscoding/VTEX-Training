# VTEX IO Backend Environment Setup: Identified Blockers & Resolutions Guide

This guide documents the critical blockers encountered during VTEX IO backend Node.js and custom React component environment setup, along with verified resolutions to minimize development setup friction.

---

## Blocker Summary & Diagnostic Matrix

| Blocker # | Area | Issue / Symptom | Time Impact | Resolution Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Manifest | `Builder node not found` / Invalid builder | High | Explicit builder versions (`"node": "6.x"`, `"react": "3.x"`) |
| **2** | TypeScript | `@vtex/api` missing / `ServiceContext` type error | High | Isolated `node/package.json` & typed `IOClients` extension |
| **3** | Policies | `403 Forbidden` on external/VTEX API requests | Medium | Declare `outbound-access` policies in `manifest.json` |
| **4** | Routes | `404 Not Found` / `401 Unauthorized` on API endpoints | Medium | Use `/_v/api/` prefix & set `"public": true` in `service.json` |
| **5** | CORS/Errors | CORS blocked pre-flight / Unhandled promise crashes | High | Centralized `errorHandler` middleware pipeline |
| **6** | Assets | Asset 404 image broken links in React components | Medium | Asset builder declaration & fallback image handlers |

---

## Detailed Blockers & Step-by-Step Resolutions

### 1. Builder Version Mismatches & Unresolved Builders (`manifest.json`)

#### Symptom:
When running `vtex link`, the CLI fails during compilation with errors such as:
```text
[ERROR] Builder node not found in manifest.json
[ERROR] Builder react version invalid or missing
```

#### Root Cause:
VTEX IO requires explicit major version declarations for frontend (`react`) and backend (`node`) builders in `manifest.json`.

#### Resolution:
In `manifest.json`, ensure `"builders"` contains valid major versions:
```json
"builders": {
  "styles": "2.x",
  "store": "0.x",
  "docs": "0.x",
  "assets": "0.x",
  "react": "3.x",
  "node": "6.x"
}
```

---

### 2. Missing `@vtex/api` Types & `ServiceContext` Generic Typing

#### Symptom:
TypeScript compilation errors in `node/index.ts` or middleware files:
```text
Cannot find module '@vtex/api' or its corresponding type declarations.
Property 'saphireClient' does not exist on type 'IOClients'.
```

#### Root Cause:
1. Missing `@vtex/api` dependency in `node/package.json`.
2. Omitting a custom `Clients` class extending `IOClients`.
3. Incomplete TypeScript compiler configuration in `node/tsconfig.json`.

#### Resolution:
1. Add `@vtex/api` to `node/package.json`:
   ```json
   "devDependencies": {
     "@vtex/api": "6.x",
     "@types/node": "^16.0.0",
     "typescript": "^4.5.0"
   }
   ```
2. Create `node/clients/index.ts` extending `IOClients`:
   ```typescript
   import { IOClients } from '@vtex/api'
   import { SaphireClient } from './saphireClient'

   export class Clients extends IOClients {
     public get saphireClient() {
       return this.getOrSet('saphireClient', SaphireClient)
     }
   }
   ```
3. Type your middleware context with `ServiceContext<Clients>`.

---

### 3. Outbound API Policy Restrictions (HTTP 403 Forbidden)

#### Symptom:
Backend HTTP requests from `ExternalClient` fail with:
```text
Request failed with status code 403 (Forbidden)
[VTEX IO] Access to host 'api.vtex.com' is denied by security policies.
```

#### Root Cause:
VTEX IO sandbox isolates Node microservices. Any outbound request to external domains or internal VTEX endpoints must be declared in `manifest.json`.

#### Resolution:
Add explicit policy entries under `"policies"` in `manifest.json`:
```json
"policies": [
  {
    "name": "outbound-access",
    "attrs": {
      "host": "api.vtex.com",
      "path": "/*"
    }
  },
  {
    "name": "outbound-access",
    "attrs": {
      "host": "httpbin.org",
      "path": "/*"
    }
  }
]
```

---

### 4. `service.json` Route Path Formatting & Public Access

#### Symptom:
HTTP requests to backend endpoints return `404 Not Found` or `401 Unauthorized`.

#### Root Cause:
1. Custom route paths missing the required `/_v/api/` prefix.
2. Route missing `"public": true` when accessed from store browser clients.

#### Resolution:
Configure `node/service.json` with route paths starting with `/_v/api/`:
```json
{
  "memory": 256,
  "timeout": 10,
  "routes": {
    "products": {
      "path": "/_v/api/saphire/products",
      "public": true
    },
    "status": {
      "path": "/_v/api/saphire/status",
      "public": true
    }
  }
}
```

---

### 5. CORS Headers & Unhandled Exception Handling

#### Symptom:
Browser console throws Cross-Origin Request Blocked errors (`CORS preflight channel failed`), or an unhandled promise rejection crashes the Node worker process.

#### Root Cause:
Missing CORS preflight (`OPTIONS`) handling and lack of global exception catching in the middleware execution chain.

#### Resolution:
Implement a top-level `errorHandler` middleware in `node/middlewares/errorHandler.ts`:
```typescript
import type { ServiceContext } from '@vtex/api'
import type { Clients } from '../clients'

export async function errorHandler(
  ctx: ServiceContext<Clients>,
  next: () => Promise<any>
) {
  try {
    ctx.set('Access-Control-Allow-Origin', '*')
    ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Vtex-Use-Https')
    ctx.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')

    if (ctx.method === 'OPTIONS') {
      ctx.status = 204
      return
    }

    await next()
  } catch (error: any) {
    ctx.vtex.logger.error({ message: error.message, stack: error.stack })
    ctx.status = error.status || 500
    ctx.body = { error: true, message: error.message }
  }
}
```

---

### 6. Asset Resolution in Custom React Components & JSONC

#### Symptom:
Assets located in `assets/` fail to render in custom React components or store blocks when linked locally.

#### Root Cause:
Store block definitions use relative paths like `"url": "assets/saphire-logo.png"`, whereas React components require proper asset pathing or fallback handlers.

#### Resolution:
1. Ensure `"assets": "0.x"` builder is enabled in `manifest.json`.
2. Add graceful `onError` fallback handling in React components:
   ```tsx
   <img
     src={logoAssetPath}
     alt="Brand Logo"
     onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
   />
   ```

---

### 7. NPM Registry 404 for VTEX App Dependencies in `react/package.json`

#### Symptom:
When running `vtex link`, Yarn fails during `Resolving packages` in `react/` with:
```text
error Error: https://registry.npmjs.org/vtex.styleguide: Not found
11:40:51.264 - error: Failed to run yarn in react
```

#### Root Cause:
`vtex.styleguide` (and other VTEX platform apps like `vtex.store-components`) are VTEX IO platform app dependencies managed in `manifest.json` under `"dependencies"`. They are **not** public npm packages published on `registry.npmjs.org`. Including them in `react/package.json` causes Yarn to attempt to fetch them from npm, resulting in a HTTP 404 failure.

#### Resolution:
1. Remove `vtex.styleguide` (or any `vtex.*` app packages) from `react/package.json` `devDependencies` or `dependencies`.
2. Declare `vtex.styleguide` under `"dependencies"` in `manifest.json` instead:
   ```json
   "dependencies": {
     "vtex.styleguide": "9.x"
   }
   ```
3. Run `vtex link` again.

---

### 8. TypeScript 3.9.7 Incompatibilities with External `@types` Packages & React Event Targets

#### Symptom 1 (Node Builder):
During `vtex link`, Node builder fails with syntax errors:
```text
error TS1370: Only ECMAScript imports may use 'import type'.
26 import type httpErrors = require("http-errors");
error TS1005: ';' expected.
```

#### Root Cause:
VTEX IO `node: 6.x` pins `typescript` to version `3.9.7`. Installing third-party `@types/*` packages (such as `@types/co-body` or `@types/koa`) pulls in newer TypeScript 4.5+ typings containing `import type ... = require(...)` syntax, which fails parsing under TS 3.9.7 compiler.

#### Resolution:
Remove unneeded third-party `@types` from `node/package.json`. `@vtex/api` exports built-in Koa, body parsing, and context typings internally.

#### Symptom 2 (React Builder):
During `vtex link`, React builder fails with:
```text
TS2339: Property 'style' does not exist on type 'HTMLImageElement'.
```

#### Root Cause:
In React event handlers under TS 3.9.7, `e.target` is typed broadly as `EventTarget`.

#### Resolution:
Use explicit `e.currentTarget` and type the synthetic event explicitly:
```tsx
onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  e.currentTarget.style.display = 'none'
}}
```

---

## Verification & Environment Checklist

- [x] **Manifest Builders**: `styles`, `store`, `assets`, `react`, `node` declared with active major versions.
- [x] **Store Interfaces**: `store/interfaces.json` maps React components to JSONC store blocks.
- [x] **React Components**: Created `CustomAnnouncementBar.tsx` & `CustomCountdown.tsx` with Site Editor schemas.
- [x] **Node Backend**: Created `service.json`, `index.ts`, custom `SaphireClient`, and route middlewares (`errorHandler`, `products`, `status`).
- [x] **Security & Policies**: Outbound API policies configured in `manifest.json`.
- [x] **Package Registries**: Resolved npm 404 lookup error by moving VTEX app dependencies out of `react/package.json` devDependencies.

