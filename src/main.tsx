import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { MOCK_ENABLED } from './mock'

async function start() {
  if (MOCK_ENABLED) {
    const { installMockServer } = await import('./mock/server')
    installMockServer()
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

start()
