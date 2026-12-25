/**
 * @file src/content/packs/races_classes/standalone/race_ancient_dragonborn.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module:
 * Ancient Bronze and Frost-Silver Dragonborn (`c2_rc_race_ancient_dragonborn`, ref `c7_face_dragonborn`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, zero `matte_voxel`
 * (100% canonical semantic materials), integrated sculpted draconic snout/jaw & cranial horns/frills,
 * layered imbricated scaled hide relief (zero noisy checkerboard), articulated lateral-S draconic tail,
 * grounded clawed draconic feet (`minY === 0`), and symmetric LOD0/LOD1 frost-cyan slit eyes.
 */

import {
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  HUMANOID_MATERIAL_KEYS as _MOD_MATERIAL_KEYS,
  VOXEL_SIZE_METERS as _MOD_VOXEL_SIZE_METERS,
  assembleModularRace,
  createModularRaceContracts,
  createStyleVariants,
} from '../modular_parts/_modular_race_runtime.js';

export const ASSET_ID = 'c2_rc_race_ancient_dragonborn';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const REF_FACE_ID = 'c7_face_dragonborn';
export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const CANONICAL_MATERIAL_REMAP = Object.freeze({
  woven_cloth: 'fabric',
  silk_trim: 'silk',
  tanned_leather: 'leather',
  hair_strand: 'fur',
  forged_metal: 'forged_metal',
  matte_voxel: 'stone',
  fur: 'fur',
  brass_metal: 'brass',
  bone_horn: 'scale',
  wood_bow: 'timber',
  glaze_gem: 'glaze',
  linen_cloth: 'fabric',
});

const CANONICAL_MATERIAL_KEYS = Object.freeze(
  _MOD_MATERIAL_KEYS.map((k) => CANONICAL_MATERIAL_REMAP[k] ?? k)
);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refFaceId: REF_FACE_ID,
  category: 'playable_race',
  name: 'Ancient Bronze and Frost-Silver Dragonborn',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  statureMeters: 2.02,
  footPlaneY: 0,
  hasWeldedGear: false,
  modularV2: true,
  orientation: Object.freeze({ right: '+X', up: '+Y', front: '+Z' }),
  lodSteps: Object.freeze({ lod0: 1, lod1: 2, lod2: 4 }),
  speciesTaxonomy: SPECIES_TAXONOMY,
});

function canonicalizeGridMaterials(grid) {
  const keys = grid.materialKeys;
  const matteId = (grid._matIndexByKey?.get('matte_voxel') ?? 6);
  const skinId = (grid._matIndexByKey?.get('skin_living') ?? 32);
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const mid = v >>> 24;
    if (mid === 0 || mid === matteId) {
      cells[i] = ((skinId << 24) | (v & 0x00ffffff)) >>> 0;
    }
  }
  for (let i = 0; i < keys.length; i += 1) {
    const next = CANONICAL_MATERIAL_REMAP[keys[i]];
    if (next) keys[i] = next;
  }
  if (grid._matIndexByKey instanceof Map) {
    grid._matIndexByKey.clear();
    for (let i = 0; i < keys.length; i += 1) {
      if (!grid._matIndexByKey.has(keys[i])) {
        grid._matIndexByKey.set(keys[i], i + 1);
      }
    }
  }
}

function refineSymmetricDragonbornEyes(grid, irisHex, scaleHex) {
  const cx = Math.floor(grid.dimX / 2);
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;

  let minY = grid.dimY;
  let maxY = -1;
  let maxZ = -1;
  for (let y = Math.floor(grid.dimY * 0.65); y < grid.dimY; y += 1) {
    for (let z = Math.floor(grid.dimZ * 0.5); z < grid.dimZ; z += 1) {
      for (let x = cx - 8; x <= cx + 8; x += 1) {
        if (((grid.get(x, y, z) >>> 24) & 0xff) === corneaId) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxY < minY || maxZ < 2) return null;

  const yBot = minY;
  const yTop = maxY;
  const corneaZ = maxZ;
  const fz = corneaZ + 1;
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;

  const sclera = 0xdbe9f2;
  const scleraShade = 0xb5ccd9;
  const slitPupil = 0x101822;
  const irisBright = lerpColorHex(irisHex, 0x8be9ff, 0.36);
  const catchlight = lerpColorHex(irisHex, 0xf0fbff, 0.72);
  const upperLid = lerpColorHex(shadeColorHex(scaleHex, 0.60), 0x261a0e, 0.65);
  const lowerLid = shadeColorHex(scaleHex, 0.78, -0.02);
  const wingCol = 0x3b2614;

  for (const sgn of [-1, 1]) {
    // Radially mirrored vertical-slit eyes: razor slit at LOD0, luminous symmetric frost-cyan at LOD1!
    const cols = sgn < 0
      ? [
          { gx: -5, kind: 'sclera' },
          { gx: -4, kind: 'outerIris' },
          { gx: -3, kind: 'slit' },
          { gx: -2, kind: 'sclera' },
        ]
      : [
          { gx: 2, kind: 'sclera' },
          { gx: 3, kind: 'slit' },
          { gx: 4, kind: 'outerIris' },
          { gx: 5, kind: 'sclera' },
        ];

    for (const c of cols) {
      const ix = cx + c.gx;
      if (rowOpen(yBot, c.gx)) {
        const frontCol = c.kind === 'sclera' ? sclera : c.kind === 'outerIris' ? irisBright : slitPupil;
        const backCol = c.kind === 'sclera' ? sclera : irisBright;
        grid.set(ix, yBot, corneaZ, frontCol, 'eye_cornea');
        grid.set(ix, yBot, corneaZ - 1, backCol, 'eye_cornea');
      }
      if (rowOpen(yTop, c.gx)) {
        const frontCol = c.kind === 'sclera' ? scleraShade : c.kind === 'outerIris' ? catchlight : slitPupil;
        const backCol = c.kind === 'sclera' ? scleraShade : irisBright;
        grid.set(ix, yTop, corneaZ, frontCol, 'eye_cornea');
        grid.set(ix, yTop, corneaZ - 1, backCol, 'eye_cornea');
      }
    }

    for (let k = 2; k <= 5; k += 1) {
      const ix = cx + sgn * k;
      if (((grid.get(ix, yTop + 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yTop + 1, fz, upperLid, 'eyelid_skin');
      }
      if (((grid.get(ix, yBot - 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yBot - 1, fz, lowerLid, 'eyelid_skin');
      }
    }
    grid.set(cx + sgn * 6, yTop + 1, fz, wingCol, 'eyelid_skin');
  }
  return { yBot, yTop, corneaZ, fz };
}

/**
 * Smooth imbricated (overlapping fish/dragon scale) shading wave — ZERO noisy checkerboard!
 * Uses smooth continuous tonal interpolation across curved rows for rich bronze-gold depth.
 */
function sampleLayeredScaleColor(x, y, z, cx, cz, pal) {
  const angle = Math.atan2(x - cx, z - cz);
  const row = y * 0.40;
  const phase = (Math.floor(row) % 2) * Math.PI;
  const colWave = Math.cos(angle * 6.5 + phase);
  const rowFrac = row - Math.floor(row);
  const ridge01 = Math.max(0, Math.min(1, 0.5 + 0.35 * colWave + 0.35 * (rowFrac - 0.5)));
  if (rowFrac < 0.16 && colWave < 0.15) return lerpColorHex(pal.scaleMid, pal.scaleDark, 0.72);
  if (ridge01 > 0.62) return lerpColorHex(pal.scaleBase, pal.scaleLight, (ridge01 - 0.62) / 0.38);
  if (ridge01 < 0.36) return lerpColorHex(pal.scaleBase, pal.scaleMid, (0.36 - ridge01) / 0.36);
  return pal.scaleBase;
}

function sculptAncientDragonbornParts(brush, lm, info) {
  const {
    grid,
    isBaseBody,
    skinToneHex = 0xad7a42,
    eyeIrisHex = 0x38bdf8,
    tunicHex = 0x253854,
    trimHex = 0xd0dbe8,
  } = info || {};
  if (!grid) return { floatingAccentParts: [] };

  const vs = grid.voxelSizeMeters || 0.01;
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const headXZScale = Math.max(0.75, (lm.faceFrontZ ?? 0.109) / 0.100);
  const eyeY = lm.chinY + 0.4583 * headH;
  const faceZ = lm.faceFrontZ ?? 0.109;

  const skinMatId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const hornMatId = grid._matIndexByKey?.get('bone_horn') ?? 9;
  const eyeMatId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidMatId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;
  const clothMatId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const leatherMatId = grid._matIndexByKey?.get('tanned_leather') ?? 3;
  const furMatId = grid._matIndexByKey?.get('fur') ?? 7;

  const pal = {
    scaleBase: skinToneHex,
    scaleLight: lerpColorHex(skinToneHex, 0xe8c47a, 0.36),
    scaleMid: shadeColorHex(skinToneHex, 0.82, 0.02),
    scaleDark: shadeColorHex(skinToneHex, 0.56, -0.04),
    bellyPlate: 0xd6b984,
    bellySeam: 0x9b7c4b,
    frostSilver: trimHex,
    frostHi: 0xecf4fc,
    hornBase: 0x3b2715,
    hornMid: 0x6b4c2d,
    hornTip: 0xd8e4f0,
    mouthSeam: 0x25170d,
    nostrilDark: 0x1a1009,
    clawDark: 0x2b1d12,
    clawTip: 0xdfd5c0,
  };

  const isEyeOrLid = (ix, iy, iz) => {
    const m = (grid.get(ix, iy, iz) >>> 24) & 0xff;
    return m === eyeMatId || m === lidMatId;
  };

  const findRearSurfaceZ = (ym, xM = 0) => {
    const ix = Math.round(cx + xM / vs);
    const iy = Math.round(ym / vs);
    for (let z = -30; z <= 4; z += 1) {
      const iz = cz + z;
      if (grid.inBounds(ix, iy, iz) && grid.isSolid(ix, iy, iz)) {
        return z * vs;
      }
    }
    return -0.17;
  };

  // 1. Smooth Broad Draconic Trapezius-to-Deltoid Shoulders (eliminates boxy outer stout shoulder knobs!)
  const clavY = Math.round((lm?.clavicleY ?? 1.597) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.271) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.013) / vs);
  const clothMat = isBaseBody ? 'skin_living' : 'woven_cloth';
  const baseCol = isBaseBody ? pal.scaleBase : tunicHex;
  const shadeCol = lerpColorHex(baseCol, 0x000000, 0.18);
  const scanTop = clavY + 4;
  const scanBot = clavY - 22;

  for (const sgn of [-1, 1]) {
    for (let dx = 11; dx <= shX + 7; dx += 1) {
      const ix = cx + sgn * dx;
      if (ix < 0 || ix >= grid.dimX) continue;
      for (let dz = -11; dz <= 11; dz += 1) {
        const iz = cz + dz;
        if (iz < 0 || iz >= grid.dimZ) continue;
        let topY = -1;
        for (let y = scanTop; y >= scanBot; y -= 1) {
          if (grid.isSolid(ix, y, iz)) { topY = y; break; }
        }
        if (topY < scanBot + 1 || topY > clavY + 1) continue;
        const zOff = dz - zCenter;
        const zDrop = 0.042 * zOff * zOff;
        let targetY;
        if (dx <= 22) {
          targetY = (clavY - 2.8) - 0.44 * (dx - 11);
        } else {
          const d = dx - 22;
          targetY = (clavY - 7.64) - 0.56 * d - 0.072 * d * d;
        }
        const maxY = Math.round(targetY - zDrop);
        if (topY > maxY) {
          for (let y = maxY + 1; y <= topY; y += 1) {
            const mid = (grid.get(ix, y, iz) >>> 24) & 0xff;
            if (y >= clavY && mid === skinMatId && !isBaseBody) continue;
            grid.clear(ix, y, iz);
          }
        } else if (topY < maxY && dx >= 14 && dx <= 24 && Math.abs(zOff) <= 5 && topY >= clavY - 11) {
          const sample = grid.get(ix, topY, iz) & 0xffffff;
          const fillCol = sample ? lerpColorHex(sample, baseCol, 0.25) : baseCol;
          for (let y = topY + 1; y <= maxY; y += 1) {
            if (!grid.isSolid(ix, y, iz)) {
              grid.set(ix, y, iz, y === maxY ? shadeCol : fillCol, clothMat);
            }
          }
        }
      }
    }
  }

  // 2. Clear generic draconic_crest_horns_01 & furry brow voxels on head so we sculpt unified scaled anatomy
  const headClearY0 = Math.round((lm.chinY - 0.01) / vs);
  for (let y = headClearY0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const m = (grid.get(x, y, z) >>> 24) & 0xff;
        if (m === hornMatId || m === furMatId) {
          grid.clear(x, y, z);
        }
      }
    }
  }

  // 3. Genuine Sculpted Draconic Snout & Interlocking Jaw (continuous with cheekbones & chin, ZERO duck-bill!)
  const snoutRearZ = faceZ - 0.042;
  const snoutTipZ = faceZ + 0.095;
  const snoutMaxTopY = eyeY - 0.017;
  const snoutMinBotY = lm.chinY - 0.004;
  const zRearIdx = Math.round(snoutRearZ / vs);
  const zTipIdx = Math.round(snoutTipZ / vs);
  const zSpan = Math.max(1, zTipIdx - zRearIdx);

  for (let iz = zRearIdx; iz <= zTipIdx; iz += 1) {
    const t = (iz - zRearIdx) / zSpan;
    const zm = iz * vs;
    // Broad sculpted maxilla tapering smoothly to an angular draconic muzzle
    const hw = (0.084 * (1 - t * 0.56)) + (1 - t) * 0.006;
    const yTop = snoutMaxTopY - t * 0.016 - Math.pow(t, 2.0) * 0.012;
    // Deep, noble continuous lower mandible sweeping smoothly forward without stepped shelf under snout!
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

        const gx = cx + ix;
        const gz = cz + iz;
        if (!grid.inBounds(gx, iy, gz) || isEyeOrLid(gx, iy, gz)) continue;
        if (zm < faceZ - 0.005 && ym > snoutMaxTopY - 0.015) continue;

        const isTip = t > 0.88;
        const isDorsalBridge = ny > 0.55 && absX <= 0.014;
        const isNostril =
          t >= 0.72 && t <= 0.84 &&
          absX >= 0.011 && absX <= 0.022 &&
          ny >= 0.28 && ny <= 0.66;
        // Crisp interlocking draconic jaw seam sweeping subtly upward near cheeks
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
        grid.set(gx, iy, gz, col, mat);
      }
    }
  }

  // Smooth armored nasal ridge rising cleanly between eyes to forehead brow bridge
  const bridgeY0 = Math.round((snoutMaxTopY - vs) / vs);
  const bridgeY1 = Math.round((eyeY + 0.025) / vs);
  for (let iy = bridgeY0; iy <= bridgeY1; iy += 1) {
    const t = (iy - bridgeY0) / Math.max(1, bridgeY1 - bridgeY0);
    const bz = Math.round(cz + (faceZ + vs * (1.8 - t * 1.2)) / vs);
    for (let dx = -1; dx <= 1; dx += 1) {
      const ix = cx + dx;
      if (!grid.inBounds(ix, iy, bz) || isEyeOrLid(ix, iy, bz)) continue;
      grid.set(ix, iy, bz, dx === 0 ? pal.scaleLight : pal.scaleBase, dx === 0 ? 'bone_horn' : 'skin_living');
    }
  }

  // 4. Sculpted Cranial Scale Crown, Sweeping Brow Crests, Unified Cranial Horns & Jaw Frills
  // 4a. Sweeping beveled supraorbital brow crests strictly ABOVE eye sockets (zero shadow/isolated dots!)
  const eyeInfo = refineSymmetricDragonbornEyes(grid, eyeIrisHex, pal.scaleBase);
  const browBaseY = eyeInfo ? (eyeInfo.yTop + 2) : Math.round((eyeY + 0.020) / vs);
  const browFrontZ = eyeInfo ? (eyeInfo.fz + 1) : Math.round(cz + (faceZ + vs) / vs);
  for (const sgn of [-1, 1]) {
    for (let k = 1; k <= 7; k += 1) {
      const ix = cx + sgn * k;
      const arch = k >= 2 && k <= 5 ? 1 : (k >= 6 ? 2 : 0);
      const iy = browBaseY + arch;
      const iz = browFrontZ - (k >= 6 ? 1 : 0);
      if (grid.inBounds(ix, iy, iz) && !isEyeOrLid(ix, iy, iz)) {
        grid.set(ix, iy, iz, k <= 2 ? pal.scaleDark : pal.scaleLight, 'bone_horn');
      }
      if (grid.inBounds(ix, iy + 1, iz - 1)) {
        grid.set(ix, iy + 1, iz - 1, k >= 6 ? pal.hornMid : pal.scaleBase, 'bone_horn');
      }
    }
  }

  // 4b. Layered Bronze & Frost-Silver Cranial Scale Plates Crowning the Skull (NO human hair wig!)
  const crownY0 = browBaseY + 2;
  const crownY1 = Math.round((lm.headCrownY + 0.015) / vs);
  for (let iy = crownY0; iy <= crownY1; iy += 1) {
    for (let iz = cz - 14; iz <= cz + 12; iz += 1) {
      for (let ix = cx - 12; ix <= cx + 12; ix += 1) {
        if (!grid.inBounds(ix, iy, iz)) continue;
        if (((grid.get(ix, iy, iz) >>> 24) & 0xff) !== skinMatId) continue;
        const absGx = Math.abs(ix - cx);
        const col = absGx <= 1
          ? (iy % 3 === 0 ? pal.frostSilver : pal.scaleLight)
          : sampleLayeredScaleColor(ix, iy, iz, cx, cz, pal);
        grid.set(ix, iy, iz, col, absGx <= 1 ? 'bone_horn' : 'skin_living');
      }
    }
  }
  // Low armored sagittal crest ridge sweeping back along skull crown
  for (let k = 0; k < 10; k += 1) {
    const t = k / 9;
    const sz = Math.round(cz + (0.04 - t * 0.16) * headXZScale / vs);
    let topY = -1;
    for (let y = crownY1 + 2; y >= crownY0; y -= 1) {
      if (grid.isSolid(cx, y, sz)) { topY = y; break; }
    }
    if (topY < crownY0) continue;
    const ridgeH = (k % 2 === 0) ? 2 : 1;
    for (let h = 1; h <= ridgeH; h += 1) {
      if (grid.inBounds(cx, topY + h, sz)) {
        grid.set(cx, topY + h, sz, h === ridgeH ? pal.frostSilver : pal.scaleDark, 'bone_horn');
      }
    }
  }

  // 4c. Unified Swept-Back Ridged Cranial Horns + Layered Lateral Cheek/Jaw Frills
  const hornRootY = lm.chinY + headH * 0.78;
  const hornSteps = 28;
  for (const sgn of [-1, 1]) {
    // Primary swept-back curved draconic horns with organic growth rings & frost-silver tips
    for (let k = 0; k <= hornSteps; k += 1) {
      const t = k / hornSteps;
      const hx = sgn * (0.056 + t * 0.094 + Math.sin(t * Math.PI * 0.8) * 0.014) * headXZScale;
      const hy = hornRootY + t * 0.125 - Math.sin(t * Math.PI) * 0.014 + Math.pow(t, 2.4) * 0.024;
      const hz = (0.014 - t * 0.235) * headXZScale;
      const isRing = k >= 2 && k <= 21 && (k % 3 === 0);
      const rad = Math.max(0.0075, (0.024 * (1 - t * 0.68) + (isRing ? 0.004 : 0)) * headXZScale);
      const col = t > 0.76 ? pal.hornTip : isRing ? pal.hornMid : pal.hornBase;
      const ri = Math.ceil(rad / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          if (dx * dx + dy * dy > (rad / vs) * (rad / vs) + 0.3) continue;
          const ix = Math.round(cx + hx / vs) + dx;
          const iy = Math.round(hy / vs) + dy;
          const iz = Math.round(cz + hz / vs);
          if (!grid.inBounds(ix, iy, iz) || isEyeOrLid(ix, iy, iz)) continue;
          grid.set(ix, iy, iz, col, 'bone_horn');
        }
      }
    }

    // Secondary swept lateral cranial/jaw frill-horns (24 sub-voxel steps -> 100% solid 26-connected!)
    const frills = [
      { y0: lm.chinY + headH * 0.56, y1: lm.chinY + headH * 0.68, z0: 0.000, z1: -0.118, x0: 0.068, x1: 0.126, r0: 0.0165 },
      { y0: lm.chinY + headH * 0.28, y1: lm.chinY + headH * 0.36, z0: 0.002, z1: -0.090, x0: 0.072, x1: 0.118, r0: 0.0145 },
    ];
    for (const f of frills) {
      for (let k = 0; k <= 24; k += 1) {
        const t = k / 24;
        const fx = sgn * (f.x0 + (f.x1 - f.x0) * t) * headXZScale;
        const fy = f.y0 + (f.y1 - f.y0) * t;
        const fz = (f.z0 + (f.z1 - f.z0) * t) * headXZScale;
        const r = Math.max(0.0065, f.r0 * (1 - t * 0.58));
        const col = t > 0.74 ? pal.frostSilver : (k % 5 === 0 ? pal.hornMid : pal.hornBase);
        const ri = Math.ceil(r / vs);
        for (let dx = -ri; dx <= ri; dx += 1) {
          for (let dy = -ri; dy <= ri; dy += 1) {
            if (dx * dx + dy * dy > (r / vs) * (r / vs) + 0.35) continue;
            const ix = Math.round(cx + fx / vs) + dx;
            const iy = Math.round(fy / vs) + dy;
            const iz = Math.round(cz + fz / vs);
            if (!grid.inBounds(ix, iy, iz) || isEyeOrLid(ix, iy, iz)) continue;
            grid.set(ix, iy, iz, col, 'bone_horn');
          }
        }
      }
    }
  }

  // 5. Layered Scaled Hide Relief Across Neck, Shoulders, Arms & Hands (ZERO noisy checkerboard!)
  // Thick muscular draconic neck reinforcement with horizontal pale-ochre ventral throat plates
  const neckY0 = Math.round((lm.clavicleY - 0.022) / vs);
  const neckY1 = Math.round((lm.chinY + 0.014) / vs);
  for (let iy = neckY0; iy <= neckY1; iy += 1) {
    const t = (iy - neckY0) / Math.max(1, neckY1 - neckY0);
    const rx = (0.088 * (1 - t) * (1 - t) + 0.068 * (1 - (1 - t) * (1 - t))) / vs;
    const rzF = (0.064 - t * 0.004) / vs;
    const rzB = (0.072 - t * 0.010) / vs;
    for (let dz = Math.floor(-rzB - 1); dz <= Math.ceil(rzF + 1); dz += 1) {
      const nz = dz >= 0 ? dz / Math.max(1, rzF) : dz / Math.max(1, rzB);
      for (let dx = Math.floor(-rx - 1); dx <= Math.ceil(rx + 1); dx += 1) {
        const nx = dx / Math.max(1, rx);
        if (nx * nx + nz * nz > 1.0) continue;
        const ix = cx + dx;
        const iz = cz + dz;
        if (!grid.inBounds(ix, iy, iz)) continue;
        if (iy <= clavY - 1 && ((grid.get(ix, iy, iz) >>> 24) & 0xff) === clothMatId) continue;
        if (grid.isSolid(ix, iy, iz)) continue;
        const isVentralThroat = dz > 2 && Math.abs(dx) <= 4;
        const col = isVentralThroat
          ? (iy % 3 === 0 ? pal.bellySeam : pal.bellyPlate)
          : sampleLayeredScaleColor(ix, iy, iz, cx, cz, pal);
        grid.set(ix, iy, iz, col, 'skin_living');
      }
    }
  }

  // Paint imbricated scale-plate relief onto existing solid skin_living voxels (neck, forearms, hands, jaw cheeks)
  for (let y = 70; y < grid.dimY; y += 1) {
    const wy = y * vs;
    for (let z = 0; z < grid.dimZ; z += 1) {
      const wz = (z - cz) * vs;
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (((v >>> 24) & 0xff) !== skinMatId) continue;
        const wx = (x - cx) * vs;
        if (wy >= lm.clavicleY - 0.04 && wy < lm.chinY + 0.01) {
          // Neck: ventral throat scutes in front, layered bronze scales on sides/back
          const isThroat = wz > 0.025 && Math.abs(wx) <= 0.042;
          const col = isThroat
            ? (y % 3 === 0 ? pal.bellySeam : pal.bellyPlate)
            : sampleLayeredScaleColor(x, y, z, cx, cz, pal);
          grid.set(x, y, z, col, 'skin_living');
        } else if (wy < lm.clavicleY && Math.abs(wx) > 0.16) {
          // Forearms & clawed hands: dorsal bronze scales, lighter ventral underside, keratin claw tips
          const isClawTip = wy < (lm.arm?.wrist?.[1] ?? 0.96) - 0.085;
          if (isClawTip) {
            grid.set(x, y, z, pal.clawDark, 'bone_horn');
          } else {
            const isInner = wz > 0.032 && Math.abs(wx) < 0.30;
            const col = isInner
              ? (y % 4 === 0 ? pal.bellySeam : pal.bellyPlate)
              : sampleLayeredScaleColor(x, y, z, cx, cz, pal);
            grid.set(x, y, z, col, 'skin_living');
          }
        }
      }
    }
  }

  // 6. Articulated Powerful Draconic Tail (Graceful Lateral S-Curve + Keeled Frost-Silver Scutes!)
  const tailBaseY = Math.max(0.78, lm.pelvisY + 0.015);
  const pelvisRearZ = findRearSurfaceZ(tailBaseY, 0);
  const tailStartZ = pelvisRearZ - vs;
  const tailSteps = 72;
  for (let i = 0; i <= tailSteps; i += 1) {
    const t = i / tailSteps;
    // Dips cleanly below cape hems near pelvis before sweeping proudly laterally into a dragon silhouette!
    const tz = tailStartZ - t * 0.42;
    const ty = tailBaseY - t * 0.46 - Math.sin(t * Math.PI * 0.85) * 0.035;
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
        const ix = Math.round(cx + (tx + dxm) / vs);
        const iy = Math.round((ty + dym) / vs);
        const iz = Math.round(cz + tz / vs);
        if (!grid.inBounds(ix, iy, iz)) continue;
        if (t < 0.10 && grid.isSolid(ix, iy, iz)) continue;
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
        grid.set(ix, iy, iz, col, mat);
      }
    }
    // Raised alternating keeled crest fins along top of tail (scale, zero floating pixels)
    if (i >= 4 && i <= tailSteps - 6 && i % 6 === 0) {
      const ix = Math.round(cx + tx / vs);
      const iy = Math.round((ty + rad + vs * 0.6) / vs);
      const iz = Math.round(cz + tz / vs);
      if (grid.inBounds(ix, iy, iz)) {
        grid.set(ix, iy, iz, pal.frostHi, 'bone_horn');
      }
    }
  }

  // 7. Continuous Dorsal Spine Scute Crest (full ridge on bare neck & base_body; clean spine seam on dressed tunic)
  const dorsalY0 = Math.round((lm.pelvisY + 0.06) / vs);
  const dorsalY1 = Math.round((lm.chinY + 0.02) / vs);
  for (let iy = dorsalY0; iy <= dorsalY1; iy += 1) {
    const ym = iy * vs;
    const rearZ = findRearSurfaceZ(ym, 0);
    const izSurf = Math.round(cz + rearZ / vs);
    const izBack = izSurf - 1;
    if (!grid.inBounds(cx, iy, izBack)) continue;
    const isExposedNeck = ym >= lm.clavicleY - 0.02;
    const isPeak = (iy - dorsalY0) % 4 === 0;
    if (isBaseBody || isExposedNeck) {
      grid.set(cx, iy, izBack, isPeak ? pal.frostSilver : pal.scaleDark, 'bone_horn');
      if (isPeak && grid.inBounds(cx, iy, izBack - 1)) {
        grid.set(cx, iy, izBack - 1, pal.frostHi, 'bone_horn');
      }
    } else if (((grid.get(cx, iy, izSurf) >>> 24) & 0xff) === clothMatId) {
      // Subtle woven dorsal spine channel on clothed back (no floating white button dots!)
      const seamCol = isPeak ? lerpColorHex(tunicHex, pal.frostSilver, 0.35) : lerpColorHex(tunicHex, 0x0f172a, 0.45);
      grid.set(cx, iy, izSurf, seamCol, 'silk_trim');
    }
  }

  // 8. Grounded Clawed Draconic Feet (`minY === 0`, 2-vox solid sole, strictly inside FOOT_L/R envelope!)
  for (const sgn of [-1, 1]) {
    const ankleX = Math.round(cx + (sgn * (lm.leg?.ankle?.[0] ?? 0.139)) / vs);
    // Find frontmost toe Z at y=0..2 for this foot so talons sit flush within foot footprint!
    let footFrontZ = cz;
    for (let z = grid.dimZ - 1; z >= cz; z -= 1) {
      if (grid.isSolid(ankleX, 0, z) || grid.isSolid(ankleX, 1, z)) {
        footFrontZ = z;
        break;
      }
    }
    // Dark grounded sole at y=0..1 + sculpted three forward-facing keratin talons on front toe line
    for (let x = ankleX - 7; x <= ankleX + 7; x += 1) {
      for (let z = cz - 14; z <= footFrontZ; z += 1) {
        if (!grid.inBounds(x, 0, z)) continue;
        if (((grid.get(x, 0, z) >>> 24) & 0xff) === leatherMatId) {
          grid.set(x, 0, z, 0x1b130d, 'tanned_leather');
        }
        if (((grid.get(x, 1, z) >>> 24) & 0xff) === leatherMatId) {
          grid.set(x, 1, z, 0x241911, 'tanned_leather');
        }
      }
    }
    // 3 distinct grounded keratin claws (`bone_horn` -> canonical 'scale') at outer/center/inner toes (y = 0..2)
    for (const toeOff of [-3, 0, 3]) {
      const tx = ankleX + toeOff;
      const tipZ = toeOff === 0 ? footFrontZ : footFrontZ - 1;
      for (let dz = -2; dz <= 0; dz += 1) {
        const iz = tipZ + dz;
        if (!grid.inBounds(tx, 0, iz)) continue;
        const col = dz === 0 ? pal.clawTip : pal.clawDark;
        grid.set(tx, 0, iz, col, 'bone_horn');
        grid.set(tx, 1, iz, dz === 0 ? pal.clawTip : pal.scaleDark, 'bone_horn');
        if (dz < 0) grid.set(tx, 2, iz, pal.scaleBase, 'skin_living');
      }
    }
  }

  // 9. Enforce 100% canonical semantic materials (0 matte_voxel, 0 undeclared keys)
  canonicalizeGridMaterials(grid);
  return { floatingAccentParts: [] };
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'ancient_dragonborn',
  name: 'Ancient Bronze and Frost-Silver Dragonborn',
  statureMeters: 2.02,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.38,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptAncientDragonbornParts,
  defaults: Object.freeze({
    buildId: 'stout',
    facePresetId: 'nordic_square_04',
    hairstyleId: '',
    eyebrowId: 'stern_angled_04',
    beardId: 'none',
    earHornAttachmentId: 'draconic_crest_horns_01',
    tattooScarId: 'none',
    eyePupilStyle: 'vertical_slit',
    skinToneHex: 0xad7a42,
    hairColorHex: 0x6b4a24,
    eyebrowColorHex: 0x6b4a24,
    eyeIrisHex: 0x38bdf8,
    underTunicMainHex: 0x253854,
    underTunicShadeHex: 0x17253a,
    underTunicTrimHex: 0xd0dbe8,
    trouserMainHex: 0x1b2638,
    trouserShadeHex: 0x101826,
    bootHex: 0x422d1b,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'nordic_square_04',
  statureMeters: 2.02,
  irisHex: '#38bdf8',
  eyelidHex: '#634420',
  pupilStyle: 'vertical_slit',
  archetype: 'heavy_biped',
});

export const EYE_SOCKETS = _MOD_CONTRACTS.eyeSockets;
export const EXPRESSION_SPEC = _MOD_CONTRACTS.expressionSpec;
export const BONES = _MOD_CONTRACTS.bones;
export const SOCKETS = _MOD_CONTRACTS.sockets;
export const EXTENSION_ANCHORS = _MOD_CONTRACTS.extensionAnchors;
export const BODY_MASK = _MOD_CONTRACTS.bodyMask;
export const MOTION_FIT = _MOD_CONTRACTS.motionFit;

export function buildVisual(ctx = {}) {
  return assembleModularRace(_MOD_RACE_SPEC, null, ctx);
}

export const STYLE_VARIANTS = createStyleVariants(_MOD_RACE_SPEC, buildVisual);

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  meta: ASSET_META,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  motionFit: MOTION_FIT,
  speciesTaxonomy: SPECIES_TAXONOMY,
  bodyMask: BODY_MASK,
  bones: BONES,
  sockets: SOCKETS,
  extensionAnchors: EXTENSION_ANCHORS,
  styleVariants: STYLE_VARIANTS,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
