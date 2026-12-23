/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_cloak_greyharbor_storm_oilskin_cape.js
 * Wave-27A Hero V3 Cloak (L4, clothPanel): Greyharbor Storm Oilskin Cape.
 * Upturned foul-weather storm collar, double-layered buckled shoulder yoke,
 * twin oxidized brass toggle clasps, and weathered ribbed oilskin rear drape.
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

const GARMENT_ID = 'c2_ward_cloak_greyharbor_storm_oilskin_cape';
const VOXEL_SIZE_M = 0.01;
const LAYER_INDEX = 4;
const SHELL_CLEAR_M = 0.036;
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass', 'iron']);
const PRESERVE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GARMENT_ID,
  entryId: GARMENT_ID,
  label: 'Greyharbor Storm Oilskin Cape',
  labelZh: '灰港风暴油布披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: LAYER_INDEX,
  layerToken: 'L4',
  shellOffsetMeters: SHELL_CLEAR_M,
  clearanceM: SHELL_CLEAR_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOXEL_SIZE_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: PRESERVE_ZONES,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixHex(a, b, t) {
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.max(0, Math.min(255, Math.round(ar + (br - ar) * t)));
  const g = Math.max(0, Math.min(255, Math.round(ag + (bg - ag) * t)));
  const bl = Math.max(0, Math.min(255, Math.round(ab + (bb - ab) * t)));
  return (r << 16) | (g << 8) | bl;
}

function harborHash(x, y, z) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

function buildOilskinPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oil = normalizeHexNumber(src.primary, 0x2b3940);
  const storm = normalizeHexNumber(src.secondary, 0x526268);
  const brass = normalizeHexNumber(src.metal, 0xc99c42);
  const ochre = normalizeHexNumber(src.accent, 0x735839);
  const iron = 0x454d54;
  return {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(storm),
    accent: hexNumberToString(ochre),
    metal: hexNumberToString(brass),
    raw: {
      oil,
      oilHi: mixHex(oil, 0x4a6069, 0.45),
      oilDk: scaleLinearHex(oil, 0.62),
      oilSalt: mixHex(oil, 0x7c8c90, 0.35),
      flannel: storm,
      flannelDk: scaleLinearHex(storm, 0.72),
      ochre,
      ochreDk: scaleLinearHex(ochre, 0.68),
      brass,
      brassDk: scaleLinearHex(brass, 0.66),
      brassHi: mixHex(brass, 0xf2d98d, 0.4),
      iron,
      ironDk: scaleLinearHex(iron, 0.68),
    },
  };
}

function makeOilskinStore() {
  const byCoord = new Map();
  const put = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const entry = {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    };
    if (cloth) entry.cloth = true;
    byCoord.set(`${ix},${iy},${iz}`, entry);
  };
  return { byCoord, put };
}

function sculptStormCollar(store, pal) {
  const r = pal.raw;
  // Upturned storm collar encircling back and sides of neck, strictly outside neck/chest top
  for (let y = 146; y <= 155; y += 1) {
    const t = (y - 146) / 9;
    const rx = 12.6 + t * 2.0;
    const rz = 7.4 + t * 1.4;
    const cz = -3.8 - t * 0.4;
    for (let deg = 125; deg <= 415; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const sx = -0.5 + Math.cos(rad) * rx;
      const sz = cz + Math.sin(rad) * rz;
      if (sz > 3.2 && Math.abs(sx + 0.5) < 6.2) continue;
      if (y <= 147 && sz > -1.0 && Math.abs(sx + 0.5) < 12.2) continue;
      const isTopRim = y === 155;
      const col = isTopRim
        ? r.ochre
        : mixHex(r.oil, r.oilHi, harborHash(sx, y, sz) * 0.6);
      store.put(sx, y, sz, col, 'fabric', 'chest', 'BACK', false);
      const ix = -0.5 + Math.cos(rad) * (rx - 1.0);
      const iz = cz + Math.sin(rad) * (rz - 1.0);
      if (Math.abs(ix + 0.5) >= 11.4 || iz <= -8.4 || iz >= 3.4) {
        store.put(ix, y, iz, y >= 152 ? r.flannel : r.flannelDk, 'silk', 'chest', 'BACK', false);
      }
    }
  }
}

function sculptShoulderYoke(store, pal) {
  const r = pal.raw;
  // Rear rigid shoulder yoke spanning from collar base (y=146) down to drape top (y=135)
  for (let y = 135; y <= 146; y += 1) {
    const t = (146 - y) / 11;
    const halfW = 13 + Math.round(t * 6);
    const zOuter = -11 - Math.round(t * 3.5);
    const zMin = Math.min(zOuter, -14);
    for (let x = Math.round(-0.5 - halfW); x <= Math.round(-0.5 + halfW); x += 1) {
      const edgeX = Math.abs(x + 0.5) >= halfW - 1;
      const seam = y === 139 || y === 140;
      const salt = harborHash(x, y, zOuter) > 0.84;
      const col = seam ? r.ochre : edgeX ? r.oilDk : salt ? r.oilSalt : r.oil;
      for (let z = zMin; z <= zOuter; z += 1) {
        const minSafe = y <= 141 ? -13 : y <= 143 ? -12 : -10;
        const zz = Math.min(z, minSafe);
        store.put(x, y, zz, col, 'fabric', 'chest', 'BACK', false);
      }
    }
  }

  // Left and right rigid shoulder pauldrons / rain flaps (shoulder.L / shoulder.R)
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 144; y <= 147; y += 1) {
      for (let z = -12; z <= 6; z += 1) {
        const xSpan = y >= 146
          ? (side < 0 ? [-21, -12] : [11, 20])
          : y >= 145
            ? (side < 0 ? [-23, -14] : [13, 22])
            : (side < 0 ? [-25, -23] : [22, 24]);
        for (let x = xSpan[0]; x <= xSpan[1]; x += 1) {
          if (y <= 144 && Math.abs(x) <= 22 && z >= -7 && z <= 4) continue;
          const isRim = y === 144 || z === -12 || z === 6;
          const isGrommet = y === 144 && (z === -4 || z === 2) && Math.abs(x) >= 22;
          store.put(
            x, y, z,
            isGrommet ? r.brass : isRim ? r.ochreDk : r.oil,
            isGrommet ? 'brass' : 'fabric',
            bone, region, false
          );
        }
      }
    }
    // Bridge shoulder cap inner edge to rear chest yoke at y=146, z=-12..-9
    const bx0 = side < 0 ? -19 : 12;
    const bx1 = side < 0 ? -13 : 18;
    for (let x = bx0; x <= bx1; x += 1) {
      for (let z = -12; z <= -9; z += 1) {
        store.put(x, 146, z, r.oilDk, 'fabric', 'chest', 'BACK', false);
      }
    }
    // Front shoulder strap connecting cap forward to chest storm clasp
    const sx = side < 0 ? -14 : 13;
    for (let z = -11; z <= 10; z += 1) {
      const yTop = z <= 1 ? 146 : z <= 6 ? 145 : z <= 8 ? 144 : 143;
      const col = z % 3 === 0 ? r.ochre : r.oil;
      store.put(sx, yTop, z, col, 'fabric', 'chest', z > 0 ? 'CHEST' : 'BACK', false);
      store.put(sx + side, yTop, z, r.oilDk, 'fabric', 'chest', z > 0 ? 'CHEST' : 'BACK', false);
    }
    // Vertical drop directly at z=10 down to clasp bar at y=140..143
    for (let y = 140; y <= 143; y += 1) {
      store.put(sx, y, 10, r.ochreDk, 'fabric', 'chest', 'CHEST', false);
      store.put(sx + side, y, 10, r.oilDk, 'fabric', 'chest', 'CHEST', false);
    }
  }

  // Front storm clasp bridge across upper sternum (y=140..142, z=10)
  for (let x = -14; x <= 13; x += 1) {
    const isClasp = Math.abs(x + 0.5) <= 2.6;
    const isToggle = x === -5 || x === 4;
    const col = isClasp ? r.brassHi : isToggle ? r.brassDk : r.ochreDk;
    const mat = isClasp || isToggle ? 'brass' : 'fabric';
    store.put(x, 140, 10, col, mat, 'chest', 'CHEST', false);
    store.put(x, 141, 10, isClasp ? r.brass : r.oilDk, isClasp ? 'brass' : 'fabric', 'chest', 'CHEST', false);
  }
}

function sculptOilskinDrape(store, pal) {
  const r = pal.raw;
  // Long storm oilskin rear drape: cloth: true, bound to chest (BACK), strictly z <= -14
  for (let y = 58; y <= 135; y += 1) {
    const f = (135 - y) / 77;
    const halfWidth = 17.5 + f * 9.5;
    const zOuter = -14 - Math.round(f * 3.8);
    const waveAmp = 0.6 + f * 1.1;
    for (let x = Math.round(-0.5 - halfWidth); x <= Math.round(-0.5 + halfWidth); x += 1) {
      const nx = (x + 0.5) / halfWidth;
      const pleat = Math.round(Math.sin(nx * Math.PI * 3.0) * waveAmp);
      const zBack = Math.min(-14, zOuter + pleat);
      const hemCut = 58 + Math.round((1 - Math.abs(nx)) * 3.0);
      if (y < hemCut) continue;

      const isEdge = Math.abs(Math.abs(x + 0.5) - halfWidth) < 1.3;
      const isHem = y <= hemCut + 3;
      const isStormRib = Math.abs(nx) < 0.08 || Math.abs(Math.abs(nx) - 0.42) < 0.055;
      const isGrommet = y === hemCut + 2 && (Math.abs(x + 0.5) === 8 || Math.abs(x + 0.5) === 16);
      const n = harborHash(x, y, zBack);

      let col = r.oil;
      let mat = 'fabric';
      if (isGrommet) {
        col = r.brass;
        mat = 'brass';
      } else if (isHem) {
        col = y === hemCut ? r.ironDk : r.ochreDk;
        mat = y === hemCut ? 'iron' : 'fabric';
      } else if (isEdge) {
        col = r.oilDk;
      } else if (isStormRib) {
        col = n > 0.5 ? r.ochre : r.ochreDk;
      } else if (n > 0.85) {
        col = r.oilSalt;
      } else if (n > 0.52) {
        col = r.oilHi;
      } else if (n < 0.18) {
        col = r.oilDk;
      }
      store.put(x, y, zBack, col, mat, 'chest', 'BACK', true);
      if (zBack <= -15 && y > hemCut + 1) {
        const innerCol = y % 7 === 0 ? r.flannel : r.flannelDk;
        store.put(x, y, zBack + 1, innerCol, 'silk', 'chest', 'BACK', true);
      }
    }
  }
}

function packWearable(store) {
  const buckets = new Map();
  for (const v of store.byCoord.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const [bone, voxels] of buckets.entries()) {
    wearableParts.push({ bone, voxels });
  }
  return {
    id: GARMENT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOXEL_SIZE_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: LAYER_INDEX,
    occludesBodyRegions: [],
    wearableParts,
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
}

function populateGridFromWearable(wearable, lodLevel) {
  const grid = new VoxelCraftGrid(80, 172, 48, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });
  const matIndex = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  const decimate = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (((v.x + v.y + v.z) & 1) !== 0)) continue;
      const gx = v.x + 40;
      const gy = v.y;
      const gz = v.z + 28;
      if (gx >= 0 && gx < 80 && gy >= 0 && gy < 172 && gz >= 0 && gz < 48) {
        grid.set(gx, gy, gz, v.color, matIndex.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = buildOilskinPalette(opts);
  const store = makeOilskinStore();

  sculptStormCollar(store, pal);
  sculptShoulderYoke(store, pal);
  sculptOilskinDrape(store, pal);

  const wearable = packWearable(store);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const grid = populateGridFromWearable(wearable, lod);
  const handle = buildCraftAssetHandle(GARMENT_ID, grid, {
    lodLevel: lod,
    id: GARMENT_ID,
    entryId: GARMENT_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: LAYER_INDEX,
    shellOffsetMeters: SHELL_CLEAR_M,
    clearanceM: SHELL_CLEAR_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_SIZE_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_SIZE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_SIZE_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
