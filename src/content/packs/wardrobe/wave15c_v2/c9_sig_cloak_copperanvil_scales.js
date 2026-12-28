/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_cloak_copperanvil_scales.js
 * Wave-27A V3 Iconic Hero Garment (L4, cloak_backpiece / cape): Copperanvil Scale Cloak.
 * Forged dwarven copper-and-gunmetal overlapping scale mantle descending into a
 * soot-black anvil-crested heavy cape with twin bronze clasps, chain bar, and clothPanel.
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

const GARMENT_ID = 'c9_sig_cloak_copperanvil_scales';
const VOX_SIZE = 0.01;
const SHELL_GAP = 0.032;
const SEMANTIC_MATS = Object.freeze(['scale', 'brass', 'forged_metal', 'fabric', 'scale']);
const PRESERVE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_PANEL = Object.freeze({
  pinnedEdge: 'top',
  minClearanceM: 0.025,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GARMENT_ID,
  entryId: GARMENT_ID,
  label: 'Copperanvil Scale Cloak',
  labelZh: 'Copperanvil Scale Cloak',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: SHELL_GAP,
  clearanceM: SHELL_GAP,
  optTier: 'V3-HERO',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: PRESERVE_ZONES,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: CLOTH_PANEL,
  sourceRefPath: 'src/content/packs/wardrobe/wave15c_v2/c9_sig_cloak_copperanvil_scales.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveFoundryPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const copper = normalizeHexNumber(dp.primary, 0xb86437);
  const soot = normalizeHexNumber(dp.secondary, 0x26252b);
  const ember = normalizeHexNumber(dp.accent, 0xe88a32);
  const iron = normalizeHexNumber(dp.metal, 0x5c636b);
  return {
    primary: hexNumberToString(copper),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(ember),
    metal: hexNumberToString(iron),
    swatches: {
      copperBright: scaleLinearHex(copper, 1.32),
      copperMid: copper,
      copperBurnished: scaleLinearHex(copper, 0.78),
      copperDark: scaleLinearHex(copper, 0.56),
      sootLight: scaleLinearHex(soot, 1.35),
      sootMid: soot,
      sootDeep: scaleLinearHex(soot, 0.72),
      emberCore: scaleLinearHex(ember, 1.25),
      emberRim: ember,
      emberSmolder: scaleLinearHex(ember, 0.68),
      ironLight: scaleLinearHex(iron, 1.26),
      ironMid: iron,
      ironShadow: scaleLinearHex(iron, 0.64),
      brassBright: 0xd9a74c,
      brassDark: 0x8f6626,
    },
  };
}

function createVoxelLedger() {
  const cells = new Map();
  function put(x, y, z, color, material, bone, region, cloth = false) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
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
    cells.set(key, entry);
  }
  function values() {
    return Array.from(cells.values());
  }
  return { put, values, has: (x, y, z) => cells.has(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`) };
}

function isInsideAnvilMask(dx, y) {
  // Iconic dwarven anvil silhouette centered on back cape y=76..102
  if (y >= 95 && y <= 102 && Math.abs(dx) <= 9) return true;
  if (y >= 90 && y <= 94 && Math.abs(dx) <= 6) return true;
  if (y >= 84 && y <= 89 && Math.abs(dx) <= 4) return true;
  if (y >= 78 && y <= 83 && Math.abs(dx) <= 6) return true;
  if (y >= 74 && y <= 77 && Math.abs(dx) <= 8) return true;
  return false;
}

function layScaleCourse(ledger, sw) {
  // Staggered overlapping forged copper & iron scale drape across upper cape (y=114..138)
  // Smooth cliff-free A-line concentric inner arc (halfSpan=13..16.5, z=-18 center curving to -16 sides)
  for (let y = 114; y <= 138; y += 1) {
    const rise = (y - 114) / 24;
    const halfSpan = Math.round(16.5 - rise * 3.5);
    const zCenter = -18 + rise * 0.8;
    const rowIdx = Math.floor(y / 3);
    const stagger = (rowIdx % 2) * 2;
    for (let x = -halfSpan; x <= halfSpan; x += 1) {
      const edgeNorm = Math.abs(x) / Math.max(1, halfSpan);
      const innerZ = Math.min(-16, Math.round(zCenter + edgeNorm * edgeNorm * 2.4));
      const cellX = (x + stagger + 40) % 4;
      const cellY = y % 3;
      const isScaleLip = cellY === 0 || cellX === 0;
      const isSpinePlate = Math.abs(x) <= 2;

      const mat = isSpinePlate ? 'forged_metal' : (isScaleLip ? 'brass' : 'scale');
      let col = sw.copperMid;
      if (isSpinePlate) {
        col = (y % 2 === 0) ? sw.ironLight : sw.ironMid;
      } else if (isScaleLip) {
        col = cellY === 0 ? sw.copperDark : sw.ironShadow;
      } else if (cellY === 2) {
        col = sw.copperBright;
      } else if ((rowIdx + x) % 5 === 0) {
        col = sw.copperBurnished;
      }

      ledger.put(x, y, innerZ, col, mat, 'chest', 'BACK', true);
      if ((cellY === 2 || cellX === 2) && !isScaleLip && edgeNorm < 0.92) {
        ledger.put(x, y, innerZ - 1, isSpinePlate ? sw.ironLight : sw.copperBright, mat, 'chest', 'BACK', true);
      }
      if (isSpinePlate && y >= 116) {
        ledger.put(x, y, innerZ - 1, sw.brassBright, 'brass', 'chest', 'BACK', true);
        if (y % 2 === 0) {
          ledger.put(x, y, innerZ - 2, sw.ironLight, 'forged_metal', 'chest', 'BACK', true);
        }
      }
    }
  }
}

function forgeLowerCape(ledger, sw) {
  // Heavy angular soot-black fabric cape with ember chevron border and raised copper anvil crest
  // Smooth cliff-free A-line concentric quadratic inner arc clears gnome long_ears, halfling upperArm & dwarf/orc legs
  for (let y = 49; y <= 114; y += 1) {
    const drop = (114 - y) / 65;
    const baseHalfW = 16.5 + drop * 6.0;
    const hemTrim = y < 60 ? (60 - y) * 0.45 : 0;
    const halfW = Math.round(baseHalfW - hemTrim);
    const zCenter = y >= 112 ? -18 : (y >= 74 ? -20 : -20.5);

    for (let x = -halfW; x <= halfW; x += 1) {
      const nx = Math.abs(x) / Math.max(1, halfW);
      const chevronFloor = 49 + Math.floor(nx * 2);
      if (y < chevronFloor) continue;

      const innerZ = Math.min(-16, Math.round(zCenter + nx * nx * 3.2));

      const isEdge = Math.abs(x) >= halfW - 1;
      const isHem = y <= chevronFloor + 2;
      const isRib = Math.abs(x) === 10 || Math.abs(x) === 11;
      const isAnvil = isInsideAnvilMask(x, y);

      let col = sw.sootMid;
      let mat = 'fabric';
      if (isAnvil) {
        const inner = isInsideAnvilMask(x, y - 1) && isInsideAnvilMask(x, y + 1) && isInsideAnvilMask(x - 1, y) && isInsideAnvilMask(x + 1, y);
        col = inner ? sw.copperBright : sw.brassDark;
        mat = inner ? 'scale' : 'brass';
        ledger.put(x, y, innerZ - 1, inner ? sw.emberCore : sw.copperMid, inner ? 'scale' : 'brass', 'chest', 'BACK', true);
        if (inner) {
          ledger.put(x, y, innerZ - 2, sw.emberCore, 'scale', 'chest', 'BACK', true);
        }
      } else if (isHem) {
        col = (y === chevronFloor || y === chevronFloor + 1) ? sw.emberCore : sw.emberRim;
        mat = 'scale';
      } else if (isEdge) {
        col = (y % 4 === 0) ? sw.emberSmolder : sw.copperBurnished;
        mat = (y % 4 === 0) ? 'scale' : 'forged_metal';
      } else if (isRib) {
        col = (y % 3 === 0) ? sw.ironLight : sw.ironShadow;
        mat = 'forged_metal';
      } else if (((x * 3 + y * 5) & 7) === 0) {
        col = sw.sootLight;
      } else if (((x + y) % 5) === 0) {
        col = sw.sootDeep;
      }

      // Smooth concentric inner cloth plane (smallest-r) with fluted 3D outer relief ribs & embossed rivets
      ledger.put(x, y, innerZ, col, mat, 'chest', 'BACK', true);
      if (!isAnvil) {
        const fluted = (Math.abs(x) % 2 === 0) && ((y % 3) !== 1);
        const texturedBack = isRib || isEdge || isHem || fluted;
        if (texturedBack && y <= 113) {
          const zOuter = (y <= chevronFloor + 2 && Math.abs(x) <= 7) ? Math.min(innerZ - 1, -23) : innerZ - 1;
          const outCol = isRib
            ? ((y % 2 === 0) ? sw.ironLight : sw.ironShadow)
            : (isHem ? sw.emberCore : (isEdge ? (y % 2 === 0 ? sw.copperBright : sw.copperBurnished) : ((x + y) % 2 === 0 ? sw.sootLight : sw.sootDeep)));
          const outMat = isRib ? 'forged_metal' : (isHem ? 'scale' : (isEdge ? 'forged_metal' : 'fabric'));
          for (let z = innerZ - 1; z >= zOuter; z -= 1) {
            ledger.put(x, y, z, outCol, outMat, 'chest', 'BACK', true);
          }
          if ((isRib || (isEdge && y % 4 === 0)) && y % 3 === 0 && zOuter > -23) {
            ledger.put(x, y, zOuter - 1, isRib ? sw.brassBright : sw.emberCore, isRib ? 'brass' : 'scale', 'chest', 'BACK', true);
          }
        }
      }
    }
  }
}

function linkForgeCollar(ledger, sw) {
  // Compact rear dwarven gorget collar (x[-12,11], y=134..139, z=-17..-15) clear of upperArm/head/fungal_cap
  for (let x = -12; x <= 11; x += 1) {
    const archY = 138 + (Math.abs(x + 0.5) <= 6 ? 1 : 0);
    for (let y = 134; y <= archY; y += 1) {
      for (let z = -17; z <= -15; z += 1) {
        const ridge = y === archY;
        ledger.put(
          x,
          y,
          z,
          ridge ? sw.brassBright : (x % 3 === 0 ? sw.ironMid : sw.copperMid),
          ridge ? 'brass' : (x % 3 === 0 ? 'forged_metal' : 'scale'),
          'chest',
          'BACK',
          false,
        );
      }
    }
  }

  // Twin rear copper-and-ember anvil clasp medallions on upper back yoke (y=131..136, z=-17..-19)
  for (const side of [-1, 1]) {
    const mxCenter = side < 0 ? -8 : 7;
    for (let y = 131; y <= 136; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const px = mxCenter + dx;
        const border = Math.abs(dx) === 2 || y === 131 || y === 136;
        ledger.put(px, y, -18, border ? sw.brassDark : sw.copperBright, border ? 'brass' : 'scale', 'chest', 'BACK', false);
        if (Math.abs(dx) <= 1 && y >= 132 && y <= 135) {
          ledger.put(px, y, -19, sw.emberCore, 'scale', 'chest', 'BACK', false);
        }
      }
    }
  }

  // Chain-link forged iron bar joining rear left & right clasps (y=133..134, z=-18..-19)
  for (let x = -6; x <= 5; x += 1) {
    const linkUp = ((x + 20) % 2 === 0);
    ledger.put(x, 133, -18, sw.ironShadow, 'forged_metal', 'chest', 'BACK', false);
    ledger.put(x, linkUp ? 134 : 133, -19, linkUp ? sw.ironLight : sw.brassBright, linkUp ? 'forged_metal' : 'brass', 'chest', 'BACK', false);
  }
}

function assembleWearable(opts) {
  const pal = resolveFoundryPalette(opts);
  const ledger = createVoxelLedger();
  layScaleCourse(ledger, pal.swatches);
  forgeLowerCape(ledger, pal.swatches);
  linkForgeCollar(ledger, pal.swatches);

  const byBone = new Map();
  for (const v of ledger.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const boneOrder = ['chest', 'shoulder.L', 'shoulder.R'];
  const wearableParts = [];
  for (const bone of boneOrder) {
    const list = byBone.get(bone);
    if (list && list.length > 0) wearableParts.push({ bone, voxels: list });
  }

  return {
    wearable: {
      id: GARMENT_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: VOX_SIZE,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { ...CLOTH_PANEL },
    },
    pal,
  };
}

function rasterizeGrid(wearable, lodLevel) {
  const matIdx = new Map();
  SEMANTIC_MATS.forEach((m, i) => matIdx.set(m, i + 1));

  const grid = new VoxelCraftGrid(64, 120, 44, {
    voxelSizeMeters: VOX_SIZE,
    materialKeys: SEMANTIC_MATS,
  });

  const surfaceMap = { scale: 'scale', brass: 'metal', forged_metal: 'metal', fabric: 'silk', glaze: 'scale' };
  const paintCache = new Map();
  const getColor = (hex, mat, x, y, z) => {
    const surface = surfaceMap[mat] || 'silk';
    const key = `${surface}:${hex}`;
    let fn = paintCache.get(key);
    if (!fn) {
      fn = makeScaledPaint(surface, hex, VOX_SIZE, { blendBase: 0.14 });
      paintCache.set(key, fn);
    }
    return fn(x, y, z);
  };

  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (((v.x + v.y + v.z) & 1) !== 0 || (v.y & 1) !== 0)) continue;
      const gx = v.x + 32;
      const gy = v.y - 44;
      const gz = v.z + 24;
      if (!grid.inBounds(gx, gy, gz)) continue;
      grid.set(gx, gy, gz, getColor(v.color, v.material, gx, gy, gz), matIdx.get(v.material) || 1);
    }
  }
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = assembleWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = Number.isFinite(opts.lodLevel)
    ? opts.lodLevel
    : (opts.lod === 1 ? 1 : 0);
  const grid = rasterizeGrid(wearable, lodLevel);

  const handle = buildCraftAssetHandle(GARMENT_ID, grid, {
    lodLevel,
    id: GARMENT_ID,
    entryId: GARMENT_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: SHELL_GAP,
    clearanceM: SHELL_GAP,
    optTier: 'V3-HERO',
    hasDynamicCloth: true,
    clothPanel: { ...CLOTH_PANEL },
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SEMANTIC_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
