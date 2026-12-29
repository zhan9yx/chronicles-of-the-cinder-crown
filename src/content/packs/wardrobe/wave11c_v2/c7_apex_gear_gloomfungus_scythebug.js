/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_apex_gear_gloomfungus_scythebug.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Gloomfungus Scythebug Leggings.
 * Segmented bioluminescent carapace greave-leggings with outer scythe-plates and spore veins.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString, scaleLinearHex } from '../../../../avatar/HumanoidBodyCage.js';

const GFS_ID = 'c7_apex_gear_gloomfungus_scythebug';
const VOX_SIZE = 0.01;
const GFS_MATS = Object.freeze(['scale', 'emissive_rune', 'fabric', 'iron']);
const GFS_KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const SCYTHE_V7_META = Object.freeze({
  splitSkirt: false,
  chitinFlarePreserve: 0.90,
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GFS_ID,
  entryId: GFS_ID,
  label: 'Gloomfungus Scythebug Leggings',
  labelZh: '幽蕈镰甲猎装下裳',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: GFS_KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  v7Meta: SCYTHE_V7_META,
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveScythePalette(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const shellBase = normalizeHexNumber(src.primary, 0x2a4037);
  const sporeBase = normalizeHexNumber(src.accent, 0x7ef2a6);
  const underBase = normalizeHexNumber(src.secondary, 0x231f2b);
  const ironBase = normalizeHexNumber(src.metal, 0x5c6d68);
  return {
    dyePalette: {
      primary: hexNumberToString(shellBase),
      secondary: hexNumberToString(underBase),
      accent: hexNumberToString(sporeBase),
      metal: hexNumberToString(ironBase),
    },
    shades: {
      shell: [
        scaleLinearHex(shellBase, 0.72),
        shellBase,
        scaleLinearHex(shellBase, 1.24),
        scaleLinearHex(shellBase, 1.48),
      ],
      spore: [
        scaleLinearHex(sporeBase, 0.68),
        sporeBase,
        scaleLinearHex(sporeBase, 1.18),
      ],
      under: [
        scaleLinearHex(underBase, 0.78),
        underBase,
        scaleLinearHex(underBase, 1.28),
      ],
      iron: [
        scaleLinearHex(ironBase, 0.76),
        ironBase,
        scaleLinearHex(ironBase, 1.26),
      ],
    },
  };
}

function quantShade(arr, x, y, z) {
  const h = ((x >> 1) * 7 + (y >> 1) * 13 + (z >> 1) * 5) & 0x7fffffff;
  return arr[h % arr.length];
}

function generateScythebugVoxels(shades) {
  const map = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (bone.startsWith('thigh.') && iy >= 88 && iz >= 9 && Math.abs(ix) <= 3) return;
    const key = `${ix},${iy},${iz}`;
    map.set(key, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Pelvis carapace girdle (y=89..98)
  for (let y = 89; y <= 98; y++) {
    const beltBand = y >= 94;
    const swingFlare = y <= 93 ? ((94 - y) / 5) * 3.0 : 0;
    const rxIn = beltBand ? 18.8 : 19.2 + (94 - y) * 0.1;
    const rzIn = (beltBand ? 11.6 : 12.0) + swingFlare;
    const thick = beltBand ? 2.4 : 2.2;
    for (let z = -19; z <= 18; z++) {
      for (let x = -24; x <= 23; x++) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        const dOut = Math.hypot(dx / (rxIn + thick), dz / (rzIn + thick));
        if (dIn < 1.0 || dOut > 1.0) continue;

        const isFrontClasp = y >= 93 && y <= 97 && dz > 10.5 && Math.abs(dx) <= 3.0;
        const isVein = y === 91 && Math.abs(dx) >= 12 && Math.abs(dz) < 6;
        const isRidge = y === 95 || y === 89;
        let mat = 'scale';
        let col = quantShade(shades.shell, x, y, z);
        if (isFrontClasp) {
          mat = 'iron';
          col = quantShade(shades.iron, x, y, z);
        } else if (isVein) {
          mat = 'emissive_rune';
          col = quantShade(shades.spore, x, y, z);
        } else if (beltBand && !isRidge) {
          mat = 'fabric';
          col = quantShade(shades.under, x, y, z);
        }
        put(x, y, z, col, mat, 'pelvis', 'PELVIS');
      }
    }
  }

  // Articulated scythebug chitin wing-plates flaring laterally on hips (pelvis y=89..92, upper thigh y=74..88)
  // Clean serrated taper clears knee/thigh articulation with zero self-overlap
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'thigh.L' : 'thigh.R';
    const region = side < 0 ? 'THIGH_L' : 'THIGH_R';
    for (let y = 74; y <= 92; y++) {
      const t = (92 - y) / 18;
      const flare = Math.sin(t * Math.PI * 0.78) * 2.8;
      const wingX = side < 0 ? Math.round(-20.4 - flare) : Math.round(19.4 + flare);
      const zHalf = Math.max(1, Math.round(6.2 * (1 - t * 0.68)));
      for (let dz = -zHalf; dz <= zHalf; dz++) {
        const z = -1 + dz;
        const isEdge = Math.abs(dz) === zHalf || y === 74;
        const isRidge = Math.abs(dz) <= 1 && y >= 78 && y <= 88;
        const mat = isEdge ? 'emissive_rune' : (isRidge ? 'iron' : 'scale');
        const col = isEdge
          ? quantShade(shades.spore, wingX, y, z)
          : (isRidge ? quantShade(shades.iron, wingX, y, z) : quantShade(shades.shell, wingX, y, z));
        for (let tx = 0; tx < 2; tx++) {
          const px = wingX + (side < 0 ? -tx : tx);
          put(px, y, z, col, mat, y >= 89 ? 'pelvis' : bone, y >= 89 ? 'PELVIS' : region);
        }
      }
    }
  }

  // Split thigh leggings (y=45..88) with segmented chitin-style carapace ribs
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const bone = isLeft ? 'thigh.L' : 'thigh.R';
    const region = isLeft ? 'THIGH_L' : 'THIGH_R';
    for (let y = 45; y <= 88; y++) {
      const frac = (y - 45) / 43;
      const cx = isLeft ? (-11.4 + frac * 2.4) : (10.4 - frac * 2.4);
      const cz = 0.8 - frac * 1.6;
      const rib = (y % 8 < 3) ? 1.0 : 0;
      const rxIn = 7.6 + frac * 2.8;
      const rzIn = 8.6 + frac * 3.0;
      const thick = 2.0 + rib * 0.7;

      for (let z = -17; z <= 16; z++) {
        for (let x = isLeft ? -26 : 0; x <= (isLeft ? -1 : 25); x++) {
          const dx = x - cx;
          const dz = z - cz;
          const dIn = Math.hypot(dx / rxIn, dz / rzIn);
          const dOut = Math.hypot(dx / (rxIn + thick), dz / (rzIn + thick));
          if (dIn < 1.0 || dOut > 1.0) continue;

          // Keep clean inner gap between legs and around pelvis crotch notch
          if (y < 88 && isLeft && x > -1) continue;
          if (y < 88 && !isLeft && x < 0) continue;
          if (y >= 84 && x >= -4 && x <= 3 && z >= -10 && z <= 8) continue;

          const outerSide = isLeft ? dx < -4.5 : dx > 4.5;
          const isSporeSeam = rib > 0 && outerSide && Math.abs(dz) < 3.0 && y < 86;
          const isKneeRim = y >= 45 && y <= 49 && dz > 3.5;

          let mat = 'fabric';
          let col = quantShade(shades.under, x, y, z);
          if (isSporeSeam) {
            mat = 'emissive_rune';
            col = quantShade(shades.spore, x, y, z);
          } else if (isKneeRim) {
            mat = 'iron';
            col = quantShade(shades.iron, x, y, z);
          } else if (rib > 0 || outerSide) {
            mat = 'scale';
            col = quantShade(shades.shell, x, y, z);
          }
          put(x, y, z, col, mat, bone, region);
        }
      }
    }
  }

  // Calf greave-leggings (y=16..44) matching HeroBody calf curve
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const bone = isLeft ? 'shin.L' : 'shin.R';
    const region = isLeft ? 'SHIN_L' : 'SHIN_R';
    for (let y = 16; y <= 45; y++) {
      const cx = isLeft ? -12.0 : 11.0;
      const cz = y <= 28 ? -3.8 : (-3.8 + ((y - 28) / 17) * 4.6);
      const rxIn = y <= 22 ? 5.6 : (y <= 36 ? 7.0 : 7.4);
      const rzIn = y <= 22 ? 5.8 : (y <= 36 ? 7.4 : 8.2);
      const plate = (y >= 26 && y <= 40) ? 0.9 : 0;
      const thick = 2.0 + plate * 0.6;
      for (let z = -16; z <= 14; z++) {
        for (let x = isLeft ? -24 : 2; x <= (isLeft ? -3 : 23); x++) {
          const dx = x - cx;
          const dz = z - cz;
          const dIn = Math.hypot(dx / rxIn, dz / rzIn);
          const dOut = Math.hypot(dx / (rxIn + thick), dz / (rzIn + thick));
          if (dIn < 1.0 || dOut > 1.0) continue;

          const isAnkleBand = y <= 19;
          const isFrontShin = dz > 2.5 && y >= 22 && y <= 44;
          const isGlowLine = isFrontShin && Math.abs(dx) <= 1.2 && (y % 6 < 2);
          let mat = 'fabric';
          let col = quantShade(shades.under, x, y, z);
          if (isGlowLine) {
            mat = 'emissive_rune';
            col = quantShade(shades.spore, x, y, z);
          } else if (isAnkleBand) {
            mat = 'iron';
            col = quantShade(shades.iron, x, y, z);
          } else if (isFrontShin || y % 7 < 3) {
            mat = 'scale';
            col = quantShade(shades.shell, x, y, z);
          }
          put(x, y, z, col, mat, bone, region);
        }
      }
      // Sculpted lateral lower-shin chitin scythe fin (y=26..40, strictly below knee hinge y=44..45)
      if (y >= 26 && y <= 40) {
        const ft = (40 - y) / 14;
        const finOut = Math.round(1.5 + Math.sin(ft * Math.PI) * 1.8);
        const finBaseX = isLeft ? Math.round(cx - (rxIn + thick)) : Math.round(cx + (rxIn + thick));
        const finZ = Math.round(cz - 1);
        for (let k = 0; k <= finOut; k += 1) {
          const fx = finBaseX + (isLeft ? -k : k);
          const isTip = k === finOut;
          put(fx, y, finZ, isTip ? shades.spore[1] : shades.shell[2], isTip ? 'emissive_rune' : 'scale', bone, region);
          if (k < finOut) {
            put(fx, y, finZ + 1, shades.shell[1], 'scale', bone, region);
          }
        }
      }
    }
  }

  return [...map.values()];
}

function packWearable(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const order = ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'];
  const wearableParts = [];
  for (const bone of order) {
    const list = buckets.get(bone);
    if (list && list.length > 0) {
      wearableParts.push({ bone, voxels: list });
    }
  }
  return {
    id: GFS_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    v7Meta: SCYTHE_V7_META,
    wearableParts,
  };
}

function buildGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const dimX = (maxX - minX) + 5;
  const dimY = (maxY - minY) + 5;
  const dimZ = (maxZ - minZ) + 5;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: VOX_SIZE, materialKeys: GFS_MATS });
  const matIndex = { scale: 1, emissive_rune: 2, fabric: 3, iron: 4 };
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, matIndex[v.material] || 1);
  }
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { dyePalette, shades } = resolveScythePalette(opts);
  const voxels = generateScythebugVoxels(shades);
  const wearable = packWearable(voxels);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lodLevel = Number.isFinite(opts.lodLevel) ? opts.lodLevel : (opts.lod === 1 ? 1 : 0);
  const grid = buildGridFromVoxels(voxels, lodLevel);
  const handle = buildCraftAssetHandle(GFS_ID, grid, {
    lodLevel,
    id: GFS_ID,
    entryId: GFS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.024,
    clearanceM: 0.024,
    optTier: 'G-OPT1',
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: GFS_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
