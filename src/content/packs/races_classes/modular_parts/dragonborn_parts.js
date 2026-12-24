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
      return false; // preserve existing body/head/cloth voxels: zero overwrites
    }
    brush.setM(xm, ym, zm, col, mat);
    return true;
  };

  const findRearSurfaceZ = (ym, xCenterM = 0, zMinM = -0.32, zMaxM = 0.05) => {
    if (!grid) return -0.16;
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

  return { cx, cz, setIfEmpty, findRearSurfaceZ };
}

export function sculptDragonbornSnout(brush, lm, opts = {}, helpers = null) {
  const vs = 0.01;
  const { setIfEmpty } = helpers ?? makeGridHelpers(opts.grid, vs);
  const scaleHex = opts.skinToneHex ?? 0x9b7236;
  const scaleLight = 0xb88c4b;
  const scaleMid = 0x855e2b;
  const scaleDark = 0x563c1c;
  const bellyHex = 0xc8a974;
  const mouthSeam = 0x24170e;
  const nostrilDark = 0x18100a;
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const eyeY = lm.eyeCenterY ?? (lm.chinY + headH * 0.50);
  const faceZ = lm.faceFrontZ ?? 0.105;

  const snoutRearZ = faceZ - 0.025;
  const snoutTipZ = faceZ + 0.105;
  const snoutMaxTopY = eyeY - 0.022;
  const snoutMinBotY = lm.chinY + 0.016;
  const zRearIdx = Math.round(snoutRearZ / vs);
  const zTipIdx = Math.round(snoutTipZ / vs);
  const zSpan = Math.max(1, zTipIdx - zRearIdx);

  let placed = 0;
  for (let iz = zRearIdx; iz <= zTipIdx; iz += 1) {
    const t = (iz - zRearIdx) / zSpan;
    const zm = iz * vs;
    const hw = (0.064 * (1 - t * 0.56)) + (1 - t) * 0.004;
    const yTop = snoutMaxTopY - t * 0.024 - Math.pow(t, 2.2) * 0.010;
    const yBot = snoutMinBotY + t * 0.012 + Math.pow(t, 2.0) * 0.006;
    const yMid = 0.5 * (yTop + yBot);
    const hh = Math.max(0.015, 0.5 * (yTop - yBot));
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
        const exp = ny > 0 ? 2.4 : 2.8;
        const widthMod = ny > 0 ? 1.0 - ny * 0.24 : 1.0;
        if (Math.pow(nx / widthMod, exp) + Math.pow(Math.abs(ny), exp) > 1.0) continue;

        const isTip = t > 0.88;
        const isDorsalBridge = ny > 0.52 && absX <= 0.012;
        const isNostril =
          t >= 0.68 && t <= 0.84 &&
          absX >= 0.010 && absX <= 0.022 &&
          ny >= 0.25 && ny <= 0.72;
        const isMouthLine =
          t >= 0.14 && t <= 0.94 &&
          Math.abs(ym - (yBot + (yTop - yBot) * 0.34)) <= 0.0055 &&
          (nx > 0.72 || isTip);
        const isLowerJaw = ny < -0.35;
        const isScaleBand = ((iz + Math.abs(ix)) % 3 === 0) && ny > 0.15;

        let col = scaleHex;
        if (isNostril) col = nostrilDark;
        else if (isMouthLine) col = mouthSeam;
        else if (isDorsalBridge) col = (iz % 2 === 0) ? scaleLight : scaleMid;
        else if (isLowerJaw) col = ny < -0.68 ? bellyHex : scaleMid;
        else if (isScaleBand) col = scaleDark;
        else if (ny > 0.28 && t < 0.75) col = scaleLight;

        if (setIfEmpty(brush, xm, ym, zm, col, 'skin_living')) placed += 1;
      }
    }
  }

  for (let iy = Math.round((snoutMaxTopY - vs) / vs); iy <= Math.round((eyeY + vs) / vs); iy += 1) {
    const ym = iy * vs;
    const bridgeZ = faceZ + vs;
    if (setIfEmpty(brush, 0, ym, bridgeZ, scaleLight, 'skin_living')) placed += 1;
    if (setIfEmpty(brush, -vs, ym, bridgeZ - vs, scaleHex, 'skin_living')) placed += 1;
    if (setIfEmpty(brush, vs, ym, bridgeZ - vs, scaleHex, 'skin_living')) placed += 1;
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
  const scaleHex = opts.skinToneHex ?? 0x9b7236;
  const scaleDark = 0x563c1c;
  const bellyHex = 0xc8a974;
  const frostTrim = opts.trimHex ?? 0xcbd5e1;

  const baseY = Math.max(0.78, lm.pelvisY + 0.02);
  const pelvisRearZ = findRearSurfaceZ(baseY, 0) ?? -0.18;
  const startZ = pelvisRearZ - vs; // 1 voxel behind rear pelvis surface: flush seam, zero overwrites

  let placed = 0;
  const steps = 60;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const z = startZ - t * 0.42;
    const y = baseY - t * 0.42 + Math.sin(t * Math.PI) * 0.04;
    const rad = Math.max(0.018, 0.068 * (1 - t * 0.72));
    const ri = Math.ceil(rad / vs);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dy = -ri; dy <= ri; dy += 1) {
        const dxm = dx * vs;
        const dym = dy * vs;
        if (dxm * dxm + dym * dym <= rad * rad) {
          const isBelly = dym < -rad * 0.35;
          const isScute = dym > rad * 0.65 && Math.abs(dxm) < 0.014;
          const col = isScute ? frostTrim : isBelly ? bellyHex : (i % 5 < 2 ? scaleDark : scaleHex);
          if (setIfEmpty(brush, dxm, y + dym, z, col, isScute ? 'forged_metal' : 'skin_living')) {
            placed += 1;
          }
        }
      }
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
  const scaleMid = 0x855e2b;
  const scaleDark = 0x563c1c;
  const frostTrim = opts.trimHex ?? 0xcbd5e1;

  // Trace the real exterior back surface from pelvis/waist up to neck nape so scales are 100% exposed
  const yStart = Math.round((lm.pelvisY + 0.06) / vs);
  const yEnd = Math.round((lm.shoulderY + 0.14) / vs);
  let placed = 0;

  for (let iy = yStart; iy <= yEnd; iy += 2) {
    const ym = iy * vs;
    const rearZ = findRearSurfaceZ(ym, 0, -0.32, 0.04);
    if (rearZ == null) continue;
    const isCrestPeak = (iy - yStart) % 4 === 0;
    const zBack = rearZ - vs;
    // Center dorsal spine scute (exposed on rear silhouette)
    if (setIfEmpty(brush, 0, ym, zBack, frostTrim, 'forged_metal')) placed += 1;
    if (setIfEmpty(brush, 0, ym + vs, zBack, scaleDark, 'skin_living')) placed += 1;
    // Secondary protruding ridge peak on alternating plates for unmistakable draconic profile
    if (isCrestPeak) {
      if (setIfEmpty(brush, 0, ym, zBack - vs, frostTrim, 'forged_metal')) placed += 1;
      // Bilateral dorsal scale flanking channel
      if (setIfEmpty(brush, -0.02, ym, rearZ - vs, scaleMid, 'skin_living')) placed += 1;
      if (setIfEmpty(brush, 0.02, ym, rearZ - vs, scaleMid, 'skin_living')) placed += 1;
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
  const scaleHex = opts.skinToneHex ?? 0x9b7236;
  const scaleLight = 0xb88c4b;
  const scaleMid = 0x855e2b;
  const scaleDark = 0x563c1c;
  const frostTrim = opts.trimHex ?? 0xcbd5e1;
  const hornBase = 0x3b2a17;
  const hornRidge = 0x6e5332;
  const hornTip = 0xdbe4ee;

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const eyeY = lm.eyeCenterY ?? (lm.chinY + headH * 0.50);
  const faceZ = lm.faceFrontZ ?? 0.105;
  const helpers = makeGridHelpers(opts.grid, vs);
  const { setIfEmpty } = helpers;

  // 1. Tapered, angled reptilian snout (strictly below eye aperture so BOTH eyes stay 100% open)
  const snoutPart = sculptDragonbornSnout(brush, lm, opts, helpers);

  // 2. Raised beveled draconic brow ridge strictly ABOVE the eyes (zero downward overhang/shadow!)
  const browY = eyeY + 0.020;
  for (const s of [-1, 1]) {
    for (let ix = 1; ix <= 6; ix += 1) {
      const xm = s * ix * vs;
      const arch = ix >= 2 && ix <= 5 ? vs : 0.0;
      const ym = browY + arch;
      const col = ix >= 4 ? scaleDark : scaleMid;
      setIfEmpty(brush, xm, ym, faceZ + vs, col, 'skin_living');
      setIfEmpty(brush, xm, ym + vs, faceZ, ix === 6 ? frostTrim : scaleHex, ix === 6 ? 'bone_horn' : 'skin_living');
    }
    setIfEmpty(brush, s * 0.07, eyeY - vs, faceZ - vs, scaleLight, 'skin_living');
    setIfEmpty(brush, s * 0.08, eyeY, faceZ - 0.02, scaleDark, 'skin_living');
    setIfEmpty(brush, s * 0.08, eyeY + vs, faceZ - 0.03, scaleMid, 'skin_living');
  }

  // 3. Elongated swept-back ridged draconic horns (+8..10v longer, heroic upward curve, ring ridges)
  const hornY = lm.chinY + headH * 0.78;
  const hornSteps = 26;
  for (const s of [-1, 1]) {
    for (let k = 0; k <= hornSteps; k += 1) {
      const t = k / hornSteps;
      const hx = s * (0.058 + t * 0.095 + Math.sin(t * Math.PI * 0.85) * 0.012);
      const hy = hornY + t * 0.135 - Math.sin(t * Math.PI) * 0.018 + Math.pow(t, 2.6) * 0.028;
      const hz = 0.015 - t * 0.255;
      const isRing = k >= 2 && k <= 20 && (k % 3 === 0);
      const baseR = 0.024 * (1 - t * 0.70);
      const r = Math.max(0.008, baseR + (isRing ? 0.005 : 0));
      const col = t > 0.78 ? hornTip : isRing ? hornRidge : hornBase;
      const ri = Math.ceil(r / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          const dxm = dx * vs;
          const dym = dy * vs;
          if (dxm * dxm + dym * dym <= r * r + 0.00004) {
            setIfEmpty(brush, hx + dxm, hy + dym, hz, col, 'bone_horn');
          }
        }
      }
      if (k === 0) {
        setIfEmpty(brush, s * 0.055, hornY - vs, vs, hornBase, 'bone_horn');
        setIfEmpty(brush, s * 0.055, hornY, 0.00, hornBase, 'bone_horn');
      }
    }
    for (let k = 0; k <= 10; k += 1) {
      const t = k / 10;
      const hx = s * (0.072 + t * 0.048);
      const hy = lm.chinY + headH * 0.56 + t * 0.036;
      const hz = -vs - t * 0.11;
      const col = t > 0.65 ? hornTip : hornBase;
      setIfEmpty(brush, hx, hy, hz, col, 'bone_horn');
      if (k < 6) setIfEmpty(brush, hx, hy + vs, hz, hornRidge, 'bone_horn');
    }
  }

  // 4. Heavy plated draconic tail anchored cleanly behind pelvis (zero overwrites)
  const tailPart = sculptDragonbornTailPiece(brush, lm, opts, helpers);

  // 5. Crisp dorsal scale crest down spine & neck nape (exterior rear surface channel)
  const dorsalPart = sculptDragonbornDorsalScales(brush, lm, opts, helpers);

  return {
    floatingAccentParts: [],
    modularParts: [snoutPart, tailPart, dorsalPart],
  };
}
