/**
 * @file src/content/packs/wardrobe/wave10c_v2/c6_rc_hem_trimmed_tabard.js
 * Wave-27F Hero Wearable v3 Belt (L3): Hem-Trimmed Waist Tabard.
 * Heraldic walnut-fabric waist belt with brass buckle and split front/rear
 * royal slate-blue silk tabard drops bound cleanly to pelvis/spine/thigh.L/thigh.R.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HTT_ID = 'c6_rc_hem_trimmed_tabard';
const VS = 0.01;
const OFF = 0.036;
const MATS = Object.freeze(['silk', 'fabric', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HTT_ID,
  entryId: HTT_ID,
  label: 'Hem-Trimmed Waist Tabard',
  labelZh: '镶边纹章腰旗围带',
  hostSlot: 'lower_outfit',
  slot: 'waist_ornament',
  mountSlot: 'skirt',
  mountSlots: Object.freeze(['skirt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tint(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function buildPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const banner = normalizeHexNumber(s.primary, 0x264863);
  const belt = normalizeHexNumber(s.secondary, 0x452b1b);
  const brass = normalizeHexNumber(s.metal, 0xdcb44a);
  return {
    primary: hexNumberToString(banner),
    secondary: hexNumberToString(belt),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    bannerShades: [tint(banner, 0.72), tint(banner, 0.86), banner, tint(banner, 1.15), tint(banner, 1.32)],
    beltShades: [tint(belt, 0.76), tint(belt, 0.90), belt, tint(belt, 1.16), tint(belt, 1.30)],
    brassShades: [tint(brass, 0.72), tint(brass, 0.86), brass, tint(brass, 1.12)],
  };
}

function blockShade(shades, x, y, z, cell = 3) {
  const bx = Math.floor((x + 128) / cell);
  const by = Math.floor((y + 128) / cell);
  const bz = Math.floor((z + 128) / cell);
  const h = Math.abs((bx * 73856093) ^ (by * 19349663) ^ (bz * 83492791));
  return shades[h % shades.length];
}

function regionForBone(bone) {
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'thigh.L') return 'THIGH_L';
  if (bone === 'thigh.R') return 'THIGH_R';
  return 'PELVIS';
}

function assembleTabardVoxels(pal) {
  const voxelsByKey = new Map();
  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxelsByKey.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone,
      region: regionForBone(bone),
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // 1. Heavy walnut-fabric waist belt hoop (y=92..100) clearing hero pelvis/spine
  for (let y = 92; y <= 100; y += 1) {
    const bone = 'pelvis';
    const isEdgePiping = y === 92 || y === 100;
    for (let x = -22; x <= 21; x += 1) {
      for (let z = -15; z <= 13; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const inner = (dx / 18.2) ** 2 + (dz / 11.2) ** 2;
        if (inner < 1.0) continue;
        const rxOut = isEdgePiping ? 20.5 : 20.1;
        const rzOut = isEdgePiping ? 13.4 : 13.0;
        const outer = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        if (outer > 1.0) continue;

        const isStud = y === 96 && (Math.abs(Math.round(dx)) % 6 === 0) && outer > 0.84;
        if (isEdgePiping) {
          put(x, y, z, blockShade(pal.brassShades, x, y, z, 2), 'brass', bone);
        } else if (isStud) {
          put(x, y, z, pal.brassShades[2], 'brass', bone);
        } else {
          put(x, y, z, blockShade(pal.beltShades, x, y, z, 3), 'fabric', bone);
        }
      }
    }
  }

  // 2. Sculpted front heraldic brass buckle frame & tongue (+Z face)
  for (let y = 91; y <= 101; y += 1) {
    const bone = 'pelvis';
    for (let x = -4; x <= 3; x += 1) {
      const isFrame = y <= 92 || y >= 100 || x === -4 || x === 3;
      const isTongue = x >= -1 && x <= 0 && y >= 95 && y <= 97;
      for (let z = 11; z <= 13; z += 1) {
        if (z === 13 && !isFrame && !isTongue) continue;
        const mat = isFrame || isTongue ? 'brass' : 'fabric';
        const col = isFrame || isTongue
          ? blockShade(pal.brassShades, x, y, z, 2)
          : blockShade(pal.beltShades, x, y, z, 2);
        put(x, y, z, col, mat, bone);
      }
    }
  }

  // 3. Symmetrical front (+Z) and rear (-Z) heraldic hem-trimmed tabard drops (y=50..92)
  // Joined at y=92 into the pelvis belt; split cleanly at x <= -1 (thigh.L) / x >= 0 (thigh.R)
  for (const dir of [1, -1]) {
    const zInner = dir > 0 ? 12 : -12;
    const zOuter = dir > 0 ? 13 : -13;
    for (let y = 50; y <= 92; y += 1) {
      const t = (92 - y) / 42; // 0 at belt, 1 at bottom hem
      const hw = 7.4 + t * 1.4 + (y < 56 ? 0.6 : 0);
      const xStart = Math.floor(cx - hw);
      const xEnd = Math.ceil(cx + hw);
      for (let x = xStart; x <= xEnd; x += 1) {
        const dx = x - cx;
        // Slight pointed heraldic swallowtail notch at the very bottom center
        if (y < 53 && Math.abs(dx) < (53 - y) * 1.1) continue;
        const bone = y >= 93 ? 'pelvis' : (x <= -1 ? 'thigh.L' : 'thigh.R');

        const isHem = y <= 55 && y >= 50;
        const isSideTrim = Math.abs(Math.abs(dx) - hw) < 1.35;
        const isDiamondCrest = y >= 68 && y <= 78 && (Math.abs(dx) * 1.3 + Math.abs(y - 73) * 0.9) <= 3.6;
        const isCrestRing = isDiamondCrest && (Math.abs(dx) * 1.3 + Math.abs(y - 73) * 0.9) >= 2.2;
        const isCenterStripe = !isDiamondCrest && Math.abs(dx) <= 0.8 && y >= 57 && y <= 90;

        for (const z of [zInner, zOuter]) {
          // Slight outward flare near hem to clear thighs during step pose
          const zShift = dir * (y < 76 ? 1 : 0);
          const pz = z + zShift;
          let mat = 'silk';
          let col = blockShade(pal.bannerShades, x, y, pz, 3);
          if (isHem || isSideTrim || isCrestRing) {
            mat = 'brass';
            col = blockShade(pal.brassShades, x, y, pz, 2);
          } else if (isDiamondCrest || isCenterStripe) {
            mat = 'fabric';
            col = blockShade(pal.beltShades, x, y, pz, 2);
          }
          put(x, y, pz, col, mat, bone);
        }
      }
    }
  }

  return [...voxelsByKey.values()];
}

function buildWearable(pal) {
  const all = assembleTabardVoxels(pal);
  const byBone = new Map();
  const dedup = new Map();
  for (const v of all) {
    let { x, y, z, bone, region } = v;
    if (bone === 'pelvis' && y <= 93) {
      if (Math.abs(x) <= 6 && Math.abs(z) >= 13) {
        bone = x < 0 ? 'thigh.L' : 'thigh.R';
        region = x < 0 ? 'THIGH_L' : 'THIGH_R';
      } else {
        continue;
      }
    }
    if ((bone === 'thigh.L' || bone === 'thigh.R') && y >= 90 && Math.abs(z) < 13) continue;
    const key = `${x},${y},${z}`;
    if (!dedup.has(key)) dedup.set(key, { ...v, x, y, z, bone, region });
  }
  for (const v of dedup.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const order = ['pelvis', 'thigh.L', 'thigh.R'];
  const wearableParts = [];
  for (const bone of order) {
    const list = byBone.get(bone);
    if (list && list.length > 0) wearableParts.push({ bone, voxels: list });
  }
  return {
    id: HTT_ID,
    name: HTT_ID,
    voxelSizeMeters: VS,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'skirt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function buildGridFromVoxels(voxels, lod) {
  const scale = lod >= 1 ? 2 : 1;
  const vs = VS * scale;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    const x = Math.floor(v.x / scale);
    const y = Math.floor(v.y / scale);
    const z = Math.floor(v.z / scale);
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const g = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: vs,
    materialKeys: MATS,
  });
  for (const v of voxels) {
    const gx = Math.floor(v.x / scale) - minX + 1;
    const gy = Math.floor(v.y / scale) - minY + 1;
    const gz = Math.floor(v.z / scale) - minZ + 1;
    const mIdx = MATS.indexOf(v.material) + 1;
    g.set(gx, gy, gz, v.color, mIdx > 0 ? mIdx : 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = buildPalette(o);
  const wearable = buildWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const allVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
  const g = buildGridFromVoxels(allVoxels, lod);
  const dyePalette = {
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    metal: pal.metal,
  };
  const handle = buildCraftAssetHandle(HTT_ID, g, {
    lodLevel: lod,
    id: HTT_ID,
    entryId: HTT_ID,
    slot: 'waist_ornament',
    hostSlot: 'lower_outfit',
    mountSlots: ['skirt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: false,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS * (lod >= 1 ? 2 : 1) },
  });
  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length,
  };
  return {
    ...handle,
    stats,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
