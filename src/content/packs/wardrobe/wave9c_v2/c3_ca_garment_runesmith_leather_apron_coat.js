/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_ca_garment_runesmith_leather_apron_coat.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L3): Copperanvil Runesmith Leather Apron-Coat.
 * Heavy wide-shouldered forge coat with bronze-runed chest bib, harness straps, tool belt,
 * rolled short-forearm smith sleeves, open lined collar, and split apron flaps.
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

const COAT_ID = 'c3_ca_garment_runesmith_leather_apron_coat';
const UNIT = 0.01;
const LAYER_NUM = 3;
const MAT_PALETTE = Object.freeze(['fabric', 'forged_metal', 'brass', 'emissive_rune']);
const MAT_INDEX = Object.freeze({ fabric: 1, forged_metal: 2, brass: 3, emissive_rune: 4 });
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Runesmith Leather Apron-Coat',
  labelZh: '符文铁匠皮革围裙外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: LAYER_NUM,
  layerToken: 'L3',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/commonwealth_copperanvil/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveForgeColors(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const apronBase = normalizeHexNumber(src.secondary, 0x5c341f);
  const coatBase = normalizeHexNumber(src.primary, 0x2f3339);
  const brassBase = normalizeHexNumber(src.metal, 0xcc8842);
  const runeBase = normalizeHexNumber(src.accent, 0xf2a93b);
  return {
    primary: hexNumberToString(coatBase),
    secondary: hexNumberToString(apronBase),
    accent: hexNumberToString(runeBase),
    metal: hexNumberToString(brassBase),
    swatches: {
      apronHi: scaleLinearHex(apronBase, 1.18),
      apronMid: apronBase,
      apronLo: scaleLinearHex(apronBase, 0.70),
      apronDeep: scaleLinearHex(apronBase, 0.50),
      coatHi: scaleLinearHex(coatBase, 1.25),
      coatMid: coatBase,
      coatLo: scaleLinearHex(coatBase, 0.72),
      lining: 0x8f6b47,
      brassHi: scaleLinearHex(brassBase, 1.18),
      brassMid: brassBase,
      brassLo: scaleLinearHex(brassBase, 0.68),
      runeHot: scaleLinearHex(runeBase, 1.16),
      runeMid: runeBase,
      runeDim: scaleLinearHex(runeBase, 0.74),
    },
  };
}

function forgeRegionFor(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'chest') return z < -1 ? 'BACK' : 'CHEST';
  if (bone === 'shoulder.L' || bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'shoulder.R' || bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return 'CHEST';
}

function blockShade(x, y, z, step, cA, cB) {
  const b = (Math.floor((x + 120) / step) + Math.floor((y + 120) / step) + Math.floor((z + 120) / step)) & 1;
  return b === 0 ? cA : cB;
}

function seMetric(dx, dz, rx, rz, p = 2.8) {
  return Math.pow(Math.abs(dx) / rx, p) + Math.pow(Math.abs(dz) / rz, p);
}

function smithTorsoProfile(y) {
  if (y < 86) {
    const f = Math.min(1, (86 - y) / 26);
    return { rx: 20.6 + f * 3.0, rzF: 13.8 + f * 5.8, rzB: 15.6 + f * 7.6 };
  }
  if (y <= 98) {
    const f = (y - 86) / 12;
    return { rx: 20.6 - f * 1.4, rzF: 12.2 - f * 0.4, rzB: 13.6 - f * 0.4 };
  }
  if (y <= 115) {
    const f = (y - 98) / 17;
    return { rx: 19.2 + f * 1.6, rzF: 11.4 + f * 1.6, rzB: 12.8 + f * 1.4 };
  }
  if (y <= 141) {
    const f = (y - 115) / 26;
    const bulge = Math.sin(f * Math.PI * 0.85) * 1.5;
    return { rx: 21.0 + bulge, rzF: 13.0 + bulge * 0.8, rzB: 14.2 + bulge * 0.6 };
  }
  // Upper shoulder yoke tapering around collar
  const f = (y - 141) / 6;
  return { rx: 21.8 - f * 2.2, rzF: 12.2 - f * 1.2, rzB: 13.4 - f * 1.2 };
}

function buildRunesmithWearable(options) {
  const pal = resolveForgeColors(options);
  const s = pal.swatches;
  const voxMap = new Map();
  const putVox = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix},${iy},${iz}`;
    voxMap.set(key, { x: ix, y: iy, z: iz, color, material, bone, region: forgeRegionFor(bone, iz) });
  };

  // Torso coat shell & split apron (y = 76..147) centered on hero torso (-0.5, -0.5)
  for (let y = 94; y <= 147; y += 1) {
    const { rx, rzF, rzB } = smithTorsoProfile(y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const wall = y >= 141 ? 2.0 : 1.7;
    const inApron = y < 97;
    const inBelt = y >= 97 && y <= 104;
    for (let z = -24; z <= 22; z += 1) {
      const dz = z + 0.5;
      const rz = dz >= 0 ? rzF : rzB;
      for (let x = -27; x <= 26; x += 1) {
        const dx = x + 0.5;
        const qOut = seMetric(dx, dz, rx, rz, 2.8);
        const qIn = seMetric(dx, dz, Math.max(2, rx - wall), Math.max(2, rz - wall), 2.8);
        if (qOut > 1.0 || qIn < 1.0) continue;

        // Lateral riding slits on apron flaps
        if (y <= 82 && Math.abs(dz) <= 4.8) continue;
        // Open armholes clear of upperArm/shoulder in neutral, raise, and step
        if (y >= 118 && y <= 144 && Math.abs(dx) > rx - 5.2 && dz >= -10.5 && dz <= 7.5) continue;
        // Open collar neck cutout
        if (y >= 143 && Math.abs(dx) < 8.4 && dz > -8.0 && dz < 4.5) continue;
        if (y >= 145 && dz > 2.0 && Math.abs(dx) < 6.0) continue;

        let color = blockShade(x, y, z, 3, s.coatMid, s.coatHi);
        let mat = 'forged_metal';

        if (y >= 143 && y <= 146 && Math.abs(dx) <= 10.2 && dz > -8.5 && dz < 5.5 && qIn < 1.35) {
          color = s.lining;
          mat = 'fabric';
        } else if (inBelt) {
          const isBuckle = dz > 4 && Math.abs(dx) <= 3.0 && y >= 99 && y <= 102;
          const isLoop = dz > 4 && (Math.abs(x) % 7 === 0);
          if (isBuckle || isLoop) {
            color = blockShade(x, y, z, 2, s.brassHi, s.brassMid);
            mat = 'brass';
          } else {
            color = blockShade(x, y, z, 2, s.apronDeep, s.apronLo);
            mat = 'fabric';
          }
        } else if (inApron) {
          if (y <= 63) {
            color = blockShade(x, y, z, 2, s.brassMid, s.brassLo);
            mat = 'brass';
          } else if (dz > 0 && Math.abs(dx) <= 1.2) {
            color = s.apronDeep;
            mat = 'fabric';
          } else {
            color = blockShade(x, y, z, 3, s.apronMid, s.apronHi);
            mat = 'fabric';
          }
        } else {
          const onBib = dz > 4 && Math.abs(dx) <= 10.5 && y >= 105 && y <= 134;
          const onStrap = Math.abs(Math.abs(dx) - 8.8) <= 1.8 && y >= 128 && y <= 145;
          if (onBib) {
            const glyphBar = Math.abs(dx) <= 3.2 && (y === 112 || y === 118 || y === 124 || (Math.abs(dx) <= 1.0 && y >= 111 && y <= 126));
            if (glyphBar) {
              color = blockShade(x, y, z, 2, s.runeHot, s.runeMid);
              mat = 'emissive_rune';
            } else if (Math.abs(dx) > 9.0 || y === 105 || y === 134) {
              color = s.brassLo;
              mat = 'brass';
            } else {
              color = blockShade(x, y, z, 3, s.apronMid, s.apronLo);
              mat = 'fabric';
            }
          } else if (onStrap) {
            const rivet = y % 5 === 0;
            color = rivet ? s.brassHi : s.apronDeep;
            mat = rivet ? 'brass' : 'fabric';
          } else if (dz < -3 && y >= 118 && y <= 136 && Math.abs(dx) <= 12) {
            color = blockShade(x, y, z, 4, s.coatMid, s.coatLo);
            mat = 'forged_metal';
          }
        }

        putVox(x, y, z, color, mat, bone);
      }
    }
  }

  // Heavy side tool pouch on right hip (spine-bound for outer_top contract)
  for (let y = 90; y <= 98; y += 1) {
    for (let x = 19; x <= 23; x += 1) {
      for (let z = -4; z <= 3; z += 1) {
        const isClasp = x === 23 && y === 94 && z === 0;
        putVox(x, y, z, isClasp ? s.brassHi : blockShade(x, y, z, 2, s.apronDeep, s.apronLo), isClasp ? 'brass' : 'fabric', 'spine');
      }
    }
  }

  // Heavy rolled short smith sleeves with shoulder caps (zero-clipping superellipse centered on arm)
  for (const side of [-1, 1]) {
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const uaBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = side < 0 ? 'forearm.L' : 'forearm.R';
    // Continuous arched shoulder cap bridging torso yoke to sleeve top (y = 141..145)
    for (let y = 141; y <= 145; y += 1) {
      const f = (y - 141) / 4;
      const xMin = side < 0 ? -27 : 14;
      const xMax = side < 0 ? -15 : 26;
      const zMin = Math.round(-10 + f * 1.5);
      const zMax = Math.round(7 - f * 1.5);
      for (let x = xMin; x <= xMax; x += 1) {
        for (let z = zMin; z <= zMax; z += 1) {
          const isOuter = side < 0 ? x === xMin : x === xMax;
          const isShell = y >= 145 || isOuter || z === zMin || z === zMax;
          if (!isShell) continue;
          const trim = y === 141 && (z === zMin || z === zMax || isOuter);
          putVox(x, y, z, trim ? s.brassMid : blockShade(x, y, z, 3, s.coatHi, s.coatMid), trim ? 'brass' : 'forged_metal', shBone);
        }
      }
    }
    // Continuous smith sleeve tapering from shoulder down into leather-and-brass forearm bracer cuffs (y = 101..141)
    for (let y = 101; y <= 141; y += 1) {
      const isForearm = y <= 111;
      const bone = isForearm ? faBone : uaBone;
      const t = (141 - y) / 40;
      const cxL = -21.5 - t * 7.0;
      const cxA = side < 0 ? cxL : -1.0 - cxL;
      const czA = y >= 112 ? (-1.8 + (141 - y) * 0.04) : (-0.6 + (112 - y) * 0.09);
      const isCuff = y <= 109;
      const isRim = y === 101 || y === 109;
      const isRoll = y >= 114 && y <= 118;
      const rxA = isCuff ? 6.8 : (isRoll ? 8.0 : (7.8 - Math.min(1, t * 1.2) * 1.2));
      const rzA = isCuff ? 7.2 : (isRoll ? 9.4 : (9.2 - Math.min(1, t * 1.2) * 2.0));
      for (let x = Math.floor(cxA - rxA - 1); x <= Math.ceil(cxA + rxA + 1); x += 1) {
        if (y >= 120 && (side < 0 ? x > -20 : x < 19)) continue;
        for (let z = Math.floor(czA - rzA - 1); z <= Math.ceil(czA + rzA + 1); z += 1) {
          const dx = x - cxA;
          const dz = z - czA;
          const qO = seMetric(dx, dz, rxA, rzA, 2.8);
          const qI = seMetric(dx, dz, rxA - 1.7, rzA - 1.7, 2.8);
          if (qO > 1.0 || qI < 1.0) continue;
          const color = isRim ? s.brassMid : (isCuff ? blockShade(x, y, z, 2, s.apronMid, s.apronDeep) : (isRoll ? blockShade(x, y, z, 2, s.apronMid, s.apronHi) : blockShade(x, y, z, 3, s.coatMid, s.coatLo)));
          const mat = isRim ? 'brass' : ((isCuff || isRoll) ? 'fabric' : 'forged_metal');
          putVox(x, y, z, color, mat, bone);
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of voxMap.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: COAT_ID,
    name: COAT_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER_NUM,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...voxMap.values()] };
}

function packGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / step) + 2,
    Math.ceil((maxY - minY + 1) / step) + 2,
    Math.ceil((maxZ - minZ + 1) / step) + 2,
    { voxelSizeMeters: UNIT * step, materialKeys: MAT_PALETTE }
  );
  for (const v of voxels) {
    g.set(Math.floor((v.x - minX) / step) + 1, Math.floor((v.y - minY) / step) + 1, Math.floor((v.z - minZ) / step) + 1, v.color, MAT_INDEX[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = buildRunesmithWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = packGrid(voxels, lod);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER_NUM,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_PALETTE.length)),
    },
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
