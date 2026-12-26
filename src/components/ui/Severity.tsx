import React from 'react';

/**
 * Colour semantics used across the app:
 *  - red (error)   : critical hazards and failed barriers (danger)
 *  - blue (sky)    : medium danger / warnings / elevated / moderate
 *  - white / slate : low danger / baseline / completed / neutral information
 */
export type SeverityTone = 'critical' | 'warning' | 'good' | 'neutral';

export const toneFromLabel = (label?: string | null): SeverityTone => {
  const v = (label || '').toLowerCase();
  if (v === 'critical' || v === 'failed' || v === 'critical delta') return 'critical';
  if (v === 'high' || v === 'moderate' || v === 'medium' || v === 'degraded' || v === 'warning') return 'warning';
  if (v === 'low' || v === 'completed' || v === 'protected' || v === 'effective' || v === 'verified') return 'good';
  return 'neutral';
};

export const toneClasses: Record<SeverityTone, { badge: string; dot: string; text: string; border: string }> = {
  critical: {
    badge: 'bg-rose-950/60 text-error border-error/40',
    dot: 'bg-error',
    text: 'text-error',
    border: 'border-error/40',
  },
  warning: {
    badge: 'bg-sky-950/50 text-sky-300 border-sky-400/35',
    dot: 'bg-sky-400',
    text: 'text-sky-300',
    border: 'border-sky-400/35',
  },
  good: {
    badge: 'bg-white/10 text-slate-100 border-white/25',
    dot: 'bg-white',
    text: 'text-slate-100',
    border: 'border-white/25',
  },
  neutral: {
    badge: 'bg-surface-container-high text-slate-200 border-outline-variant/60',
    dot: 'bg-slate-200',
    text: 'text-slate-200',
    border: 'border-outline-variant/60',
  },
};

export const SeverityBadge: React.FC<{ label: string; tone?: SeverityTone }> = ({ label, tone }) => {
  const t = toneClasses[tone ?? toneFromLabel(label)];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-space-sm py-0.5 rounded-full border font-label-code-sm text-label-code-sm font-semibold whitespace-nowrap ${t.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} aria-hidden="true" />
      {label}
    </span>
  );
};
