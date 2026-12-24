/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_lower_steppe_embroidered_riding_trousers.js
 * Wave-27B Hero Wearable v3: Steppe Embroidered Riding Trousers.
 * Tailored cavalry riding thighs, suede-toned inner leg reinforcement, diamond side stripe, fur-trimmed tucked cuffs.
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

const PANTS_ID = 'c2_ward_lower_steppe_embroidered_riding_trousers';
const PANTS_LABEL = 'Steppe Embroidered Riding Trousers';
const UNIT = 0.01;
const GAP = 0.024;
const MAT_LIST = Object.freeze(['fabric', 'silk', 'brass', 'fur']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PANTS_ID,
  entryId: PANTS_ID,
  label: PANTS_LABEL,
  labelZh: '草原绣纹骑行长裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(src.primary, 0x2a3b58);
  const vermilion = normalizeHexNumber(src.secondary, 0xb8382c);
  const brass = normalizeHexNumber(src.accent, 0xd8ad4a);
  const patch = normalizeHexNumber(src.patch, 0x6c4c34);
  const fur = normalizeHexNumber(src.trim, 0xd8cfc0);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(vermilion),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    raw: {
      indigo,
      indigoHi: scaleLinearHex(indigo, 1.18),
      indigoLo: scaleLinearHex(indigo, 0.72),
      indigoDeep: scaleLinearHex(indigo, 0.56),
      patch,
      patchLo: scaleLinearHex(patch, 0.76),
      vermilion,
      vermilionLo: scaleLinearHex(vermilion, 0.74),
      brass,
      brassLo: scaleLinearHex(brass, 0.75),
      fur,
      furLo: scaleLinearHex(fur, 0.80),
    },
  };
}

function shadeBlock(baseHex, x, y, z, hiFactor = 1.10, loFactor = 0.86) {
  const h = (((x >> 1) * 73856093) ^ ((y >> 1) * 19349663) ^ ((z >> 1) * 83492791)) & 3;
  if (h === 0) return scaleLinearHex(baseHex, hiFactor);
  if (h === 3) return scaleLinearHex(baseHex, loFactor);
  return baseHex;
}

function lerpNum(a, b, t) {
  return a + (b - a) * t;
}

function generateWearable(options = {}) {
  const pal = resolvePalette(options);
  const c = pal.raw;
  const byBone = {
    pelvis: [],
    'thigh.L': [],
    'thigh.R': [],
    'shin.L': [],
    'shin.R': [],
  };
  const used = new Set();

  function addVox(x, y, z, colorHex, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix},${iy},${iz}`;
    if (used.has(key)) return;
    if (bone === 'pelvis' && iy <= 92 && iz >= 7 && Math.abs(ix) >= 6 && Math.abs(ix) <= 15) return;
    used.add(key);
    const canonRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : bone === 'shin.L' ? 'SHIN_L'
      : bone === 'shin.R' ? 'SHIN_R'
      : region;
    byBone[bone].push({
      x: ix,
      y: iy,
      z: iz,
      color: colorHex >>> 0,
      material,
      bone,
      region: canonRegion,
    });
  }

  // 1. Pelvis waistband & embroidered steppe sash (y = 89..99)
  for (let y = 89; y <= 99; y += 1) {
    const frac = (y - 89) / 10;
    const stepFlare = y <= 92 ? (92 - y) * 0.45 : 0;
    const rxIn = 18.6 - frac * 0.6 + stepFlare * 0.5;
    const rzIn = 11.4 - frac * 0.4 + stepFlare;
    const rxOut = rxIn + 1.8;
    const rzOut = rzIn + 1.8;
    const cx = -0.5;
    const cz = -1.0;

    for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
      for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = Math.abs(dx / rxOut) ** 4 + Math.abs(dz / rzOut) ** 4;
        if (dOut > 1.0) continue;
        const dIn = Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rzIn) ** 4;
        if (dIn < 1.0) continue;

        let col = shadeBlock(dz < -2 ? c.indigoLo : c.indigo, x, y, z);
        let mat = 'fabric';
        if (y >= 98) {
          col = shadeBlock(c.fur, x, y, z, 1.06, 0.88);
          mat = 'fur';
        } else if (y === 94 || y === 95 || y === 96) {
          const buckle = dz > 5 && Math.abs(dx) <= 2.6;
          if (buckle) {
            col = shadeBlock(c.brass, x, y, z, 1.12, 0.82);
            mat = 'brass';
          } else {
            const zig = (Math.abs(Math.round(dx)) + y) % 4 === 0;
            col = zig ? c.brass : shadeBlock(c.vermilion, x, y, z);
            mat = zig ? 'brass' : 'silk';
          }
        } else if (y === 93 || y === 97) {
          col = shadeBlock(c.brassLo, x, y, z);
          mat = 'brass';
        }
        addVox(x, y, z, col, mat, 'pelvis', 'waistband');
      }
    }
  }

  // 2. Left & Right Thighs (y = 45..88) with bloused riding cut & suede-toned inner patch
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'thigh.L' : 'thigh.R';
    const region = side < 0 ? 'thigh_left' : 'thigh_right';
    const xBase = side < 0 ? -0.5 : 0.0;

    for (let y = 45; y <= 88; y += 1) {
      const t = (y - 45) / 43; // 0 = knee, 1 = hip
      const ridePuff = Math.sin(t * Math.PI) * 1.4;
      const legCx = side < 0 ? lerpNum(-11.5, -9.2, t) : lerpNum(10.5, 8.2, t);
      const legCz = lerpNum(0.8, -0.5, t);
      const outerExtra = 2.0 + ridePuff;
      const rxIn = lerpNum(6.8, 10.2, t) + ridePuff * 0.45;
      const rzIn = lerpNum(7.6, 11.2, t) + ridePuff * 0.3;
      const rxOut = rxIn + 1.8;
      const rzOut = rzIn + 1.8;

      for (let z = Math.floor(legCz - rzOut - 2); z <= Math.ceil(legCz + rzOut + 2); z += 1) {
        for (let x = Math.floor(legCx - rxOut - 2); x <= Math.ceil(legCx + rxOut + 2); x += 1) {
          if (side < 0 && x >= 0) continue;
          if (side > 0 && x < 0) continue;

          const dx = x - legCx;
          const dz = z - legCz;
          const isMedial = side * dx < 0;
          const rxUseOut = isMedial ? rxOut : rxOut + (outerExtra * 0.2);
          const rxUseIn = isMedial ? rxIn : rxIn;
          const dOut = Math.abs(dx / rxUseOut) ** 4 + Math.abs(dz / rzOut) ** 4;
          if (dOut > 1.0) continue;
          const dIn = Math.abs(dx / rxUseIn) ** 4 + Math.abs(dz / rzIn) ** 4;
          if (dIn < 1.0) continue;

          if (Math.abs(x - xBase) < 1.0 && y < 74) continue;

          const isOuterStripe = !isMedial && Math.abs(dz) <= 1.8;
          const isInnerPatch = isMedial && y >= 50 && y <= 82 && Math.abs(dx) >= rxUseIn * 0.42;
          const isKneeSeam = y === 45 || y === 46;

          let col = shadeBlock(dz < -2 ? c.indigoLo : c.indigo, x, y, z);
          let mat = 'fabric';
          if (isKneeSeam) {
            col = shadeBlock(c.vermilionLo, x, y, z);
            mat = 'silk';
          } else if (isOuterStripe) {
            const diamond = ((Math.abs(Math.round(dz)) + Math.abs((y % 6) - 3)) === 2);
            if (diamond) {
              col = shadeBlock(c.brass, x, y, z, 1.12, 0.84);
              mat = 'brass';
            } else {
              col = shadeBlock(c.vermilion, x, y, z);
              mat = 'silk';
            }
          } else if (isInnerPatch) {
            col = shadeBlock(c.patch, x, y, z, 1.08, 0.82);
            mat = 'fabric';
          } else if ((Math.abs(x) & 3) === 0 && dz > 1) {
            col = c.indigoHi;
          }
          addVox(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  // 3. Left & Right Shins (y = 20..44) tucked into embroidered riding boot cuffs
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'shin.L' : 'shin.R';
    const region = side < 0 ? 'shin_left' : 'shin_right';

    for (let y = 20; y <= 44; y += 1) {
      const t = (y - 20) / 24; // 0 = lower calf cuff, 1 = knee
      const legCx = side < 0 ? lerpNum(-12.2, -11.5, t) : lerpNum(11.2, 10.5, t);
      const legCz = lerpNum(-3.8, 0.8, t);
      const calfBulge = (y >= 26 && y <= 38) ? 1.4 : 0.4;
      const rxIn = lerpNum(6.0, 6.6, t) + calfBulge;
      const rzIn = lerpNum(6.2, 7.0, t) + calfBulge;
      const rxOut = rxIn + 1.8;
      const rzOut = rzIn + 1.8;

      for (let z = Math.floor(legCz - rzOut - 1); z <= Math.ceil(legCz + rzOut + 1); z += 1) {
        for (let x = Math.floor(legCx - rxOut - 1); x <= Math.ceil(legCx + rxOut + 1); x += 1) {
          const dx = x - legCx;
          const dz = z - legCz;
          const dOut = Math.abs(dx / rxOut) ** 4 + Math.abs(dz / rzOut) ** 4;
          if (dOut > 1.0) continue;
          const dIn = Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rzIn) ** 4;
          if (dIn < 1.0) continue;

          const isOuterStripe = side * dx > 0 && Math.abs(dz) <= 1.6;
          const isCuff = y <= 24;
          const isFurLip = y === 25;

          let col = shadeBlock(c.indigo, x, y, z);
          let mat = 'fabric';
          if (isFurLip) {
            col = shadeBlock(c.fur, x, y, z, 1.06, 0.88);
            mat = 'fur';
          } else if (isCuff) {
            const stud = !isOuterStripe && (y === 22) && side * dx > 2.5 && Math.abs(dz) <= 1.0;
            col = stud ? c.brass : shadeBlock(c.vermilion, x, y, z);
            mat = stud ? 'brass' : 'silk';
          } else if (isOuterStripe) {
            const chevron = (y + Math.abs(Math.round(dz))) % 4 === 0;
            col = chevron ? c.brass : shadeBlock(c.vermilionLo, x, y, z);
            mat = chevron ? 'brass' : 'silk';
          } else if (y < 29) {
            col = shadeBlock(c.indigoDeep, x, y, z);
          }
          addVox(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  const wearableParts = Object.entries(byBone)
    .filter(([, voxels]) => voxels.length > 0)
    .map(([bone, voxels]) => ({ bone, voxels }));

  return {
    wearable: {
      id: PANTS_ID,
      name: PANTS_LABEL,
      voxelSizeMeters: UNIT,
      hostSlot: 'lower_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_bottom',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts,
    },
    pal,
  };
}

function buildGridFromWearable(wearable, lodLevel = 0) {
  const all = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) all.push(v);
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of all) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const pad = 2;
  const g = new VoxelCraftGrid(
    maxX - minX + 1 + pad * 2,
    maxY - minY + 1 + pad * 2,
    maxZ - minZ + 1 + pad * 2,
    { voxelSizeMeters: UNIT, materialKeys: MAT_LIST },
  );
  const matIdx = {};
  MAT_LIST.forEach((m, i) => { matIdx[m] = i + 1; });

  for (const v of all) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const gx = v.x - minX + pad;
    const gy = v.y - minY + pad;
    const gz = v.z - minZ + pad;
    g.set(gx, gy, gz, v.color >>> 0, matIdx[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = generateWearable(o);
  if (o.mode === 'wearable') {
    return wearable;
  }
  const lod = o.lodLevel ?? o.lod ?? 0;
  const g = buildGridFromWearable(wearable, lod >= 1 ? 1 : 0);
  const handle = buildCraftAssetHandle(PANTS_ID, g, {
    lodLevel: lod >= 1 ? 1 : 0,
    id: PANTS_ID,
    entryId: PANTS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
