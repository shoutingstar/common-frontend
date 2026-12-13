import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './cmn/styles/index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
