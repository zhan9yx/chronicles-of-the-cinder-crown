/**
 * @file src/content/packs/races_classes/modular_parts/myconid_kin_parts.js
 * Species-unique modular parts for Sporelight Under-River Myconid Kin (`c2_rc_race_sporelight_myconid_kin`).
 * Polished silhouette: velvety indigo mushroom dome with evenly distributed, varied-size
 * bioluminescent teal spore spots (front, sides, back, crown — ZERO modulo stripes/blobs!),
 * crisp 16-blade radial underside gills, and layered pleated fungal ear frills.
 * Zero `three` imports. Zero `matte_voxel`. Zero middot. Zero emoji.
 */

// Evenly spaced varied-size spore spots across the dome (theta in [0, 2pi), phi = 0 crown -> 1 rim)
const SPORE_SPOTS = Object.freeze([
  // Crown apex & upper ring (5 spots)
  { th: 0.00, ph: 0.08, r: 0.026 },
  { th: 0.65, ph: 0.34, r: 0.022 },
  { th: 2.02, ph: 0.31, r: 0.025 },
  { th: 3.45, ph: 0.36, r: 0.019 },
  { th: 4.92, ph: 0.32, r: 0.024 },
  // Mid dome ring (9 spots, staggered)
  { th: 0.12, ph: 0.58, r: 0.025 },
  { th: 0.85, ph: 0.56, r: 0.017 },
  { th: 1.54, ph: 0.61, r: 0.027 },
  { th: 2.26, ph: 0.54, r: 0.018 },
  { th: 2.94, ph: 0.60, r: 0.024 },
  { th: 3.66, ph: 0.57, r: 0.022 },
  { th: 4.35, ph: 0.62, r: 0.018 },
  { th: 5.08, ph: 0.55, r: 0.026 },
  { th: 5.76, ph: 0.59, r: 0.020 },
  // Lower rim band (12 spots, varied small/medium)
  { th: 0.42, ph: 0.82, r: 0.020 },
  { th: 0.96, ph: 0.85, r: 0.015 },
  { th: 1.44, ph: 0.80, r: 0.022 },
  { th: 1.96, ph: 0.84, r: 0.016 },
  { th: 2.50, ph: 0.81, r: 0.021 },
  { th: 3.04, ph: 0.85, r: 0.015 },
  { th: 3.55, ph: 0.82, r: 0.023 },
  { th: 4.08, ph: 0.84, r: 0.017 },
  { th: 4.62, ph: 0.80, r: 0.022 },
  { th: 5.14, ph: 0.85, r: 0.015 },
  { th: 5.66, ph: 0.81, r: 0.020 },
  { th: 6.12, ph: 0.84, r: 0.016 },
  // Small accent speckles nestled in gaps (6 spots)
  { th: 1.24, ph: 0.44, r: 0.013 },
  { th: 2.68, ph: 0.44, r: 0.014 },
  { th: 4.10, ph: 0.45, r: 0.013 },
  { th: 5.45, ph: 0.43, r: 0.014 },
  { th: 0.32, ph: 0.68, r: 0.013 },
  { th: 3.24, ph: 0.69, r: 0.013 },
]);

export function sculptMyconidGillCapParts(brush, lm, opts = {}) {
  const capHex = opts.capHex ?? 0x4c1d95;
  const capMidHex = 0x5b21b6;
  const capRimHex = opts.capRimHex ?? 0x7c3aed;
  const gillHex = opts.gillHex ?? 0xc4b5fd;
  const gillShadow = 0x8b5cf6;
  const sporeGlow = opts.eyeIrisHex ?? 0x2dd4bf;
  const sporeCore = 0x99f6e4;

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const capBaseY = lm.chinY + headH * 0.72;
  const capRx = 0.24;
  const capRz = 0.24;
  const capH = 0.148;
  const capHIdx = Math.round(capH / 0.01);

  // Precompute 3D Cartesian centers on the exact mushroom dome surface
  const spotCenters = SPORE_SPOTS.map((sp) => {
    const phiAngle = sp.ph * (Math.PI * 0.48); // 0 at apex, ~0.48*pi near rim
    const rHoriz = Math.sin(phiAngle);
    const yNorm = Math.cos(phiAngle);
    return {
      x: Math.cos(sp.th) * capRx * rHoriz,
      z: Math.sin(sp.th) * capRz * rHoriz,
      y: capH * yNorm,
      r: sp.r,
      rCore: sp.r * 0.48,
    };
  });

  // 1. Broad velvety mushroom gill-cap dome anchored solidly onto crown
  for (let iy = 0; iy <= capHIdx; iy += 1) {
    const dy = iy * 0.01;
    const t = Math.min(1.0, dy / capH);
    const rScale = Math.sqrt(Math.max(0.0, 1 - t * t * 0.94));
    const rx = capRx * rScale;
    const rz = capRz * rScale;
    const ixMax = Math.ceil(rx / 0.01);
    const izMax = Math.ceil(rz / 0.01);

    for (let ix = -ixMax; ix <= ixMax; ix += 1) {
      const xm = ix * 0.01;
      for (let iz = -izMax; iz <= izMax; iz += 1) {
        const zm = iz * 0.01;
        const d2 = (xm / Math.max(0.01, rx)) ** 2 + (zm / Math.max(0.01, rz)) ** 2;
        if (d2 > 1.0) continue;

        // Underside crisp 16-blade radial gills
        if (iy <= 1 && d2 > 0.28) {
          const ang = Math.atan2(zm, xm);
          const wave = Math.cos(ang * 16);
          if (iy === 0 && d2 > 0.90) {
            // Luminous teal scallop edge around cap lip
            brush.setM(xm, capBaseY + dy, zm, wave > 0 ? capRimHex : sporeGlow, wave > 0 ? 'woven_cloth' : 'glaze_gem');
          } else if (wave > 0.15) {
            brush.setM(xm, capBaseY + dy, zm, gillHex, 'woven_cloth');
          } else if (wave < -0.55) {
            brush.setM(xm, capBaseY + dy, zm, sporeGlow, 'glaze_gem');
          } else if (iy === 1) {
            brush.setM(xm, capBaseY + dy, zm, gillShadow, 'woven_cloth');
          }
          continue;
        }

        // Outer dome shell (including upper crown cap)
        if (d2 > 0.72 || iy >= capHIdx - 1) {
          let hitGlow = 0; // 0 = base cap, 1 = teal spot, 2 = bright center dot
          for (let s = 0; s < spotCenters.length; s += 1) {
            const sc = spotCenters[s];
            const ex = xm - sc.x;
            const ey = dy - sc.y;
            const ez = zm - sc.z;
            const distSq = ex * ex + ey * ey + ez * ez;
            if (distSq <= sc.r * sc.r) {
              hitGlow = distSq <= sc.rCore * sc.rCore ? 2 : 1;
              break;
            }
          }

          if (hitGlow === 2) {
            brush.setM(xm, capBaseY + dy, zm, sporeCore, 'glaze_gem');
          } else if (hitGlow === 1) {
            brush.setM(xm, capBaseY + dy, zm, sporeGlow, 'glaze_gem');
          } else {
            const col = iy <= 2 ? capRimHex : (iy <= 6 ? capMidHex : capHex);
            brush.setM(xm, capBaseY + dy, zm, col, 'woven_cloth');
          }
        }
      }
    }
  }

  // 2. Layered pleated fungal ear frills (3 fanned gill lobes curving back & out)
  const earY = lm.chinY + headH * 0.46;
  for (const s of [-1, 1]) {
    const lobes = [
      { dyOff: 0.02, reach: 6, zShift: -0.01 },
      { dyOff: 0.00, reach: 7, zShift: 0.00 },
      { dyOff: -0.02, reach: 5, zShift: -0.01 },
    ];
    for (const lobe of lobes) {
      for (let k = 0; k < lobe.reach; k += 1) {
        const xm = s * (0.095 + k * 0.01);
        const ym = earY + lobe.dyOff + (k >= 2 ? 0.01 * Math.floor(k / 3) : 0);
        const isTip = k === lobe.reach - 1;
        const isEdge = k === lobe.reach - 2;
        for (let iz = -2; iz <= 1; iz += 1) {
          const zm = lobe.zShift + iz * 0.01;
          // Sweep outer edge softly backward
          if (k >= 4 && iz === 1) continue;
          const col = isTip ? sporeGlow : isEdge ? capRimHex : (iz === -2 ? gillShadow : gillHex);
          brush.setM(xm, ym, zm, col, isTip ? 'glaze_gem' : 'woven_cloth');
        }
      }
    }
  }

  // 3. Bioluminescent spore collar nodes on shoulders
  if (!opts.isBaseBody) {
    const sy = (lm.shoulderY ?? 1.3) + 0.01;
    for (let a = 0; a < 12; a += 1) {
      const ang = (a / 12) * Math.PI * 2;
      const px = Math.cos(ang) * 0.14;
      const pz = Math.sin(ang) * 0.11;
      brush.setM(px, sy, pz, a % 2 === 0 ? sporeGlow : capRimHex, a % 2 === 0 ? 'glaze_gem' : 'woven_cloth');
    }
  }

  return { floatingAccentParts: [] };
}
