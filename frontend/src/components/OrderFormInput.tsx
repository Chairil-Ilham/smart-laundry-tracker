import React, { useState } from 'react';
import type {
  ApiErrorResponse,
  CreateOrderPayload,
  MachineItem,
  ServiceType,
} from '../types/laundry';

interface OrderFormInputProps {
  machines: MachineItem[];
  onSubmitOrder: (payload: CreateOrderPayload) => Promise<void>;
  isSubmitting: boolean;
}

export const OrderFormInput: React.FC<OrderFormInputProps> = ({
  machines,
  onSubmitOrder,
  isSubmitting,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>('REGULAR');
  const [weightKg, setWeightKg] = useState('3.5');
  const [machineId, setMachineId] = useState('MCH-03');
  const [apiError, setApiError] = useState<ApiErrorResponse | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setSuccessMsg(null);

    try {
      await onSubmitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        serviceType,
        weightKg: parseFloat(weightKg),
        machineId,
      });
      setCustomerName('');
      setPhone('');
      setWeightKg('3.0');
      setSuccessMsg('Transaksi berhasil disimpan dan mesin dialokasikan!');
    } catch (err) {
      setApiError(err as ApiErrorResponse);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-300 rounded-xl p-5 shadow-sm space-y-4"
    >
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-bold text-slate-900">
          Form Input Pesanan Baru
        </h2>
        <p className="text-xs text-slate-500">
          Alokasi langsung ke unit mesin berstatus IDLE
        </p>
      </div>

      {apiError && (
        <div className="bg-rose-50 border border-rose-300 text-rose-800 rounded-lg p-3 text-xs space-y-1">
          <div className="flex items-center justify-between font-bold">
            <span>HTTP {apiError.statusCode} — {apiError.errorCode}</span>
            <span className="font-mono text-[10px]">{apiError.path}</span>
          </div>
          <p>{apiError.message}</p>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-lg p-3 text-xs font-medium">
          {successMsg}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Nama Pelanggan
        </label>
        <input
          type="text"
          required
          placeholder="Contoh: Ahmad Fauzi"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          No. WhatsApp
        </label>
        <input
          type="text"
          required
          placeholder="081234567890"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-sky-600 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Jenis Layanan
          </label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value as ServiceType)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-sky-600 focus:outline-none"
          >
            <option value="REGULAR">Reguler (Rp 6.000/kg)</option>
            <option value="EXPRESS">Express (Rp 10.000/kg)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Berat (Kg)
          </label>
          <input
            type="number"
            step="0.1"
            required
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-sky-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Pilih Unit Mesin
        </label>
        <select
          value={machineId}
          onChange={(e) => setMachineId(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-sky-600 focus:outline-none"
        >
          {machines.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id} — {m.name} ({m.machineStatus})
            </option>
          ))}
        </select>
        <p className="text-[11px] text-slate-500 mt-1">
          *Memilih mesin non-IDLE akan menguji validasi Global Exception Filter.
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm py-2.5 rounded-lg transition shadow-sm disabled:opacity-50"
      >
        {isSubmitting ? 'Menyimpan...' : 'Simpan Transaksi'}
      </button>
    </form>
  );
};