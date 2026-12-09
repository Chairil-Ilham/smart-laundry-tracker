import { useCallback, useEffect, useState } from 'react';
import { laundryApi } from './services/api';
import type {
  CreateOrderPayload,
  DesktopDashboardData,
  MachineStatus,
  MobileOperationsData,
} from './types/laundry';
import { MachineStatusCard } from './components/MachineStatusCard';
import { OrderFormInput } from './components/OrderFormInput';
import { ResponsiveOrderTable } from './components/ResponsiveOrderTable';

export function App() {
  const [viewMode, setViewMode] = useState<'DESKTOP' | 'MOBILE'>(() =>
    window.innerWidth < 768 ? 'MOBILE' : 'DESKTOP',
  );
  const [desktopData, setDesktopData] = useState<DesktopDashboardData | null>(
    null,
  );
  const [mobileData, setMobileData] = useState<MobileOperationsData | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [showMobileOrderForm, setShowMobileOrderForm] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      if (viewMode === 'DESKTOP') {
        const data = await laundryApi.getDesktopDashboard();
        setDesktopData(data);
      } else {
        const data = await laundryApi.getMobileOperations();
        setMobileData(data);
      }
    } catch (error) {
      console.error('Gagal memuat data BFF:', error);
    }
  }, [viewMode]);

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      try {
        if (viewMode === 'DESKTOP') {
          const data = await laundryApi.getDesktopDashboard();
          if (isMounted) setDesktopData(data);
        } else {
          const data = await laundryApi.getMobileOperations();
          if (isMounted) setMobileData(data);
        }
      } catch (error) {
        console.error('Gagal memuat data BFF:', error);
      }
    };

    void loadInitialData();

    return () => {
      isMounted = false;
    };
  }, [viewMode]);

  useEffect(() => {
    const handleResize = () => {
      setViewMode(window.innerWidth < 768 ? 'MOBILE' : 'DESKTOP');
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleCreateOrder = async (payload: CreateOrderPayload) => {
    setIsLoading(true);
    try {
      await laundryApi.createOrder(payload);
      await refreshData();
      setShowMobileOrderForm(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateMachineStatus = async (
    machineId: string,
    nextStatus: MachineStatus,
  ) => {
    setIsLoading(true);
    try {
      await laundryApi.updateMachineStatus(machineId, nextStatus);
      await refreshData();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteOrder = async (orderId: string) => {
    setIsLoading(true);
    try {
      await laundryApi.completeOrder(orderId);
      await refreshData();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-300 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-600 text-white font-mono font-bold flex items-center justify-center text-sm">
              SL
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight">
                Smart Laundry Tracker
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                BFF Mode:{' '}
                <span className="font-mono font-semibold text-sky-700">
                  /v1/{viewMode.toLowerCase()}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Switcher Demo BFF */}
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setViewMode('DESKTOP')}
                className={`px-2.5 py-1 rounded-md transition ${
                  viewMode === 'DESKTOP'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600'
                }`}
              >
                Desktop BFF
              </button>
              <button
                onClick={() => setViewMode('MOBILE')}
                className={`px-2.5 py-1 rounded-md transition ${
                  viewMode === 'MOBILE'
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600'
                }`}
              >
                Mobile BFF
              </button>
            </div>

            <a
              href="http://localhost:3000/api/docs"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              Swagger API
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {viewMode === 'DESKTOP' && desktopData ? (
          <>
            {/* Ringkasan Metrik Desktop */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm">
                <p className="text-xs font-semibold text-slate-500">
                  Total Order
                </p>
                <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
                  {desktopData.summary.totalOrders}
                </p>
              </div>
              <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm">
                <p className="text-xs font-semibold text-amber-700">
                  Mesin Aktif
                </p>
                <p className="text-2xl font-bold font-mono text-amber-700 mt-1">
                  {desktopData.summary.activeMachines}
                </p>
              </div>
              <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm">
                <p className="text-xs font-semibold text-emerald-700">
                  Pesanan Selesai
                </p>
                <p className="text-2xl font-bold font-mono text-emerald-700 mt-1">
                  {desktopData.summary.completedOrders}
                </p>
              </div>
              <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-sm">
                <p className="text-xs font-semibold text-rose-700">
                  Mesin Gangguan
                </p>
                <p className="text-2xl font-bold font-mono text-rose-700 mt-1">
                  {desktopData.summary.maintenanceMachines}
                </p>
              </div>
            </section>

            {/* Grid Status Mesin + Form Input Pesanan */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 space-y-3">
                <h2 className="text-base font-bold text-slate-900">
                  Status Mesin Real-Time
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {desktopData.machines.map((machine) => (
                    <MachineStatusCard
                      key={machine.id}
                      machine={machine}
                      onUpdateStatus={handleUpdateMachineStatus}
                      isLoading={isLoading}
                    />
                  ))}
                </div>
              </div>

              <div>
                <OrderFormInput
                  machines={desktopData.machines}
                  onSubmitOrder={handleCreateOrder}
                  isSubmitting={isLoading}
                />
              </div>
            </section>

            {/* Tabel Riwayat & Antrean Pesanan */}
            <ResponsiveOrderTable
              orders={desktopData.orders}
              onCompleteOrder={handleCompleteOrder}
              isLoading={isLoading}
            />
          </>
        ) : (
          /* Tampilan Mobile Operator (Payload Ringkas) */
          <section className="max-w-md mx-auto space-y-4">
            <div className="bg-white border border-slate-300 rounded-xl p-4 flex items-center justify-between shadow-sm">
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  Operasional Lapangan (Mobile BFF)
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {mobileData?.activeCount ?? 0} Mesin Sedang Beroperasi / Aktif
                </p>
              </div>
              <button
                onClick={() => setShowMobileOrderForm(!showMobileOrderForm)}
                className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-3 py-2 rounded-lg"
              >
                {showMobileOrderForm ? 'Tutup Form' : '+ Order'}
              </button>
            </div>

            {showMobileOrderForm && mobileData && (
              <OrderFormInput
                machines={mobileData.machines}
                onSubmitOrder={handleCreateOrder}
                isSubmitting={isLoading}
              />
            )}

            <div className="space-y-3">
              {mobileData?.machines.map((machine) => (
                <MachineStatusCard
                  key={machine.id}
                  machine={machine}
                  onUpdateStatus={handleUpdateMachineStatus}
                  isLoading={isLoading}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;