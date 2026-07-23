import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { installLandscapeGate } from './landscapeGate'
import './index.css'

function Root() {
  useEffect(() => installLandscapeGate(), [])
  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
