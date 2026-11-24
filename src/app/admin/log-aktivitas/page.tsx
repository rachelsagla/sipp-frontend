// src/app/admin/log-aktivitas/page.tsx
import LogAktivitasMain from '@/components/admin/log-aktivitas/LogAktivitasMain';

export const instant = false; 

export default function LogAktivitasPage() {
  return (
    <div className="bg-background">
      <LogAktivitasMain />
    </div>
  );
}