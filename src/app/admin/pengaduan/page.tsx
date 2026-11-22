// src/app/admin/pengaduan/page.tsx
import AdminPengaduanMain from '@/components/admin/pengaduan/AdminPengaduanMain';

export const instant = false;

export default function AdminPengaduanPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <AdminPengaduanMain />
    </div>
  );
}