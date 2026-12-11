import React, { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

let _id = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info') => {
    const id = ++_id
    setToasts((prev) => {
      const next = [...prev, { id, message, type }]
      if (next.length > 3) next.shift()
      return next
    })

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const dotColors = {
    success: 'bg-mint',
    error: 'bg-red',
    info: 'bg-blue',
    warning: 'bg-orange',
  }

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}

      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            onClick={() => removeToast(t.id)}
            className="flex items-center gap-3 px-4 py-3 bg-surface border border-line rounded-none text-[14px] text-text cursor-pointer pointer-events-auto transition-colors duration-150 hover:bg-surface-2"
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${dotColors[t.type] || dotColors.info}`} />
            <span className="flex-1">{t.message}</span>
            <span className="text-text-3 text-xs hover:text-text transition-colors duration-150">✕</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
