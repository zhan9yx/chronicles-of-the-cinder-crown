/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_cloak_fur_collar_mantle.js
 * Wave-27D Hero Wearable v3 Cloak Backpiece (L4): Fur Collar Mantle.
 * Plush timber-wolf fur ruff collar wrapping neck and shoulders over a spruce-wool
 * floor-skimming mantle lined in burgundy silk, iron front clasp, and dynamic rear drape.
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

const MANTLE_ID = 'c6_rc_cloak_fur_collar_mantle';
const VOX_SIZE = 0.01;
const GAP_M = 0.042;
const MAT_KEYS = Object.freeze(['fur', 'fabric', 'silk', 'iron']);
const MAT_INDEX = Object.freeze({ fur: 1, fabric: 2, silk: 3, iron: 4 });
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const MANTLE_CLOTH_META = Object.freeze([
  Object.freeze({
    id: 'fur_collar_mantle_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.56,
    heightM: 0.94,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.02,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.74,
    damping: 0.24,
    windDrag: 0.32,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MANTLE_ID,
  entryId: MANTLE_ID,
  label: 'Fur Collar Mantle',
  labelZh: '毛领厚披肩斗篷',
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
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: MANTLE_CLOTH_META,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveFurMantlePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const spruce = normalizeHexNumber(s.primary, 0x263f38);
  const wolfFur = normalizeHexNumber(s.secondary, 0xc2bcb0);
  const burgundy = normalizeHexNumber(s.accent, 0x73232c);
  const iron = normalizeHexNumber(s.metal, 0x8a939e);
  return {
    primary: hexNumberToString(spruce),
    secondary: hexNumberToString(wolfFur),
    accent: hexNumberToString(burgundy),
    metal: hexNumberToString(iron),
    swatches: {
      spruceBase: spruce,
      spruceShade: scaleLinearHex(spruce, 0.72),
      spruceDeep: scaleLinearHex(spruce, 0.50),
      spruceHi: scaleLinearHex(spruce, 1.24),
      furLight: scaleLinearHex(wolfFur, 1.08),
      furMid: wolfFur,
      furShade: scaleLinearHex(wolfFur, 0.78),
      furTip: scaleLinearHex(wolfFur, 0.58),
      silkBase: burgundy,
      silkShade: scaleLinearHex(burgundy, 0.68),
      silkHi: scaleLinearHex(burgundy, 1.28),
      ironBase: iron,
      ironDark: scaleLinearHex(iron, 0.56),
      ironBright: scaleLinearHex(iron, 1.26),
    },
  };
}

function blockShade(x, y, z, baseHex, darkHex, hiHex) {
  const cell = ((Math.floor(x / 3) * 7) ^ (Math.floor(y / 3) * 13) ^ (Math.floor(z / 2) * 5)) & 7;
  if (cell === 0 || cell === 5) return darkHex;
  if (cell === 3) return hiHex;
  return baseHex;
}

function generateMantleVoxels(pal) {
  const sw = pal.swatches;
  const map = new Map();
  const put = (x, y, z, color, material, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const key = `${ix},${iy},${iz}`;
    const canonRegion = region === 'FRONT' ? 'CHEST' : region;
    map.set(key, cloth
      ? { x: ix, y: iy, z: iz, color, material, bone: 'chest', region: canonRegion, cloth: true }
      : { x: ix, y: iy, z: iz, color, material, bone: 'chest', region: canonRegion });
  };

  // 1. Rear flowing spruce-wool mantle drape (y=50..146, strictly z <= -14)
  for (let y = 50; y <= 146; y += 1) {
    const drop = (146 - y) / 96;
    const halfW = 14 + drop * 13.5;
    // Slight inward flare at top connecting to back collar, sweeping well past thigh.L in step pose
    const zOuterBase = -15.5 - drop * 9.5;
    const swayX = Math.sin(drop * Math.PI * 1.1) * 1.2;
    const stepsX = Math.ceil(halfW * 2);
    for (let i = 0; i <= stepsX; i += 1) {
      const nx = (i / stepsX) * 2 - 1;
      const dx = nx * halfW;
      const px = Math.round(-0.5 + swayX + dx);
      // Curved cylindrical wrap stays strictly <= -14
      const wrap = (nx * nx) * 2.1;
      const pleat = Math.cos(nx * Math.PI * 4) * (1.5 * Math.pow(drop, 0.8));
      const outerZ = Math.min(-15, Math.round(zOuterBase + wrap + pleat));
      const innerZ = Math.min(-14, outerZ + 1);

      // Rounded arched hem edge at very bottom
      const hemCutoff = 50 + Math.round(Math.pow(Math.abs(nx), 2.4) * 5);
      if (y < hemCutoff) continue;

      const isFurHem = y <= hemCutoff + 8;
      const isFurBorder = Math.abs(nx) > 0.90;
      const isGoldStripe = !isFurHem && !isFurBorder && y >= hemCutoff + 9 && y <= hemCutoff + 10;

      if (isFurHem || isFurBorder) {
        const tuft = ((Math.floor(px / 2) + Math.floor(y / 2)) % 3 === 0) ? sw.furTip
          : ((Math.floor(px / 2) + Math.floor(y / 3)) % 2 === 0) ? sw.furShade : sw.furLight;
        put(px, y, outerZ, tuft, 'fur', 'BACK', true);
        put(px, y, innerZ, sw.furMid, 'fur', 'BACK', true);
      } else if (isGoldStripe) {
        put(px, y, outerZ, blockShade(px, y, outerZ, sw.silkBase, sw.silkShade, sw.silkHi), 'silk', 'BACK', true);
        put(px, y, innerZ, sw.silkBase, 'silk', 'BACK', true);
      } else {
        const isValley = pleat > 0.4;
        const outerCol = isValley
          ? sw.spruceDeep
          : blockShade(px, y, outerZ, sw.spruceBase, sw.spruceShade, sw.spruceHi);
        put(px, y, outerZ, outerCol, 'fabric', 'BACK', true);
        put(px, y, innerZ, blockShade(px, y, innerZ, sw.silkBase, sw.silkShade, sw.silkHi), 'silk', 'BACK', true);
      }
    }
  }

  // 2. Rigid shoulder-back gusset connecting rear collar (z=-9..-14) to top of drape (y=142..149)
  for (let y = 142; y <= 149; y += 1) {
    const t = (y - 142) / 7;
    const hw = 14 - t * 3.5;
    for (let x = Math.round(-0.5 - hw); x <= Math.round(-0.5 + hw); x += 1) {
      const nx = (x + 0.5) / Math.max(1, hw);
      const zStart = Math.round(-10 - (1 - t) * 4.5 + nx * nx * 1.2);
      const zEnd = Math.round(-16 + nx * nx * 1.5);
      for (let z = Math.min(zStart, zEnd); z <= Math.max(zStart, zEnd); z += 1) {
        if (y <= 145 && z > -13) continue;
        const col = blockShade(x, y, z, sw.spruceBase, sw.spruceShade, sw.spruceHi);
        put(x, y, z, col, 'fabric', 'BACK', false);
      }
    }
  }

  // 3. Plush tufted timber-wolf fur ruff collar wrapping neck and upper shoulders (y=141..155)
  const ruffCenterX = -0.5;
  const ruffCenterZ = -2.5;
  const ringSteps = 96;
  for (let a = 0; a < ringSteps; a += 1) {
    const ang = (a / ringSteps) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    // Open front throat V-gap at +Z
    if (sa > 0.78 && Math.abs(ca) < 0.34) continue;
    const rx = 11.5 + (sa < 0 ? 2.5 : 0);
    const rz = sa < 0 ? 11.5 : 13.8;
    const bx = ruffCenterX + ca * rx;
    const bz = ruffCenterZ + sa * rz;
    const by = 148.5 - sa * 3.2;
    const tuftR = 3.2 + Math.sin(a * 0.7) * 0.65;

    for (let dy = -Math.ceil(tuftR); dy <= Math.ceil(tuftR); dy += 1) {
      for (let dr = -Math.ceil(tuftR); dr <= Math.ceil(tuftR); dr += 1) {
        const d = Math.hypot(dy, dr);
        if (d > tuftR) continue;
        const px = Math.round(bx + ca * dr);
        const py = Math.round(by + dy);
        const pz = Math.round(bz + sa * dr);
        // Keep clear of neck (x=[-6,5], y=[144,158], z=[-7,2]) and chest (y<=148, z=[-12,10])
        if (py >= 144 && py <= 158 && px >= -7 && px <= 6 && pz >= -8 && pz <= 3) continue;
        if (py <= 148 && px >= -18 && px <= 17 && pz >= -12 && pz <= 10) continue;
        if (py < 138) continue;
        const isOuterTip = d > tuftR - 1.1;
        const col = isOuterTip
          ? ((px + py + pz) % 2 === 0 ? sw.furTip : sw.furShade)
          : blockShade(px, py, pz, sw.furMid, sw.furShade, sw.furLight);
        put(px, py, pz, col, 'fur', sa < 0 ? 'BACK' : 'FRONT', false);
      }
    }
  }

  // 4. Broad rigid shoulder-mantle capelet cap connecting ruff to front chest tabs (y=139..148)
  for (let x = -15; x <= 14; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax < 5.5) continue;
    for (let z = -15; z <= 12; z += 1) {
      if (z > -12 && z < 10 && ax < 14) continue;
      // Curve gently down toward the front clasp
      const yTop = z > 4 ? 146 - Math.round((z - 4) * 0.4) : 147;
      const yBot = z > 8 ? 139 : 143;
      for (let y = yBot; y <= yTop; y += 1) {
        if (y <= 148 && z >= -11 && z <= 10) continue;
        const isRim = y === yBot;
        const col = isRim ? sw.furShade : blockShade(x, y, z, sw.spruceBase, sw.spruceShade, sw.spruceHi);
        put(x, y, z, col, isRim ? 'fur' : 'fabric', z < 0 ? 'BACK' : 'FRONT', false);
      }
    }
  }

  // 5. Front chest bridge strap + forged iron double-ring clasp (y=136..142, z=11..13)
  for (let x = -9; x <= 8; x += 1) {
    const zCurve = Math.abs(x + 0.5) > 6 ? 11 : 12;
    for (let y = 138; y <= 141; y += 1) {
      const isPlate = Math.abs(x + 0.5) <= 2.5 && y >= 138 && y <= 141;
      const isBar = Math.abs(x + 0.5) <= 4.5 && (y === 139 || y === 140);
      if (isPlate || isBar) {
        const isEye = Math.abs(x + 0.5) === 0.5 && (y === 139 || y === 140);
        const col = isEye ? sw.ironDark : blockShade(x, y, zCurve + 1, sw.ironBase, sw.ironDark, sw.ironBright);
        put(x, y, zCurve, col, 'iron', 'FRONT', false);
        put(x, y, zCurve + 1, isPlate ? sw.ironBright : sw.ironBase, 'iron', 'FRONT', false);
      } else {
        put(x, y, zCurve, blockShade(x, y, zCurve, sw.silkBase, sw.silkShade, sw.silkHi), 'silk', 'FRONT', false);
        if (Math.abs(x + 0.5) > 5) {
          put(x, y, zCurve - 1, sw.spruceDeep, 'fabric', 'FRONT', false);
        }
      }
    }
  }
  // Connect front clasp edges cleanly up into the fur ruff collar (y=141..149)
  for (const side of [-1, 1]) {
    for (let dx = 6; dx <= 8; dx += 1) {
      const px = Math.round(-0.5 + side * dx);
      for (let y = 141; y <= 149; y += 1) {
        if (y <= 147) {
          put(px, y, 11, sw.spruceDeep, 'fabric', 'FRONT', false);
          put(px, y, 12, blockShade(px, y, 12, sw.furMid, sw.furShade, sw.furLight), 'fur', 'FRONT', false);
        } else {
          for (let z = 9; z <= 11; z += 1) {
            put(px, y, z, blockShade(px, y, z, sw.furMid, sw.furShade, sw.furLight), 'fur', 'FRONT', false);
          }
        }
      }
    }
  }

  return Array.from(map.values());
}

function voxelsToGrid(voxels) {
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
  const pad = 2;
  const sx = (maxX - minX + 1) + pad * 2;
  const sy = (maxY - minY + 1) + pad * 2;
  const sz = (maxZ - minZ + 1) + pad * 2;
  const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOX_SIZE, materialKeys: MAT_KEYS });
  for (const v of voxels) {
    const mi = MAT_INDEX[v.material] || 1;
    g.set(v.x - minX + pad, v.y - minY + pad, v.z - minZ + pad, v.color, mi);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveFurMantlePalette(o);
  const voxels = generateMantleVoxels(pal);

  const wearable = {
    id: MANTLE_ID,
    name: 'Fur Collar Mantle',
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = typeof o.lodLevel === 'number' ? o.lodLevel : (o.lod === 1 ? 1 : 0);
  const g = voxelsToGrid(voxels);
  const handle = buildCraftAssetHandle(MANTLE_ID, g, {
    lodLevel,
    id: MANTLE_ID,
    entryId: MANTLE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: MANTLE_CLOTH_META,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid: g,
    clothParts: MANTLE_CLOTH_META,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
