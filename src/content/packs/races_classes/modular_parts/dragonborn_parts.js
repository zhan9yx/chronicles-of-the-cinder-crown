/**
 * @file src/content/packs/races_classes/modular_parts/dragonborn_parts.js
 * Species-unique modular parts for Ancient Bronze and Frost-Silver Dragonborn (`c2_rc_race_ancient_dragonborn`).
 * Modular split:
 *   - `sculptDragonbornHeadPiece`: tapered angled reptilian snout (strictly below eye row),
 *     raised beveled brow ridge leaving BOTH eyes 100% visible, and swept-back ridged horns
 *     with clean neck seam & zero overwrites of existing face/eye voxels.
 *   - `sculptDragonbornTailPiece`: heavy plated draconic tail anchored flush behind rear pelvis
 *     surface with `tail.root` bone binding and zero body/pelvis overwrites.
 *   - `sculptDragonbornDorsalScales`: expanded exterior dorsal scale crest traced along the
 *     real rear back surface from waist/tail-root to neck nape with zero buried voxels.
 * Zero `three` imports. Zero `matte_voxel`. Zero middot. Zero emoji.
 */

import { lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

function makeGridHelpers(grid, vs = 0.01) {
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;
  const eyeMatId = grid?._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidMatId = grid?._matIndexByKey?.get('eyelid_skin') ?? 31;

  const setIfEmpty = (brush, xm, ym, zm, col, mat) => {
    if (!grid) {
      brush.setM(xm, ym, zm, col, mat);
      return true;
    }
    const ix = Math.round(cx + xm / vs);
    const iy = Math.round(ym / vs);
    const iz = Math.round(cz + zm / vs);
    if (!grid.inBounds(ix, iy, iz)) return false;
    const prev = grid.get(ix, iy, iz);
    if (prev) {
      const pm = (prev >>> 24) & 0xff;
      if (pm === eyeMatId || pm === lidMatId) return false;
      return false; // preserve existing body/head/cloth/stock-horn voxels: zero overwrites
    }
    brush.setM(xm, ym, zm, col, mat);
    return true;
  };

  const findRearSurfaceZ = (ym, xCenterM = 0, zMinM = -0.32, zMaxM = 0.05) => {
    if (!grid) return -0.17;
    const ix = Math.round(cx + xCenterM / vs);
    const iy = Math.round(ym / vs);
    const izMin = Math.round(zMinM / vs);
    const izMax = Math.round(zMaxM / vs);
    for (let z = izMin; z <= izMax; z += 1) {
      const iz = cz + z;
      if (grid.inBounds(ix, iy, iz) && grid.isSolid(ix, iy, iz)) {
        return z * vs;
      }
    }
    return null;
  };

  const findTopSurfaceY = (xm, zm, yStartM, yEndM) => {
    if (!grid) return null;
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

  return { cx, cz, setIfEmpty, findRearSurfaceZ, findTopSurfaceY };
}

function buildPalette(opts = {}) {
  const scaleBase = opts.skinToneHex ?? 0xad7a42;
  return {
    scaleBase,
    scaleLight: lerpColorHex(scaleBase, 0xe8c47a, 0.36),
    scaleMid: shadeColorHex(scaleBase, 0.82, 0.02),
    scaleDark: shadeColorHex(scaleBase, 0.56, -0.04),
    bellyPlate: 0xd6b984,
    bellySeam: 0x9b7c4b,
    frostSilver: opts.trimHex ?? 0xd0dbe8,
    frostHi: 0xecf4fc,
    hornBase: 0x3b2715,
    hornMid: 0x6b4c2d,
    hornTip: 0xd8e4f0,
    mouthSeam: 0x25170d,
    nostrilDark: 0x1a1009,
  };
}

export function sculptDragonbornSnout(brush, lm, opts = {}, helpers = null) {
  const vs = 0.01;
  const { setIfEmpty } = helpers ?? makeGridHelpers(opts.grid, vs);
  const pal = buildPalette(opts);
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const eyeY = opts.eyeCenterY ?? lm.eyeCenterY ?? (lm.chinY + headH * 0.4583);
  const faceZ = opts.faceFrontZ ?? lm.faceFrontZ ?? 0.109;

  const snoutRearZ = faceZ - 0.042;
  const snoutTipZ = faceZ + 0.095;
  const snoutMaxTopY = eyeY - 0.017;
  const snoutMinBotY = lm.chinY - 0.004;
  const zRearIdx = Math.round(snoutRearZ / vs);
  const zTipIdx = Math.round(snoutTipZ / vs);
  const zSpan = Math.max(1, zTipIdx - zRearIdx);

  let placed = 0;
  for (let iz = zRearIdx; iz <= zTipIdx; iz += 1) {
    const t = (iz - zRearIdx) / zSpan;
    const zm = iz * vs;
    const hw = (0.084 * (1 - t * 0.56)) + (1 - t) * 0.006;
    const yTop = snoutMaxTopY - t * 0.016 - Math.pow(t, 2.0) * 0.012;
    const yBot = snoutMinBotY + Math.pow(t, 1.85) * 0.022;
    const yMid = 0.5 * (yTop + yBot);
    const hh = Math.max(0.018, 0.5 * (yTop - yBot));
    const ixMax = Math.ceil(hw / vs);
    const iyMin = Math.floor((yBot - 0.005) / vs);
    const iyMax = Math.ceil((yTop + 0.005) / vs);

    for (let ix = -ixMax; ix <= ixMax; ix += 1) {
      const xm = ix * vs;
      const absX = Math.abs(xm);
      const nx = absX / Math.max(vs, hw);
      for (let iy = iyMin; iy <= iyMax; iy += 1) {
        const ym = iy * vs;
        const ny = (ym - yMid) / hh;
        const widthMod = ny > 0 ? 1.0 - ny * 0.28 : 1.0 - Math.max(0, -ny - 0.3) * 0.18;
        const exp = ny > 0 ? 2.5 : 2.9;
        if (Math.pow(nx / Math.max(0.3, widthMod), exp) + Math.pow(Math.abs(ny), exp) > 1.0) continue;
        if (zm < faceZ - 0.005 && ym > snoutMaxTopY - 0.015) continue;

        const isTip = t > 0.88;
        const isDorsalBridge = ny > 0.55 && absX <= 0.014;
        const isNostril =
          t >= 0.72 && t <= 0.84 &&
          absX >= 0.011 && absX <= 0.022 &&
          ny >= 0.28 && ny <= 0.66;
        const jawY = yBot + (yTop - yBot) * (0.38 + (1 - t) * 0.05);
        const isMouthLine =
          t >= 0.22 && t <= 0.96 &&
          Math.abs(ym - jawY) <= 0.005 &&
          (nx > 0.74 || isTip);
        const isVentralChin = ny < -0.58;
        const isLowerJaw = ny < -0.26;
        const isPlateSeam = (iz === zRearIdx + 5 || iz === zRearIdx + 10) && ny > 0.10;

        let col = lerpColorHex(pal.scaleBase, pal.scaleLight, Math.max(0, ny * 0.45) * (1 - t * 0.3));
        let mat = 'skin_living';
        if (isNostril) {
          col = pal.nostrilDark;
        } else if (isMouthLine) {
          col = pal.mouthSeam;
        } else if (isDorsalBridge) {
          col = lerpColorHex(pal.scaleLight, pal.scaleMid, (iz % 3 === 0) ? 0.55 : 0.12);
          mat = 'bone_horn';
        } else if (isVentralChin) {
          col = (iz % 3 === 0) ? pal.bellySeam : pal.bellyPlate;
        } else if (isLowerJaw) {
          col = lerpColorHex(pal.scaleBase, pal.scaleMid, 0.55);
        } else if (isPlateSeam) {
          col = pal.scaleDark;
        }

        if (setIfEmpty(brush, xm, ym, zm, col, mat)) placed += 1;
      }
    }
  }

  // Smooth armored nasal ridge rising cleanly between eyes to forehead brow bridge
  const bridgeY0 = Math.round((snoutMaxTopY - vs) / vs);
  const bridgeY1 = Math.round((eyeY + 0.025) / vs);
  for (let iy = bridgeY0; iy <= bridgeY1; iy += 1) {
    const t = (iy - bridgeY0) / Math.max(1, bridgeY1 - bridgeY0);
    const bz = faceZ + vs * (1.8 - t * 1.2);
    for (let dx = -1; dx <= 1; dx += 1) {
      if (setIfEmpty(brush, dx * vs, iy * vs, bz, dx === 0 ? pal.scaleLight : pal.scaleBase, dx === 0 ? 'bone_horn' : 'skin_living')) {
        placed += 1;
      }
    }
  }

  return {
    partId: 'species_head_module_draconic_snout',
    bone: 'head',
    seam: 'neck_and_face_flush',
    placedVoxels: placed,
  };
}

export function sculptDragonbornTailPiece(brush, lm, opts = {}, helpers = null) {
  const vs = 0.01;
  const { setIfEmpty, findRearSurfaceZ } = helpers ?? makeGridHelpers(opts.grid, vs);
  const pal = buildPalette(opts);

  const baseY = Math.max(0.78, lm.pelvisY + 0.015);
  const pelvisRearZ = findRearSurfaceZ(baseY, 0) ?? -0.17;
  const startZ = pelvisRearZ - vs; // 1 voxel behind rear pelvis surface: flush seam, zero overwrites

  let placed = 0;
  const tailSteps = 72;
  for (let i = 0; i <= tailSteps; i += 1) {
    const t = i / tailSteps;
    const tz = startZ - t * 0.42;
    const ty = baseY - t * 0.46 - Math.sin(t * Math.PI * 0.85) * 0.035;
    const tx = Math.pow(t, 1.35) * 0.105 + Math.sin(t * Math.PI * 0.9) * 0.035;
    const rad = Math.max(0.016, 0.068 * Math.pow(1 - t * 0.76, 0.92));
    const ri = Math.ceil(rad / vs);
    const scaleBand = Math.floor(t * 14);
    const isBandSeam = (t * 14 - scaleBand) < 0.22;

    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dy = -ri; dy <= ri; dy += 1) {
        const dxm = dx * vs;
        const dym = dy * vs;
        if (dxm * dxm + dym * dym > rad * rad + 0.00002) continue;
        const isBelly = dym < -rad * 0.36;
        const isDorsalScute = dym > rad * 0.62 && Math.abs(dxm) <= Math.max(0.010, rad * 0.26);
        let col;
        let mat = 'skin_living';
        if (isDorsalScute) {
          col = isBandSeam ? pal.scaleDark : pal.frostSilver;
          mat = 'bone_horn';
        } else if (isBelly) {
          col = isBandSeam ? pal.bellySeam : pal.bellyPlate;
        } else {
          col = isBandSeam ? pal.scaleDark : (dym > 0 ? pal.scaleLight : pal.scaleBase);
        }
        if (setIfEmpty(brush, tx + dxm, ty + dym, tz, col, mat)) placed += 1;
      }
    }
    if (i >= 4 && i <= tailSteps - 6 && i % 6 === 0) {
      if (setIfEmpty(brush, tx, ty + rad + vs * 0.6, tz, pal.frostHi, 'bone_horn')) placed += 1;
    }
  }

  return {
    partId: 'species_module_draconic_tail',
    bone: 'tail.root',
    parentBone: 'pelvis',
    seam: 'pelvis_rear_flush',
    rootAnchorM: [0, Number(baseY.toFixed(4)), Number(startZ.toFixed(4))],
    placedVoxels: placed,
  };
}

export function sculptDragonbornDorsalScales(brush, lm, opts = {}, helpers = null) {
  const vs = 0.01;
  const { setIfEmpty, findRearSurfaceZ } = helpers ?? makeGridHelpers(opts.grid, vs);
  const pal = buildPalette(opts);

  // Trace the real exterior back surface from pelvis/waist up to neck nape so scales are 100% exposed
  const yStart = Math.round((lm.pelvisY + 0.06) / vs);
  const yEnd = Math.round((lm.chinY + 0.02) / vs);
  let placed = 0;

  for (let iy = yStart; iy <= yEnd; iy += 1) {
    const ym = iy * vs;
    const isExposedNeck = ym >= lm.clavicleY - 0.02;
    if (!opts.isBaseBody && !isExposedNeck && (iy - yStart) % 2 !== 0) continue;
    const rearZ = findRearSurfaceZ(ym, 0, -0.32, 0.04);
    if (rearZ == null) continue;
    const isPeak = (iy - yStart) % 4 === 0;
    const zBack = rearZ - vs;
    if (opts.isBaseBody || isExposedNeck) {
      if (setIfEmpty(brush, 0, ym, zBack, isPeak ? pal.frostSilver : pal.scaleDark, 'bone_horn')) placed += 1;
      if (isPeak && setIfEmpty(brush, 0, ym, zBack - vs, pal.frostHi, 'bone_horn')) placed += 1;
    } else if (isPeak) {
      if (setIfEmpty(brush, 0, ym, zBack, pal.frostSilver, 'bone_horn')) placed += 1;
      if (setIfEmpty(brush, -0.02, ym, zBack, pal.scaleMid, 'skin_living')) placed += 1;
      if (setIfEmpty(brush, 0.02, ym, zBack, pal.scaleMid, 'skin_living')) placed += 1;
    }
  }

  return {
    partId: 'species_surface_dorsal_scales',
    bone: 'spine',
    seam: 'exterior_dorsal_channel',
    placedVoxels: placed,
  };
}

export function sculptDragonbornParts(brush, lm, opts = {}) {
  const vs = 0.01;
  const pal = buildPalette(opts);

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const headXZScale = Math.max(0.75, (opts.faceFrontZ ?? lm.faceFrontZ ?? 0.109) / 0.100);
  const eyeY = opts.eyeCenterY ?? lm.eyeCenterY ?? (lm.chinY + headH * 0.4583);
  const faceZ = opts.faceFrontZ ?? lm.faceFrontZ ?? 0.109;
  const helpers = makeGridHelpers(opts.grid, vs);
  const { setIfEmpty, findTopSurfaceY } = helpers;

  // 1. Tapered, angled reptilian snout (strictly below eye aperture so BOTH eyes stay 100% open)
  const snoutPart = sculptDragonbornSnout(brush, lm, opts, helpers);

  // 2. Raised beveled draconic brow ridge strictly ABOVE the eyes (zero downward overhang/shadow!)
  const browBaseY = (opts.eyeTopY != null ? opts.eyeTopY + 0.02 : eyeY + 0.020);
  const browFrontZ = faceZ + 0.02;
  for (const sgn of [-1, 1]) {
    for (let k = 1; k <= 7; k += 1) {
      const xm = sgn * k * vs;
      const arch = k >= 2 && k <= 5 ? vs : (k >= 6 ? 0.02 : 0.0);
      const ym = browBaseY + arch;
      const zm = browFrontZ - (k >= 6 ? vs : 0.0);
      setIfEmpty(brush, xm, ym, zm, k <= 2 ? pal.scaleDark : pal.scaleLight, 'bone_horn');
      setIfEmpty(brush, xm, ym + vs, zm - vs, k >= 6 ? pal.hornMid : pal.scaleBase, 'bone_horn');
    }
  }
  // Low armored sagittal crest ridge sweeping back along skull crown
  const crownY0 = browBaseY + 0.02;
  const crownY1 = lm.headCrownY + 0.03;
  for (let k = 0; k < 10; k += 1) {
    const t = k / 9;
    const sz = (0.04 - t * 0.16) * headXZScale;
    const topY = findTopSurfaceY(0, sz, crownY1, crownY0);
    if (topY == null) continue;
    const ridgeH = (k % 2 === 0) ? 2 : 1;
    for (let h = 1; h <= ridgeH; h += 1) {
      setIfEmpty(brush, 0, topY + h * vs, sz, h === ridgeH ? pal.frostSilver : pal.scaleDark, 'bone_horn');
    }
  }

  // 3. Elongated swept-back ridged draconic horns (+8..10v longer, heroic upward curve, ring ridges)
  // Follows AppearanceComponents draconic_crest_horns_01 curve cleanly via setIfEmpty so stock horns survive.
  const hX = 0.066 * headXZScale;
  const hY = lm.chinY + headH * 0.84;
  const hornPts = [
    { x: hX - 0.010 * headXZScale, y: hY - 0.020, z: 0.010 * headXZScale, r: 0.024 * headXZScale },
    { x: hX + 0.022 * headXZScale, y: hY + 0.006, z: -0.036 * headXZScale, r: 0.021 * headXZScale },
    { x: hX + 0.038 * headXZScale, y: hY + 0.024, z: -0.094 * headXZScale, r: 0.016 * headXZScale },
    { x: hX + 0.046 * headXZScale, y: hY + 0.036, z: -0.140 * headXZScale, r: 0.012 * headXZScale },
    { x: hX + 0.062 * headXZScale, y: hY + 0.068, z: -0.205 * headXZScale, r: 0.009 * headXZScale },
    { x: hX + 0.072 * headXZScale, y: hY + 0.098, z: -0.245 * headXZScale, r: 0.007 * headXZScale },
  ];
  const sampleHorn = (t) => {
    const segs = hornPts.length - 1;
    const s = Math.min(segs - 1e-6, Math.max(0, t * segs));
    const i = Math.floor(s);
    const u = s - i;
    const a = hornPts[i];
    const b = hornPts[i + 1];
    return {
      x: a.x + (b.x - a.x) * u,
      y: a.y + (b.y - a.y) * u,
      z: a.z + (b.z - a.z) * u,
      r: a.r + (b.r - a.r) * u,
    };
  };
  const hornSteps = 34;
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= hornSteps; k += 1) {
      const t = k / hornSteps;
      const p = sampleHorn(t);
      const isRing = k >= 2 && k <= 24 && (k % 3 === 0);
      const rad = Math.max(0.007, p.r + (isRing ? 0.004 * headXZScale : 0));
      const col = t > 0.76 ? pal.hornTip : isRing ? pal.hornMid : pal.hornBase;
      const ri = Math.ceil(rad / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          if (dx * dx + dy * dy > (rad / vs) * (rad / vs) + 0.35) continue;
          setIfEmpty(brush, sgn * p.x + dx * vs, p.y + dy * vs, p.z, col, 'bone_horn');
        }
      }
    }
    // Lower lateral cheek/jaw frill-horn anchored flush against jaw contour
    const frill = { y0: lm.chinY + headH * 0.28, y1: lm.chinY + headH * 0.36, z0: 0.002, z1: -0.090, x0: 0.072, x1: 0.118, r0: 0.0145 };
    for (let k = 0; k <= 22; k += 1) {
      const t = k / 22;
      const fx = sgn * (frill.x0 + (frill.x1 - frill.x0) * t) * headXZScale;
      const fy = frill.y0 + (frill.y1 - frill.y0) * t;
      const fz = (frill.z0 + (frill.z1 - frill.z0) * t) * headXZScale;
      const r = Math.max(0.0065, frill.r0 * (1 - t * 0.58));
      const col = t > 0.74 ? pal.frostSilver : (k % 5 === 0 ? pal.hornMid : pal.hornBase);
      const ri = Math.ceil(r / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          if (dx * dx + dy * dy > (r / vs) * (r / vs) + 0.35) continue;
          setIfEmpty(brush, fx + dx * vs, fy + dy * vs, fz, col, 'bone_horn');
        }
      }
    }
  }

  // 4. Heavy plated draconic tail anchored cleanly behind pelvis (zero overwrites)
  const tailPart = sculptDragonbornTailPiece(brush, lm, opts, helpers);

  // 5. Crisp dorsal scale crest down spine & neck nape (exterior rear surface channel)
  const dorsalPart = sculptDragonbornDorsalScales(brush, lm, opts, helpers);

  const scaledHidePart = {
    partId: 'species_surface_scaled_hide',
    mode: 'per_bone_surface_relief',
    materialKey: 'scale',
    bones: ['head', 'neck', 'forearm.L', 'forearm.R', 'hand.L', 'hand.R', 'tail.root'],
    seam: 'exterior_imbricated_scales',
    placedVoxels: dorsalPart.placedVoxels,
  };

  return {
    floatingAccentParts: [],
    modularParts: [snoutPart, tailPart, dorsalPart, scaledHidePart],
    surfaceMaterialOverlays: [scaledHidePart],
  };
}
