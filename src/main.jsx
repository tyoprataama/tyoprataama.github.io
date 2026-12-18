import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { routes } from './App.jsx'
import { getStoredLanguage } from './context/LanguageContext.jsx'
import './index.css'

// import.meta.env.BASE_URL comes from `base` in vite.config.js (e.g. "/portfolio/").
// React Router strips the trailing slash for its basename automatically.
const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
const root = document.getElementById('root')
const app = (
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)

// Prerendered pages are in English, so an Indonesian visitor gets a fresh render instead.
if (root.hasChildNodes() && getStoredLanguage() === 'en') ReactDOM.hydrateRoot(root, app)
else ReactDOM.createRoot(root).render(app)
