import { lazy, Suspense } from 'react'
import { Navigate } from 'react-router-dom'
import RootLayout from './layouts/RootLayout.jsx'
import Home from './pages/Home.jsx'
import BlogList from './pages/BlogList.jsx'
import Article from './pages/Article.jsx'
import NotFound from './pages/NotFound.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { LanguageProvider } from './context/LanguageContext.jsx'
import { AdminFallback } from './components/Skeletons.jsx'

const Admin = lazy(() => import('./pages/Admin.jsx'))

export const routes = [
  {
    element: (
      <LanguageProvider>
        <AuthProvider>
          <RootLayout />
        </AuthProvider>
      </LanguageProvider>
    ),
    children: [
      { index: true, element: <Home /> },
      { path: 'blog', element: <BlogList /> },
      { path: 'blog/:slug', element: <Article /> },
      { path: 'admin', element: <Suspense fallback={<AdminFallback />}><Admin /></Suspense> },
      { path: '404', element: <NotFound /> },
      { path: '*', element: <Navigate to="/404" replace /> },
    ],
  },
]
