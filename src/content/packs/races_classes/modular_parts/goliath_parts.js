/**
 * @file src/content/packs/races_classes/modular_parts/goliath_parts.js
 * Species-unique modular parts for Frostspine Peak Goliath (`c2_rc_race_frostspine_goliath`).
 * Applies the promised `mark_overlay_goliath_lithic_bands` geometric slate-charcoal and
 * pale-ice tribal lithic markings cleanly onto visible exterior surface voxels of the
 * forehead/temples/jaw, collar/shoulders, upper arms/forearms, and shins.
 * Zero `three` imports. Zero `matte_voxel`. Zero middot. Zero emoji.
 */

export const GOLIATH_LITHIC_MARK_ID = 'mark_overlay_goliath_lithic_bands';

export function sculptGoliathLithicParts(brush, lm, opts = {}) {
  const lithicDark = 0x1e293b;   // deep slate-charcoal geometric core
  const lithicMid = 0x334155;    // secondary slate band
  const lithicIce = 0xe0f2fe;    // crisp pale-ice border highlight
  const lithicFrost = 0x7dd3fc;  // frost-shard apex accent

  const grid = opts.grid;
  if (!grid) return { floatingAccentParts: [] };

  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const eyeMatId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidMatId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;
  const skinMatId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const clothMatId = grid._matIndexByKey?.get('woven_cloth') ?? 1;

  const paintIfSafe = (gx, gy, gz, col, mat) => {
    if (!grid.inBounds(gx, gy, gz)) return false;
    const cell = grid.get(gx, gy, gz);
    if (!cell) return false;
    const pm = (cell >>> 24) & 0xff;
    if (pm === eyeMatId || pm === lidMatId) return false;
    grid.set(gx, gy, gz, col, mat);
    return true;
  };

  const paintFrontSurface = (dx, iy, col, mat, allowCloth = false) => {
    const gx = cx + dx;
    for (let z = 24; z >= -4; z -= 1) {
      const gz = cz + z;
      if (!grid.inBounds(gx, iy, gz)) continue;
      const cell = grid.get(gx, iy, gz);
      if (!cell) continue;
      const pm = (cell >>> 24) & 0xff;
      if (pm === eyeMatId || pm === lidMatId) return false;
      if (!allowCloth && pm !== skinMatId) return false;
      grid.set(gx, iy, gz, col, mat);
      return true;
    }
    return false;
  };

  const paintBackSurface = (dx, iy, col, mat, allowCloth = false) => {
    const gx = cx + dx;
    for (let z = -26; z <= 4; z += 1) {
      const gz = cz + z;
      if (!grid.inBounds(gx, iy, gz)) continue;
      const cell = grid.get(gx, iy, gz);
      if (!cell) continue;
      const pm = (cell >>> 24) & 0xff;
      if (!allowCloth && pm !== skinMatId) return false;
      grid.set(gx, iy, gz, col, mat);
      return true;
    }
    return false;
  };

  const paintSideSurface = (side, iy, dz, col, mat, allowCloth = true) => {
    const gz = cz + dz;
    const start = side > 0 ? 45 : -45;
    const end = side > 0 ? 1 : -1;
    const step = side > 0 ? -1 : 1;
    for (let dx = start; side > 0 ? dx >= end : dx <= end; dx += step) {
      const gx = cx + dx;
      if (!grid.inBounds(gx, iy, gz)) continue;
      const cell = grid.get(gx, iy, gz);
      if (!cell) continue;
      const pm = (cell >>> 24) & 0xff;
      if (pm === eyeMatId || pm === lidMatId) return false;
      if (!allowCloth && pm !== skinMatId) return false;
      grid.set(gx, iy, gz, col, mat);
      return true;
    }
    return false;
  };

  const isExposed = (gx, gy, gz) => (
    !grid.isSolid(gx + 1, gy, gz) ||
    !grid.isSolid(gx - 1, gy, gz) ||
    !grid.isSolid(gx, gy, gz + 1) ||
    !grid.isSolid(gx, gy, gz - 1) ||
    !grid.isSolid(gx, gy + 1, gz)
  );

  // 1. HEAD: Forehead lithic chevron/diamond crown mark + symmetric temple & jaw warpaint bands
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const eyeIY = Math.round((lm.eyeCenterY ?? (lm.chinY + headH * 0.50)) / 0.01);

  // Center forehead diamond/chevron above brows (strictly mirror-symmetric)
  const foreY = eyeIY + 4;
  paintFrontSurface(0, foreY + 3, lithicFrost, 'glaze_gem', true);
  paintFrontSurface(0, foreY + 2, lithicIce, 'woven_cloth', true);
  paintFrontSurface(-1, foreY + 2, lithicDark, 'woven_cloth', true);
  paintFrontSurface(1, foreY + 2, lithicDark, 'woven_cloth', true);
  paintFrontSurface(-2, foreY + 1, lithicIce, 'woven_cloth', true);
  paintFrontSurface(-1, foreY + 1, lithicDark, 'woven_cloth', true);
  paintFrontSurface(0, foreY + 1, lithicDark, 'woven_cloth', true);
  paintFrontSurface(1, foreY + 1, lithicDark, 'woven_cloth', true);
  paintFrontSurface(2, foreY + 1, lithicIce, 'woven_cloth', true);
  paintFrontSurface(-1, foreY, lithicIce, 'woven_cloth', true);
  paintFrontSurface(0, foreY, lithicDark, 'woven_cloth', true);
  paintFrontSurface(1, foreY, lithicIce, 'woven_cloth', true);

  // Symmetric temple & cheekbone/jaw lithic bars
  for (const s of [-1, 1]) {
    // Upper temple stripe
    for (let k = 0; k < 4; k += 1) {
      paintFrontSurface(s * (5 + k), eyeIY + 3 + (k > 1 ? 1 : 0), k % 2 === 0 ? lithicDark : lithicIce, 'woven_cloth', true);
    }
    // Lower cheekbone & jaw lithic bands (clear of eyes and mouth)
    for (let k = 0; k < 4; k += 1) {
      paintFrontSurface(s * (5 + k), eyeIY - 3, lithicDark, 'woven_cloth', false);
      paintFrontSurface(s * (5 + k), eyeIY - 4, k % 2 === 0 ? lithicIce : lithicMid, 'woven_cloth', false);
      paintFrontSurface(s * (4 + k), eyeIY - 6, k === 1 ? lithicIce : lithicDark, 'woven_cloth', false);
    }
    // Side jaw-to-ear angled lithic band
    for (let k = 0; k < 5; k += 1) {
      paintSideSurface(s, eyeIY - 5 + k, 4 - k, k === 2 ? lithicIce : lithicDark, 'woven_cloth', false);
      paintSideSurface(s, eyeIY - 6 + k, 4 - k, lithicMid, 'woven_cloth', false);
    }
  }

  // 2. COLLAR, UPPER CHEST & SHOULDERS (geometric tribal lithic pauldrons/bands)
  const collarY0 = Math.round((lm.shoulderY - 0.09) / 0.01);
  const collarY1 = Math.round((lm.clavicleY + 0.02) / 0.01);

  for (let iy = collarY0; iy <= collarY1; iy += 1) {
    const dy = iy - collarY0;
    // Front chest V-chevron lithic collar bands (high contrast on dark slate tunic & neck!)
    const vHalf = Math.max(2, Math.min(18, 4 + dy));
    for (const s of [-1, 1]) {
      for (let w = 0; w <= 2; w += 1) {
        const col = w === 1 ? lithicIce : lithicDark;
        paintFrontSurface(s * (vHalf + w), iy, col, 'woven_cloth', true);
      }
      // Bold shoulder-cap geometric chevron blocks (visible in front, top-down, and 3/4!)
      if (dy >= 4 && dy <= 13) {
        const band = ((dy + 1) % 4);
        const col = band === 0 ? lithicFrost : band === 2 ? lithicIce : lithicDark;
        const mat = band === 0 ? 'glaze_gem' : 'woven_cloth';
        for (let dx = 14; dx <= 28; dx += 1) {
          paintFrontSurface(s * dx, iy, col, mat, true);
          paintBackSurface(s * dx, iy, band === 0 ? lithicIce : lithicDark, 'woven_cloth', true);
        }
      }
    }
    // Back spine geometric diamond totem between shoulder blades
    if (dy >= 2 && dy <= 12) {
      const distMid = Math.abs(dy - 7);
      const dw = Math.max(0, 4 - Math.floor(distMid * 0.8));
      for (let dx = -dw; dx <= dw; dx += 1) {
        const isEdge = Math.abs(dx) === dw || distMid === 0;
        const col = (dx === 0 && distMid === 0) ? lithicFrost : isEdge ? lithicIce : lithicDark;
        paintBackSurface(dx, iy, col, (dx === 0 && distMid === 0) ? 'glaze_gem' : 'woven_cloth', true);
      }
    }
  }

  // Paint top shoulder ridge so TOP-DOWN 3/4 reads boldly tribal
  if (lm.arm?.shoulder) {
    const syMid = Math.round(lm.arm.shoulder[1] / 0.01);
    for (const s of [-1, 1]) {
      for (let dx = 14; dx <= 31; dx += 1) {
        for (let dz = -10; dz <= 10; dz += 1) {
          for (let dy = -3; dy <= 5; dy += 1) {
            const gx = cx + s * dx;
            const gy = syMid + dy;
            const gz = cz + dz;
            if (!grid.inBounds(gx, gy, gz) || !grid.isSolid(gx, gy, gz)) continue;
            if (!grid.isSolid(gx, gy + 1, gz)) {
              const stripe = Math.abs(dx - dz * 0.7) % 5;
              const col = stripe < 1.3 ? lithicIce : stripe < 2.6 ? lithicDark : lithicMid;
              paintIfSafe(gx, gy, gz, col, 'woven_cloth');
            }
          }
        }
      }
    }
  }

  // 3. UPPER ARMS & FOREARMS (geometric zigzag lithic arm bands on real `lm.arm` axis)
  if (lm.arm) {
    const pts = [
      lm.arm.shoulder,
      lm.arm.midUpper,
      lm.arm.elbow,
      lm.arm.midFore,
      lm.arm.wrist,
    ].filter(Boolean);

    const sampleChain = (t) => {
      const scaled = t * (pts.length - 1);
      const idx = Math.min(pts.length - 2, Math.floor(scaled));
      const u = scaled - idx;
      return [
        pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * u,
        pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * u,
        pts[idx][2] + (pts[idx + 1][2] - pts[idx][2]) * u,
      ];
    };

    const slices = 46;
    for (const s of [-1, 1]) {
      for (let i = 0; i <= slices; i += 1) {
        const t = 0.08 + (i / slices) * 0.80;
        const p = sampleChain(t);
        const iy = Math.round(p[1] / 0.01);
        const armCx = Math.round(cx + (s * p[0]) / 0.01);
        const armCz = Math.round(cz + p[2] / 0.01);
        const inBandZone = (i >= 2 && i <= 14) || (i >= 20 && i <= 28) || (i >= 34 && i <= 44);
        if (!inBandZone) continue;

        for (let dx = -7; dx <= 7; dx += 1) {
          for (let dz = -7; dz <= 7; dz += 1) {
            if (dx * dx + dz * dz > 49) continue;
            const gx = armCx + dx;
            const gz = armCz + dz;
            if (Math.abs(gx - cx) < 22) continue; // never touch torso
            if (!grid.inBounds(gx, iy, gz) || !grid.isSolid(gx, iy, gz)) continue;
            if (!isExposed(gx, iy, gz)) continue;

            // Chevron zigzag pattern wrapping around arm
            const zig = Math.abs(Math.round(Math.atan2(dz, dx) * 2.5)) % 2;
            const phase = (i + zig * 2) % 6;
            const col = phase === 0 ? lithicIce : phase === 1 ? lithicFrost : phase <= 3 ? lithicDark : lithicMid;
            const mat = phase === 1 ? 'glaze_gem' : 'woven_cloth';
            paintIfSafe(gx, iy, gz, col, mat);
          }
        }
      }
    }
  }

  // 4. SHINS (bold geometric slate-charcoal & pale-ice lithic greave bands above boots)
  if (lm.leg?.knee && lm.leg?.ankle) {
    const legMinY = lm.leg.ankle[1] + 0.08;
    const legMaxY = lm.leg.knee[1] - 0.02;
    const iy0 = Math.round(legMinY / 0.01);
    const iy1 = Math.round(legMaxY / 0.01);
    for (const s of [-1, 1]) {
      for (let iy = iy0; iy <= iy1; iy += 1) {
        const t = (iy - iy0) / Math.max(1, iy1 - iy0);
        const legX = lm.leg.ankle[0] + (lm.leg.knee[0] - lm.leg.ankle[0]) * t;
        const legZ = lm.leg.ankle[2] + (lm.leg.knee[2] - lm.leg.ankle[2]) * t;
        const legCx = Math.round(cx + (s * legX) / 0.01);
        const legCz = Math.round(cz + legZ / 0.01);

        const inBand = (iy % 14 >= 2 && iy % 14 <= 9);
        if (!inBand) continue;
        for (let dx = -8; dx <= 8; dx += 1) {
          for (let dz = -9; dz <= 9; dz += 1) {
            const gx = legCx + dx;
            const gz = legCz + dz;
            if (!grid.inBounds(gx, iy, gz) || !grid.isSolid(gx, iy, gz)) continue;
            const pm = (grid.get(gx, iy, gz) >>> 24) & 0xff;
            if (pm !== clothMatId && pm !== skinMatId) continue;
            if (!isExposed(gx, iy, gz)) continue;
            // Symmetrical front/back chevron stripes on shins
            const chev = (iy + Math.abs(dx)) % 6;
            const col = chev === 0 ? lithicIce : chev === 1 ? lithicFrost : chev <= 3 ? lithicDark : lithicMid;
            paintIfSafe(gx, iy, gz, col, chev === 1 ? 'glaze_gem' : 'woven_cloth');
          }
        }
      }
    }
  }

  return { floatingAccentParts: [] };
}
