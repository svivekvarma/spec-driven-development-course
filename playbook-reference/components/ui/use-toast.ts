import * as React from 'react'

interface Toast {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
}

interface ToastState {
  toasts: Toast[]
}

type ToastAction =
  | { type: 'ADD_TOAST'; toast: Toast }
  | { type: 'REMOVE_TOAST'; id: string }

const toastReducer = (state: ToastState, action: ToastAction): ToastState => {
  switch (action.type) {
    case 'ADD_TOAST':
      return { toasts: [...state.toasts, action.toast] }
    case 'REMOVE_TOAST':
      return { toasts: state.toasts.filter((t) => t.id !== action.id) }
    default:
      return state
  }
}

let dispatch: React.Dispatch<ToastAction> | null = null

export function useToastStore() {
  const [state, d] = React.useReducer(toastReducer, { toasts: [] })
  dispatch = d
  return state
}

let toastCount = 0

export function useToast() {
  function toast(options: Omit<Toast, 'id'>) {
    const id = String(++toastCount)
    dispatch?.({ type: 'ADD_TOAST', toast: { id, ...options } })
    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      dispatch?.({ type: 'REMOVE_TOAST', id })
    }, 4000)
  }

  function dismiss(id: string) {
    dispatch?.({ type: 'REMOVE_TOAST', id })
  }

  return { toast, dismiss }
}

export type { Toast }
