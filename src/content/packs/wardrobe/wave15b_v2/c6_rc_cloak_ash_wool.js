/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_cloak_ash_wool.js
 * Wave-27D Hero Wearable v3 Cape (G-OPT13, L4): Ash Wool Cloak.
 * Weathered charcoal-ash wool travel cloak with wolf-ash fur collar trim, folded rear hood,
 * forged iron ring-pin front clasp, deep pleated wool drape, and stepped weathered hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ASH_ID = 'c6_rc_cloak_ash_wool';
const U = 0.01;
const ASH_MATS = Object.freeze(['fabric', 'fur', 'iron']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ASH_ID,
  entryId: ASH_ID,
  label: 'Ash Wool Cloak',
  labelZh: '灰烬厚呢兜帽斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  occludesBodyRegions: Object.freeze([]),
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.03 }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function ashPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ash = normalizeHexNumber(dp.primary, 0x585e66);
  const sand = normalizeHexNumber(dp.secondary, 0xb5a689);
  const iron = normalizeHexNumber(dp.metal, 0x6f757c);
  return {
    primary: hexNumberToString(ash),
    secondary: hexNumberToString(sand),
    accent: hexNumberToString(sand),
    metal: hexNumberToString(iron),
    sw: {
      ashLight: 0x6c737d,
      ashBase: ash,
      ashMid: 0x454a52,
      ashDark: 0x353940,
      sandTrim: sand,
      sandWarm: 0x998a70,
      sandDark: 0x7d7059,
      furLight: 0x87837c,
      furMid: 0x6b6862,
      furDark: 0x4d4b46,
      ironBright: 0x8c939c,
      ironMid: iron,
      ironDark: 0x474b52,
    },
  };
}

function forgeAshCloak(sw) {
  const cloud = new Map();
  const add = (x, y, z, color, material, region, cloth = false) => {
    const px = Math.round(x);
    const py = Math.round(y);
    const pz = Math.round(z);
    if (py < 128 && pz > -6) return;
    if (cloth && pz > -14) return;
    const node = { x: px, y: py, z: pz, color, material, bone: 'chest', region };
    if (cloth) node.cloth = true;
    cloud.set(`${px},${py},${pz}`, node);
  };

  const woolBlock = (x, y) => {
    const q = Math.abs(Math.floor(x / 3) * 13 + Math.floor(y / 3) * 29) % 4;
    return [sw.ashLight, sw.ashBase, sw.ashMid, sw.ashDark][q];
  };

  const furTone = (x, y, z) => {
    const q = Math.abs(x * 7 + y * 11 + z * 5) % 3;
    return [sw.furLight, sw.furMid, sw.furDark][q];
  };

  // Thick folded traveler's hood bunched behind upper back (y=146..158, z=-14..-21)
  for (let y = 146; y <= 158; y += 1) {
    const k = (y - 146) / 12;
    const span = Math.round(12 - Math.abs(k - 0.45) * 4.5);
    const zBack = -14 - Math.round(Math.sin(k * Math.PI) * 6.5);
    for (let x = -span; x <= span; x += 1) {
      const zFold = zBack + Math.round((x / Math.max(1, span)) ** 2 * 2.5);
      const cuff = y >= 156 || Math.abs(x) >= span - 1;
      for (let z = -14; z >= zFold; z -= 1) {
        add(x, y, z, cuff ? sw.sandTrim : woolBlock(x, y), 'fabric', 'BACK', false);
      }
    }
  }

  // Rugged wolf-ash fur collar draped over shoulders (y=150..152)
  for (const s of [-1, 1]) {
    for (let z = -15; z <= 11; z += 1) {
      const f = (z + 15) / 26;
      const limit = Math.round(15.5 - f * 4.5);
      for (let ax = 7; ax <= limit; ax += 1) {
        const x = s * ax;
        const thick = (ax >= 9 && ax <= limit - 1 && z <= 6) ? 1 : 0;
        for (let dy = 0; dy <= thick; dy += 1) {
          add(x, 150 + dy, z, furTone(x, 150 + dy, z), 'fur', 'CHEST', false);
        }
      }
    }
  }

  // Front wool mantle & diagonal iron ring-pin clasp (y=138..150, z=11..12)
  for (let y = 138; y <= 150; y += 1) {
    const half = y >= 146 ? 12 : 10;
    for (let x = -half; x <= half; x += 1) {
      if (y >= 147 && Math.abs(x) <= 5) continue;
      if (y <= 140 && Math.abs(x) <= 3) continue;
      const isFur = y >= 146;
      const col = isFur ? furTone(x, y, 11) : woolBlock(x, y);
      add(x, y, 11, col, isFur ? 'fur' : 'fabric', 'CHEST', false);
    }
  }
  // Diagonal forged iron ring-pin across collarbone
  for (let x = -6; x <= 6; x += 1) {
    const y = Math.round(143 + x * 0.16);
    const isRing = Math.abs(x - 2) <= 2;
    const isCenterPin = x === 2;
    add(x, y, 12, isCenterPin ? sw.ironBright : (isRing ? sw.ironMid : sw.ironDark), 'iron', 'CHEST', false);
    if (isRing) {
      add(x, y + 1, 12, sw.ironMid, 'iron', 'CHEST', false);
      add(x, y - 1, 12, sw.ironDark, 'iron', 'CHEST', false);
    }
  }

  // Deep pleated A-line ash wool rear drape with weathered stepped hem (y=60..145, z <= -14)
  for (let y = 60; y <= 145; y += 1) {
    const f = (145 - y) / 85;
    const hw = Math.round(16 + f * 9.5);
    const flare = y < 94 ? Math.round((94 - y) * 0.22) : 0;
    const zIn = -14 - Math.round(f * 2.0) - flare;
    for (let x = -hw; x <= hw; x += 1) {
      // Weathered stepped lower hem edge
      const jag = Math.round(Math.abs(Math.sin(x * 0.72)) * 4.5 + Math.abs(Math.cos(x * 0.35)) * 2.5);
      if (y < 60 + jag) continue;

      const pleat = Math.round((Math.sin(x * 0.85) * 0.5 + 0.5) * (1.2 + f * 1.6));
      const zOut = zIn - 1 - pleat;
      const isTrimHem = y <= 63 + jag;
      const isSideBorder = Math.abs(x) >= hw - 1;
      const isWeftBand = y === 120 || y === 121 || y === 84;
      const isCloth = y <= 142;

      for (let z = zIn; z >= zOut; z -= 1) {
        let col = woolBlock(x, y);
        if (isTrimHem) {
          col = (y <= 61 + jag) ? sw.sandDark : (pleat > 1 ? sw.sandTrim : sw.sandWarm);
        } else if (isSideBorder) {
          col = sw.sandWarm;
        } else if (isWeftBand && z === zOut) {
          col = Math.abs(x) % 2 === 0 ? sw.sandTrim : sw.ashDark;
        } else if (z > zOut) {
          col = sw.ashDark;
        }
        add(x, y, z, col, 'fabric', 'BACK', isCloth);
      }
    }
  }

  return [...cloud.values()];
}

function toGrid(voxels) {
  let minX = 1e6; let minY = 1e6; let minZ = 1e6;
  let maxX = -1e6; let maxY = -1e6; let maxZ = -1e6;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: U, materialKeys: ASH_MATS },
  );
  for (const v of voxels) {
    const k = ASH_MATS.indexOf(v.material) + 1;
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, k > 0 ? k : 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = ashPalette(o);
  const vox = forgeAshCloak(pal.sw);
  const wearable = {
    id: ASH_ID,
    name: ASH_ID,
    voxelSizeMeters: U,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.03 },
    wearableParts: [{ bone: 'chest', voxels: vox }],
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = toGrid(vox);
  const handle = buildCraftAssetHandle(ASH_ID, grid, {
    lodLevel,
    id: ASH_ID,
    entryId: ASH_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? ASH_MATS.length },
    wearable,
    grid,
    materialKeys: ASH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
