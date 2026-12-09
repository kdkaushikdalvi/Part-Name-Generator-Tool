import { Component } from 'react'
import { AlertTriangle, RotateCw } from 'lucide-react'

const RELOAD_FLAG = 'png.chunkReloadAt'

/** True for errors caused by a stale or missing lazy-loaded chunk (e.g. after a dev-server restart). */
export function isChunkLoadError(error) {
  const msg = String(error?.message || error || '')
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Outdated Optimize Dep|Loading chunk .* failed/i.test(msg)
}

/** Reloads the page once per 10 s window, so a persistent failure cannot loop. */
export function reloadOnceForChunkError() {
  const last = Number(sessionStorage.getItem(RELOAD_FLAG) || 0)
  if (Date.now() - last < 10000) return false
  sessionStorage.setItem(RELOAD_FLAG, String(Date.now()))
  window.location.reload()
  return true
}

/**
 * Catches render errors so a failure in one screen never blanks the whole app.
 * `fullPage` is used for the top-level boundary (outside the layout).
 */
export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('UI error:', error, info?.componentStack)
    if (isChunkLoadError(error)) reloadOnceForChunkError()
  }

  componentDidUpdate(prevProps) {
    // Navigating to another page clears the error.
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const chunk = isChunkLoadError(error)
    return (
      <div className={this.props.fullPage ? 'flex min-h-full items-center justify-center p-6' : 'py-10'}>
        <div className="mx-auto max-w-xl rounded-lg border bg-white p-6 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle className="size-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-slate-900">
                {chunk ? 'The application was updated' : 'Something went wrong on this screen'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {chunk
                  ? 'Part of the page could not be loaded, usually because the dev server restarted. Reload to continue.'
                  : 'The error has been logged to the browser console. Reload the page, or go back and try again.'}
              </p>
              <pre className="scroll-thin mt-3 max-h-40 overflow-auto rounded-md bg-slate-50 p-2.5 text-xs whitespace-pre-wrap text-red-700">
                {String(error?.message || error)}
              </pre>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-blue-700 px-3.5 text-sm font-medium text-white hover:bg-blue-800"
                >
                  <RotateCw className="size-4" /> Reload page
                </button>
                <button
                  type="button"
                  onClick={() => { window.location.href = '/' }}
                  className="inline-flex h-9 cursor-pointer items-center rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium hover:bg-slate-50"
                >
                  Go to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }
}
