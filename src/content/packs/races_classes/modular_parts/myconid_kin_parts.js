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
  { th: 0.05, ph: 0.10, r: 0.028, amber: false },
  { th: 0.72, ph: 0.34, r: 0.024, amber: true },
  { th: 2.08, ph: 0.31, r: 0.026, amber: false },
  { th: 3.48, ph: 0.36, r: 0.021, amber: false },
  { th: 4.95, ph: 0.33, r: 0.025, amber: true },
  { th: 0.18, ph: 0.58, r: 0.026, amber: false },
  { th: 0.92, ph: 0.56, r: 0.019, amber: false },
  { th: 1.62, ph: 0.61, r: 0.028, amber: true },
  { th: 2.34, ph: 0.54, r: 0.020, amber: false },
  { th: 3.02, ph: 0.60, r: 0.025, amber: false },
  { th: 3.74, ph: 0.57, r: 0.023, amber: true },
  { th: 4.44, ph: 0.62, r: 0.020, amber: false },
  { th: 5.16, ph: 0.55, r: 0.027, amber: false },
  { th: 5.84, ph: 0.59, r: 0.021, amber: true },
  { th: 0.46, ph: 0.80, r: 0.021, amber: false },
  { th: 1.22, ph: 0.82, r: 0.019, amber: true },
  { th: 1.98, ph: 0.80, r: 0.022, amber: false },
  { th: 2.74, ph: 0.82, r: 0.019, amber: false },
  { th: 3.52, ph: 0.80, r: 0.023, amber: true },
  { th: 4.28, ph: 0.82, r: 0.020, amber: false },
  { th: 5.04, ph: 0.80, r: 0.022, amber: false },
  { th: 5.78, ph: 0.82, r: 0.020, amber: true },
]);

function makeGridHelpers(grid, vs = 0.01) {
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;
  const resolveMat = (preferred, fallback = 'woven_cloth') =>
    grid?._matIndexByKey?.has(preferred) ? preferred : fallback;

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

  return { cx, cz, resolveMat, setIfEmpty, findTopSurfaceY };
}

export function sculptMyconidGillCapHead(brush, lm, opts = {}, helpers = null) {
  const vs = 0.01;
  const { resolveMat, setIfEmpty } = helpers ?? makeGridHelpers(opts.grid, vs);
  const foliageMat = resolveMat('foliage');
  const timberMat = resolveMat('timber');
  const ashlarMat = resolveMat('ashlar');

  const capDeep = 0x2e1a5e;
  const capMid = 0x3b2d75;
  const capTeal = 0x165e63;
  const capRim = 0x267a73;
  const capMoss = 0x2b5948;
  const gillCream = 0xd9d2c5;
  const gillShade = 0x5c4d7a;
  const sporeCyan = opts.eyeIrisHex ?? 0x2dd4bf;
  const sporeBright = 0x99f6e4;
  const sporeAmber = 0xf5b942;

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const capBaseY = lm.chinY + headH * 0.72;
  const capRx = 0.235;
  const capRz = 0.235;
  const capH = 0.146;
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
      rCore: sp.r * 0.50,
      amber: sp.amber,
    };
  });

  let placed = 0;
  for (let iy = 0; iy <= capHIdx + 2; iy += 1) {
    const dyM = iy * vs;
    for (let iz = -24; iz <= 24; iz += 1) {
      const zm = iz * vs;
      for (let ix = -24; ix <= 24; ix += 1) {
        const xm = ix * vs;
        const radial = Math.hypot(xm / capRx, zm / capRz);
        if (radial > 1.00) continue;

        const ang = Math.atan2(zm, xm);
        const frontArch = Math.max(0, (zm / capRz) * 0.018);
        const scallop = Math.max(0, radial - 0.55) * (0.008 * (1 + Math.sin(ang * 5.0)) + 0.004 * (1 + Math.cos(ang * 3.0 + 0.6)));
        const rimBotM = Math.max(0.0, frontArch + scallop * 0.65);
        const domeTopM = capH * Math.pow(Math.max(0, 1.0 - radial * radial * 0.90), 0.58) + 0.005 * Math.cos(ang * 5.0) * radial;

        if (dyM < rimBotM || dyM > domeTopM) continue;

        const distFromTop = domeTopM - dyM;
        const distFromBot = dyM - rimBotM;
        const isRim = radial >= 0.90 && distFromBot <= 0.015;
        const isUnderGill = distFromBot <= 0.022 && radial >= 0.34 && !isRim;
        const isCapShell = distFromTop <= 0.024 || isRim;
        const isStemCore = radial <= 0.48 && distFromBot <= 0.045;

        if (!isCapShell && !isUnderGill && !isStemCore) continue;

        if (isStemCore && !isCapShell) {
          if (setIfEmpty(brush, xm, capBaseY + dyM, zm, gillShade, timberMat)) placed += 1;
        } else if (isUnderGill) {
          const gillWave = Math.cos(ang * 20.0);
          if (gillWave > 0.25) {
            if (setIfEmpty(brush, xm, capBaseY + dyM, zm, gillCream, ashlarMat)) placed += 1;
          } else if (gillWave < -0.50) {
            if (setIfEmpty(brush, xm, capBaseY + dyM, zm, sporeCyan, 'glaze_gem')) placed += 1;
          } else {
            if (setIfEmpty(brush, xm, capBaseY + dyM, zm, gillShade, timberMat)) placed += 1;
          }
        } else {
          let hitGlow = 0;
          let hitAmber = false;
          for (let s = 0; s < spotCenters.length; s += 1) {
            const sc = spotCenters[s];
            const d2 = (xm - sc.x) ** 2 + (dyM - sc.y) ** 2 + (zm - sc.z) ** 2;
            if (d2 <= sc.r * sc.r) {
              hitGlow = d2 <= sc.rCore * sc.rCore ? 2 : 1;
              hitAmber = sc.amber;
              break;
            }
          }

          if (hitGlow === 2) {
            if (setIfEmpty(brush, xm, capBaseY + dyM, zm, hitAmber ? 0xfde68a : sporeBright, 'glaze_gem')) placed += 1;
          } else if (hitGlow === 1) {
            if (setIfEmpty(brush, xm, capBaseY + dyM, zm, hitAmber ? sporeAmber : sporeCyan, 'glaze_gem')) placed += 1;
          } else if (isRim) {
            const rimGlow = Math.cos(ang * 10.0) > 0.65;
            if (setIfEmpty(brush, xm, capBaseY + dyM, zm, rimGlow ? sporeCyan : capRim, rimGlow ? 'glaze_gem' : foliageMat)) placed += 1;
          } else {
            const mossPatch = Math.sin(ang * 3.0 + radial * 4.5) > 0.55 && radial > 0.52;
            const col = mossPatch ? capMoss : radial > 0.72 ? capTeal : radial > 0.42 ? capMid : capDeep;
            if (setIfEmpty(brush, xm, capBaseY + dyM, zm, col, mossPatch ? foliageMat : timberMat)) placed += 1;
          }
        }
      }
    }
  }

  // Secondary layered shelf-cap tier fused solidly onto upper-left rear slope
  const shelfCxM = -0.105;
  const shelfCzM = -0.065;
  const shelfBaseYM = capBaseY + 0.08;
  const shelfRx = 0.088;
  const shelfRz = 0.078;
  const shelfH = 0.048;
  for (let iy = 0; iy <= Math.round(shelfH / vs); iy += 1) {
    const dyM = iy * vs;
    const t = Math.min(1, dyM / shelfH);
    const rScale = Math.sqrt(Math.max(0.05, 1 - t * t * 0.92));
    for (let iz = -9; iz <= 9; iz += 1) {
      const zm = iz * vs;
      for (let ix = -9; ix <= 9; ix += 1) {
        const xm = ix * vs;
        const r2 = (xm / (shelfRx * rScale)) ** 2 + (zm / (shelfRz * rScale)) ** 2;
        if (r2 > 1.0) continue;
        if (iy === 0 && r2 > 0.25) {
          const gill = Math.cos(Math.atan2(zm, xm) * 12) > 0;
          if (setIfEmpty(brush, shelfCxM + xm, shelfBaseYM + dyM, shelfCzM + zm, gill ? gillCream : sporeCyan, gill ? ashlarMat : 'glaze_gem')) placed += 1;
        } else {
          const isSpot = r2 < 0.14 && iy >= 3;
          const isRim = r2 > 0.78 && iy <= 1;
          if (setIfEmpty(brush, shelfCxM + xm, shelfBaseYM + dyM, shelfCzM + zm, isSpot ? sporeBright : isRim ? sporeAmber : (iy <= 2 ? capTeal : capMid), isSpot || isRim ? 'glaze_gem' : foliageMat)) placed += 1;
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
  const { resolveMat, setIfEmpty } = helpers ?? makeGridHelpers(opts.grid, vs);
  const foliageMat = resolveMat('foliage');
  const ashlarMat = resolveMat('ashlar');
  const capRimHex = opts.capRimHex ?? 0x267a73;
  const gillCream = opts.gillHex ?? 0xd9d2c5;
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
        const isOuter = k >= 4;
        for (let iz = -2; iz <= 1; iz += 1) {
          const zm = lobe.zShift + iz * vs;
          if (k >= 4 && iz === 1) continue;
          const col = isTip ? sporeGlow : isOuter ? capRimHex : gillCream;
          const mat = isTip ? 'glaze_gem' : isOuter ? foliageMat : ashlarMat;
          if (setIfEmpty(brush, xm, ym, zm, col, mat)) placed += 1;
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
  const { resolveMat, setIfEmpty, findTopSurfaceY } = helpers ?? makeGridHelpers(opts.grid, vs);
  const foliageMat = resolveMat('foliage');
  const capRimHex = opts.capRimHex ?? 0x267a73;
  const sporeGlow = opts.eyeIrisHex ?? 0x2dd4bf;
  const sporeAmber = 0xf5b942;
  let placed = 0;

  if (!opts.isBaseBody) {
    const shoulderY = lm.shoulderY ?? 1.3;
    for (let a = 0; a < 10; a += 1) {
      const ang = (a / 10) * Math.PI * 2;
      const px = Math.cos(ang) * 0.14;
      const pz = Math.sin(ang) * 0.11;
      // Probe the real exterior shoulder top surface so every spore node sits flush on collar
      const topY = findTopSurfaceY(px, pz, shoulderY + 0.14, shoulderY - 0.08);
      if (topY == null) continue;
      const sy = topY + vs;
      const isGlow = a % 2 === 0;
      const isAmber = a % 4 === 0;
      if (setIfEmpty(brush, px, sy, pz, isGlow ? (isAmber ? sporeAmber : sporeGlow) : capRimHex, isGlow ? 'glaze_gem' : foliageMat)) {
        placed += 1;
      }
      // Root a 1-voxel moss collar seat directly adjacent on the top plane so clusters read organic & anchored
      const sxAdj = px + (px >= 0 ? -vs : vs);
      const topAdj = findTopSurfaceY(sxAdj, pz, shoulderY + 0.14, shoulderY - 0.08);
      if (topAdj != null && Math.abs(topAdj - topY) <= vs) {
        if (setIfEmpty(brush, sxAdj, topAdj + vs, pz, capRimHex, foliageMat)) placed += 1;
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
