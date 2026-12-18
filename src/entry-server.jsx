import { renderToString } from 'react-dom/server'
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router-dom/server'
import { routes } from './App.jsx'

export { fetchArticles } from './api/articles.js'
export { fetchHomeContent, fetchProjects, fetchExperiences } from './api/homeContent.js'
export { SITE_URL, pageMeta, articleMeta, metaTags } from './lib/seo.js'

// Used only by scripts/prerender.mjs at build time.
export async function render(url, data) {
  globalThis.__INITIAL_DATA__ = data
  const { query, dataRoutes } = createStaticHandler(routes)
  const context = await query(new Request(url))
  return renderToString(
    <StaticRouterProvider
      router={createStaticRouter(dataRoutes, context)}
      context={context}
      hydrate={false}
    />,
  )
}
