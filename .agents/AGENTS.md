# VTEX IO Developer Behavioral Rules

1. **Always default to Node 7.x**: When setting up or modifying a VTEX IO Node service, always use `"node": "7.x"` builder in `manifest.json`. Never degrade to `"node": "6.x"` unless explicitly instructed.
2. **Registry Safety**: Never add VTEX platform packages (like `@vtex/api` or `vtex.styleguide`) directly into public npm `dependencies` or npm `devDependencies` respectively.
3. **Clean Cache Steps**: If the user reports type errors after a package change, guide them to delete `node_modules` and `yarn.lock` inside the `node/` folder and run `vtex link` again.
