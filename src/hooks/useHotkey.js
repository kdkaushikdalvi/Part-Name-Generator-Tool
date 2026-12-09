import { useEffect, useRef } from 'react'

/** True when the event originates from a field where the user is typing. */
export function isTypingTarget(target) {
  if (!target) return false
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return !!target.isContentEditable
}

/**
 * Registers a global keyboard shortcut (e.g. 'F10').
 * Ignored while typing in inputs / textareas / selects, or while a dialog is open
 * (unless allowInDialog is set).
 */
export function useHotkey(key, handler, { enabled = true, allowInDialog = false } = {}) {
  const ref = useRef(handler)
  ref.current = handler

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (e) => {
      if (e.key !== key) return
      if (isTypingTarget(e.target)) return
      if (!allowInDialog && document.querySelector('[role="dialog"]')) return
      e.preventDefault()
      ref.current(e)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [key, enabled, allowInDialog])
}
