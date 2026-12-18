// In-memory copy of fetched content, so a page shows its skeleton only the first time.
// scripts/prerender.mjs seeds it at build time through window.__INITIAL_DATA__.
export const pageData = () => (globalThis.__INITIAL_DATA__ ??= {})
