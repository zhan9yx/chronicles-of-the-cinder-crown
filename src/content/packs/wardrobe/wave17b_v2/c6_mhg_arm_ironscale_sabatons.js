/**
 * @file src/content/packs/wardrobe/wave17b_v2/c6_mhg_arm_ironscale_sabatons.js
 * Wave-27B Hero Wearable v3 (footwear_shoes / footwear, L2): Ironscale Pangolin Armored Sabatons.
 * Tall armored monster-scale sabaton greaves (y=0..45) with splayed 3-claw talons,
 * overlapping pangolin scale lames, rear heel spur fin, side ankle rondels,
 * sweeping dorsal spine fins, and flared winged knee poleyn crest.
 * Zero three imports. Zero U+00B7. Zero emojis. Lazy build export.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const SAB_ID = 'c6_mhg_arm_ironscale_sabatons';
const U_M = 0.01;
const SAB_MATS = Object.freeze(['iron', 'scale', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SAB_ID,
  entryId: SAB_ID,
  label: 'Ironscale Pangolin Armored Sabatons',
  labelZh: '铁鳞穿山甲重装战靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlot: 'footwear',
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U_M,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 2,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pangolinPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const iron = normalizeHexNumber(s.primary ?? s.metal, 0x56606a);
  const scaleCol = normalizeHexNumber(s.secondary, 0x73818f);
  const bronze = normalizeHexNumber(s.accent, 0xbf8c42);
  return {
    primary: hexNumberToString(iron),
    secondary: hexNumberToString(scaleCol),
    accent: hexNumberToString(bronze),
    s: {
      iron,
      ironDk: scaleLinearHex(iron, 0.56),
      ironDeep: scaleLinearHex(iron, 0.36),
      scaleCol,
      scaleHi: scaleLinearHex(scaleCol, 1.24),
      scaleDk: scaleLinearHex(scaleCol, 0.76),
      bronze,
      bronzeHi: scaleLinearHex(bronze, 1.22),
      bronzeDk: scaleLinearHex(bronze, 0.72),
    },
  };
}

function plateShade(base, hi, dk, x, y, z) {
  const h = (((x >> 1) * 13) + ((y >> 1) * 7) + ((z >> 1) * 11)) & 7;
  if (h === 0) return hi;
  if (h === 4) return dk;
  if (h === 2) return scaleLinearHex(base, 1.12);
  return base;
}

function forgeSabatonPair(pal) {
  const s = pal.s;
  const parts = [];

  const fEnv = [
    [5.5, -8, 16], [5.5, -8, 17], [5.5, -8, 17], [5.5, -8, 16],
    [5.0, -8, 15], [4.5, -8, 12], [4.5, -8, 9], [4.0, -7, 7],
    [3.5, -7, 4], [3.5, -7, 3], [3.5, -6, 2], [3.5, -6, 1],
  ];

  const sEnv = (y, isLeft) => {
    const shift = isLeft ? -12.0 : 11.0;
    if (y <= 13) return { cx: shift, cz: -2.5, rx: 3.1, rz: 3.6 };
    if (y <= 15) return { cx: isLeft ? -12.5 : 11.5, cz: -3.0, rx: 3.6, rz: 3.1 };
    if (y <= 20) return { cx: isLeft ? -12.5 : 11.5, cz: -3.5, rx: 3.6, rz: 3.6 };
    if (y <= 25) return { cx: shift, cz: -4.0, rx: 4.1, rz: 4.1 };
    if (y <= 29) return { cx: isLeft ? -12.5 : 11.5, cz: -4.0, rx: 4.6, rz: 5.0 };
    if (y <= 32) return { cx: shift, cz: -3.5, rx: 5.1, rz: 4.6 };
    if (y <= 35) return { cx: shift, cz: -3.0, rx: 5.1, rz: 5.1 };
    if (y <= 38) return { cx: shift, cz: -2.0, rx: 5.1, rz: 5.1 };
    if (y <= 40) return { cx: isLeft ? -11.5 : 10.5, cz: -1.0, rx: 4.6, rz: 5.1 };
    if (y <= 43) return { cx: isLeft ? -11.5 : 10.5, cz: 0.0, rx: 4.6, rz: 5.1 };
    return { cx: isLeft ? -11.5 : 10.5, cz: 1.0, rx: 4.6, rz: 5.1 };
  };

  for (const sgn of [-1, 1]) {
    const isLeft = sgn < 0;
    const fx = isLeft ? -12.5 : 11.5;
    const fBone = isLeft ? 'foot.L' : 'foot.R';
    const sBone = isLeft ? 'shin.L' : 'shin.R';
    const fMap = new Map();
    const sMap = new Map();

    const fRegion = isLeft ? 'FOOT_L' : 'FOOT_R';
    const sRegion = isLeft ? 'SHIN_L' : 'SHIN_R';

    const putF = (x, y, z, color, material, region) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      if (iy < 0 || iy > 11) return;
      fMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: fBone, region: fRegion || region });
    };
    const putS = (x, y, z, color, material, region) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      if (iy < 12) return;
      sMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: sBone, region: sRegion || region });
    };

    // 1. Overlapping armored pangolin-scale sabaton shell (y=0..11)
    for (let y = 0; y <= 11; y += 1) {
      const [hw, z0, z1] = fEnv[y];
      const padBase = y <= 1 ? 2.6 : 2.4;
      for (let z = z0 - 4; z <= z1 + 4; z += 1) {
        const lameEdge = ((z + 100) % 4) === 0 ? 0.7 : 0;
        const pad = padBase + lameEdge;
        for (let x = Math.floor(fx - hw - pad - 1); x <= Math.ceil(fx + hw + pad + 1); x += 1) {
          const dx = Math.abs(x - fx);
          if (dx <= hw + 1.15 && z >= z0 - 1.15 && z <= z1 + 1.15) continue;
          if (dx > hw + pad || z < z0 - pad || z > z1 + pad) continue;

          if (y === 0) {
            putF(x, y, z, plateShade(s.ironDk, s.iron, s.ironDeep, x, y, z), 'iron', 'plate_sole');
          } else {
            const isRidge = z > 1 && dx <= 1.2 && y >= 6;
            const isEdge = lameEdge > 0;
            if (isRidge) {
              putF(x, y, z, plateShade(s.bronze, s.bronzeHi, s.bronzeDk, x, y, z), 'brass', 'dorsal_ridge');
            } else if (isEdge) {
              putF(x, y, z, plateShade(s.scaleCol, s.scaleHi, s.scaleDk, x, y, z), 'scale', 'scale_lame');
            } else {
              putF(x, y, z, plateShade(s.iron, s.scaleHi, s.ironDk, x, y, z), 'iron', 'sabaton_shell');
            }
          }
        }
      }
    }

    // Solid armored roof over forward toes
    for (let z = 12; z <= 19; z += 1) {
      const topY = z <= 15 ? 6 : (z <= 17 ? 5 : 4);
      for (let x = Math.floor(fx - 5); x <= Math.ceil(fx + 5); x += 1) {
        const isRidge = Math.abs(x - fx) <= 1.0;
        putF(x, topY, z, isRidge ? s.bronzeHi : plateShade(s.scaleCol, s.scaleHi, s.scaleDk, x, topY, z), isRidge ? 'brass' : 'scale', 'toe_plate');
      }
    }

    // 2. Splayed 3-claw armored monster talons extending forward (z=19..25)
    for (let ci = 0; ci < 3; ci += 1) {
      const ox = (ci - 1) * 3.4;
      const len = ci === 1 ? 6 : 4;
      for (let t = 0; t <= len; t += 1) {
        const px = fx + ox + (ci === 0 ? -t * 0.25 : (ci === 2 ? t * 0.25 : 0));
        const pz = 19 + t;
        const maxH = Math.max(1, 3 - Math.floor(t * 0.45));
        for (let y = 0; y <= maxH; y += 1) {
          const isTip = t >= len - 1 || y === maxH;
          putF(px, y, pz, isTip ? plateShade(s.bronze, s.bronzeHi, s.bronzeDk, px, y, pz) : plateShade(s.ironDk, s.iron, s.ironDeep, px, y, pz), isTip ? 'brass' : 'iron', 'claw_talon');
          if (y <= 1) {
            putF(px + (ci === 0 ? 1 : -1), y, pz, s.iron, 'iron', 'claw_talon');
          }
        }
      }
    }

    // 3. Aft armored heel spur fin (z=-10..-14, y=4..9)
    for (let t = 0; t <= 4; t += 1) {
      const pz = -10 - t;
      const py = 5 + t;
      for (let dx = -1; dx <= 1; dx += 1) {
        putF(fx + dx, py, pz, t >= 3 ? s.bronzeHi : s.scaleHi, t >= 3 ? 'brass' : 'scale', 'heel_spur');
        putF(fx + dx, py - 1, pz, s.ironDk, 'iron', 'heel_spur');
      }
    }

    // 4. Circular armored side ankle rondels on both sides (y=7..14)
    for (const sideDir of [-1, 1]) {
      const ax = fx + sideDir * 7.2;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          const d2 = dy * dy + dz * dz;
          if (d2 > 10.5) continue;
          const isRimOrBoss = d2 >= 6.0 || d2 <= 1.2;
          const col = isRimOrBoss ? s.bronze : s.scaleHi;
          const mat = isRimOrBoss ? 'brass' : 'scale';
          const yPos = 10 + dy;
          const zPos = -2 + dz;
          if (yPos <= 11) {
            putF(ax, yPos, zPos, col, mat, 'ankle_rondel');
            putF(ax - sideDir, yPos, zPos, s.ironDk, 'iron', 'ankle_rondel');
          } else {
            putS(ax, yPos, zPos, col, mat, 'ankle_rondel');
            putS(ax - sideDir, yPos, zPos, s.ironDk, 'iron', 'ankle_rondel');
          }
        }
      }
    }

    // 5. Tall overlapping pangolin-scale greave shaft (y=12..41)
    for (let y = 12; y <= 41; y += 1) {
      const se = sEnv(y, isLeft);
      const step = (y - 12) % 5;
      const flare = step === 0 ? 0.95 : (step === 1 ? 0.45 : 0);
      const extraClear = y >= 36 ? 0.8 : 0;
      const rxIn = se.rx + 1.3 + extraClear;
      const rzIn = se.rz + 1.3 + extraClear;
      const rxOut = se.rx + 2.5 + flare + extraClear;
      const rzOut = se.rz + 2.5 + flare + extraClear;

      for (let z = Math.floor(se.cz - rzOut - 1); z <= Math.ceil(se.cz + rzOut + 1); z += 1) {
        for (let x = Math.floor(se.cx - rxOut - 1); x <= Math.ceil(se.cx + rxOut + 1); x += 1) {
          const dx = x - se.cx;
          const dz = z - se.cz;
          if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
          if ((dx / rxIn) ** 2 + (dz / rzIn) ** 2 < 1.0) continue;

          const isKeel = dz > rzIn * 0.7 && Math.abs(dx) <= 1.2;
          const isTrimBand = step === 0 || y >= 40;
          if (isKeel || y >= 40) {
            putS(x, y, z, plateShade(s.bronze, s.bronzeHi, s.bronzeDk, x, y, z), 'brass', 'greave_keel');
          } else if (isTrimBand) {
            putS(x, y, z, plateShade(s.scaleCol, s.scaleHi, s.scaleDk, x, y, z), 'scale', 'scale_band');
          } else {
            putS(x, y, z, plateShade(s.iron, s.scaleHi, s.ironDk, x, y, z), 'iron', 'greave_plate');
          }
        }
      }
    }

    // 6. Flared winged monster-scale knee poleyn crest (y=34..45)
    for (let y = 34; y <= 45; y += 1) {
      const se = sEnv(Math.min(44, y), isLeft);
      const p = (y - 34) / 11;
      const wingW = 6.2 - Math.abs(p - 0.5) * 4.2;
      const prowZ = Math.round(se.cz + se.rz + 2.8 + Math.sin(p * Math.PI) * 1.8);
      for (let x = Math.floor(se.cx - wingW); x <= Math.ceil(se.cx + wingW); x += 1) {
        const dx = Math.abs(x - se.cx);
        if (y > 43 && dx > 1.2 && dx < 3.0) continue;
        const zOff = Math.round(prowZ - dx * 0.45);
        const isTrim = y >= 44 || y === 34 || dx >= wingW - 1.1 || dx <= 0.9;
        putS(x, y, zOff, isTrim ? s.bronzeHi : s.scaleHi, isTrim ? 'brass' : 'scale', 'knee_poleyn');
        putS(x, y, zOff - 1, s.iron, 'iron', 'knee_poleyn');
      }
    }

    // 7. Sweeping dorsal pangolin spine fins running up rear greave (y=17..40)
    for (const fy of [17, 24, 31, 37]) {
      const se = sEnv(fy, isLeft);
      const baseZ = Math.floor(se.cz - se.rz - 2.3);
      for (let k = 0; k <= 3; k += 1) {
        putS(se.cx, fy + k, baseZ - k, k >= 2 ? s.bronzeHi : s.scaleHi, k >= 2 ? 'brass' : 'scale', 'dorsal_fin');
        putS(se.cx, fy + k - 1, baseZ - k, s.ironDk, 'iron', 'dorsal_fin');
        putS(se.cx + sgn, fy + k, baseZ - k + 1, s.iron, 'iron', 'dorsal_fin');
      }
    }

    // 8. Guaranteed continuous ankle transition collar (y=10..13)
    const az = -2.5;
    for (let y = 10; y <= 13; y += 1) {
      for (let z = -8; z <= 3; z += 1) {
        for (let x = Math.floor(fx - 7); x <= Math.ceil(fx + 7); x += 1) {
          const dO = ((x - fx) / 6.0) ** 2 + ((z - az) / 6.0) ** 2;
          const dI = ((x - fx) / 4.8) ** 2 + ((z - az) / 4.8) ** 2;
          if (dO <= 1.0 && dI >= 1.0) {
            const col = plateShade(s.iron, s.scaleHi, s.ironDk, x, y, z);
            if (y <= 11) putF(x, y, z, col, 'iron', 'ankle_bridge');
            else putS(x, y, z, col, 'iron', 'ankle_bridge');
          }
        }
      }
    }

    parts.push({ bone: fBone, voxels: [...fMap.values()] });
    parts.push({ bone: sBone, voxels: [...sMap.values()] });
  }

  return parts;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const pal = pangolinPalette(o);
  const wearableParts = forgeSabatonPair(pal);

  const wearable = {
    id: SAB_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: U_M,
    hostSlot: 'footwear_shoes',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'footwear',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const g = new VoxelCraftGrid(64, 56, 56, { voxelSizeMeters: U_M, materialKeys: [...SAB_MATS] });
  for (const part of wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      g.set(v.x + 32, v.y, v.z + 24, v.color, v.material);
    }
  }
  g.pruneFloatingVoxels?.({ policy: 'ground' });

  const handle = buildCraftAssetHandle(SAB_ID, g, {
    lodLevel,
    id: SAB_ID,
    entryId: SAB_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlot: 'footwear',
    layer: 2,
    shellOffsetMeters: 0.024,
    clearanceM: 0.024,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U_M },
  });

  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: SAB_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
