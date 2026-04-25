'use client'

import { Toast } from './toast'
import { useToast, useToastStore } from './use-toast'

export function Toaster() {
  const { toasts } = useToastStore()
  const { dismiss } = useToast()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
      {toasts.map((t) => (
        <Toast
          key={t.id}
          id={t.id}
          title={t.title}
          description={t.description}
          variant={t.variant}
          onDismiss={dismiss}
        />
      ))}
    </div>
  )
}
