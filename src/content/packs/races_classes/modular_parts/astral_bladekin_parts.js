/**
 * @file src/content/packs/races_classes/modular_parts/astral_bladekin_parts.js
 * Species-unique modular parts for Astral Silver-Blade Kin (`c2_rc_race_astral_bladekin`).
 * Modular split:
 *   - `sculptAstralBrowCrest`: mirror-symmetric diamond/chevron astral brow circlet as a
 *     clean non-destructive head overlay (zero overwrites of skin/hair/eye voxels).
 *   - `sculptAstralForearmRunes`: per-bone forearm rune surface material metadata integrated
 *     cleanly with clothing occlusion (skips sleeve/cloth/armor regions and avoids destructive
 *     voxel overwrites).
 * Zero `three` imports. Zero `matte_voxel`. Zero middot. Zero emoji.
 */

export function sculptAstralBrowCrest(brush, lm, opts = {}) {
  const vs = 0.01;
  const silverHex = opts.trimHex ?? 0xe2e8f0;
  const silverEdge = 0xcbd5e1;
  const runeCyan = opts.eyeIrisHex ?? 0x38bdf8;
  const runeBright = 0x99f6ff;
  const runeGlaze = 0x0ea5e9;
  const grid = opts.grid;
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;
  const glazeMat = grid?._matIndexByKey?.has('glaze') ? 'glaze' : 'glaze_gem';

  const findFrontZ = (ix, iy, zStart = 18, zEnd = 4) => {
    if (!grid) return Math.round((lm.faceFrontZ ?? 0.105) / vs);
    const gx = cx + ix;
    for (let z = zStart; z >= zEnd; z -= 1) {
      const gz = cz + z;
      if (grid.inBounds(gx, iy, gz) && grid.isSolid(gx, iy, gz)) return z;
    }
    return null;
  };

  let placed = 0;
  const setIfEmpty = (ix, iy, iz, col, mat) => {
    if (grid) {
      const gx = cx + ix;
      const gz = cz + iz;
      if (!grid.inBounds(gx, iy, gz) || grid.isSolid(gx, iy, gz)) return false;
    }
    brush.setM(ix * vs, iy * vs, iz * vs, col, mat);
    placed += 1;
    return true;
  };

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const eyeY = opts.eyeCenterY ?? lm.eyeCenterY ?? (lm.chinY + headH * 0.50);
  const baseIY = Math.round((eyeY + 0.045) / vs);

  const diamondRows = [
    { dy: 0, w: 0, core: false },
    { dy: 1, w: 1, core: true },
    { dy: 2, w: 2, core: true },
    { dy: 3, w: 1, core: true },
    { dy: 4, w: 0, core: false },
  ];
  for (const row of diamondRows) {
    const iy = baseIY + row.dy;
    const fz = findFrontZ(0, iy, 16, 6);
    const pz = (fz != null ? fz : 10) + 1;
    for (let ix = -row.w; ix <= row.w; ix += 1) {
      const adx = Math.abs(ix);
      let col = adx % 2 === 0 ? silverHex : silverEdge;
      let mat = 'forged_metal';
      if (row.core && adx === 0) {
        col = row.dy === 2 ? runeBright : runeCyan;
        mat = 'glaze_gem';
      } else if (row.core && row.dy === 2 && adx === 1) {
        col = runeGlaze;
        mat = glazeMat;
      } else if (row.core && adx === 1) {
        col = runeGlaze;
        mat = glazeMat;
      }
      const localFz = findFrontZ(ix, iy, 16, 6);
      const zOut = Math.max(pz - (adx === 2 ? 1 : 0), localFz != null ? localFz + 1 : pz);
      setIfEmpty(ix, iy, zOut, col, mat);
    }
  }

  for (const s of [-1, 1]) {
    const wingPts = [
      { ix: 3, dy: 2, accent: false },
      { ix: 4, dy: 2, accent: true },
      { ix: 5, dy: 1, accent: false },
      { ix: 6, dy: 1, accent: false },
      { ix: 7, dy: 2, accent: false },
    ];
    for (const pt of wingPts) {
      const ix = s * pt.ix;
      const iy = baseIY + pt.dy;
      const fz = findFrontZ(ix, iy, 16, 2);
      if (fz != null) {
        setIfEmpty(ix, iy, fz + 1, pt.accent ? runeCyan : (pt.ix % 2 === 0 ? silverHex : silverEdge), pt.accent ? 'glaze_gem' : 'forged_metal');
      }
    }
  }

  return {
    partId: 'species_module_astral_psionic_brow_crest',
    bone: 'head',
    overlay: true,
    seam: 'forehead_exterior_flush',
    placedVoxels: placed,
  };
}

export function sculptAstralForearmRunes(brush, lm, opts = {}) {
  const vs = 0.01;
  const runeCyan = opts.eyeIrisHex ?? 0x38bdf8;
  const runeBright = 0x7dd3fc;
  const grid = opts.grid;
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;

  const surfaceSamples = { 'forearm.L': [], 'forearm.R': [] };
  let occludedByClothing = 0;

  if (!opts.isBaseBody && lm.arm && Array.isArray(lm.arm.elbow) && Array.isArray(lm.arm.wrist)) {
    const elbow = lm.arm.elbow;
    const midFore = lm.arm.midFore || [
      0.5 * (elbow[0] + lm.arm.wrist[0]),
      0.5 * (elbow[1] + lm.arm.wrist[1]),
      0.5 * (elbow[2] + lm.arm.wrist[2]),
    ];
    const wrist = lm.arm.wrist;

    const sampleForearm = (t) => {
      if (t <= 0.5) {
        const u = t / 0.5;
        return [
          elbow[0] + (midFore[0] - elbow[0]) * u,
          elbow[1] + (midFore[1] - elbow[1]) * u,
          elbow[2] + (midFore[2] - elbow[2]) * u,
        ];
      }
      const u = (t - 0.5) / 0.5;
      return [
        midFore[0] + (wrist[0] - midFore[0]) * u,
        midFore[1] + (wrist[1] - midFore[1]) * u,
        midFore[2] + (wrist[2] - midFore[2]) * u,
      ];
    };

    const skinMatId = grid?._matIndexByKey?.get('skin_living') ?? 32;
    const clothMatId = grid?._matIndexByKey?.get('woven_cloth') ?? 1;
    const numSlices = 18;

    for (const s of [-1, 1]) {
      const boneId = s < 0 ? 'forearm.L' : 'forearm.R';
      for (let i = 1; i <= numSlices - 1; i += 1) {
        const t = 0.14 + (i / numSlices) * 0.72;
        const p = sampleForearm(t);
        const iy = Math.round(p[1] / vs);
        const baseX = s * p[0];
        const baseZ = p[2];
        const isGlowRing = (i === 2 || i === 6 || i === 10 || i === 14 || i === 17);

        if (!grid) continue;
        const cxArm = Math.round(cx + baseX / vs);
        const czArm = Math.round(cz + baseZ / vs);
        const rSearch = 6;
        for (let dx = -rSearch; dx <= rSearch; dx += 1) {
          for (let dz = -rSearch; dz <= rSearch; dz += 1) {
            if (dx * dx + dz * dz > rSearch * rSearch) continue;
            const gx = cxArm + dx;
            const gz = czArm + dz;
            if (!grid.inBounds(gx, iy, gz)) continue;
            const cell = grid.get(gx, iy, gz);
            if (!cell) continue;
            if (Math.abs(gx - cx) < 16) continue;
            const mId = (cell >>> 24) & 0xff;
            if (mId === clothMatId) {
              occludedByClothing += 1;
              continue; // Clothing occlusion: never overwrite sleeves/woven cloth
            }
            if (mId !== skinMatId) continue;

            const exposed =
              !grid.isSolid(gx + 1, iy, gz) ||
              !grid.isSolid(gx - 1, iy, gz) ||
              !grid.isSolid(gx, iy, gz + 1) ||
              !grid.isSolid(gx, iy, gz - 1);
            if (!exposed) continue;

            const onSpiral =
              (i >= 3 && i <= 15) &&
              ((Math.round(Math.atan2(dz, dx) * 4 + i * 0.9) & 3) === 0);
            const isOuterFace = (s > 0 ? dx >= 0 : dx <= 0) || dz >= 1;
            if (isGlowRing || (onSpiral && isOuterFace)) {
              const colorHex = (i === 10 && isOuterFace) ? runeBright : runeCyan;
              surfaceSamples[boneId].push({
                coord: [gx - cx, iy, gz - cz],
                colorHex,
                materialKey: 'glaze_gem',
              });
            }
          }
        }
      }
    }
  }

  return {
    partId: 'mark_overlay_astral_forearm_runes',
    mode: 'per_bone_surface_material',
    clothingOcclusionAware: true,
    occludedByClothingCount: occludedByClothing,
    boneLayers: [
      { bone: 'forearm.L', materialKey: 'glaze_gem', sampleCount: surfaceSamples['forearm.L'].length, samples: surfaceSamples['forearm.L'] },
      { bone: 'forearm.R', materialKey: 'glaze_gem', sampleCount: surfaceSamples['forearm.R'].length, samples: surfaceSamples['forearm.R'] },
    ],
  };
}

export function sculptAstralBladekinParts(brush, lm, opts = {}) {
  // 1. Clean mirror-symmetric silver diamond/chevron astral brow circlet
  const browPart = sculptAstralBrowCrest(brush, lm, opts);

  // 2. Crisp luminous cyan astral forearm rune wraps on OUTER visible forearm surfaces
  const runePart = sculptAstralForearmRunes(brush, lm, opts);

  return {
    floatingAccentParts: [],
    modularParts: [browPart, runePart],
    surfaceMaterialOverlays: [runePart],
  };
}
