// src/components/ui/DownloadButton.tsx
'use client';

import { useState } from 'react';

export default function DownloadButton({ href, label = "Download" }: { href: string, label?: string }) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleClick = () => {
    if (isDownloading) return;
    setIsDownloading(true);

    // 1. Animasi berjalan selama 3.5 detik
    setTimeout(() => {
      // 2. Trigger download file
      window.open(href, '_blank');
      
      // 3. Tahan tampilan "Done!" selama 2 detik (biar user sempat lihat)
      setTimeout(() => {
        // 4. Reset kembali ke tombol "Unduh" semula
        setIsDownloading(false);
      }, 1500); 
      
    }, 3500); 
  };

  return (
    <div className="container">
      <button 
        type="button" 
        className={`label ${isDownloading ? 'is-checked' : ''}`}
        onClick={handleClick}
        disabled={isDownloading}
      >
        <span className="circle">
          {/* Ikon Download */}
          <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          {/* Kotak putih di tengah (saat loading) */}
          <span className="square"></span>
        </span>
        
        <span className="title">{label}</span>
        <span className="title">Done!</span>
      </button>

      <style jsx>{`
        .container {
          padding: 0;
          margin: 0;
          box-sizing: border-box;
          font-family: inherit;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .label {
          background-color: transparent;
          border: 2px solid #2563eb;
          display: flex;
          align-items: center;
          border-radius: 50px;
          width: 140px;
          height: 44px;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.77, 0, 0.175, 1);
          padding: 3px;
          position: relative;
          outline: none;
        }
        
        .label:disabled {
          cursor: default;
        }

        .label .title {
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
          transition: all 0.4s ease;
          position: absolute;
          right: 16px;
          text-align: center;
        }

        .label .title:last-child {
          opacity: 0;
          visibility: hidden;
          right: 45px;
          color: #23ae23; /* Hijau untuk Done */
        }

        .label .circle {
          height: 34px;
          width: 34px;
          border-radius: 50%;
          background-color: #2563eb;
          display: flex;
          justify-content: center;
          align-items: center;
          transition: all 0.4s cubic-bezier(0.77, 0, 0.175, 1);
          position: relative;
          box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.5);
          overflow: hidden;
          flex-shrink: 0;
        }

        .label .circle .icon {
          color: #fff;
          width: 16px;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          transition: all 0.4s ease;
        }

        .label .circle .square {
          aspect-ratio: 1;
          width: 10px;
          border-radius: 2px;
          background-color: #fff;
          opacity: 0;
          visibility: hidden;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          transition: all 0.4s ease;
        }

        .label .circle::before {
          content: "";
          position: absolute;
          bottom: 0;
          left: 0;
          background-color: #1e40af;
          width: 100%;
          height: 0;
          transition: all 0.4s ease;
        }

        /* === STATE: LOADING === */
        .label.is-checked {
          width: 44px;
          padding: 3px;
          border-color: #2563eb;
          animation: installed 0.4s ease 3.5s forwards;
        }

        .label.is-checked .circle {
          width: 100%;
          height: 100%;
          animation: pulse 1s ease-in-out, spin 2s linear infinite, circleDelete 0.2s ease 3.5s forwards;
        }

        .label.is-checked .circle::before {
          animation: installing 3s ease-in-out forwards;
        }

        .label.is-checked .circle .icon {
          opacity: 0;
          visibility: hidden;
        }

        .label.is-checked .circle .square {
          opacity: 1;
          visibility: visible;
        }

        .label.is-checked .title {
          opacity: 0;
          visibility: hidden;
        }

        .label.is-checked .title:last-child {
          animation: showInstalledMessage 0.4s ease 3.5s forwards;
        }

        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(37, 99, 235, 0); }
          100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
        }

        @keyframes installing {
          from { height: 0; }
          to { height: 100%; }
        }

        @keyframes spin {
          100% { transform: rotate(360deg); }
        }

        @keyframes installed {
          100% {
            width: 130px;
            border-color: #23ae23;
          }
        }

        @keyframes circleDelete {
          100% {
            opacity: 0;
            visibility: hidden;
            width: 0;
            height: 0;
            transform: scale(0);
          }
        }

        @keyframes showInstalledMessage {
          100% {
            opacity: 1;
            visibility: visible;
            right: 45px;
          }
        }
      `}</style>
    </div>
  );
}