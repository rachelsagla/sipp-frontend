'use client';

import { useState } from 'react';
import { User, LayoutDashboard, Type, Image as ImageIcon } from 'lucide-react';

// Import komponen tab (akan kita buat pada langkah-langkah selanjutnya)
import TabProfilKontak from '@/components/admin/pengaturan/TabProfilKontak';
import TabBerandaToggle from '@/components/admin/pengaturan/TabBerandaToggle';
import TabRunningText from '@/components/admin/pengaturan/TabRunningText';
import TabLogo from '@/components/admin/pengaturan/TabLogo';

export default function PengaturanPage() {
  const [activeTab, setActiveTab] = useState<string>('profil');

  const tabs = [
    { id: 'profil', label: 'Profil & Kontak', icon: User },
    { id: 'beranda', label: 'Tampilan Beranda', icon: LayoutDashboard },
    { id: 'running-text', label: 'Running Text', icon: Type },
    { id: 'logo', label: 'Logo Instansi', icon: ImageIcon },
  ];

  return (
      <div className="-mt-8 px-6 pb-6 max-w-7xl mx-auto space-y-6 relative">
      <div className="mb-6"></div>
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Pengaturan</h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola informasi profil instansi, tampilan beranda, running text, dan logo.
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
                      ? 'text-[#005b9f] border-b-2 border-[#005b9f] bg-white'
                      : 'text-gray-500 hover:text-[#1d4ed8] hover:bg-gray-100/50 border-b-2 border-transparent'
                  }
                `}
              >
                <Icon size={18} className={isActive ? 'text-[#005b9f]' : 'text-gray-400'} />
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
        </div>
      </div>
    </div>
  );
}