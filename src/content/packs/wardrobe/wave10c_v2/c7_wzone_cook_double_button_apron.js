/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_cook_double_button_apron.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Cook Double-Button Apron.
 * Striped tavern cook apron with folded collar bib, ceramic-brass double button rows,
 * pleated flared lower skirt split cleanly onto thighs, twin curved patch pockets,
 * rear waist bow tie, and draped right-hip dish towel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c7_wzone_cook_double_button_apron';
const VOXEL_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'brass', 'glaze']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Cook Double-Button Apron',
  labelZh: '厨师双排扣腰裙',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOXEL_M,
  materialId: 'fabric',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze(['pelvis']),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixShade(hex, mul) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * mul)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * mul)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * mul)));
  return (r << 16) | (g << 8) | b;
}

function blockShadeFactor(x, y, z, band) {
  const h = (((x >> 1) * 73 + (y >> 1) * 151 + (z >> 1) * 283) & 7);
  return 0.90 + (h / 7) * band;
}

function resolvePalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(dp.primary, 0xe8e2d5);
  const navy = normalizeHexNumber(dp.secondary, 0x3b5870);
  const brass = normalizeHexNumber(dp.metal, 0xd4a442);
  const ivory = normalizeHexNumber(dp.accent, 0xf6f0de);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(navy),
    accent: hexNumberToString(ivory),
    metal: hexNumberToString(brass),
    raw: { linen, navy, brass, ivory },
  };
}

function assignCookBone(x, y) {
  if (y >= 99) return { bone: 'spine', region: 'ABDOMEN' };
  if (y >= 86) return { bone: 'pelvis', region: 'PELVIS' };
  if (x <= -1) return { bone: 'thigh.L', region: 'THIGH_L' };
  return { bone: 'thigh.R', region: 'THIGH_R' };
}

function generateCookApronVoxels(pal) {
  const cells = new Map();
  const put = (x, y, z, color, material, boneOverride = null, regionOverride = null) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const auto = assignCookBone(ix, iy);
    const bone = boneOverride || auto.bone;
    const region = regionOverride || auto.region;
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  const { linen, navy, brass, ivory } = pal.raw;
  const cx = -0.5;
  const cz = -1.0;

  // 1. Folded waist sash hoop (y=88..98, pelvis) clearing pelvis x=[-17,16], z=[-10,8]
  for (let y = 89; y <= 98; y += 1) {
    const isBorder = y === 89 || y === 90 || y === 98;
    const shadeY = y <= 91 ? 0.90 : y >= 97 ? 1.06 : 1.0;
    for (let x = -21; x <= 20; x += 1) {
      for (let z = -14; z <= 12; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const inner = (dx / 19.0) ** 2 + (dz / 12.2) ** 2;
        const outer = (dx / 21.0) ** 2 + (dz / 14.0) ** 2;
        if (inner < 1.0 || outer > 1.0) continue;
        if (y === 89 && x === 14 && z === 7) continue;
        const base = isBorder ? navy : linen;
        const mul = shadeY * blockShadeFactor(x, y, z, isBorder ? 0.14 : 0.12);
        put(x, y, z, mixShade(base, mul), 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }

  // 2. Rear sash tie knot and two short trailing bow tails (z=-14..-12)
  for (let y = 90; y <= 95; y += 1) {
    for (let x = -3; x <= 2; x += 1) {
      for (let z = -14; z <= -12; z += 1) {
        const knot = Math.abs(x + 0.5) <= 2.2 && y >= 91 && y <= 94;
        const base = knot ? navy : linen;
        put(x, y, z, mixShade(base, blockShadeFactor(x, y, z, 0.14)), 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i += 1) {
      const y = 91 - i;
      const x = Math.round(cx + side * (2.5 + i * 0.65));
      const z = -13 - (i > 4 ? 1 : 0);
      const col = i >= 6 ? navy : linen;
      put(x, y, z, mixShade(col, blockShadeFactor(x, y, z, 0.12)), 'fabric', 'pelvis', 'PELVIS');
      put(x + side, y, z, mixShade(col, blockShadeFactor(x + side, y, z, 0.12)), 'fabric', 'pelvis', 'PELVIS');
      if (y === 86) {
        // Connect down to lower bow tail kept on pelvis outside thigh z=-9
        put(x, y, -12, mixShade(linen, 0.94), 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }

  // 3. Rising folded chef bib (y=99..114, spine) curved in front of abdomen z=8
  for (let y = 99; y <= 114; y += 1) {
    const t = (y - 99) / 15;
    const hw = 10.5 - t * 2.1;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
      const dx = x - cx;
      const zSurf = Math.round(10.0 - (dx * dx) / 48 + t * 0.8);
      const isTrim = y >= 112 || Math.abs(Math.abs(dx) - hw) < 1.3;
      const isCollarFlip = y >= 111 && y <= 113 && Math.abs(dx) <= hw - 0.5;
      for (let k = 0; k < 2; k += 1) {
        const z = zSurf + k;
        const base = isTrim ? navy : linen;
        put(x, y, z, mixShade(base, blockShadeFactor(x, y, z, 0.14)), 'fabric', 'spine', 'ABDOMEN');
      }
      if (isCollarFlip) {
        const flipCol = y === 111 ? navy : ivory;
        put(x, y, zSurf + 2, mixShade(flipCol, blockShadeFactor(x, y, zSurf + 2, 0.10)), y === 111 ? 'fabric' : 'glaze', 'spine', 'ABDOMEN');
      }
    }
  }
  // Ensure solid bridge from waist band (y=98) to bib (y=99)
  for (let x = -11; x <= 10; x += 1) {
    put(x, 98, 10, mixShade(navy, 0.96), 'fabric', 'pelvis', 'PELVIS');
    put(x, 99, 10, mixShade(linen, 1.02), 'fabric', 'spine', 'ABDOMEN');
  }

  // 4. Sculpted double-row ivory glaze and brass buttons (3 rows x 2 columns)
  for (const by of [94, 101, 107]) {
    const t = by > 98 ? (by - 99) / 15 : 0;
    for (const sideX of [-4, 3]) {
      const dx = sideX - cx;
      const zBase = by > 98
        ? Math.round(10.0 - (dx * dx) / 48 + t * 0.8) + 2
        : 12;
      const bone = by >= 99 ? 'spine' : 'pelvis';
      const region = by >= 99 ? 'ABDOMEN' : 'PELVIS';
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dxx = -1; dxx <= 1; dxx += 1) {
          if (Math.abs(dy) + Math.abs(dxx) > 1) continue;
          const center = dy === 0 && dxx === 0;
          put(
            sideX + dxx,
            by + dy,
            zBase,
            mixShade(center ? brass : ivory, blockShadeFactor(sideX + dxx, by + dy, zBase, 0.12)),
            center ? 'brass' : 'glaze',
            bone,
            region,
          );
        }
      }
      put(sideX, by, zBase + 1, mixShade(brass, 1.08), 'brass', bone, region);
    }
  }

  // 5. Flared striped pleated apron skirt (y=58..88): y>=86 on pelvis, y<=85 split onto thighs
  for (let y = 58; y <= 88; y += 1) {
    const drop = (88 - y) / 30;
    const hw = 14.5 + drop * 3.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
      const dx = x - cx;
      const pleat = Math.round(Math.sin(dx * 0.58) * 0.65 * drop);
      const zFront = Math.round(10.4 - (dx * dx) / 72 + pleat);
      const zClamped = Math.max(10, zFront);
      const isScallop = y === 58 && Math.abs(Math.round(dx)) % 3 === 0;
      if (isScallop) continue;
      const isStripe = Math.abs(Math.round(dx)) % 5 === 0 || y <= 60;
      const isSideHem = Math.abs(Math.abs(dx) - hw) < 1.1;
      for (let thick = 0; thick < 2; thick += 1) {
        const z = zClamped + thick;
        const base = (isStripe || isSideHem) ? navy : linen;
        const mul = (y <= 62 ? 0.90 : 1.0) * blockShadeFactor(x, y, z, 0.14);
        put(x, y, z, mixShade(base, mul), 'fabric');
      }
    }
  }

  // 6. Twin curved lower front patch pockets (y=68..79) with navy welting rim
  for (const sgn of [-1, 1]) {
    for (let y = 68; y <= 79; y += 1) {
      const trimEdge = y === 68 ? 1 : 0;
      for (let a = 3 + trimEdge; a <= 9 - trimEdge; a += 1) {
        const x = sgn < 0 ? -a - 1 : a;
        const dx = x - cx;
        const drop = (88 - y) / 30;
        const z = Math.max(9, Math.round(10.4 - (dx * dx) / 72 + Math.round(Math.sin(dx * 0.58) * 0.65 * drop))) + 2;
        const isWelt = y === 79 || y === 78;
        put(x, y, z, mixShade(isWelt ? navy : linen, blockShadeFactor(x, y, z, 0.14)), 'fabric');
        if (isWelt) {
          put(x, y, z + 1, mixShade(brass, 0.98), 'brass');
        }
      }
    }
  }

  // 7. Draped dish towel hanging cleanly over right hip (x=19..22, y=75..96, pelvis)
  for (let y = 75; y <= 96; y += 1) {
    const sway = (96 - y) * 0.06;
    for (let z = -3; z <= 3; z += 1) {
      const tx = Math.round(19.5 + sway + (Math.abs(z) <= 1 ? 1 : 0));
      const isBand = y <= 77 || y >= 94 || Math.abs(z) === 3;
      const base = isBand ? navy : ivory;
      put(tx, y, z, mixShade(base, blockShadeFactor(tx, y, z, 0.12)), isBand ? 'fabric' : 'glaze', 'pelvis', 'PELVIS');
      if (y >= 92 && z >= -2 && z <= 2) {
        put(tx - 1, y, z, mixShade(linen, 0.95), 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }

  return [...cells.values()];
}

function packWearable(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearableParts = [...buckets.entries()].map(([bone, list]) => ({ bone, voxels: list }));
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function buildGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  if (lodLevel >= 1) {
    const w = Math.max(1, Math.ceil((maxX - minX + 1) / 2));
    const h = Math.max(1, Math.ceil((maxY - minY + 1) / 2));
    const d = Math.max(1, Math.ceil((maxZ - minZ + 1) / 2));
    const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VOXEL_M * 2, materialKeys: [...MAT_LIST] });
    for (const v of voxels) {
      const gx = (v.x - minX) >> 1;
      const gy = (v.y - minY) >> 1;
      const gz = (v.z - minZ) >> 1;
      const matIdx = MAT_LIST.indexOf(v.material) + 1;
      grid.set(gx, gy, gz, v.color, matIdx);
    }
    return grid;
  }
  const w = Math.max(1, maxX - minX + 1);
  const h = Math.max(1, maxY - minY + 1);
  const d = Math.max(1, maxZ - minZ + 1);
  const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VOXEL_M, materialKeys: [...MAT_LIST] });
  for (const v of voxels) {
    const matIdx = MAT_LIST.indexOf(v.material) + 1;
    grid.set(v.x - minX, v.y - minY, v.z - minZ, v.color, matIdx);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolvePalette(o);
  const voxels = generateCookApronVoxels(pal);
  const wearable = packWearable(voxels);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const grid = buildGridFromVoxels(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_LIST.length },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
