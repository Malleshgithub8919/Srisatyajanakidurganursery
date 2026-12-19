import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
import './styles.css'
import './responsive.css'

const rootElement = document.getElementById('root')
const app = <React.StrictMode><BrowserRouter><App /></BrowserRouter></React.StrictMode>

if (rootElement.hasChildNodes() && rootElement.dataset.prerenderedPath === window.location.pathname) hydrateRoot(rootElement, app)
else createRoot(rootElement).render(app)
