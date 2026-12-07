// src/app/admin/pengaturan/page.tsx
'use client';

import { useState } from 'react';
import { User, LayoutDashboard, Type, Image as ImageIcon, FileText, UserCircle } from 'lucide-react';

import TabProfilKontak from '@/components/admin/pengaturan/TabProfilKontak';
import TabBerandaToggle from '@/components/admin/pengaturan/TabBerandaToggle';
import TabRunningText from '@/components/admin/pengaturan/TabRunningText';
import TabLogo from '@/components/admin/pengaturan/TabLogo';
import TabDataPejabat from '@/components/admin/pengaturan/TabDataPejabat';
import TabAsetPdf from '@/components/admin/pengaturan/TabAsetPdf';

export default function PengaturanPage() {
  const [activeTab, setActiveTab] = useState<string>('profil');

  const tabs = [
    { id: 'profil', label: 'Profil & Kontak', icon: User },
    { id: 'beranda', label: 'Tampilan Beranda', icon: LayoutDashboard },
    { id: 'running-text', label: 'Running Text', icon: Type },
    { id: 'logo', label: 'Logo Instansi', icon: ImageIcon },
    { id: 'pejabat', label: 'Data Pejabat', icon: UserCircle },
    { id: 'aset-pdf', label: 'Aset PDF', icon: FileText },
  ];

  return (
      <div className="-mt-8 px-6 pb-6 max-w-7xl mx-auto space-y-6 relative">
      <div className="mb-6"></div>
      
      {/* Header Halaman */}
      <div>
        <h1 className="text-xl font-bold text-gray-800">Pengaturan</h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola informasi profil instansi, tampilan beranda, running text, logo, dan aset PDF.
        </p>
      </div>

      {/* Tab Navigation Wrapper */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="flex overflow-x-auto border-b border-gray-200 bg-gray-50/50 scrollbar-hide">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all duration-200 whitespace-nowrap
                  ${
                    isActive
                      ? 'text-primary-700 border-b-2 border-primary-700 bg-white'
                      : 'text-gray-500 hover:text-primary-600 hover:bg-gray-100/50 border-b-2 border-transparent'
                  }
                `}
              >
                <Icon size={18} className={isActive ? 'text-primary-700' : 'text-gray-400'} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Konten Tab */}
        <div className="p-6">
          {activeTab === 'profil' && <TabProfilKontak />}
          {activeTab === 'beranda' && <TabBerandaToggle />}
          {activeTab === 'running-text' && <TabRunningText />}
          {activeTab === 'logo' && <TabLogo />}
          {activeTab === 'pejabat' && <TabDataPejabat />}
          {activeTab === 'aset-pdf' && <TabAsetPdf />}
        </div>
      </div>
    </div>
  );
}
