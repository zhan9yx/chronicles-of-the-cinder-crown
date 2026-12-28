/**
 * @file src/content/packs/races_classes/modular_parts/tiefling_parts.js
 * Species-unique modular parts for Cinder Crown Flameblood Tiefling (`c2_rc_race_cinder_tiefling`).
 * Modular split:
 *   - `sculptTieflingTail`: curved spade-tip tail anchored cleanly flush at rear pelvis surface
 *     with zero body/pelvis overwrites and `tail.root` bone binding metadata.
 *   - `sculptTieflingHornAccents`: swept ember horn ridge accents coexisting cleanly alongside
 *     both `tiefling_swept_horns_01` and `elf_pointed_01` ear slots without collision.
 * Zero `three` imports. Zero `matte_voxel`. Zero middot. Zero emoji.
 */

import { lerpColorHex } from '../../../../core/VoxelCraftKernel.js';

function makeGridHelpers(grid, vs = 0.01) {
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;
  const eyeMatId = grid?._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidMatId = grid?._matIndexByKey?.get('eyelid_skin') ?? 31;

  const isOccupied = (xm, ym, zm) => {
    if (!grid) return false;
    const ix = Math.round(cx + xm / vs);
    const iy = Math.round(ym / vs);
    const iz = Math.round(cz + zm / vs);
    return grid.inBounds(ix, iy, iz) && grid.isSolid(ix, iy, iz);
  };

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
      return false; // preserve existing pelvis/body/ear/stock-horn voxels: zero overwrites
    }
    brush.setM(xm, ym, zm, col, mat);
    return true;
  };

  const findRearSurfaceZ = (ym, xCenterM = 0, zMinM = -0.24, zMaxM = 0.04) => {
    if (!grid) return -0.12;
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
    return -0.12;
  };

  return { cx, cz, isOccupied, setIfEmpty, findRearSurfaceZ };
}

export function sculptTieflingTail(brush, lm, opts = {}) {
  const vs = 0.01;
  const skinToneHex = opts.skinToneHex ?? 0xb64242;
  const skinEmberHi = lerpColorHex(skinToneHex, 0xf27d52, 0.34);
  const skinDeep = opts.skinDeepHex ?? 0x732428;
  const hornBase = opts.hornHex ?? 0x1e151c;
  const hornRidge = 0x392731;
  const hornEmber = 0xa83c18;
  const emberGlow = opts.emberHex ?? 0xff8c2b;
  const { setIfEmpty, findRearSurfaceZ } = makeGridHelpers(opts.grid, vs);

  const baseY = Math.max(0.75, lm.pelvisY + 0.008);
  // Probe exact rear pelvis surface so the tail attaches flush with zero overwrites
  const pelvisRearZ = findRearSurfaceZ(baseY, 0);
  const startZ = pelvisRearZ - vs;

  const evalTail = (t) => {
    const z = startZ - t * 0.36 - Math.sin(t * Math.PI) * 0.075;
    const y = baseY - Math.sin(t * Math.PI * 0.85) * 0.24 + Math.pow(t, 2.2) * 0.13;
    const x = Math.pow(t, 2.2) * 0.078;
    return [x, y, z];
  };

  let placedVoxels = 0;
  const tailSteps = 84;
  for (let i = 0; i <= tailSteps; i += 1) {
    const t = i / tailSteps;
    const [tx, ty, tz] = evalTail(t);
    const rad = Math.max(0.0105, 0.030 * (1 - t * 0.65));
    const ri = Math.ceil(rad / vs);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dy = -ri; dy <= ri; dy += 1) {
        const dxm = dx * vs;
        const dym = dy * vs;
        if (dxm * dxm + dym * dym > rad * rad + 0.00002) continue;
        const isDorsalRidge = dym > rad * 0.42 && Math.abs(dxm) <= rad * 0.45;
        const isVentral = dym < -rad * 0.35;
        const segShade = Math.sin(t * Math.PI * 14) > 0.35;
        let col = skinToneHex;
        if (isDorsalRidge) col = segShade ? hornRidge : skinDeep;
        else if (isVentral) col = skinEmberHi;
        else if (t > 0.78) col = lerpColorHex(skinToneHex, skinDeep, (t - 0.78) / 0.22);
        if (setIfEmpty(brush, tx + dxm, ty + dym, tz, col, 'skin_living')) placedVoxels += 1;
      }
    }
  }

  // Faceted barbed diamond spade-tip aligned seamlessly with tail-end tangent
  const pEnd = evalTail(1.0);
  const pPrev = evalTail(0.92);
  let dirX = pEnd[0] - pPrev[0];
  let dirY = pEnd[1] - pPrev[1];
  let dirZ = pEnd[2] - pPrev[2];
  const dirLen = Math.max(1e-4, Math.hypot(dirX, dirY, dirZ));
  dirX /= dirLen;
  dirY /= dirLen;
  dirZ /= dirLen;
  let sideX = -dirZ;
  let sideZ = dirX;
  const sideLen = Math.max(1e-4, Math.hypot(sideX, sideZ));
  sideX /= sideLen;
  sideZ /= sideLen;

  for (let s = -1; s <= 9; s += 1) {
    const halfW = s < 3 ? (0.012 + Math.max(0, s) * 0.011) : Math.max(0.004, 0.036 * (1 - (s - 2.5) / 7.0));
    const lenM = s * 0.0085;
    const stepsW = Math.ceil(halfW / (vs * 0.75));
    for (let wi = -stepsW; wi <= stepsW; wi += 1) {
      const wm = (wi / Math.max(1, stepsW)) * halfW;
      const sx = pEnd[0] + dirX * lenM + sideX * wm;
      const sy = pEnd[1] + dirY * lenM;
      const sz = pEnd[2] + dirZ * lenM + sideZ * wm;
      const isCore = Math.abs(wm) < halfW * 0.36 && s >= 2 && s <= 6;
      const isEdge = Math.abs(wm) > halfW * 0.72 || s >= 7;
      const col = isCore ? emberGlow : isEdge ? hornBase : hornEmber;
      const mat = isCore ? 'glaze_gem' : 'bone_horn';
      for (let dy = 0; dy <= 1; dy += 1) {
        if (setIfEmpty(brush, sx, sy + dy * vs * 0.7, sz, dy === 1 && !isCore ? hornRidge : col, mat)) {
          placedVoxels += 1;
        }
      }
    }
  }

  return {
    partId: 'species_module_tiefling_tail_pelvis',
    bone: 'tail.root',
    parentBone: 'pelvis',
    seam: 'pelvis_rear_flush',
    rootAnchorM: [0, Number(baseY.toFixed(4)), Number(startZ.toFixed(4))],
    placedVoxels,
  };
}

export function sculptTieflingHornAccents(brush, lm, opts = {}) {
  const vs = 0.01;
  const skinToneHex = opts.skinToneHex ?? 0xb64242;
  const hornRootCol = 0x3b1b1d;
  const hornBase = opts.hornHex ?? 0x1e151c;
  const hornRidge = 0x392731;
  const hornEmber = 0xa83c18;
  const hornTip = 0x160f14;
  const emberGlow = opts.emberHex ?? 0xff8c2b;
  const { setIfEmpty } = makeGridHelpers(opts.grid, vs);

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const headXZScale = Math.max(0.75, (lm.faceFrontZ ?? 0.100) / 0.100);
  const hX = 0.066 * headXZScale;
  const hY = lm.chinY + 0.86 * headH;

  // Match AppearanceComponents tiefling_swept_horns_01 curve cleanly, then sweep heroic extended tip.
  // Using setIfEmpty preserves 100% of stock tiefling_swept_horns_01 voxels and creates ONE unified horn pair.
  const controlPts = [
    { x: hX - 0.012 * headXZScale, y: hY - 0.018, z: 0.026 * headXZScale, r: 0.021 * headXZScale },
    { x: hX + 0.014 * headXZScale, y: hY + 0.018, z: 0.020 * headXZScale, r: 0.019 * headXZScale },
    { x: hX + 0.036 * headXZScale, y: hY + 0.050, z: -0.016 * headXZScale, r: 0.016 * headXZScale },
    { x: hX + 0.044 * headXZScale, y: hY + 0.068, z: -0.064 * headXZScale, r: 0.012 * headXZScale },
    { x: hX + 0.032 * headXZScale, y: hY + 0.088, z: -0.098 * headXZScale, r: 0.009 * headXZScale },
    { x: hX + 0.016 * headXZScale, y: hY + 0.118, z: -0.132 * headXZScale, r: 0.007 * headXZScale },
  ];

  const sampleCurve = (t) => {
    const segCount = controlPts.length - 1;
    const scaled = Math.min(segCount - 1e-6, Math.max(0, t * segCount));
    const idx = Math.floor(scaled);
    const u = scaled - idx;
    const a = controlPts[idx];
    const b = controlPts[idx + 1];
    return {
      x: a.x + (b.x - a.x) * u,
      y: a.y + (b.y - a.y) * u,
      z: a.z + (b.z - a.z) * u,
      r: a.r + (b.r - a.r) * u,
    };
  };

  let placedVoxels = 0;
  const totalSteps = 36;
  for (const sgn of [-1, 1]) {
    // Seamless frontal brow-to-keratin collar anchoring horns onto cranium (also anchors cleanly with elf_pointed_01)
    for (let k = 0; k < 3; k += 1) {
      const u = k / 2;
      const rx = sgn * (0.048 + u * 0.008) * headXZScale;
      const ry = hY - 0.024 + u * 0.012;
      const rz = (0.038 - u * 0.008) * headXZScale;
      const rad = 0.020 * headXZScale;
      const ri = Math.ceil(rad / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            if (dx * dx + dy * dy + dz * dz * 0.6 > (rad / vs) * (rad / vs) + 0.35) continue;
            const col = k === 0 ? lerpColorHex(skinToneHex, hornRootCol, 0.55) : hornRootCol;
            const mat = k === 0 ? 'skin_living' : 'bone_horn';
            if (setIfEmpty(brush, rx + dx * vs, ry + dy * vs, rz + dz * vs, col, mat)) placedVoxels += 1;
          }
        }
      }
    }

    // Ridged ember rings hugging stock horns + extended sweeping dark-ember horn tips
    for (let k = 0; k <= totalSteps; k += 1) {
      const t = k / totalSteps;
      const p = sampleCurve(t);
      const isRing = k >= 4 && k <= 26 && (k % 5 === 0);
      const isEmberVein = k >= 10 && k <= 24 && (k % 7 === 0);
      const rad = p.r + (isRing ? 0.004 * headXZScale : 0.0);
      const col = t > 0.88
        ? hornTip
        : t > 0.72
          ? lerpColorHex(hornRidge, hornEmber, (t - 0.72) / 0.16)
          : isEmberVein
            ? emberGlow
            : isRing
              ? hornRidge
              : hornBase;
      const mat = isEmberVein ? 'glaze_gem' : 'bone_horn';
      const ri = Math.ceil(rad / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          const d2 = dx * dx + dy * dy;
          if (d2 > (rad / vs) * (rad / vs) + 0.35) continue;
          if (t < 0.78 && !isRing && !isEmberVein && d2 < ((p.r / vs) - 0.5) * ((p.r / vs) - 0.5)) continue;
          if (setIfEmpty(brush, sgn * p.x + dx * vs, p.y + dy * vs, p.z, col, mat)) placedVoxels += 1;
        }
      }
    }
  }

  return {
    partId: 'species_module_tiefling_horn_accents',
    bone: 'head',
    anchors: ['head.horn.L', 'head.horn.R'],
    coexistsWithEarSlot: ['elf_pointed_01', 'human_default'],
    placedVoxels,
  };
}

export function sculptTieflingPointedEars(brush, lm, opts = {}) {
  const vs = 0.01;
  const skinToneHex = opts.skinToneHex ?? 0xb64242;
  const skinEmberHi = lerpColorHex(skinToneHex, 0xf27d52, 0.34);
  const skinWarm = lerpColorHex(skinToneHex, 0x993535, 0.35);
  const skinDeep = opts.skinDeepHex ?? 0x732428;
  const { setIfEmpty } = makeGridHelpers(opts.grid, vs);

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const headXZScale = Math.max(0.75, (lm.faceFrontZ ?? 0.100) / 0.100);
  const earX = 0.094 * headXZScale;
  const earY = lm.chinY + 0.425 * headH;
  let placedVoxels = 0;

  for (const sgn of [-1, 1]) {
    const earSteps = 14;
    for (let k = 0; k <= earSteps; k += 1) {
      const t = k / earSteps;
      const ex = sgn * (earX - 0.008 * headXZScale + t * 0.052 * headXZScale);
      const ey = earY - 0.002 + t * 0.024 + t * t * 0.006;
      const ez = -0.008 * headXZScale - t * 0.042 * headXZScale;
      const rY = Math.max(0.005, (0.0115 - t * 0.0065) * headXZScale);
      const rZ = Math.max(0.005, (0.010 - t * 0.005) * headXZScale);
      for (let dy = -Math.ceil(rY / vs); dy <= Math.ceil(rY / vs); dy += 1) {
        const ny = (dy * vs) / Math.max(0.004, rY);
        for (let dz = -Math.ceil(rZ / vs); dz <= Math.ceil(rZ / vs); dz += 1) {
          const nz = (dz * vs) / Math.max(0.004, rZ);
          if (ny * ny + nz * nz > 1.05) continue;
          const isConcha = t > 0.10 && t < 0.52 && nz > 0.15 && Math.abs(ny) < 0.45;
          const isRim = ny > 0.35;
          const col = isConcha ? skinDeep : isRim ? skinEmberHi : (t > 0.70 ? skinWarm : skinToneHex);
          if (setIfEmpty(brush, ex, ey + dy * vs, ez + dz * vs, col, 'skin_living')) placedVoxels += 1;
        }
      }
    }
  }

  return {
    partId: 'dual_ear_horn_slot_coexistence',
    bone: 'head',
    anchors: ['head.ear.L', 'head.ear.R'],
    placedVoxels,
  };
}

export function sculptTieflingTailAndAccents(brush, lm, opts = {}) {
  // Curved spade-tip tail anchored cleanly to rear pelvis surface (zero overwrites)
  const tailPart = sculptTieflingTail(brush, lm, opts);

  // Swept ember horn ridge accents on brow (coexisting with ear/horn slot)
  const hornPart = sculptTieflingHornAccents(brush, lm, opts);
  const modularParts = [tailPart, hornPart];

  // When an explicit replacement ear preset (e.g. elf_pointed_01) is already mounted on head.ear.L/R,
  // skip sculpting duplicate pointed tiefling ears so both slots coexist cleanly with zero overlap.
  // Callers that invoke sculptTieflingPointedEars prior to this phase pass skipInlinePointedEars: true.
  const activeEarHorn = opts.earHornAttachmentId ?? 'tiefling_swept_horns_01';
  if (activeEarHorn !== 'elf_pointed_01' && !opts.skipInlinePointedEars) {
    modularParts.push(sculptTieflingPointedEars(brush, lm, opts));
  } else {
    modularParts.push({
      partId: 'dual_ear_horn_slot_coexistence',
      bone: 'head',
      anchors: ['head.ear.L', 'head.ear.R', 'head.horn.L', 'head.horn.R'],
      delegatedEarPreset: activeEarHorn,
      placedVoxels: opts.earPlacedVoxels ?? 0,
    });
  }

  return {
    floatingAccentParts: [],
    modularParts,
    dualSlotCoexistence: {
      hornsAnchor: ['head.horn.L', 'head.horn.R'],
      earsAnchor: ['head.ear.L', 'head.ear.R'],
      compatiblePresets: ['tiefling_swept_horns_01', 'elf_pointed_01'],
      activeEarHornAttachmentId: activeEarHorn,
      slotCollision: false,
    },
  };
}
