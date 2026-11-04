import LogAktivitasMain from '@/components/admin/log-aktivitas/LogAktivitasMain';

export const instant = false; 

export default function LogAktivitasPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 min-h-screen bg-[#f8f9fa]">
      <LogAktivitasMain />
    </div>
  );
}