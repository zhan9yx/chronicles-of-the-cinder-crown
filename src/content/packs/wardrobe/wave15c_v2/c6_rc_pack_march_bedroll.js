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
const PACK_V7_META = Object.freeze({
  rigidBackpiece: true,
  bindBone: 'torso',
  trailingCloth: false,
  v7Tier3Polished: true,
});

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
  v7Meta: PACK_V7_META,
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
  // Raised 3D stepped brass clasps & timber corner cleats on rear pack face (z = -26, cloth: false)
  for (const sx of [-7, -6, 5, 6]) {
    for (let y = 122; y <= 125; y += 1) {
      add(sx, y, -26, grainTone(brass, sx, y, -26), 'brass', false);
    }
    add(sx, 118, -26, grainTone(saddleDk, sx, 118, -26), 'timber', false);
    add(sx, 129, -26, grainTone(saddleDk, sx, 129, -26), 'timber', false);
  }
  // Lower leather lumbar pad tucked beneath pack base (y=102..105, x=-9..8, z=-24..-14)
  for (let y = 102; y <= 105; y += 1) {
    for (let z = -24; z <= -14; z += 1) {
      for (let x = -9; x <= 8; x += 1) {
        const edge = x === -9 || x === 8 || y === 102;
        add(x, y, z, grainTone(edge ? saddleDk : saddle, x, y, z), 'timber', false);
      }
    }
  }

  // Cylindrical tartan wool bedroll strapped atop the pack (y=138..147, x=-17..16, z=-26..-16)
  // Seated snugly behind the dorsal crest so tilted head & myconid fungal_cap clear in crouch_stealth
  const rollY = 142.5;
  const rollZ = -21.0;
  for (let x = -17; x <= 16; x += 1) {
    const isEnd = x <= -15 || x >= 14;
    const isLash = Math.abs(x + 8) <= 1 || Math.abs(x - 8) <= 1;
    for (let y = 138; y <= 147; y += 1) {
      for (let z = -26; z <= -16; z += 1) {
        if (y >= 146 && z >= -19) continue;
        const d = Math.hypot(y - rollY, z - rollZ);
        if (d > 4.9) continue;
        if (isLash && d > 3.5) {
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
  for (let y = 76; y <= 107; y += 1) {
    const f = (107 - y) / 31;
    const hw = 9 + Math.round(f * 2);
    const zWave = -24 + Math.round(Math.sin(f * Math.PI * 2.5) * 1.1);
    for (let x = -hw; x <= hw - 1; x += 1) {
      const hemBand = y <= 79;
      const sideEdge = x === -hw || x === hw - 1;
      const col = (hemBand || sideEdge) ? saddleDk : (Math.abs(x + 0.5) < 3 ? blanket : canvas);
      const mat = hemBand ? 'timber' : 'fabric';
      add(x, y, Math.min(-14, zWave), grainTone(col, x, y, zWave), mat, true);
      add(x, y, Math.min(-14, zWave - 1), grainTone(col, x, y, zWave - 1), mat, true);
    }
  }

  // Rear-upper shoulder harness risers seated into pack lip (left & right dorsal straps)
  for (let y = 138; y <= 146; y += 1) {
    for (let z = -16; z <= -14; z += 1) {
      add(8, y, z, grainTone(saddleDk, 8, y, z), 'timber', false);
      add(7, y, z, grainTone(saddle, 7, y, z), 'timber', false);
      add(-10, y, z, grainTone(saddleDk, -10, y, z), 'timber', false);
      add(-9, y, z, grainTone(saddle, -9, y, z), 'timber', false);
    }
  }
  // Rear-left trapezius harness bolster & unbroken continuous over-shoulder strap bridge
  for (let z = -14; z <= -2; z += 1) {
    const yL = z <= -6 ? 145 : 146;
    add(-10, yL, z, grainTone(saddle, -10, yL, z), 'timber', false);
    if (z === -6) add(-10, 146, -6, grainTone(saddle, -10, 146, -6), 'timber', false);
    if (z <= -6) add(-9, yL, z, grainTone(saddleDk, -9, yL, z), 'timber', false);
  }
  const leftBridge = [
    [-10, 146, -2], [-9, 146, -2], [-9, 147, -2], [-9, 147, -1], [-9, 147, 0],
    [-9, 147, 1], [-9, 147, 2], [-9, 146, 2], [-9, 146, 3], [-9, 146, 4],
    [-9, 146, 5], [-9, 145, 5], [-9, 145, 6], [-9, 145, 7], [-9, 145, 8], [-9, 145, 9],
  ];
  for (let i = 0; i < leftBridge.length; i += 1) {
    const [bx, by, bz] = leftBridge[i];
    const isKeeper = bz === 5;
    add(bx, by, bz, grainTone(isKeeper ? brass : (i % 2 === 0 ? saddle : saddleDk), bx, by, bz), isKeeper ? 'brass' : 'timber', false);
  }

  // Continuous 6-connected right inner-collarbone harness strap clearing all 10 poses across all races
  const rightBridge = [
    [8, 146, -14], [7, 146, -14], [7, 145, -14],
    [7, 144, -14], [7, 144, -13], [7, 144, -12], [7, 144, -11], [7, 144, -10],
    [7, 144, -9], [7, 144, -8], [7, 144, -7], [7, 144, -6], [7, 144, -5], [7, 144, -4], [7, 144, -3],
    [7, 145, -3], [7, 146, -3], [7, 147, -3], [7, 147, -2], [7, 147, -1], [7, 147, 0], [7, 147, 1],
    [6, 147, 1], [6, 147, 2], [6, 146, 2], [6, 145, 2], [6, 145, 3], [5, 145, 3], [4, 145, 3],
    [4, 145, 4], [4, 144, 4], [3, 145, 4], [3, 144, 4], [3, 144, 5], [3, 143, 5],
    [2, 144, 5], [2, 143, 5], [2, 143, 6], [2, 142, 6], [1, 142, 6], [0, 142, 6],
    [2, 142, 7], [2, 141, 7], [2, 140, 7], [3, 140, 7], [3, 140, 8], [3, 139, 8],
    [3, 139, 9], [3, 138, 9], [3, 138, 10], [3, 138, 11], [3, 137, 9], [3, 137, 10],
  ];
  for (let i = 0; i < rightBridge.length; i += 1) {
    const [bx, by, bz] = rightBridge[i];
    add(bx, by, bz, grainTone(i % 2 === 0 ? saddle : saddleDk, bx, by, bz), 'timber', false);
  }
  // Right front vertical chest strap (y=128..137, x=3..5, z=11..12; y=128 clears torso at z=12)
  for (let y = 128; y <= 137; y += 1) {
    for (let x = 3; x <= 5; x += 1) {
      if (y >= 129 || x >= 5) {
        add(x, y, 11, grainTone(saddleDk, x, y, 11), 'timber', false);
      }
      add(x, y, 12, grainTone(saddle, x, y, 12), 'timber', false);
    }
  }

  // Mid-sternum cross-strap with brass buckle seated cleanly below beard sweep (y=128..130, z=12..13)
  for (let x = -10; x <= 5; x += 1) {
    const isBuckle = Math.abs(x + 1) <= 2;
    for (let y = 128; y <= 130; y += 1) {
      add(x, y, 13, grainTone(isBuckle ? brass : saddleDk, x, y, 13), isBuckle ? 'brass' : 'timber', false);
      if (x <= -4 || x >= 3) {
        add(x, y, 12, grainTone(saddle, x, y, 12), 'timber', false);
      }
    }
  }

  // Left front chest harness strap & brass shoulder-ring anchor (x=-10..-8, y=128..145, z=9..12)
  for (let y = 128; y <= 145; y += 1) {
    const zF = y >= 142 ? 9 : (y >= 138 ? 10 : 11);
    for (let x = -10; x <= -8; x += 1) {
      const isRing = y >= 143 && y <= 145 && x === -9;
      add(x, y, zF, grainTone(isRing ? brass : saddleDk, x, y, zF), isRing ? 'brass' : 'timber', false);
      add(x, y, zF + 1, grainTone(isRing ? brass : saddle, x, y, zF + 1), isRing ? 'brass' : 'timber', false);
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
    v7Meta: PACK_V7_META,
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
