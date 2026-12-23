/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_cloak_shadowweave_night.js
 * Wave-27E Hero Wearable v3 Cape (G-OPT13, L4): Shadowweave Night Cloak.
 * Stealth rogue's long asymmetric tattered swallowtail cloak with high winged dusk-indigo cowl,
 * blackened-iron front harness clasps, and violet emissive rune-tipped hem points.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHADOW_ID = 'c7_cloth_cloak_shadowweave_night';
const STEP = 0.01;
const GAP = 0.032;
const MATS = Object.freeze(['silk', 'iron', 'emissive_rune', 'fabric']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SHADOW_CLOTH = Object.freeze([
  Object.freeze({
    id: 'shadowweave_night_tattered_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.14]),
    widthM: 0.48,
    heightM: 1.14,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.02,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.56,
    damping: 0.18,
    windDrag: 0.52,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHADOW_ID,
  entryId: SHADOW_ID,
  label: 'Shadowweave Night Cloak',
  labelZh: '影织夜行披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: SHADOW_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rgbShift(hex, k) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function buildNightSwatches(dp) {
  const s = dp && typeof dp === 'object' ? dp : {};
  const shadow = normalizeHexNumber(s.primary, 0x1e202b);
  const dusk = normalizeHexNumber(s.secondary, 0x342c4d);
  const wisp = normalizeHexNumber(s.accent, 0x7b5cd6);
  const steel = normalizeHexNumber(s.metal, 0x5c6470);
  return {
    meta: {
      primary: hexNumberToString(shadow),
      secondary: hexNumberToString(dusk),
      accent: hexNumberToString(wisp),
      metal: hexNumberToString(steel),
    },
    shVoid: rgbShift(shadow, 0.72),
    shCore: shadow,
    shMid: rgbShift(shadow, 1.15),
    shLift: rgbShift(shadow, 1.32),
    duskDark: rgbShift(dusk, 0.76),
    duskCore: dusk,
    duskSoft: rgbShift(dusk, 1.16),
    duskTrim: rgbShift(dusk, 1.34),
    wispGlow: rgbShift(wisp, 1.24),
    wispCore: wisp,
    wispDim: rgbShift(wisp, 0.72),
    ironDark: rgbShift(steel, 0.74),
    ironCore: steel,
    ironHi: rgbShift(steel, 1.30),
  };
}

function layShadowCowl(put, c) {
  // High pointed stealth wing-collar behind neck (y=147..164, z=-14..-20)
  for (let y = 147; y <= 164; y += 1) {
    const f = (y - 147) / 17;
    const hw = Math.round(13 - f * 4.5);
    const wingZ = -14 - Math.round(Math.sin(f * Math.PI) * 3.5);
    for (let x = -hw; x <= hw - 1; x += 1) {
      const edgeX = Math.abs(x + 0.5) >= hw - 1.5;
      const tipY = y >= 162;
      for (let z = wingZ - 2; z <= -14; z += 1) {
        if (y > 154 && z > -15) continue;
        const runeTip = tipY && Math.abs(x + 0.5) <= 2;
        const col = runeTip ? c.wispGlow : ((edgeX || y === 164) ? c.duskTrim : (z === -14 ? c.duskCore : c.shCore));
        const mat = runeTip ? 'emissive_rune' : (edgeX ? 'fabric' : 'silk');
        put(x, y, z, col, mat, 'BACK', true);
      }
    }
  }
}

function layHarnessAndYoke(put, c) {
  // Rigid shoulder yoke bridging back to front (y=150)
  for (let x = -17; x <= 16; x += 1) {
    const ax = Math.abs(x + 0.5);
    for (let z = -15; z <= 3; z += 1) {
      if (ax < 6.5 && z >= -7 && z <= 3) continue;
      const edge = ax >= 15.0;
      put(x, 150, z, edge ? c.duskTrim : c.shCore, edge ? 'fabric' : 'silk', z >= 0 ? 'CHEST' : 'BACK', false);
      if (ax >= 12.5 && z >= -13 && z <= 1) {
        put(x, 151, z, c.shLift, 'silk', 'BACK', false);
      }
    }
  }
  // Front lapels + crossed blackened-iron stealth harness clasp (z=11..12)
  for (const side of [-1, 1]) {
    const xStart = side < 0 ? -11 : 6;
    const xEnd = side < 0 ? -7 : 10;
    for (let x = xStart; x <= xEnd; x += 1) {
      for (let z = 3; z <= 11; z += 1) {
        put(x, 150, z, c.duskCore, 'silk', 'CHEST', false);
      }
      for (let y = 138; y <= 149; y += 1) {
        put(x, y, 11, y === 138 ? c.wispDim : c.shCore, y === 138 ? 'emissive_rune' : 'silk', 'CHEST', false);
      }
    }
  }
  // Diagonal strap crossing from upper left to lower right front chest
  for (let x = -10; x <= 9; x += 1) {
    const sy = Math.round(144 - x * 0.28);
    for (let dy = -1; dy <= 1; dy += 1) {
      const y = sy + dy;
      const isBuckle = (x >= -5 && x <= -3) || (x >= 3 && x <= 5);
      if (isBuckle) {
        put(x, y, 11, c.ironCore, 'iron', 'CHEST', false);
        put(x, y, 12, dy === 0 ? c.wispCore : c.ironHi, dy === 0 ? 'emissive_rune' : 'iron', 'CHEST', false);
      } else {
        put(x, y, 11, dy === 1 ? c.duskTrim : c.shVoid, 'fabric', 'CHEST', false);
      }
    }
  }
}

function laySwallowtailCurtain(put, c) {
  // Dramatic long tattered swallowtail falling down to y=32 on left & center-right split tails
  for (let x = -23; x <= 21; x += 1) {
    const fx = x + 0.5;
    // Deep center cleft + asymmetric long outer points
    const cleft = Math.max(0, 1 - Math.abs(fx - 1.5) / 5.5) * 44;
    const rightLift = Math.max(0, fx * 0.55);
    const tooth = Math.abs(((x + 30) % 7) - 3) * 4.2;
    const floorY = Math.round(32 + cleft + rightLift + tooth);
    for (let y = floorY; y <= 148; y += 1) {
      const f = (148 - y) / 116;
      const maxX = 16 + f * 7.5;
      if (Math.abs(fx) > maxX) continue;
      const wave = Math.round(Math.sin(fx * 0.36 + f * 3.0) * 1.1);
      const zOut = Math.min(-14, Math.round(-15.0 - f * 10.5 + wave));
      const isTipGlow = y <= floorY + 2;
      const isInnerGlow = y === floorY + 3 && (Math.abs(x) % 2 === 0);
      const isEdgeTrim = Math.abs(fx) >= maxX - 1.6;
      const weave = (Math.floor((x + 25) / 3) + Math.floor(y / 6)) % 4;
      for (let d = 0; d < 2; d += 1) {
        const z = zOut - d;
        if (isTipGlow) {
          put(x, y, z, d === 1 ? c.wispGlow : c.wispCore, 'emissive_rune', 'BACK', true);
        } else if (isInnerGlow) {
          put(x, y, z, c.wispDim, 'emissive_rune', 'BACK', true);
        } else if (isEdgeTrim) {
          put(x, y, z, d === 1 ? (y % 6 < 3 ? c.duskTrim : c.duskSoft) : c.duskDark, 'fabric', 'BACK', true);
        } else {
          const base = d === 0 ? c.duskDark : (weave === 0 ? c.shLift : (weave === 1 ? c.shMid : (weave === 3 ? c.shVoid : c.shCore)));
          put(x, y, z, base, 'silk', 'BACK', true);
        }
      }
    }
  }
}

function createShadowGrid(voxels, downscale) {
  const idxMap = { silk: 1, iron: 2, emissive_rune: 3, fabric: 4 };
  let xLo = Infinity, yLo = Infinity, zLo = Infinity;
  let xHi = -Infinity, yHi = -Infinity, zHi = -Infinity;
  for (const v of voxels) {
    xLo = Math.min(xLo, v.x); yLo = Math.min(yLo, v.y); zLo = Math.min(zLo, v.z);
    xHi = Math.max(xHi, v.x); yHi = Math.max(yHi, v.y); zHi = Math.max(zHi, v.z);
  }
  const s = downscale ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.floor((xHi - xLo) / s) + 3,
    Math.floor((yHi - yLo) / s) + 3,
    Math.floor((zHi - zLo) / s) + 3,
    { voxelSizeMeters: STEP * s, materialKeys: MATS },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - xLo) / s) + 1,
      Math.floor((v.y - yLo) / s) + 1,
      Math.floor((v.z - zLo) / s) + 1,
      v.color,
      idxMap[v.material] ?? 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const c = buildNightSwatches(o.dyePalette);
  const store = new Map();
  const put = (x, y, z, color, material, region, cloth) => {
    if (y < 128 && z > -6) return;
    if (cloth && z > -14) return;
    store.set(
      `${x}:${y}:${z}`,
      cloth
        ? { x, y, z, color, material, bone: 'chest', region, cloth: true }
        : { x, y, z, color, material, bone: 'chest', region },
    );
  };

  layHarnessAndYoke(put, c);
  layShadowCowl(put, c);
  laySwallowtailCurtain(put, c);

  const voxels = Array.from(store.values());
  const wearable = {
    id: SHADOW_ID,
    name: 'Shadowweave Night Cloak',
    voxelSizeMeters: STEP,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const vg = createShadowGrid(voxels, lodLevel >= 1);
  const handle = buildCraftAssetHandle(SHADOW_ID, vg, {
    lodLevel,
    id: SHADOW_ID,
    entryId: SHADOW_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: SHADOW_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid: vg,
    materialKeys: MATS,
    dyePalette: c.meta,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
