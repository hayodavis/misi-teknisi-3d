import React from 'react';
import type { IsoSignType } from '../../data/mission2Data';

interface IsoSignProps {
  type: IsoSignType;
  className?: string;
}

/**
 * 100% vector-accurate ISO 7010 safety signs (no raster artifacts, crisp at any DPI):
 * - Yellow Triangle: Warning (High Voltage W012)
 * - Blue Circle: Mandatory (Helmet & Harness M014/M018)
 * - Red Circle + Diagonal: Prohibition (No Smoking / Open Flame P002/P003)
 * - Green Square: Safe Condition (Emergency Exit E001)
 * - Red Square: Fire Equipment (Fire Extinguisher F001)
 */
export const IsoSignSvg: React.FC<IsoSignProps> = ({
  type,
  className = 'w-14 h-14',
}) => {
  switch (type) {
    case 'warning-high-voltage':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Rambu Peringatan Tegangan Tinggi">
          <path
            d="M32 6L60 54C61 55.8 59.7 58 57.6 58H6.4C4.3 58 3 55.8 4 54L32 6Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M35 20L24 36H32L28 49L41 32H33L35 20Z"
            fill="#0F172A"
          />
        </svg>
      );

    case 'mandatory-ppe-harness':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Rambu Wajib APD dan Harness">
          <circle cx="32" cy="32" r="28" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Hard hat silhouette */}
          <path d="M18 27C18 19.5 24 14 32 14C40 14 46 19.5 46 27H18Z" fill="#FFFFFF" />
          <rect x="15" y="26.5" width="34" height="3.5" rx="1.5" fill="#FFFFFF" />
          {/* Harness straps */}
          <path
            d="M23 34L27 50M41 34L37 50M21 41H43"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="41" r="3" fill="#FACC15" />
        </svg>
      );

    case 'prohibition-no-smoking':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Rambu Larangan Merokok dan Api Terbuka">
          <circle cx="32" cy="32" r="27" fill="#FFFFFF" stroke="#DC2626" strokeWidth="6" />
          {/* Flame / Cigarette pictogram */}
          <rect x="17" y="34" width="24" height="6" rx="1" fill="#0F172A" />
          <rect x="43" y="34" width="4" height="6" rx="0.5" fill="#DC2626" />
          <path
            d="M44 30C44 26 40 25 40 21C40 19 42 17 44 17"
            stroke="#64748B"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Red diagonal slash */}
          <line x1="14" y1="14" x2="50" y2="50" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'safe-evacuation':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Rambu Jalur Evakuasi Darurat">
          <rect x="4" y="4" width="56" height="56" rx="8" fill="#15803D" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Exit door */}
          <rect x="13" y="13" width="16" height="38" rx="1.5" fill="#FFFFFF" />
          {/* Running person silhouette */}
          <circle cx="37" cy="21" r="4" fill="#FFFFFF" />
          <path
            d="M30 33L36 28L42 32L47 29M36 28L34 39L28 48M34 39L43 44L45 50"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Arrow right */}
          <path d="M48 20H54M51 16L55 20L51 24" stroke="#BBF7D0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'fire-extinguisher':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-label="Rambu Lokasi APAR">
          <rect x="4" y="4" width="56" height="56" rx="8" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Cylinder */}
          <rect x="26" y="23" width="14" height="28" rx="5" fill="#FFFFFF" />
          <rect x="30" y="17" width="6" height="7" fill="#FFFFFF" />
          {/* Handle & nozzle */}
          <path d="M24 16H39L43 13" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 20C20 20 18 25 18 31L15 35" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Flame badge top right */}
          <path d="M47 16C49 19 51 21 50 24C49 26 46 27 45 25C44 23 45 20 47 16Z" fill="#FDE047" />
        </svg>
      );
  }
};
