'use client';

import { useCallback, useEffect, useRef } from 'react';
import { ToastType } from '@/shared/hooks/useToast';
export { default as useToast } from '@/shared/hooks/useToast';
import {
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
  WarningIcon,
  XIcon,
} from '@phosphor-icons/react';
import gsap from 'gsap';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  description?: string;
}

const config = {
  success: {
    icon: CheckCircleIcon,
    iconColor: 'text-emerald-600',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: WarningCircleIcon,
    iconColor: 'text-red-600',
    bar: 'bg-red-500',
  },
  warning: {
    icon: WarningIcon,
    iconColor: 'text-amber-600',
    bar: 'bg-amber-500',
  },
  info: {
    icon: InfoIcon,
    iconColor: 'text-[#4c83df]',
    bar: 'bg-[#4c83df]',
  },
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const toastRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const { icon: Icon, iconColor, bar } = config[toast.type] || config.info;

  const TOAST_DURATION = 4.5;

  const dismiss = useCallback(() => {
    const el = toastRef.current;
    if (!el) return;

    gsap.to(el, {
      opacity: 0,
      y: -15,
      scale: 0.96,
      height: 0,
      marginBottom: 0,
      paddingTop: 0,
      paddingBottom: 0,
      borderWidth: 0,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => onRemove(toast.id),
    });
  }, [onRemove, toast.id]);

  useEffect(() => {
    const el = toastRef.current;
    const barEl = barRef.current;
    if (!el || !barEl) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        el,
        {
          opacity: 0,
          y: -12,
          scale: 0.96,
          height: 0,
          marginBottom: 0,
          paddingTop: 0,
          paddingBottom: 0,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          height: 'auto',
          marginBottom: 10,
          paddingTop: 14,
          paddingBottom: 14,
          duration: 0.35,
          ease: 'power3.out',
          clearProps: 'paddingTop,paddingBottom',
        }
      );

      tl.fromTo(
        barEl,
        { scaleX: 1 },
        {
          scaleX: 0,
          duration: TOAST_DURATION,
          ease: 'none',
          transformOrigin: 'left',
          onComplete: dismiss,
        },
        '-=0.1'
      );
    }, el);

    return () => {
      ctx.revert();
    };
  }, [dismiss]);

  return (
    <div
      ref={toastRef}
      role={toast.type === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-3xl border border-primary/[0.06] bg-background px-4 py-3.5 shadow-[0_14px_38px_rgba(9,9,11,0.1)]"
    >
      <Icon
        size={22}
        weight="fill"
        aria-hidden="true"
        className={`mt-0.5 shrink-0 ${iconColor}`}
      />

      <div className="min-w-0 flex-1 pr-1">
        <h4 className="text-sm font-semibold leading-snug tracking-[-0.015em] text-primary">
          {toast.message}
        </h4>
        {toast.description && (
          <p className="mt-0.5 text-xs font-normal leading-relaxed text-foreground/60 wrap-break-words sm:text-sm">
            {toast.description}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-foreground/45 transition-colors hover:bg-primary/7 hover:text-primary cursor-pointer"
        aria-label="Cerrar notificación"
      >
        <XIcon size={14} weight="bold" aria-hidden="true" />
      </button>

      <div
        ref={barRef}
        className={`absolute bottom-0 left-0 h-0.5 w-full origin-left ${bar} opacity-60`}
      />
    </div>
  );
}

export default function Toaster({
  toasts,
  removeToast,
}: {
  toasts: Toast[];
  removeToast: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed left-1/2 top-5 z-160 flex w-full max-w-md -translate-x-1/2 flex-col px-4">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onRemove={removeToast}
        />
      ))}
    </div>
  );
}

export { Toaster };
