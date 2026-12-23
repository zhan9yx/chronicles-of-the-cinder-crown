/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_ridgeborn_snowpeak_furmantle.js
 * Wave-27E Hero Wearable v3 Cape: Ridgeborn Snowpeak Furmantle.
 * Thick alpine bear-pelt shoulder mantle with shaggy shoulder bolsters,
 * glacial-slate woven lining, braided cord harness, and forged iron fang clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MANTLE_ID = 'c11_wdb_ridgeborn_snowpeak_furmantle';
const CELL_M = 0.01;
const GAP_M = 0.032;
const PELT_MATS = Object.freeze(['fur', 'fabric', 'timber', 'iron']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MANTLE_ID,
  entryId: MANTLE_ID,
  label: 'Ridgeborn Snowpeak Furmantle',
  labelZh: 'Ridgeborn Snowpeak Furmantle',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: CELL_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_ring', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tintHex(hex, mul) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * mul)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * mul)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * mul)));
  return (r << 16) | (g << 8) | b;
}

function cellNoise(a, b, c) {
  const n = Math.sin(a * 0.45 + b * 0.72 + c * 0.31) * 43758.5453;
  return n - Math.floor(n);
}

function sculptFurMantle(dyeConfig) {
  const src = dyeConfig && typeof dyeConfig === 'object' ? dyeConfig : {};
  const snowCol = normalizeHexNumber(src.primary, 0xe6ebf0);
  const slateCol = normalizeHexNumber(src.secondary, 0x3f5e7a);
  const strapCol = normalizeHexNumber(src.accent, 0x563c2c);
  const ironCol = normalizeHexNumber(src.metal, 0x9aa6b2);

  const furShades = [
    tintHex(snowCol, 0.72),
    tintHex(snowCol, 0.84),
    tintHex(snowCol, 0.93),
    snowCol,
    tintHex(snowCol, 1.05),
  ];
  const woolShades = [
    tintHex(slateCol, 0.74),
    slateCol,
    tintHex(slateCol, 1.18),
    tintHex(slateCol, 1.32),
  ];
  const strapShades = [
    tintHex(strapCol, 0.76),
    strapCol,
    tintHex(strapCol, 1.2),
  ];
  const ironShades = [
    tintHex(ironCol, 0.68),
    ironCol,
    tintHex(ironCol, 1.24),
  ];

  const palette = {
    primary: hexNumberToString(snowCol),
    secondary: hexNumberToString(slateCol),
    accent: hexNumberToString(strapCol),
    metal: hexNumberToString(ironCol),
  };

  const map = new Map();
  const add = (x, y, z, color, material, isDrape) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 128 && zi > -6) return;
    const rec = {
      x: xi,
      y: yi,
      z: zi,
      color: color >>> 0,
      material,
      bone: 'chest',
      region: 'BACK',
    };
    if (isDrape && zi <= -14) rec.cloth = true;
    map.set(`${xi},${yi},${zi}`, rec);
  };

  // Sculpted plush alpine bear-pelt shoulder bolsters (rigid, y = 136..151)
  const sideCenters = [-14, 13];
  for (let side = 0; side < sideCenters.length; side += 1) {
    const cx = sideCenters[side];
    for (let y = 136; y <= 151; y += 1) {
      const dy = (y - 144.5) / 6.5;
      for (let x = cx - 10; x <= cx + 10; x += 1) {
        const dx = (x - cx) / 10.0;
        for (let z = -15; z <= 9; z += 1) {
          const dz = (z + 2.5) / 12.0;
          const e = dx * dx + dy * dy + dz * dz;
          if (e > 1.0) continue;
          // Carve clear hollow around chest, neck, shoulder, and upperArm bones
          if (y <= 148 && x >= -19 && x <= 18 && z >= -11 && z <= 9) continue;
          if (y >= 144 && x >= -7 && x <= 6 && z >= -8 && z <= 3) continue;
          if (y <= 145 && Math.abs(x) >= 15 && z >= -8 && z <= 5) continue;
          const tuft = cellNoise(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
          const shadeIdx = Math.min(4, Math.floor(tuft * 5));
          const isTrim = y <= 138 && z < -11;
          add(x, y, z, isTrim ? woolShades[1] : furShades[shadeIdx], isTrim ? 'fabric' : 'fur', false);
        }
      }
    }
  }

  // Rear collar fur mane connecting left & right bolsters across back of neck (y = 136..152)
  for (let y = 136; y <= 152; y += 1) {
    const t = (y - 136) / 16;
    const hw = 19 - t * 6;
    const zIn = Math.min(-10, Math.round(-12 + t * 2));
    const zOut = Math.round(-16 - Math.sin(t * Math.PI) * 3.5);
    for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x += 1) {
      for (let z = zOut; z <= zIn; z += 1) {
        if (y >= 144 && Math.abs(x) <= 7 && z >= -8) continue;
        if (y <= 149 && z >= -11 && Math.abs(x) <= 18) continue;
        const n = cellNoise(Math.floor(x / 2), Math.floor(y / 2), z);
        const col = n > 0.72 ? furShades[0] : furShades[2 + (Math.floor(n * 3) % 3)];
        add(x, y, z, col, 'fur', false);
      }
    }
  }

  // Front strap & twin iron fang clasp bridging left & right bolsters (y = 134..143)
  for (let x = -11; x <= 11; x += 1) {
    const archY = Math.round(138 - (1 - Math.abs(x) / 11) * 2.5);
    for (let dy = 0; dy <= 3; dy += 1) {
      const y = archY + dy;
      const z = 10 + (Math.abs(x) <= 5 ? 1 : 0);
      if (Math.abs(x) <= 4 && dy >= 1 && dy <= 2) {
        const isRivet = Math.abs(x) === 4;
        add(x, y, z, ironShades[isRivet ? 0 : 2], 'iron', false);
      } else {
        add(x, y, z, strapShades[(Math.abs(x) + dy) % 3], 'timber', false);
      }
    }
  }
  // Vertical side connectors from bolsters down to the front strap (firmly joined at top edge)
  for (const sx of [-12, -11, -10, 10, 11, 12]) {
    for (let y = 138; y <= 149; y += 1) {
      add(sx, y, 10, strapShades[Math.abs(y) % 2], 'timber', false);
      if (y === 149) {
        for (let z = 3; z <= 10; z += 1) {
          add(sx, y, z, strapShades[Math.abs(z) % 2], 'timber', false);
        }
      }
    }
  }

  // Heavy half-length jagged alpine fur back drape (cloth: true, strictly z <= -14, y = 74..138)
  for (let y = 74; y <= 138; y += 1) {
    const drop = (138 - y) / 64;
    const width = 22.5 + Math.sin(drop * Math.PI * 0.72) * 5.0;
    const zBase = -15.8 - drop * 4.4;
    for (let x = -Math.ceil(width); x <= Math.ceil(width); x += 1) {
      const nx = x / Math.max(1, width);
      const tuftCut = 74 + Math.round(Math.abs(Math.sin(x * 0.42)) * 9 + Math.abs(nx) * 7);
      if (y < tuftCut) continue;

      const ripple = Math.sin(x * 0.35 + y * 0.08) * 1.1;
      const thick = y > 118 ? 4 : 3;
      const zFront = Math.min(-15, Math.round(zBase + nx * nx * 1.6 + ripple * 0.4));
      for (let d = 0; d < thick; d += 1) {
        const z = zFront - d;
        if (z > -15) continue;
        const isInnerLining = d === 0 && (Math.abs(x) >= width - 3.0 || y <= tuftCut + 3);
        const isCrossBelt = y >= 122 && y <= 125 && d === thick - 1;
        const isMedallion = isCrossBelt && Math.abs(x) <= 3;

        let mat = 'fur';
        let col = furShades[Math.min(4, Math.floor(cellNoise(Math.floor(x / 2), Math.floor(y / 3), d) * 5))];
        if (isMedallion) {
          mat = 'iron';
          col = ironShades[Math.abs(x) % 2 === 0 ? 2 : 1];
        } else if (isCrossBelt) {
          mat = 'timber';
          col = strapShades[Math.abs(x) % 3];
        } else if (isInnerLining) {
          mat = 'fabric';
          col = woolShades[Math.abs(Math.floor(x / 2) + Math.floor(y / 2)) % woolShades.length];
        } else if (d === thick - 1 && (Math.floor(y / 4) + Math.floor(x / 3)) % 3 === 0) {
          col = furShades[0];
        }
        add(x, y, z, col, mat, true);
      }
    }
  }

  return { voxels: [...map.values()], palette };
}

function packToVoxelGrid(voxels, mats, lod) {
  const chosen = lod >= 1
    ? voxels.filter((v, idx) => (idx % 2 === 0) || v.material === 'iron')
    : voxels;
  const list = chosen.length > 0 ? chosen : voxels;

  let lx = Infinity, ly = Infinity, lz = Infinity;
  let hx = -Infinity, hy = -Infinity, hz = -Infinity;
  for (const v of list) {
    if (v.x < lx) lx = v.x;
    if (v.y < ly) ly = v.y;
    if (v.z < lz) lz = v.z;
    if (v.x > hx) hx = v.x;
    if (v.y > hy) hy = v.y;
    if (v.z > hz) hz = v.z;
  }

  const grid = new VoxelCraftGrid(hx - lx + 5, hy - ly + 5, hz - lz + 5, {
    voxelSizeMeters: CELL_M,
    materialKeys: mats,
  });
  const mMap = {};
  mats.forEach((m, i) => { mMap[m] = i + 1; });

  for (const v of list) {
    grid.set(v.x - lx + 2, v.y - ly + 2, v.z - lz + 2, v.color, mMap[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { voxels, palette } = sculptFurMantle(cfg.dyePalette);

  const wearable = {
    id: MANTLE_ID,
    name: MANTLE_ID,
    voxelSizeMeters: CELL_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod === 1 ? 1 : 0;
  const grid = packToVoxelGrid(voxels, PELT_MATS, lodLevel);
  const handle = buildCraftAssetHandle(MANTLE_ID, grid, {
    lodLevel,
    id: MANTLE_ID,
    entryId: MANTLE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'cape',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? PELT_MATS.length },
    wearable,
    grid,
    materialKeys: PELT_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
