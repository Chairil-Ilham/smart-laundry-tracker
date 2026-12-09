import React from 'react';
import type { StatusToken } from '../types/laundry';

interface StatusBadgeProps {
  status: StatusToken;
  label?: string;
}

const TOKEN_STYLES: Record<StatusToken, string> = {
  NORMAL: 'bg-sky-100 text-sky-700 border-sky-300',
  WARNING: 'bg-amber-100 text-amber-700 border-amber-300',
  SUCCESS: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  DANGER: 'bg-rose-100 text-rose-700 border-rose-300',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${TOKEN_STYLES[status]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label ? `${status} • ${label}` : status}
    </span>
  );
};