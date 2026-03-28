'use client'

import { useState, useCallback } from 'react'

type ToastType = 'success' | 'error'

interface Toast {
  message: string
  type: ToastType
  id: number
}

export function useToast() {
  const [toast, setToast] = useState<Toast | null>(null)

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Date.now()
    setToast({ message, type, id })
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 3000)
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  return { toast, showToast, dismissToast }
}
