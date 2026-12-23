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
  // Staggered overlapping forged copper & iron scale drape across upper cape (y=114..143)
  for (let y = 114; y <= 143; y += 1) {
    const rise = (y - 114) / 29;
    const halfSpan = Math.round(20 - rise * 4);
    const baseZ = Math.round(-15 - (1 - rise) * 2);
    const rowIdx = Math.floor(y / 3);
    const stagger = (rowIdx % 2) * 2;
    for (let x = -halfSpan; x <= halfSpan; x += 1) {
      const edgeNorm = Math.abs(x) / Math.max(1, halfSpan);
      const curveZ = baseZ + Math.floor(Math.pow(edgeNorm, 2.2) * 3);
      const safeZ = Math.min(-14, curveZ);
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

      ledger.put(x, y, safeZ, col, mat, 'chest', 'BACK', true);
      if (y % 3 === 2 && !isScaleLip && edgeNorm < 0.85) {
        ledger.put(x, y, safeZ - 1, isSpinePlate ? sw.ironLight : sw.copperBright, mat, 'chest', 'BACK', true);
      }
      if (isSpinePlate && y >= 118) {
        ledger.put(x, y, safeZ - 1, sw.brassBright, 'brass', 'chest', 'BACK', true);
      }
    }
  }
}

function forgeLowerCape(ledger, sw) {
  // Heavy angular soot-black fabric cape with ember chevron border and raised copper anvil crest
  for (let y = 48; y <= 114; y += 1) {
    const drop = (114 - y) / 66;
    const halfW = Math.round(20 + drop * 5);
    const hemFloor = 48 + Math.floor((Math.abs(drop - 0.5) < 1 ? 1 : 0) * 0);
    const baseZ = Math.round(-17 - drop * 3);

    for (let x = -halfW; x <= halfW; x += 1) {
      const nx = Math.abs(x) / Math.max(1, halfW);
      const chevronFloor = 48 + Math.floor(nx * 7);
      if (y < chevronFloor) continue;

      const waveZ = Math.round(Math.cos(nx * Math.PI * 3) * 0.7);
      const zOut = Math.min(-14, baseZ + Math.floor(Math.pow(nx, 2.0) * 3) + waveZ);
      const isEdge = Math.abs(x) >= halfW - 1;
      const isHem = y <= chevronFloor + 2;
      const isRib = Math.abs(x) === 11 || Math.abs(x) === 12;
      const isAnvil = isInsideAnvilMask(x, y);

      let col = sw.sootMid;
      let mat = 'fabric';
      if (isAnvil) {
        const inner = isInsideAnvilMask(x, y - 1) && isInsideAnvilMask(x, y + 1) && isInsideAnvilMask(x - 1, y) && isInsideAnvilMask(x + 1, y);
        col = inner ? sw.copperBright : sw.brassDark;
        mat = inner ? 'scale' : 'brass';
        ledger.put(x, y, zOut - 1, inner ? sw.emberCore : sw.copperMid, inner ? 'scale' : 'brass', 'chest', 'BACK', true);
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

      ledger.put(x, y, zOut, col, mat, 'chest', 'BACK', true);
      if (y >= hemFloor + 4 && y <= 112 && (isRib || (Math.abs(x) < halfW - 2 && ((x + 100) % 2 === 0)))) {
        ledger.put(x, y, zOut + 1, isRib ? sw.ironShadow : sw.sootDeep, isRib ? 'forged_metal' : 'fabric', 'chest', 'BACK', true);
      }
    }
  }
}

function linkForgeCollar(ledger, sw) {
  // Rigid dwarven gorget collar, shoulder scale bridges & twin chest clasps (strictly y >= 135)
  for (let x = -17; x <= 16; x += 1) {
    const archY = 145 + (Math.abs(x) <= 8 ? 2 : 0);
    for (let y = 141; y <= archY; y += 1) {
      const zMin = -15;
      const zMax = y >= 146 ? -10 : -12;
      for (let z = zMin; z <= zMax; z += 1) {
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

  // Symmetrical shoulder bridges & overlapping scale pauldrons
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';

    // Top shoulder strap bridging rear yoke (z=-15) cleanly over shoulder crest to front clasp (z=11)
    for (let z = -15; z <= 11; z += 1) {
      const frac = (z + 15) / 26;
      const sy = z <= -11 ? 145 : (z <= 5 ? 146 : Math.round(146 - ((z - 5) / 6) * 5));
      const sxBase = side < 0 ? -13 : 12;
      const width = z < -5 ? 5 : 4;
      for (let w = 0; w < width; w += 1) {
        const px = sxBase + side * w;
        const isTrim = w === 0 || w === width - 1;
        const targetBone = (Math.abs(px) >= 16 && z >= -7 && z <= 4 && sy >= 145) ? bone : 'chest';
        const targetRegion = targetBone === 'chest' ? (z < 0 ? 'BACK' : 'CHEST') : region;
        ledger.put(
          px,
          sy,
          z,
          isTrim ? sw.brassBright : (Math.floor(frac * 10) % 2 === 0 ? sw.copperBright : sw.ironMid),
          isTrim ? 'brass' : 'scale',
          targetBone,
          targetRegion,
          false,
        );
        if (z <= -11) {
          ledger.put(px, sy - 1, z, sw.copperDark, 'scale', 'chest', 'BACK', false);
        }
        if (z >= 9) {
          ledger.put(px, sy - 1, z, sw.copperDark, 'scale', 'chest', 'CHEST', false);
        }
      }
    }

    // Raised pauldron scale ridges sitting cleanly above shoulder.L/R (y=145..148)
    for (let y = 145; y <= 148; y += 1) {
      const xStart = side < 0 ? -23 : 16;
      const xEnd = side < 0 ? -16 : 22;
      for (let x = xStart; x <= xEnd; x += 1) {
        for (let z = -8; z <= 3; z += 1) {
          if (y === 145 && Math.abs(x) <= 20 && z >= -7 && z <= 2) continue;
          const isRim = y === 148 || z === -8 || z === 3;
          ledger.put(
            x,
            y,
            z,
            isRim ? sw.ironLight : ((Math.abs(x) + z) % 2 === 0 ? sw.copperBright : sw.copperMid),
            isRim ? 'forged_metal' : 'scale',
            bone,
            region,
            false,
          );
        }
      }
    }

    // Front chest anvil clasp medallion (y=135..141, z=10..12)
    for (let y = 135; y <= 141; y += 1) {
      const mxCenter = side < 0 ? -11 : 10;
      for (let dx = -3; dx <= 3; dx += 1) {
        const px = mxCenter + dx;
        const border = Math.abs(dx) === 3 || y === 135 || y === 141;
        ledger.put(px, y, 10, sw.copperDark, 'scale', 'chest', 'CHEST', false);
        ledger.put(px, y, 11, border ? sw.brassDark : sw.copperBright, border ? 'brass' : 'scale', 'chest', 'CHEST', false);
        if (Math.abs(dx) <= 1 && y >= 137 && y <= 139) {
          ledger.put(px, y, 12, sw.emberCore, 'scale', 'chest', 'CHEST', false);
        }
      }
    }
  }

  // Chain-link forged iron bar joining front left & right clasps (y=138..139, z=11..12)
  for (let x = -8; x <= 7; x += 1) {
    const linkUp = ((x + 20) % 2 === 0);
    ledger.put(x, 138, 11, sw.ironShadow, 'forged_metal', 'chest', 'CHEST', false);
    ledger.put(x, linkUp ? 139 : 138, 12, linkUp ? sw.ironLight : sw.brassBright, linkUp ? 'forged_metal' : 'brass', 'chest', 'CHEST', false);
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
