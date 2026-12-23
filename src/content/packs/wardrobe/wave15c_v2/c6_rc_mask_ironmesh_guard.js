/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_mask_ironmesh_guard.js
 * Wave-27C Hero Wearable v3 Face Accessory (G-OPT1, L3): Ironmesh Lower Face Guard.
 * Forged iron ventilated jaw-and-cheek respirator mask with riveted mesh grille,
 * brass breather valves, nose-bridge shield, and continuous rear harness strap.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c6_rc_mask_ironmesh_guard';
const VOX_STEP = 0.01;
const MAT_PALETTE = Object.freeze(['iron', 'forged_metal', 'brass', 'fabric']);
const KEEP_CLEAR = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Ironmesh Lower Face Guard',
  labelZh: '铁网护颌面甲',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_STEP,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_CLEAR,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveMaskPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const steel = normalizeHexNumber(d.primary, 0x737d87);
  const darkIron = scaleLinearHex(steel, 0.54);
  const strap = normalizeHexNumber(d.fabric, 0x3b2d26);
  const brass = normalizeHexNumber(d.accent, 0xc89a45);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(darkIron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(steel),
    fabric: hexNumberToString(strap),
    raw: { steel, darkIron, strap, brass },
  };
}

function isHeadOccupied(x, y, z) {
  if (y < 156 || y > 183) return false;
  if (x < -10 || x > 9 || z < -13 || z > 11) return false;
  if (y <= 158) return x >= -5 && x <= 4 && z >= -6 && z <= 8;
  if (y <= 161) return x >= -6 && x <= 5 && z >= -9 && z <= 9;
  if (y <= 163) return x >= -9 && x <= 8 && z >= -10 && z <= 9;
  if (y <= 167) {
    return ((x + 0.5) / 10.6) ** 2 + ((z + 1.0) / 12.2) ** 2 <= 1.0;
  }
  if (y <= 173) return x >= -10 && x <= 8 && z >= -13 && z <= 10;
  if (y <= 178) return x >= -10 && x <= 9 && z >= -12 && z <= 11;
  if (y <= 180) return x >= -8 && x <= 7 && z >= -10 && z <= 10;
  return x >= -5 && x <= 3 && z >= -9 && z <= 8;
}

function collectIronmeshVoxels(pal) {
  const paintIron = makeScaledPaint('metal', pal.raw.steel, VOX_STEP, { blendBase: 0.25 });
  const paintForged = makeScaledPaint('metal', pal.raw.darkIron, VOX_STEP, { blendBase: 0.34 });
  const paintBrass = makeScaledPaint('metal', pal.raw.brass, VOX_STEP, { blendBase: 0.22 });
  const paintStrap = makeScaledPaint('silk', pal.raw.strap, VOX_STEP, { blendBase: 0.38 });

  const buckets = new Map();
  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (isHeadOccupied(ix, iy, iz)) return;
    const key = `${ix},${iy},${iz}`;
    buckets.set(key, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Ventilated forged steel jaw-and-cheek shield (y=155..167)
  for (let y = 155; y <= 167; y += 1) {
    const t = (y - 155) / 12;
    const rx = 7.4 + t * 3.8;
    const rzFront = 10.6 + Math.sin(t * Math.PI * 0.8) * 1.4;
    for (let deg = -98; deg <= 98; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const sx = Math.sin(rad);
      const czCos = Math.cos(rad);
      if (y === 167 && Math.abs(deg) > 22) continue;
      if (y === 166 && Math.abs(deg) > 48) continue;
      if (y === 155 && Math.abs(deg) > 58) continue;

      const px = cx + sx * rx;
      const pz = cz + czCos * rzFront;
      const isMesh = Math.abs(deg) <= 38 && y >= 157 && y <= 163;
      const isBar = isMesh && (y % 2 === 1 || Math.abs(deg) % 10 < 4);
      const isRivet = Math.abs(deg) >= 58 && Math.abs(deg) <= 72 && (y === 159 || y === 163);
      const isTrim = y === 155 || y === 164 || y === 165;

      let col = paintIron(px, y, pz);
      let mat = 'iron';
      if (isRivet) {
        col = paintBrass(px, y, pz);
        mat = 'brass';
      } else if (isMesh) {
        col = isBar ? paintIron(px, y, pz) : paintForged(px, y, pz);
        mat = isBar ? 'iron' : 'forged_metal';
      } else if (isTrim) {
        col = paintForged(px, y, pz);
        mat = 'forged_metal';
      } else if (Math.abs(deg) >= 74) {
        col = paintStrap(px, y, pz);
        mat = 'fabric';
      }
      put(px, y, pz, col, mat);
      // Slight thickness on side plates & front jaw
      if (Math.abs(deg) <= 72 && y >= 156 && y <= 164) {
        put(cx + sx * (rx + 0.9), y, cz + czCos * (rzFront + 0.8), col, mat);
      }
    }
  }

  // Forward-protruding central breather ridge (y=156..166)
  for (let y = 156; y <= 166; y += 1) {
    const hw = y >= 158 && y <= 163 ? 2 : 1;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const vent = y % 2 === 0 && Math.abs(dx) <= 1;
      const pz = y >= 164 ? 11 : 12;
      put(
        dx - 0.5,
        y,
        pz,
        vent ? paintForged(dx, y, pz) : paintIron(dx, y, pz),
        vent ? 'forged_metal' : 'iron'
      );
      if (y >= 157 && y <= 162 && Math.abs(dx) <= 1) {
        put(dx - 0.5, y, 13, vent ? paintBrass(dx, y, 13) : paintIron(dx, y, 13), vent ? 'brass' : 'iron');
      }
    }
  }

  // Twin side brass breather valves anchored to cheek plates
  for (const side of [-1, 1]) {
    const vx = Math.round(cx + side * 8.4);
    const vy = 160;
    const vz = 8;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const ring = Math.abs(dy) + Math.abs(dz) > 0;
        put(
          vx + side * (ring ? 1 : 2),
          vy + dy,
          vz + dz,
          ring ? paintBrass(vx, vy + dy, vz + dz) : paintForged(vx, vy + dy, vz + dz),
          ring ? 'brass' : 'forged_metal'
        );
      }
    }
  }

  // Continuous rear fabric harness strap wrapping cleanly behind skull (y=163..165)
  for (let y = 163; y <= 165; y += 1) {
    for (let deg = 90; deg <= 270; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const rx = 11.4;
      const rz = 13.8;
      const px = cx + Math.sin(rad) * rx;
      const pz = cz + Math.cos(rad) * rz;
      const buckle = Math.abs(deg - 180) <= 10;
      put(
        px,
        y,
        pz,
        buckle ? paintBrass(px, y, pz) : paintStrap(px, y, pz),
        buckle ? 'brass' : 'fabric'
      );
      if (buckle && y === 164) {
        put(px, y, pz - 1, paintBrass(px, y, pz - 1), 'brass');
      }
    }
  }

  // Diagonal temple connector straps linking mask cheeks (y=163) to rear strap
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 12; s += 1) {
      const f = s / 12;
      const px = cx + side * (10.8 + f * 0.6);
      const py = 161 + Math.round(f * 3);
      const pz = 2 - f * 4;
      put(px, py, pz, paintStrap(px, py, pz), 'fabric');
      put(px, py - 1, pz, paintStrap(px, py - 1, pz), 'fabric');
    }
  }

  // Ensure crisp 1-voxel connection bridge between cheek plates and ear-level strap
  for (const side of [-1, 1]) {
    for (let z = -3; z <= 3; z += 1) {
      put(cx + side * 11, 163, z, paintStrap(cx + side * 11, 163, z), 'fabric');
      put(cx + side * 11, 164, z, paintStrap(cx + side * 11, 164, z), 'fabric');
    }
  }

  return [...buckets.values()];
}

function voxelsToGrid(voxels, lodLevel) {
  const matIdx = new Map();
  MAT_PALETTE.forEach((m, i) => matIdx.set(m, i + 1));

  const scale = lodLevel >= 1 ? 0.5 : 1.0;
  const vs = lodLevel >= 1 ? 0.02 : VOX_STEP;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    const sx = Math.floor(v.x * scale);
    const sy = Math.floor(v.y * scale);
    const sz = Math.floor(v.z * scale);
    if (sx < minX) minX = sx;
    if (sy < minY) minY = sy;
    if (sz < minZ) minZ = sz;
    if (sx > maxX) maxX = sx;
    if (sy > maxY) maxY = sy;
    if (sz > maxZ) maxZ = sz;
  }
  const dimX = Math.max(2, maxX - minX + 3);
  const dimY = Math.max(2, maxY - minY + 3);
  const dimZ = Math.max(2, maxZ - minZ + 3);
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: MAT_PALETTE,
  });
  for (const v of voxels) {
    const gx = Math.floor(v.x * scale) - minX + 1;
    const gy = Math.floor(v.y * scale) - minY + 1;
    const gz = Math.floor(v.z * scale) - minZ + 1;
    grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = resolveMaskPalette(opts);
  const voxels = collectIronmeshVoxels(pal);
  const wearable = {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOX_STEP,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = voxelsToGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel: 0,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlot: 'mask',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_STEP },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
