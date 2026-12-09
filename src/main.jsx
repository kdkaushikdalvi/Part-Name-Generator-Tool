import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ErrorBoundary, reloadOnceForChunkError } from './components/common/ErrorBoundary'
import './styles/index.css'

// A lazy page chunk that fails to load (stale tab after a server restart or
// dependency re-optimisation) triggers one automatic reload instead of a blank page.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnceForChunkError()) event.preventDefault()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary fullPage>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
