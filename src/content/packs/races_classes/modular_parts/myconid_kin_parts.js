/**
 * @file src/content/packs/races_classes/modular_parts/myconid_kin_parts.js
 * Species-unique modular parts for Sporelight Under-River Myconid Kin (`c2_rc_race_sporelight_myconid_kin`).
 * Modular split:
 *   - `sculptMyconidGillCapHead`: broad velvety indigo mushroom dome with bioluminescent teal
 *     spore spots and 16-blade radial underside gills, clean neck/crown seam & zero overwrites.
 *   - `sculptMyconidEarFrills`: layered pleated fungal ear frills anchored cleanly at temples
 *     with zero overwrites.
 *   - `sculptMyconidShoulderSpores`: bioluminescent spore collar nodes repositioned onto the
 *     exact EXTERIOR shoulder surface (`topY + 1`) so every `glaze_gem` node is clearly visible.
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

function makeGridHelpers(grid, vs = 0.01) {
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;

  const setIfEmpty = (brush, xm, ym, zm, col, mat) => {
    if (grid) {
      const ix = Math.round(cx + xm / vs);
      const iy = Math.round(ym / vs);
      const iz = Math.round(cz + zm / vs);
      if (!grid.inBounds(ix, iy, iz) || grid.isSolid(ix, iy, iz)) return false;
    }
    brush.setM(xm, ym, zm, col, mat);
    return true;
  };

  const findTopSurfaceY = (xm, zm, yStartM, yEndM) => {
    if (!grid) return yStartM;
    const ix = Math.round(cx + xm / vs);
    const iz = Math.round(cz + zm / vs);
    const iyTop = Math.round(yStartM / vs);
    const iyBot = Math.round(yEndM / vs);
    for (let iy = iyTop; iy >= iyBot; iy -= 1) {
      if (grid.inBounds(ix, iy, iz) && grid.isSolid(ix, iy, iz)) {
        return iy * vs;
      }
    }
    return null;
  };

  return { cx, cz, setIfEmpty, findTopSurfaceY };
}

export function sculptMyconidGillCapHead(brush, lm, opts = {}, helpers = null) {
  const vs = 0.01;
  const { setIfEmpty } = helpers ?? makeGridHelpers(opts.grid, vs);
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
  const capHIdx = Math.round(capH / vs);

  const spotCenters = SPORE_SPOTS.map((sp) => {
    const phiAngle = sp.ph * (Math.PI * 0.48);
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

  let placed = 0;
  for (let iy = 0; iy <= capHIdx; iy += 1) {
    const dy = iy * vs;
    const t = Math.min(1.0, dy / capH);
    const rScale = Math.sqrt(Math.max(0.0, 1 - t * t * 0.94));
    const rx = capRx * rScale;
    const rz = capRz * rScale;
    const ixMax = Math.ceil(rx / vs);
    const izMax = Math.ceil(rz / vs);

    for (let ix = -ixMax; ix <= ixMax; ix += 1) {
      const xm = ix * vs;
      for (let iz = -izMax; iz <= izMax; iz += 1) {
        const zm = iz * vs;
        const d2 = (xm / Math.max(vs, rx)) ** 2 + (zm / Math.max(vs, rz)) ** 2;
        if (d2 > 1.0) continue;

        if (iy <= 1 && d2 > 0.28) {
          const ang = Math.atan2(zm, xm);
          const wave = Math.cos(ang * 16);
          if (iy === 0 && d2 > 0.90) {
            if (setIfEmpty(brush, xm, capBaseY + dy, zm, wave > 0 ? capRimHex : sporeGlow, wave > 0 ? 'woven_cloth' : 'glaze_gem')) placed += 1;
          } else if (wave > 0.15) {
            if (setIfEmpty(brush, xm, capBaseY + dy, zm, gillHex, 'woven_cloth')) placed += 1;
          } else if (wave < -0.55) {
            if (setIfEmpty(brush, xm, capBaseY + dy, zm, sporeGlow, 'glaze_gem')) placed += 1;
          } else if (iy === 1) {
            if (setIfEmpty(brush, xm, capBaseY + dy, zm, gillShadow, 'woven_cloth')) placed += 1;
          }
          continue;
        }

        if (d2 > 0.72 || iy >= capHIdx - 1) {
          let hitGlow = 0;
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
            if (setIfEmpty(brush, xm, capBaseY + dy, zm, sporeCore, 'glaze_gem')) placed += 1;
          } else if (hitGlow === 1) {
            if (setIfEmpty(brush, xm, capBaseY + dy, zm, sporeGlow, 'glaze_gem')) placed += 1;
          } else {
            const col = iy <= 2 ? capRimHex : (iy <= 6 ? capMidHex : capHex);
            if (setIfEmpty(brush, xm, capBaseY + dy, zm, col, 'woven_cloth')) placed += 1;
          }
        }
      }
    }
  }

  return {
    partId: 'species_head_module_myconid_gill_cap',
    bone: 'head',
    seam: 'crown_neck_flush',
    placedVoxels: placed,
  };
}

export function sculptMyconidEarFrills(brush, lm, opts = {}, helpers = null) {
  const vs = 0.01;
  const { setIfEmpty } = helpers ?? makeGridHelpers(opts.grid, vs);
  const capRimHex = opts.capRimHex ?? 0x7c3aed;
  const gillHex = opts.gillHex ?? 0xc4b5fd;
  const gillShadow = 0x8b5cf6;
  const sporeGlow = opts.eyeIrisHex ?? 0x2dd4bf;

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const earY = lm.chinY + headH * 0.46;
  let placed = 0;

  for (const s of [-1, 1]) {
    const lobes = [
      { dyOff: 0.02, reach: 6, zShift: -vs },
      { dyOff: 0.00, reach: 7, zShift: 0.00 },
      { dyOff: -0.02, reach: 5, zShift: -vs },
    ];
    for (const lobe of lobes) {
      for (let k = 0; k < lobe.reach; k += 1) {
        const xm = s * (0.095 + k * vs);
        const ym = earY + lobe.dyOff + (k >= 2 ? vs * Math.floor(k / 3) : 0);
        const isTip = k === lobe.reach - 1;
        const isEdge = k === lobe.reach - 2;
        for (let iz = -2; iz <= 1; iz += 1) {
          const zm = lobe.zShift + iz * vs;
          if (k >= 4 && iz === 1) continue;
          const col = isTip ? sporeGlow : isEdge ? capRimHex : (iz === -2 ? gillShadow : gillHex);
          if (setIfEmpty(brush, xm, ym, zm, col, isTip ? 'glaze_gem' : 'woven_cloth')) placed += 1;
        }
      }
    }
  }

  return {
    partId: 'species_module_fungal_ear_frills',
    bone: 'head',
    anchors: ['head.ear.L', 'head.ear.R'],
    seam: 'temple_flush',
    placedVoxels: placed,
  };
}

export function sculptMyconidShoulderSpores(brush, lm, opts = {}, helpers = null) {
  const vs = 0.01;
  const { setIfEmpty, findTopSurfaceY } = helpers ?? makeGridHelpers(opts.grid, vs);
  const capRimHex = opts.capRimHex ?? 0x7c3aed;
  const sporeGlow = opts.eyeIrisHex ?? 0x2dd4bf;
  let placed = 0;

  if (!opts.isBaseBody) {
    const shoulderY = lm.shoulderY ?? 1.3;
    for (let a = 0; a < 12; a += 1) {
      const ang = (a / 12) * Math.PI * 2;
      const px = Math.cos(ang) * 0.14;
      const pz = Math.sin(ang) * 0.11;
      // Probe the real exterior shoulder top surface so spores sit visibly ABOVE the collar
      const topY = findTopSurfaceY(px, pz, shoulderY + 0.14, shoulderY - 0.08);
      const sy = (topY != null ? topY : shoulderY + 0.04) + vs;
      const isGlow = a % 2 === 0;
      if (setIfEmpty(brush, px, sy, pz, isGlow ? sporeGlow : capRimHex, isGlow ? 'glaze_gem' : 'woven_cloth')) {
        placed += 1;
      }
    }
  }

  return {
    partId: 'species_surface_bioluminescent_spores',
    bone: 'clavicle',
    seam: 'exterior_shoulder_surface',
    placedVoxels: placed,
  };
}

export function sculptMyconidGillCapParts(brush, lm, opts = {}) {
  const helpers = makeGridHelpers(opts.grid, 0.01);

  // 1. Broad velvety mushroom gill-cap dome anchored solidly onto crown
  const capPart = sculptMyconidGillCapHead(brush, lm, opts, helpers);

  // 2. Layered pleated fungal ear frills (3 fanned gill lobes curving back & out)
  const earPart = sculptMyconidEarFrills(brush, lm, opts, helpers);

  // 3. Bioluminescent spore collar nodes on shoulders (exterior surface)
  const sporePart = sculptMyconidShoulderSpores(brush, lm, opts, helpers);

  return {
    floatingAccentParts: [],
    modularParts: [capPart, earPart, sporePart],
  };
}
