/**
 * @file src/content/packs/wardrobe/wave15c_v2/c5_wrd_cloak_clasped_wool_shoulder_capelet.js
 * Wave-27A Hero V3 Cloak (L4, cape): Clasped Wool Shoulder Capelet.
 * Compact heather-wool rain-shedding shoulder capelet with ridged rear tiers,
 * brown binding trim, bronze medallion throat clasp, and rear cloth drape.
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

const CAPELET_KEY = 'c5_wrd_cloak_clasped_wool_shoulder_capelet';
const UNIT_M = 0.01;
const ALLOWED_MATS = Object.freeze(['fabric', 'fur', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAPELET_KEY,
  entryId: CAPELET_KEY,
  label: 'Clasped Wool Shoulder Capelet',
  labelZh: '浮雕胸扣防雨羊毛半身披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.032,
  clearanceM: 0.032,
  optTier: 'G-OPT13',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/wave15c_v2/c5_wrd_cloak_clasped_wool_shoulder_capelet.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixCapeletSwatches(palette) {
  const src = palette && typeof palette === 'object' ? palette : {};
  const heather = normalizeHexNumber(src.primary, 0x4b554a);
  const peat = normalizeHexNumber(src.secondary, 0x313832);
  const binding = normalizeHexNumber(src.leather, 0x5c3e26);
  const bronze = normalizeHexNumber(src.metal, 0xc99442);
  return {
    primary: hexNumberToString(heather),
    secondary: hexNumberToString(peat),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(bronze),
    heather,
    heatherLt: scaleLinearHex(heather, 1.18),
    heatherDk: scaleLinearHex(heather, 0.80),
    peat,
    peatDk: scaleLinearHex(peat, 0.72),
    binding,
    bindingDk: scaleLinearHex(binding, 0.70),
    bronze,
    bronzeHi: scaleLinearHex(bronze, 1.24),
    bronzeDk: scaleLinearHex(bronze, 0.68),
    woolLining: 0x3f473e,
    furTrim: 0x626b60,
  };
}

class CapeletVoxelWriter {
  constructor() {
    this.map = new Map();
  }

  stamp(x, y, z, color, material, bone, region, cloth) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const item = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (cloth) item.cloth = true;
    this.map.set(`${ix},${iy},${iz}`, item);
  }

  list() {
    return Array.from(this.map.values());
  }
}

function sculptCapelet(sw) {
  const w = new CapeletVoxelWriter();

  // Rear tiered rain-shedding capelet drape (y=104..144, cloth: true below y=137, z <= -14)
  for (let y = 104; y <= 144; y += 1) {
    const t = (144 - y) / 40;
    const spanX = 15 + Math.sin(t * Math.PI * 0.58) * 9.5;
    // Scalloped rounded bottom contour
    const ridge = (y === 131 || y === 121 || y === 112) ? -1 : 0;
    const baseZ = -14 - t * 3.6 + ridge;

    for (let x = -Math.ceil(spanX); x <= Math.ceil(spanX); x += 1) {
      const u = x / spanX;
      // Curve bottom hem slightly upward toward edges for graceful capelet arc
      if (y < 110 && Math.abs(u) > 0.65 && y < 104 + (Math.abs(u) - 0.65) * 18) continue;

      const zBack = Math.min(-14, Math.round(baseZ + u * u * 2.4));
      const isBorder = Math.abs(x) >= Math.floor(spanX) - 1;
      const isBottomHem = y <= 107;
      const isRidge = ridge < 0;
      const isUpperYoke = y >= 137;

      let col = sw.heather;
      let mat = 'fabric';
      if (isBottomHem || isBorder) {
        col = (x + y) % 2 === 0 ? sw.binding : sw.bindingDk;
      } else if (isRidge) {
        col = sw.peat;
        mat = 'fur';
      } else if (isUpperYoke) {
        col = (y === 144) ? sw.binding : ((x % 3 === 0) ? sw.heatherLt : sw.peat);
      } else {
        col = ((Math.abs(x) + Math.floor(y / 3)) % 2 === 0) ? sw.heather : sw.heatherDk;
      }

      w.stamp(x, y, zBack, col, mat, 'chest', 'BACK', !isUpperYoke);
      if (y >= 110 && zBack + 1 <= -14) {
        w.stamp(x, y, zBack + 1, isUpperYoke ? sw.woolLining : sw.peatDk, 'fabric', 'chest', 'BACK', !isUpperYoke);
      }
    }
  }

  // Over-shoulder weather cap yoke resting above chest/shoulder envelope (y=145..146)
  for (let x = -19; x <= 18; x += 1) {
    const ax = Math.abs(x + 0.5);
    for (let z = -14; z <= 5; z += 1) {
      if (ax < 14 && z > -9 && z < 5) continue;
      if (ax < 9 && z === 5) continue;
      if (ax > 16 && z > 2) continue;
      const outerRim = ax >= 17 || z === 5 || z === -14;
      const col = outerRim ? sw.binding : (z < -4 ? sw.peat : sw.heatherLt);
      w.stamp(x, 145, z, col, 'fabric', 'chest', z < -2 ? 'BACK' : 'CHEST', false);
      if (ax <= 17 && z >= -13 && z <= 4 && !(ax < 12.5 && z > -9 && z < 4)) {
        w.stamp(x, 146, z, z === -13 ? sw.furTrim : sw.heather, z === -13 ? 'fur' : 'fabric', 'chest', z < -2 ? 'BACK' : 'CHEST', false);
      }
    }
  }
  // Rear yoke bridge connecting y=144 back drape to y=145..146 collar
  for (let x = -14; x <= 13; x += 1) {
    w.stamp(x, 145, -14, sw.binding, 'fabric', 'chest', 'BACK', false);
    w.stamp(x, 146, -13, sw.peat, 'fabric', 'chest', 'BACK', false);
    for (let z = -12; z <= -9; z += 1) {
      w.stamp(x, 146, z, sw.peat, 'fabric', 'chest', 'BACK', false);
    }
  }

  // Curved standing wool collar framing neck (y=147..152, clear of neck x[-6,5], z[-7,2] and chest top)
  for (let y = 147; y <= 152; y += 1) {
    const steps = 60;
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const rx = 10.6 - (y - 147) * 0.25;
      const rz = 8.4 - (y - 147) * 0.2;
      const px = Math.round(Math.cos(th) * rx - 0.5);
      const pz = Math.round(Math.sin(th) * rz - 2.6);
      if (Math.sin(th) > 0.50 && Math.abs(Math.cos(th)) < 0.45) continue;
      const col = y === 152 ? sw.furTrim : (y === 151 ? sw.binding : sw.peat);
      const mat = y === 152 ? 'fur' : 'fabric';
      w.stamp(px, y, pz, col, mat, 'chest', pz < -3 ? 'BACK' : 'CHEST', false);
    }
  }
  // Collar side connectors down to y=146 shoulder cap
  for (const side of [-1, 1]) {
    const cx = side < 0 ? -13 : 12;
    for (let z = -9; z <= 5; z += 1) {
      w.stamp(cx, 146, z, sw.peat, 'fabric', 'chest', z < -2 ? 'BACK' : 'CHEST', false);
    }
  }

  // Front mantle lappets curving cleanly across upper chest to meet the clasp (y=139..145, z=10)
  for (const side of [-1, 1]) {
    for (let y = 139; y <= 145; y += 1) {
      const drop = 145 - y;
      const xStart = side < 0 ? -10 : 3;
      const xEnd = side < 0 ? -4 : 9;
      for (let x = xStart; x <= xEnd; x += 1) {
        if (drop >= 5 && Math.abs(x + 0.5) < 5) continue;
        const isEdge = y === 139 || x === xStart || x === xEnd;
        w.stamp(x, y, 10, isEdge ? sw.binding : sw.heather, 'fabric', 'chest', 'CHEST', false);
      }
    }
    // Bridge front lappets continuously back into the y=145 shoulder yoke
    const bx = side < 0 ? -10 : 9;
    const bx2 = side < 0 ? -11 : 10;
    for (let z = 6; z <= 10; z += 1) {
      w.stamp(bx, 145, z, sw.binding, 'fabric', 'chest', 'CHEST', false);
      w.stamp(bx2, 145, z, sw.heather, 'fabric', 'chest', 'CHEST', false);
    }
    for (let xx = 11; xx <= 14; xx += 1) {
      w.stamp(side < 0 ? -xx - 1 : xx, 145, 5, sw.binding, 'fabric', 'chest', 'CHEST', false);
    }
  }

  // Embossed bronze medallion throat clasp (center x=-0.5, y=142, z=10..11)
  for (let y = 139; y <= 145; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const dist = Math.hypot(dx, y - 142);
      if (dist > 3.2) continue;
      const px = Math.round(dx - 0.5);
      const isBoss = dist <= 1.25;
      const isRing = dist > 2.2;
      w.stamp(
        px,
        y,
        10,
        isRing ? sw.bronzeDk : sw.bronze,
        'brass',
        'chest',
        'CHEST',
        false,
      );
      if (dist <= 2.3) {
        w.stamp(
          px,
          y,
          11,
          isBoss ? sw.bronzeHi : sw.bronze,
          'brass',
          'chest',
          'CHEST',
          false,
        );
      }
    }
  }

  return w.list();
}

function buildWearablePayload(options) {
  const sw = mixCapeletSwatches(options?.dyePalette);
  const voxels = sculptCapelet(sw);
  const groups = {};
  for (const v of voxels) {
    if (!groups[v.bone]) groups[v.bone] = [];
    groups[v.bone].push(v);
  }
  const wearableParts = Object.keys(groups).map((bone) => ({ bone, voxels: groups[bone] }));
  return {
    wearable: {
      id: CAPELET_KEY,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: UNIT_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    },
    voxels,
    sw,
  };
}

function rasterizeGrid(voxels, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const margin = 2;
  const grid = new VoxelCraftGrid(
    hiX - loX + 1 + margin * 2,
    hiY - loY + 1 + margin * 2,
    hiZ - loZ + 1 + margin * 2,
    { voxelSizeMeters: UNIT_M, materialKeys: ALLOWED_MATS },
  );
  const cache = new Map();
  const matSlot = { fabric: 1, fur: 2, brass: 3 };
  const decimate = lodLevel >= 1;

  for (const v of voxels) {
    if (decimate && (((v.x - loX) % 2 !== 0) || ((v.z - loZ) % 2 !== 0))) continue;
    const gx = v.x - loX + margin;
    const gy = v.y - loY + margin;
    const gz = v.z - loZ + margin;
    const pk = `${v.material}:${v.color}`;
    let paintFn = cache.get(pk);
    if (!paintFn) {
      paintFn = makeScaledPaint(v.material === 'brass' ? 'metal' : (v.material === 'fur' ? 'fur' : 'silk'), v.color, UNIT_M, { blendBase: 0.28 });
      cache.set(pk, paintFn);
    }
    grid.set(gx, gy, gz, paintFn(gx, gy, gz), matSlot[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, sw } = buildWearablePayload(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = rasterizeGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(CAPELET_KEY, grid, {
    lodLevel,
    id: CAPELET_KEY,
    entryId: CAPELET_KEY,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.032,
    clearanceM: 0.032,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: ALLOWED_MATS,
    dyePalette: sw,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
