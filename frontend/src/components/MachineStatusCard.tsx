import React from 'react';
import type { MachineItem, MachineStatus } from '../types/laundry';
import { StatusBadge } from './StatusBadge';

interface MachineStatusCardProps {
  machine: MachineItem;
  onUpdateStatus: (machineId: string, nextStatus: MachineStatus) => Promise<void>;
  isLoading?: boolean;
}

export const MachineStatusCard: React.FC<MachineStatusCardProps> = ({
  machine,
  onUpdateStatus,
  isLoading = false,
}) => {
  const { id, name, machineStatus, status, label, customerName, weightKg } =
    machine;

  return (
    <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono text-xs font-semibold text-slate-500">
            {id}
          </span>
          <h3 className="text-base font-bold text-slate-900">{name}</h3>
        </div>
        <StatusBadge status={status} label={label} />
      </div>

      <div className="text-sm text-slate-600 bg-slate-50 rounded-lg p-2.5 border border-slate-200">
        {customerName && customerName !== '-' ? (
          <p>
            Pelanggan:{' '}
            <span className="font-semibold text-slate-900">{customerName}</span>
            {weightKg ? ` (${weightKg} kg)` : ''}
          </p>
        ) : (
          <p className="text-slate-400 italic">Tidak ada beban aktif</p>
        )}
      </div>

      {/* Tombol Aksi Cepat Satu Sentuhan */}
      <div className="flex flex-wrap gap-2 pt-1">
        {machineStatus === 'WASHING' && (
          <>
            <button
              disabled={isLoading}
              onClick={() => onUpdateStatus(id, 'DRYING')}
              className="flex-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition disabled:opacity-50"
            >
              Lanjut Pengering
            </button>
            <button
              disabled={isLoading}
              onClick={() => onUpdateStatus(id, 'COMPLETED')}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition disabled:opacity-50"
            >
              Tandai Selesai
            </button>
          </>
        )}

        {machineStatus === 'DRYING' && (
          <button
            disabled={isLoading}
            onClick={() => onUpdateStatus(id, 'COMPLETED')}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition disabled:opacity-50"
          >
            Tandai Selesai
          </button>
        )}

        {machineStatus === 'COMPLETED' && (
          <button
            disabled={isLoading}
            onClick={() => onUpdateStatus(id, 'IDLE')}
            className="flex-1 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold py-2 px-3 rounded-lg transition disabled:opacity-50"
          >
            Selesaikan & Kosongkan Mesin
          </button>
        )}

        {machineStatus === 'MAINTENANCE' && (
          <button
            disabled={isLoading}
            onClick={() => onUpdateStatus(id, 'IDLE')}
            className="flex-1 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold py-2 px-3 rounded-lg transition disabled:opacity-50"
          >
            Pulihkan Mesin (IDLE)
          </button>
        )}

        {machineStatus !== 'MAINTENANCE' && (
          <button
            disabled={isLoading}
            onClick={() => onUpdateStatus(id, 'MAINTENANCE')}
            className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-semibold py-2 px-3 rounded-lg transition disabled:opacity-50"
          >
            Lapor Rusak
          </button>
        )}
      </div>
    </div>
  );
};