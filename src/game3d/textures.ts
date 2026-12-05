import * as THREE from 'three';
import type { IsoSignType } from '../data/mission2Data';

/**
 * High-Craft 100% Offline Procedural PBR Texture Factory.
 * Generates albedo, micro-grain bump/roughness maps, contact shadows,
 * raised data-center floor tiles, laminated wood workbenches, corrugated cardboard,
 * detailed 19-inch server rack front-faces (patch panels + ventilation mesh + LEDs),
 * ISO 7010 signs, and crisp NOC terminal LCD screens.
 */

export function createMicroNoiseBumpTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(128, 128);

  // Deterministic pseudo-random fine surface grain (zero Math.random flicker)
  let seed = 1337;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 112 + (seed % 32);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.52)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.24)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function createTileFloorTexture(
  baseHex = '#E2E8F0',
  lineHex = '#94A3B8',
  repeatX = 10,
  repeatY = 10,
  isDarkNoc = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle ceramic / raised-floor bevel gradients on 2x2 tiles
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const ox = tx * 256;
      const oy = ty * 256;
      const g = ctx.createLinearGradient(ox, oy, ox + 256, oy + 256);
      if (isDarkNoc) {
        g.addColorStop(0, 'rgba(255,255,255,0.06)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.0)');
        g.addColorStop(1, 'rgba(0,0,0,0.16)');
      } else {
        g.addColorStop(0, 'rgba(255,255,255,0.45)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.0)');
        g.addColorStop(1, 'rgba(15,23,42,0.08)');
      }
      ctx.fillStyle = g;
      ctx.fillRect(ox + 3, oy + 3, 250, 250);

      // Anti-static speckled mineral micro-dots
      ctx.fillStyle = isDarkNoc ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.045)';
      for (let i = 0; i < 65; i++) {
        const px = ox + 8 + ((i * 53 + tx * 29) % 240);
        const py = oy + 8 + ((i * 97 + ty * 41) % 240);
        ctx.fillRect(px, py, 3, 3);
      }

      // Corner raised-floor hex screw hints on NOC floor
      if (isDarkNoc) {
        ctx.fillStyle = 'rgba(148,163,184,0.28)';
        ctx.beginPath();
        ctx.arc(ox + 16, oy + 16, 3.5, 0, Math.PI * 2);
        ctx.arc(ox + 240, oy + 16, 3.5, 0, Math.PI * 2);
        ctx.arc(ox + 16, oy + 240, 3.5, 0, Math.PI * 2);
        ctx.arc(ox + 240, oy + 240, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Crisp tile seams
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createConcreteOutdoorTexture(repeatX = 8, repeatY = 8): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, 0, 512, 512);

  // Concrete aggregate & subtle weathering patches
  let seed = 4242;
  for (let i = 0; i < 2400; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = seed % 512;
    seed = (seed * 16807) % 2147483647;
    const y = seed % 512;
    const shade = seed % 2 === 0 ? 'rgba(71,85,105,0.08)' : 'rgba(255,255,255,0.12)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 4, 4);
  }

  // Concrete expansion joints
  ctx.strokeStyle = 'rgba(51,65,85,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodBenchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C8A27A';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle industrial butcher-block wood grain planks
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    ctx.fillStyle = row % 2 === 0 ? 'rgba(120, 72, 32, 0.12)' : 'rgba(255, 238, 214, 0.12)';
    ctx.fillRect(0, y, 512, 32);
    ctx.strokeStyle = 'rgba(92, 54, 24, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = 'rgba(100, 62, 28, 0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, (i * 19) % 256);
    ctx.bezierCurveTo(160, (i * 19 + 7) % 256, 350, (i * 19 - 6) % 256, 512, (i * 19) % 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCardboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C68B53';
  ctx.fillRect(0, 0, 256, 256);

  // Corrugation lines
  ctx.fillStyle = 'rgba(92, 54, 20, 0.08)';
  for (let y = 0; y < 256; y += 6) {
    ctx.fillRect(0, y, 256, 2);
  }
  // Packing tape strip across center
  ctx.fillStyle = 'rgba(217, 179, 130, 0.72)';
  ctx.fillRect(0, 108, 256, 40);
  // Up-arrows & box frame print
  ctx.strokeStyle = '#5C3A1E';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 220, 220);
  ctx.fillStyle = '#5C3A1E';
  ctx.font = '800 22px sans-serif';
  ctx.fillText('▲ ▲ FRAGILE', 52, 214);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Ultra-detailed 19-inch Rackmount Server/Switch Faceplate Texture:
 * perforated vent bays, 24-port RJ45 patch panels, glowing fiber/ethernet ports,
 * mini LCD diagnostic strip, and brushed steel mounting ears.
 */
export function createServerFrontTexture(accentHex = '#38BDF8'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Matte black powder-coated steel chassis
  ctx.fillStyle = '#0B1120';
  ctx.fillRect(0, 0, 512, 1024);

  // Left & right rack mounting rails with screw holes
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, 34, 1024);
  ctx.fillRect(478, 0, 34, 1024);
  ctx.fillStyle = '#64748B';
  for (let y = 24; y < 1010; y += 34) {
    ctx.beginPath();
    ctx.arc(17, y, 4.5, 0, Math.PI * 2);
    ctx.arc(495, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 7 Realistic Rackmount Equipment Units
  const unitHeights = [110, 118, 130, 130, 140, 145, 135];
  let curY = 24;

  unitHeights.forEach((uh, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#111827' : '#172033';
    ctx.fillRect(42, curY, 428, uh - 10);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, curY, 428, uh - 10);

    if (idx === 0) {
      // Top LCD Diagnostic & Management Panel
      ctx.fillStyle = '#062033';
      ctx.fillRect(62, curY + 22, 230, 54);
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 2;
      ctx.strokeRect(62, curY + 22, 230, 54);
      ctx.fillStyle = accentHex;
      ctx.font = '700 20px monospace';
      ctx.fillText('LINK UP · 1000M', 76, curY + 56);
      // Status indicator LEDs
      ['#10B981', '#10B981', '#38BDF8', '#F59E0B'].forEach((c, li) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(336 + li * 28, curY + 49, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (idx === 1 || idx === 2) {
      // 24-Port Managed Switch & RJ45 Patch Panel!
      for (let row = 0; row < 2; row++) {
        for (let p = 0; p < 12; p++) {
          const px = 62 + p * 31 + (p >= 6 ? 12 : 0);
          const py = curY + 22 + row * 40;
          ctx.fillStyle = '#020617';
          ctx.fillRect(px, py, 24, 24);
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px, py, 24, 24);
          // Port activity tiny green/amber LED
          ctx.fillStyle = (p + row + idx) % 3 === 0 ? '#10B981' : (p + idx) % 4 === 0 ? '#F59E0B' : '#334155';
          ctx.fillRect(px + 2, py - 6, 8, 4);
        }
      }
    } else {
      // Storage / Compute Server Blades with perforated honeycomb/slot vents & drive caddies
      for (let bay = 0; bay < 4; bay++) {
        const bx = 58 + bay * 100;
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(bx, curY + 18, 88, uh - 46);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, curY + 18, 88, uh - 46);
        // Vent slots
        ctx.fillStyle = '#334155';
        for (let v = 0; v < 5; v++) {
          ctx.fillRect(bx + 12, curY + 28 + v * 12, 52, 5);
        }
        // Drive caddy latch & activity LED
        ctx.fillStyle = accentHex;
        ctx.fillRect(bx + 72, curY + 28, 8, 22);
        ctx.fillStyle = bay % 2 === 0 ? '#10B981' : '#38BDF8';
        ctx.beginPath();
        ctx.arc(bx + 76, curY + uh - 42, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    curY += uh;
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHazardStripeTexture(repeatX = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#0F172A';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i + 144, 128);
    ctx.lineTo(i + 128, 128);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLabelTexture(
  title: string,
  subtitle = '',
  bgHex = '#0F172A',
  accentHex = '#38BDF8',
  fgHex = '#FFFFFF'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 144);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 512, 14);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 136);

  ctx.fillStyle = fgHex;
  ctx.font = '800 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 64 : 80);

  if (subtitle) {
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 108);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScreenTexture(
  header: string,
  lines: string[],
  statusOk = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#070D19';
  ctx.fillRect(0, 0, 512, 320);

  // Subtle CRT/LCD scanline tint
  ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
  for (let y = 0; y < 320; y += 4) {
    ctx.fillRect(0, y, 512, 1.5);
  }

  ctx.fillStyle = statusOk ? '#064E3B' : '#1E293B';
  ctx.fillRect(0, 0, 512, 46);

  ctx.fillStyle = statusOk ? '#34D399' : '#38BDF8';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(header, 18, 30);

  lines.slice(0, 7).forEach((line, idx) => {
    ctx.fillStyle = line.includes('[OK]')
      ? '#34D399'
      : line.includes('ERR') || line.includes('ALERT')
      ? '#FB7185'
      : '#E2E8F0';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText(line.slice(0, 40), 18, 84 + idx * 32);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws 100% accurate ISO 7010 safety sign onto a 256x256 texture for 3D placards.
 */
export function createIsoSignTexture(type: IsoSignType): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 256, 256);

  if (type === 'warning-high-voltage') {
    ctx.beginPath();
    ctx.moveTo(128, 22);
    ctx.lineTo(238, 224);
    ctx.lineTo(18, 224);
    ctx.closePath();
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(140, 82);
    ctx.lineTo(96, 148);
    ctx.lineTo(128, 148);
    ctx.lineTo(112, 204);
    ctx.lineTo(164, 130);
    ctx.lineTo(132, 130);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'mandatory-ppe-harness') {
    ctx.beginPath();
    ctx.arc(128, 128, 112, 0, Math.PI * 2);
    ctx.fillStyle = '#0284C7';
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(128, 108, 56, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(60, 106, 136, 16);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(92, 138);
    ctx.lineTo(108, 206);
    ctx.moveTo(164, 138);
    ctx.lineTo(148, 206);
    ctx.moveTo(86, 168);
    ctx.lineTo(170, 168);
    ctx.stroke();
  } else if (type === 'prohibition-no-smoking') {
    ctx.beginPath();
    ctx.arc(128, 128, 106, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#DC2626';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(64, 128, 104, 26);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(172, 128, 18, 26);

    ctx.beginPath();
    ctx.moveTo(54, 54);
    ctx.lineTo(202, 202);
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#DC2626';
    ctx.stroke();
  } else if (type === 'safe-evacuation') {
    ctx.fillStyle = '#15803D';
    ctx.fillRect(14, 14, 228, 228);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(42, 42, 64, 172);
    ctx.beginPath();
    ctx.arc(150, 82, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(120, 136);
    ctx.lineTo(148, 114);
    ctx.lineTo(178, 134);
    ctx.moveTo(148, 114);
    ctx.lineTo(140, 162);
    ctx.lineTo(116, 202);
    ctx.moveTo(140, 162);
    ctx.lineTo(178, 184);
    ctx.lineTo(192, 208);
    ctx.stroke();
  } else if (type === 'fire-extinguisher') {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(14, 14, 228, 228);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(102, 92, 60, 116);
    ctx.fillRect(118, 66, 28, 30);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(96, 62);
    ctx.lineTo(168, 52);
    ctx.moveTo(106, 82);
    ctx.quadraticCurveTo(68, 88, 62, 148);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
