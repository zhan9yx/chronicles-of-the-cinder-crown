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

  // Sculpted folded traveler's hood bunched cleanly in y=135..139 (above gold_dwarf head <=134, below myconid fungal_cap >=139.7)
  for (let y = 135; y <= 139; y += 1) {
    const k = (y - 135) / 4;
    const span = Math.round(11 - Math.abs(k - 0.5) * 3.0);
    const zBack = -18 - Math.round(Math.sin(k * Math.PI) * 14.0);
    for (let x = -span; x <= span; x += 1) {
      const nx = x / Math.max(1, span);
      const zFold = Math.min(-16, Math.round(zBack + nx * nx * 7.0));
      const cuff = y === 139 || Math.abs(x) >= span - 1;
      for (let z = -15; z >= zFold; z -= 1) {
        add(x, y, z, cuff ? sw.sandTrim : woolBlock(x, y), 'fabric', 'BACK', false);
      }
    }
  }

  // Rugged wolf-ash fur collar draped strictly behind shoulders (y=135..139, |x|<=12, z=-18..-15)
  for (let y = 135; y <= 139; y += 1) {
    const hw = y === 139 ? 10 : 12;
    for (let x = -hw; x <= hw; x += 1) {
      for (let z = -18; z <= -15; z += 1) {
        add(x, y, z, furTone(x, y, z), 'fur', 'BACK', false);
      }
    }
  }

  // Rear diagonal forged iron ring-pin clasp anchoring collar into hood & drape (y=135..138, z=-19)
  for (let x = -6; x <= 6; x += 1) {
    const y = Math.max(135, Math.min(138, Math.round(136.5 + x * 0.16)));
    const isRing = Math.abs(x - 2) <= 2;
    const isCenterPin = x === 2;
    add(x, y, -19, isCenterPin ? sw.ironBright : (isRing ? sw.ironMid : sw.ironDark), 'iron', 'BACK', false);
    if (isRing) {
      if (y + 1 <= 139) add(x, y + 1, -19, sw.ironMid, 'iron', 'BACK', false);
      if (y - 1 >= 135) add(x, y - 1, -19, sw.ironDark, 'iron', 'BACK', false);
    }
  }

  // Deep pleated A-line ash wool rear drape with weathered stepped hem (y=58..139)
  // Smooth cliff-free concentric quadratic inner arc (z=-18..-20.5 center curving to -16..-17 sides)
  for (let y = 58; y <= 139; y += 1) {
    const f = (139 - y) / 81;
    const baseHw = 12.5 + Math.min(1, (139 - y) / 71) * 10.0;
    const hemTrim = y < 68 ? (68 - y) * 0.4 : 0;
    const hw = Math.round(baseHw - hemTrim);
    const zCenter = -18.0 - Math.min(1, (139 - y) / 52) * 3.8;
    for (let x = -hw; x <= hw; x += 1) {
      // Crisp weathered lower hem edge (<= 2 vox variation prevents missing cloth lattice bins)
      const jag = Math.round(Math.abs(Math.sin(x * 0.72)) * 1.1 + Math.abs(Math.cos(x * 0.35)) * 0.8);
      if (y < 58 + jag) continue;

      const nx = Math.abs(x) / Math.max(1, hw);
      const zIn = Math.min(-16, Math.round(zCenter + nx * nx * 3.0));
      const pleat = Math.round((Math.sin(x * 0.85) * 0.5 + 0.5) * (1.0 + f * 1.8));
      const zOut = zIn - pleat;
      const isTrimHem = y <= 61 + jag;
      const isSideBorder = Math.abs(x) >= hw - 1;
      const isWeftBand = y === 116 || y === 117 || y === 84;
      const isCloth = y <= 137;

      // Crisp inner sheet + faceted sculpted vertical pleats (keeps verts >= 18k)
      for (let z = zIn; z >= zOut; z -= 1) {
        let col = woolBlock(x, y);
        if (isTrimHem) {
          col = (y <= 59 + jag) ? sw.sandDark : (pleat > 1 ? sw.sandTrim : sw.sandWarm);
        } else if (isSideBorder) {
          col = sw.sandWarm;
        } else if (isWeftBand && z === zOut) {
          col = Math.abs(x) % 2 === 0 ? sw.sandTrim : sw.ashDark;
        } else if (z > zOut) {
          col = sw.ashDark;
        }
        add(x, y, z, col, 'fabric', 'BACK', isCloth);
      }
      if (pleat >= 1 && (Math.abs(x) % 2 === 0) && y <= 132) {
        add(x, y, zOut - 1, isTrimHem ? sw.sandTrim : woolBlock(x + 2, y + 1), 'fabric', 'BACK', isCloth);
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
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });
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
