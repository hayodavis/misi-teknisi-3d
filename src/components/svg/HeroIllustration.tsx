import React from 'react';

/**
 * 2D Studio Preview Card for the 3D Playable Action Game:
 * Showcases the 3D Technician Character in hard hat & harness holding APAR/tool,
 * the 3D NOC rack & 12m antenna tower silhouette, and on-screen Gamepad D-Pad + [A]/[B] buttons!
 * Strictly free of commercial logos, school logos, or creator names.
 */
export const HeroIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full h-auto',
}) => {
  return (
    <svg
      viewBox="0 0 560 360"
      className={className}
      role="img"
      aria-label="Pratinjau Gim Aksi 3D Teknisi TJKT dengan Karakter 3D, D-Pad, Tombol Aksi, Rak NOC, dan Menara Antena"
    >
      <defs>
        <linearGradient id="arenaSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0B1324" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E3A5F" />
        </linearGradient>
        <linearGradient id="floorIso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Frame */}
      <rect width="560" height="360" rx="20" fill="url(#arenaSky)" />
      {/* Top 3D Game HUD Bar */}
      <rect x="18" y="16" width="524" height="34" rx="10" fill="#090F1E" stroke="#334155" strokeWidth="1.5" />
      <rect x="28" y="24" width="110" height="18" rx="9" fill="#F59E0B" />
      <text x="83" y="36" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">
        GIM AKSI 3D PBR
      </text>
      <text x="150" y="36" fill="#E2E8F0" fontSize="10.5" fontWeight="700" fontFamily="monospace">
        MISI 1–5 · K3 · 5R · LAPORAN · NOC
      </text>
      {/* 3 Perisai K3 hearts */}
      <circle cx="486" cy="33" r="6" fill="#10B981" />
      <circle cx="504" cy="33" r="6" fill="#10B981" />
      <circle cx="522" cy="33" r="6" fill="#10B981" />

      {/* Perspective 3D Floor Plane */}
      <polygon points="18,225 542,225 542,344 18,344" fill="url(#floorIso)" />
      <g stroke="#334155" strokeWidth="1" opacity="0.6">
        <line x1="18" y1="255" x2="542" y2="255" />
        <line x1="18" y1="292" x2="542" y2="292" />
        <line x1="140" y1="225" x2="80" y2="344" />
        <line x1="280" y1="225" x2="280" y2="344" />
        <line x1="420" y1="225" x2="480" y2="344" />
      </g>

      {/* Glowing 3D Floor Data Cable Conduit */}
      <path d="M98 258 L280 278 L452 252" stroke="#38BDF8" strokeWidth="4" fill="none" className="animate-packet" />
      <circle cx="192" cy="268" r="6" fill="#34D399" />
      <circle cx="372" cy="264" r="6" fill="#38BDF8" />

      {/* LEFT 3D SERVER & ROUTER RACK */}
      <g transform="translate(40, 80)">
        <rect width="108" height="164" rx="8" fill="#0B1220" stroke="#38BDF8" strokeWidth="1.8" />
        <rect x="10" y="14" width="88" height="26" rx="4" fill="#1E293B" />
        <rect x="16" y="23" width="16" height="8" rx="1.5" fill="#F59E0B" />
        <rect x="38" y="23" width="16" height="8" rx="1.5" fill="#0EA5E9" />
        <circle cx="86" cy="27" r="3.5" fill="#10B981" />
        <rect x="10" y="48" width="88" height="28" rx="4" fill="#1E293B" />
        <rect x="16" y="57" width="10" height="9" rx="1.5" fill="#0EA5E9" />
        <rect x="30" y="57" width="10" height="9" rx="1.5" fill="#10B981" />
        <rect x="44" y="57" width="10" height="9" rx="1.5" fill="#10B981" />
        <rect x="64" y="57" width="16" height="9" rx="1.5" fill="#F59E0B" />
        <rect x="10" y="86" width="88" height="36" rx="4" fill="#1E293B" stroke="#818CF8" strokeWidth="1" />
        <text x="54" y="108" textAnchor="middle" fill="#C7D2FE" fontSize="9" fontWeight="700" fontFamily="monospace">
          VM + SERVER
        </text>
        <rect x="10" y="130" width="88" height="22" rx="4" fill="#064E3B" />
        <text x="54" y="144" textAnchor="middle" fill="#34D399" fontSize="8.5" fontWeight="800" fontFamily="monospace">
          PING 0% LOSS
        </text>
      </g>

      {/* RIGHT 3D ANTENNA TOWER & ISO 7010 SIGN */}
      <g transform="translate(418, 66)">
        <path d="M24 180 L44 26 L62 26 L82 180" stroke="#CBD5E1" strokeWidth="3.5" fill="none" />
        <line x1="36" y1="62" x2="70" y2="62" stroke="#EF4444" strokeWidth="2.5" />
        <line x1="32" y1="102" x2="74" y2="102" stroke="#CBD5E1" strokeWidth="2.5" />
        <line x1="28" y1="142" x2="78" y2="142" stroke="#EF4444" strokeWidth="2.5" />
        <line x1="53" y1="6" x2="53" y2="26" stroke="#38BDF8" strokeWidth="4" />
        <circle cx="53" cy="8" r="5" fill="#10B981" />
        <text x="53" y="198" textAnchor="middle" fill="#FCD34D" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          MENARA 12M
        </text>
      </g>

      {/* CENTER HERO: PLAYABLE 3D TECHNICIAN AVATAR */}
      <g transform="translate(280, 178)">
        {/* Glowing 3D Floor Selection Ring */}
        <ellipse cx="0" cy="82" rx="46" ry="14" fill="#10B981" fillOpacity="0.22" stroke="#34D399" strokeWidth="2.5" />
        {/* Floating Objective Guide Arrow */}
        <polygon points="0,-108 -12,-92 12,-92" fill="#FACC15" />

        {/* Safety Boots */}
        <rect x="-24" y="64" width="20" height="16" rx="5" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
        <rect x="4" y="64" width="20" height="16" rx="5" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
        {/* Legs */}
        <rect x="-22" y="28" width="16" height="38" rx="5" fill="#1E293B" />
        <rect x="6" y="28" width="16" height="38" rx="5" fill="#1E293B" />
        {/* Uniform Torso + Orange Full-Body Harness */}
        <rect x="-28" y="-22" width="56" height="54" rx="11" fill="#0284C7" />
        <rect x="-28" y="10" width="56" height="7" fill="#FACC15" />
        <rect x="-18" y="-22" width="8" height="54" fill="#F97316" />
        <rect x="10" y="-22" width="8" height="54" fill="#F97316" />
        <rect x="-28" y="2" width="56" height="7" fill="#F97316" />
        {/* Arms holding APAR CO2 */}
        <rect x="-42" y="-16" width="14" height="38" rx="7" fill="#0369A1" />
        <rect x="28" y="-16" width="14" height="38" rx="7" fill="#0369A1" />
        <circle cx="-35" cy="24" r="7" fill="#F97316" />
        <circle cx="35" cy="24" r="7" fill="#F97316" />
        {/* Held Red APAR CO2 Cylinder */}
        <rect x="30" y="-4" width="18" height="34" rx="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="52" cy="4" r="5" fill="#E0F2FE" opacity="0.85" />
        <circle cx="62" cy="1" r="7" fill="#E0F2FE" opacity="0.65" />

        {/* Head + Safety Glasses + Yellow Hard Hat */}
        <circle cx="0" cy="-42" r="21" fill="#F4C794" />
        <rect x="-16" y="-47" width="32" height="10" rx="4" fill="#38BDF8" fillOpacity="0.55" stroke="#0284C7" strokeWidth="1.8" />
        <path d="M-23 -48 C-23 -69 23 -69 23 -48 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
        <rect x="-26" y="-50" width="52" height="5.5" rx="2.5" fill="#EAB308" />
      </g>

      {/* BOTTOM-LEFT OVERLAY: GAMEPAD D-PAD VISUAL */}
      <g transform="translate(26, 252)">
        <rect x="26" y="0" width="26" height="26" rx="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.8" />
        <polygon points="39,7 33,18 45,18" fill="#FFFFFF" />
        <rect x="0" y="26" width="26" height="26" rx="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.8" />
        <polygon points="7,39 18,33 18,45" fill="#FFFFFF" />
        <rect x="26" y="26" width="26" height="26" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
        <rect x="52" y="26" width="26" height="26" rx="6" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.8" />
        <polygon points="71,39 60,33 60,45" fill="#0F172A" />
        <rect x="26" y="52" width="26" height="26" rx="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.8" />
        <polygon points="39,71 33,60 45,60" fill="#FFFFFF" />
      </g>

      {/* BOTTOM-RIGHT OVERLAY: CONSOLE [A] & [B] BUTTONS */}
      <g transform="translate(392, 272)">
        <rect x="0" y="10" width="66" height="52" rx="14" fill="#0284C7" stroke="#7DD3FC" strokeWidth="2" />
        <text x="33" y="33" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" fontFamily="sans-serif">[B]</text>
        <text x="33" y="48" textAnchor="middle" fill="#E0F2FE" fontSize="9" fontWeight="700" fontFamily="sans-serif">ALAT/CO2</text>

        <rect x="76" y="4" width="72" height="58" rx="14" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
        <text x="112" y="29" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="800" fontFamily="sans-serif">[A]</text>
        <text x="112" y="46" textAnchor="middle" fill="#064E3B" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">AKSI</text>
      </g>
    </svg>
  );
};
