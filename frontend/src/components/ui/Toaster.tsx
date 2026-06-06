'use client';

import * as ToastPrimitive from '@radix-ui/react-toast';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { create } from 'zustand';

// ─── Toast Store ──────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

interface ToastStore {
  toasts: Toast[];
  add: (toast: Omit<Toast, 'id'>) => void;
  remove: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: crypto.randomUUID() }],
    })),
  remove: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  success: (title: string, description?: string) =>
    useToastStore.getState().add({ type: 'success', title, description }),
  error: (title: string, description?: string) =>
    useToastStore.getState().add({ type: 'error', title, description }),
  info: (title: string, description?: string) =>
    useToastStore.getState().add({ type: 'info', title, description }),
  warning: (title: string, description?: string) =>
    useToastStore.getState().add({ type: 'warning', title, description }),
};

// ─── Icons ────────────────────────────────────────────────────────────────────

const ICONS: Record<ToastType, React.ElementType> = {
  success: CheckCircle,
  error:   AlertCircle,
  info:    Info,
  warning: AlertTriangle,
};

const COLORS: Record<ToastType, { icon: string; border: string; bg: string }> = {
  success: { icon: 'text-green-400',  border: 'border-green-900/30',  bg: 'bg-green-950/20' },
  error:   { icon: 'text-red-400',    border: 'border-red-900/30',    bg: 'bg-red-950/20' },
  info:    { icon: 'text-[#D4A843]',  border: 'border-[rgba(212,168,67,0.2)]', bg: 'bg-[rgba(212,168,67,0.05)]' },
  warning: { icon: 'text-amber-400',  border: 'border-amber-900/30',  bg: 'bg-amber-950/20' },
};

// ─── Toaster Component ────────────────────────────────────────────────────────

export function Toaster() {
  const { toasts, remove } = useToastStore();

  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {toasts.map((t) => {
        const Icon = ICONS[t.type];
        const colors = COLORS[t.type];

        return (
          <ToastPrimitive.Root
            key={t.id}
            duration={t.duration ?? 4000}
            onOpenChange={(open) => !open && remove(t.id)}
            className={cn(
              'flex items-start gap-3 p-4 rounded-xl border shadow-glass backdrop-blur-xl',
              'data-[state=open]:animate-slide-in-right',
              'data-[state=closed]:animate-fade-in',
              'w-[360px] max-w-[calc(100vw-2rem)]',
              colors.border, colors.bg,
            )}
          >
            <Icon className={cn('w-5 h-5 shrink-0 mt-0.5', colors.icon)} />
            <div className="flex-1 min-w-0">
              <ToastPrimitive.Title className="text-sm font-semibold text-[#F5F5F0]">
                {t.title}
              </ToastPrimitive.Title>
              {t.description && (
                <ToastPrimitive.Description className="text-xs text-[#A0A0A8] mt-0.5">
                  {t.description}
                </ToastPrimitive.Description>
              )}
            </div>
            <ToastPrimitive.Close
              onClick={() => remove(t.id)}
              className="shrink-0 text-[#606068] hover:text-[#F5F5F0] transition-colors"
            >
              <X className="w-4 h-4" />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        );
      })}
      <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 outline-none" />
    </ToastPrimitive.Provider>
  );
}
