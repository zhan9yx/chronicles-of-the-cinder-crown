/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_pack_march_bedroll.js
 * Wave-27D Hero Wearable v3 Backpiece (G-OPT13, L4): Marching Bedroll Travel Pack.
 * Sturdy timber-and-fabric marching pack topped with a rolled tartan wool bedroll,
 * brass side canteen, continuous shoulder harness straps, and fluttering rear rain-flap.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PACK_ID = 'c6_rc_pack_march_bedroll';
const VS = 0.01;
const L4_M = 0.064;
const PACK_MATS = Object.freeze(['timber', 'fabric', 'brass', 'forged_metal']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PACK_CLOTH = Object.freeze([
  Object.freeze({
    id: 'march_pack_rainflap',
    socketId: 'back.high',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.04, -0.22]),
    widthM: 0.24,
    heightM: 0.30,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 8]),
    thicknessM: 0.010,
    minClearanceM: 0.03,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['chest', 'spine', 'pelvis']),
    stiffness: 0.80,
    damping: 0.26,
    windDrag: 0.28,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PACK_ID,
  entryId: PACK_ID,
  label: 'Marching Bedroll Travel Pack',
  labelZh: '行军睡袋背囊披挂',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  mountSlot: 'cape',
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: L4_M,
  clearanceM: L4_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'timber',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['back.high']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: PACK_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function grainTone(hex, x, y, z) {
  const n = ((Math.floor(x / 2) * 7 + Math.floor(y / 2) * 11 + Math.floor(z / 2) * 5) % 5) - 2;
  return scaleLinearHex(hex, 1 + n * 0.045);
}

function buildPackWearable(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const saddle = normalizeHexNumber(s.leather, 0x6f4728);
  const saddleDk = scaleLinearHex(saddle, 0.66);
  const blanket = normalizeHexNumber(s.primary, 0x85372d);
  const canvas = normalizeHexNumber(s.secondary, 0xc2ac86);
  const brass = normalizeHexNumber(s.metal, 0xd8a84b);
  const steel = 0x8b95a0;

  const dyePalette = {
    primary: hexNumberToString(blanket),
    secondary: hexNumberToString(canvas),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(saddle),
  };

  const voxMap = new Map();
  const add = (x, y, z, color, material, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const item = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region: 'BACK',
    };
    if (cloth) item.cloth = true;
    voxMap.set(`${ix},${iy},${iz}`, item);
  };

  // Main sturdy marching pack body (y=106..139, x=-12..11, z=-25..-14)
  for (let y = 106; y <= 139; y += 1) {
    for (let z = -25; z <= -14; z += 1) {
      for (let x = -12; x <= 11; x += 1) {
        const corner = (x === -12 || x === 11) && (z === -25 || z === -14);
        if (corner) continue;
        const isLid = y >= 134;
        const isStrapX = Math.abs(x + 0.5) >= 5.5 && Math.abs(x + 0.5) <= 6.5;
        const isBuckle = z <= -24 && isStrapX && y >= 122 && y <= 125;
        const isPocket = z <= -24 && y >= 110 && y <= 119 && Math.abs(x + 0.5) <= 8;
        if (isBuckle) {
          add(x, y, z, grainTone(brass, x, y, z), 'brass', false);
        } else if (isStrapX && z <= -23) {
          add(x, y, z, grainTone(saddleDk, x, y, z), 'timber', false);
        } else if (isLid) {
          add(x, y, z, grainTone(canvas, x, y, z), 'fabric', false);
        } else if (isPocket) {
          add(x, y, z, grainTone(saddleDk, x, y, z), 'timber', false);
        } else {
          add(x, y, z, grainTone(saddle, x, y, z), 'timber', false);
        }
      }
    }
  }

  // Cylindrical tartan wool bedroll strapped atop the pack (y=139..150, x=-17..16, z=-24..-14)
  const rollY = 144.5;
  const rollZ = -19;
  for (let x = -17; x <= 16; x += 1) {
    const isEnd = x <= -15 || x >= 14;
    const isLash = Math.abs(x + 8) <= 1 || Math.abs(x - 8) <= 1;
    for (let y = 139; y <= 150; y += 1) {
      for (let z = -25; z <= -14; z += 1) {
        const d = Math.hypot(y - rollY, z - rollZ);
        if (d > 5.4) continue;
        if (isLash && d > 3.9) {
          add(x, y, z, grainTone(saddleDk, x, y, z), 'timber', false);
        } else if (isEnd) {
          const spiral = Math.floor(d) % 2 === 0;
          add(x, y, z, grainTone(spiral ? blanket : canvas, x, y, z), 'fabric', false);
        } else {
          const stripe = ((x + 20) % 5 === 0) || (Math.abs(y - rollY) < 1.0);
          add(x, y, z, grainTone(stripe ? canvas : blanket, x, y, z), 'fabric', false);
        }
      }
    }
  }

  // Brass side canteen mounted on right flank of pack (+X)
  for (let y = 113; y <= 125; y += 1) {
    for (let z = -22; z <= -17; z += 1) {
      for (let x = 12; x <= 16; x += 1) {
        if (Math.hypot((y - 119) * 0.85, (z + 19.5) * 1.3) > 4.2) continue;
        const cap = y >= 123 && Math.abs(z + 19.5) <= 1.2;
        add(x, y, z, grainTone(cap ? steel : brass, x, y, z), cap ? 'forged_metal' : 'brass', false);
      }
    }
  }

  // Rear fluttering canvas rain-flap / bedroll sash hanging beneath pack (cloth: true, z <= -14)
  for (let y = 78; y <= 107; y += 1) {
    const f = (107 - y) / 29;
    const hw = 9 + Math.round(f * 2);
    const zWave = -24 + Math.round(Math.sin(f * Math.PI * 2.5) * 1.1);
    for (let x = -hw; x <= hw - 1; x += 1) {
      const hemBand = y <= 81;
      const sideEdge = x === -hw || x === hw - 1;
      const col = (hemBand || sideEdge) ? saddleDk : (Math.abs(x + 0.5) < 3 ? blanket : canvas);
      const mat = hemBand ? 'timber' : 'fabric';
      add(x, y, Math.min(-14, zWave), grainTone(col, x, y, zWave), mat, true);
      add(x, y, Math.min(-14, zWave - 1), grainTone(col, x, y, zWave - 1), mat, true);
    }
  }

  // Continuous twin shoulder harness straps arching from bedroll/pack top over shoulders to front chest
  for (const side of [-1, 1]) {
    const sx = side * 11;
    // Bridge back into pack upper lip at z=-16..-14
    for (let y = 138; y <= 150; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        add(sx + dx, y, -14, grainTone(saddleDk, sx + dx, y, -14), 'timber', false);
      }
    }
    // Over-shoulder arch (y=150..152, z=-14..12)
    for (let z = -14; z <= 12; z += 1) {
      const sy = z >= -6 && z <= 4 ? 151 : 150;
      for (let dx = -1; dx <= 1; dx += 1) {
        add(sx + dx, sy, z, grainTone(saddle, sx + dx, sy, z), 'timber', false);
        add(sx + dx, sy + 1, z, grainTone(saddleDk, sx + dx, sy + 1, z), 'timber', false);
      }
    }
    // Front vertical chest straps (y=134..150, z=11..12)
    for (let y = 134; y <= 150; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        add(sx + dx, y, 11, grainTone(saddleDk, sx + dx, y, 11), 'timber', false);
        add(sx + dx, y, 12, grainTone(saddle, sx + dx, y, 12), 'timber', false);
      }
    }
  }

  // Sternum cross-strap with brass buckle linking left & right shoulder straps
  for (let x = -11; x <= 11; x += 1) {
    const isBuckle = Math.abs(x) <= 2;
    for (let y = 137; y <= 139; y += 1) {
      add(x, y, 12, grainTone(isBuckle ? brass : saddleDk, x, y, 12), isBuckle ? 'brass' : 'timber', false);
      if (isBuckle) add(x, y, 13, grainTone(brass, x, y, 13), 'brass', false);
    }
  }

  const voxels = [...voxMap.values()];
  const wearable = {
    id: PACK_ID,
    name: 'Marching Bedroll Travel Pack',
    voxelSizeMeters: VS,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
  return { wearable, voxels, dyePalette };
}

function toGrid(voxels, lodLevel) {
  const indexOf = { timber: 1, fabric: 2, brass: 3, forged_metal: 4 };
  const s = lodLevel >= 1 ? 2 : 1;
  const kept = new Map();
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    const x = Math.floor(v.x / s);
    const y = Math.floor(v.y / s);
    const z = Math.floor(v.z / s);
    const key = `${x},${y},${z}`;
    if (kept.has(key)) continue;
    kept.set(key, { x, y, z, color: v.color, mat: indexOf[v.material] || 1 });
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    minZ = Math.min(minZ, z);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
    maxZ = Math.max(maxZ, z);
  }
  const vg = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: VS * s, materialKeys: PACK_MATS },
  );
  for (const k of kept.values()) {
    vg.set(k.x - minX + 1, k.y - minY + 1, k.z - minZ + 1, k.color, k.mat);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, dyePalette } = buildPackWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const vg = toGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(PACK_ID, vg, {
    lodLevel,
    id: PACK_ID,
    entryId: PACK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_M,
    clearanceM: L4_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: PACK_CLOTH,
    materialId: 'timber',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? PACK_MATS.length,
    },
    wearable,
    grid: vg,
    clothParts: PACK_CLOTH,
    materialKeys: PACK_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
