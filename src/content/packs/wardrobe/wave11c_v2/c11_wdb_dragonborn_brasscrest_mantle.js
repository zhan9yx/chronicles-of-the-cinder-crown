/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_dragonborn_brasscrest_mantle.js
 * Wave-27E Hero Wearable v3 Cloak (L4): Dragonborn Brasscrest Mantle.
 * Ceremonial dragonscale war-mantle crowned by ridged angular brass shoulder crests,
 * crimson silk facing, front dragon-clasp gorget, and forked chevron hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CREST_ID = 'c11_wdb_dragonborn_brasscrest_mantle';
const UNIT_M = 0.01;
const MAT_LIST = Object.freeze(['scale', 'brass', 'silk']);
const PANEL_CFG = Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 });

const CLOTH_META = Object.freeze([Object.freeze({
  id: 'brasscrest_cape_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.1]),
  widthM: 0.48,
  heightM: 0.72,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 11]),
  thicknessM: 0.022,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.74,
  damping: 0.28,
  windDrag: 0.34,
  materialId: 'scale',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CREST_ID,
  entryId: CREST_ID,
  label: 'Dragonborn Brasscrest Mantle',
  labelZh: '龙裔铜冠鳞甲斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.025,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'neck']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_META,
  clothPanel: PANEL_CFG,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function clamp8(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function shadeScale(hex, lum) {
  const r = clamp8(((hex >> 16) & 255) + lum);
  const g = clamp8(((hex >> 8) & 255) + lum);
  const b = clamp8((hex & 255) + lum);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function patternOffset(x, y, z, band) {
  const a = Math.floor(x / band);
  const b = Math.floor(y / band);
  const c = Math.floor(z / band);
  return (((a * 37 + b * 61 + c * 19) & 7) - 3) * 6;
}

function stampCrestMantle(colCfg) {
  const cells = new Map();
  const plot = (x, y, z, color, material, region, isCloth = false) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0 || (yi < 128 && zi > -6)) return;
    const item = { x: xi, y: yi, z: zi, color: color >>> 0, material, bone: 'chest', region };
    if (isCloth && zi <= -14) item.cloth = true;
    cells.set(`${xi},${yi},${zi}`, item);
  };

  // Brass gorget collar encircling back & sides of neck (strictly outside body)
  for (let y = 148; y <= 154; y += 1) {
    for (let x = -11; x <= 10; x += 1) {
      for (let z = -14; z <= 5; z += 1) {
        const cx = x + 0.5;
        const cz = z + 2.5;
        const rad = (cx / 9.8) ** 2 + (cz / 8.4) ** 2;
        if (rad < 0.85 || rad > 1.24) continue;
        if (z > 2 && Math.abs(cx) < 4.5) continue;
        const inner = rad < 0.96 && y <= 152;
        const mat = inner ? 'silk' : 'brass';
        const base = inner ? colCfg.lining : colCfg.brass;
        plot(x, y, z, shadeScale(base, patternOffset(x, y, z, 2)), mat, z < 0 ? 'BACK' : 'CHEST', false);
      }
    }
  }

  // Heavy rigid shoulder mantle & front dragon-plate clasp (strictly outside torso/shoulders)
  for (let y = 138; y <= 148; y += 1) {
    for (let x = -21; x <= 20; x += 1) {
      const ax = Math.abs(x + 0.5);
      for (let z = -15; z <= 12; z += 1) {
        const overShoulder = (y >= 145 && ax >= 14 && ax <= 20 && z >= -12 && z <= 7)
          || (y >= 148 && ax >= 9 && ax <= 14 && z >= -12 && z <= 7)
          || (y >= 147 && ax >= 11 && ax <= 14 && z >= -12 && z <= 7);
        const rearYoke = z >= -15 && z <= -12 && ax <= 20 && y >= 139 && y <= 147;
        const frontPlate = z >= 10 && z <= 12 && ax <= 12 && y >= 138 && y <= 144;
        const frontBridge = z >= 7 && z <= 10 && ax <= 12 && y >= 144 && y <= 146;
        const chestBand = y >= 139 && y <= 142 && z >= 11 && ax <= 7;
        const neckLink = y >= 147 && ax <= 10 && z >= -14 && z <= -9;
        if (!overShoulder && !rearYoke && !frontPlate && !frontBridge && !chestBand && !neckLink) continue;

        const isBrassTrim = chestBand || y === 148 || y === 138 || ax >= 18;
        const isLining = y <= 139 && z >= -13 && !chestBand && !frontPlate;
        let mat = 'scale';
        let base = colCfg.scale;
        if (isBrassTrim) {
          mat = 'brass';
          base = colCfg.brass;
        } else if (isLining) {
          mat = 'silk';
          base = colCfg.lining;
        }
        plot(x, y, z, shadeScale(base, patternOffset(x, y, z, 3)), mat, (frontPlate || frontBridge) ? 'CHEST' : 'BACK', false);
      }
    }
  }

  // Flared angular brass dragon crests on both shoulders (sitting cleanly above shoulder line)
  for (const side of [-1, 1]) {
    for (let k = 1; k <= 10; k += 1) {
      const wx = side * (11 + k);
      const peakY = 148 + (k < 6 ? k * 1.4 : (10 - k) * 1.1);
      const baseY = k <= 1 ? 147 : 146;
      for (let y = baseY; y <= Math.round(peakY); y += 1) {
        for (let z = -13; z <= 3; z += 1) {
          if (Math.abs(z + 5) > 7 - Math.floor(k * 0.2)) continue;
          const rim = y >= Math.round(peakY) - 1 || k >= 9 || Math.abs(z + 5) >= 6;
          const mat = rim ? 'brass' : 'scale';
          const base = rim ? colCfg.brass : colCfg.scale;
          plot(wx, y, z, shadeScale(base, patternOffset(wx, y, z, 2)), mat, 'BACK', false);
        }
      }
    }
  }

  // Broad battle mantle rear cloth drape with forked chevron bottom point
  for (let y = 74; y <= 142; y += 1) {
    const f = (142 - y) / 68;
    const width = 16 + f * 9.5;
    const zBack = -14 - Math.round(f * 4.2);

    for (let x = -26; x <= 25; x += 1) {
      const ax = Math.abs(x + 0.5);
      if (ax > width) continue;

      // Deep central chevron point descending to y=74 while outer flanks sit at y=86
      const hemFloor = 74 + Math.round((ax / Math.max(1, width)) * 12);
      if (y < hemFloor) continue;

      const scaleTile = ((Math.floor(x / 3) + Math.floor(y / 3)) & 1) === 0;
      const spineRib = ax <= 1.8;
      const chevronRib = Math.abs((y - 96) - ax * 0.9) <= 1.6 || Math.abs((y - 118) - ax * 0.7) <= 1.4;
      const hemTrim = y <= hemFloor + 2 || ax >= width - 1.6;
      const innerEdge = ax >= width - 3.6 && ax < width - 1.6;

      for (let z = zBack - 1; z <= Math.min(-14, zBack); z += 1) {
        const isInnerFace = z === zBack && z < -14;
        let mat = 'scale';
        let base = colCfg.scale;
        let delta = patternOffset(x, y, z, 3) + (scaleTile ? 8 : -6);

        if (spineRib || chevronRib || hemTrim) {
          mat = 'brass';
          base = colCfg.brass;
          delta = patternOffset(x, y, z, 2);
        } else if (innerEdge || (isInnerFace && y < hemFloor + 8)) {
          mat = 'silk';
          base = colCfg.lining;
          delta = patternOffset(x, y, z, 3);
        }
        plot(x, y, z, shadeScale(base, delta), mat, 'BACK', true);
      }
    }
  }

  return Array.from(cells.values());
}

function makeVoxelGrid(voxels, coarse) {
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  for (let i = 0; i < voxels.length; i += 1) {
    const v = voxels[i];
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const div = coarse ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 1) / div) + 2),
    Math.max(4, Math.ceil((hiY - loY + 1) / div) + 2),
    Math.max(4, Math.ceil((hiZ - loZ + 1) / div) + 2),
    { voxelSizeMeters: UNIT_M * div, materialKeys: MAT_LIST },
  );
  for (let i = 0; i < voxels.length; i += 1) {
    const v = voxels[i];
    const m = MAT_LIST.indexOf(v.material);
    g.set(
      Math.floor((v.x - loX) / div) + 1,
      Math.floor((v.y - loY) / div) + 1,
      Math.floor((v.z - loZ) / div) + 1,
      v.color,
      m >= 0 ? m + 1 : 1,
    );
  }
  g.pruneFloatingVoxels();
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const dye = cfg.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const scale = normalizeHexNumber(dye.primary, 0x244c41);
  const lining = normalizeHexNumber(dye.secondary, 0x842626);
  const brass = normalizeHexNumber(dye.metal, 0xd4a448);

  const voxels = stampCrestMantle({ scale, lining, brass });
  const wearable = {
    id: CREST_ID,
    name: 'Dragonborn Brasscrest Mantle',
    voxelSizeMeters: UNIT_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod >= 1 ? 1 : 0;
  const grid = makeVoxelGrid(voxels, lodLevel >= 1);
  const palette = {
    primary: hexNumberToString(scale),
    secondary: hexNumberToString(lining),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
  };
  const handle = buildCraftAssetHandle(CREST_ID, grid, {
    lodLevel,
    id: CREST_ID,
    entryId: CREST_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    materialId: 'scale',
    clothParts: CLOTH_META,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  const batchCount = handle?.stats?.drawBatches || handle?.stats?.drawCalls || MAT_LIST.length;
  return {
    ...handle,
    stats: { ...(handle.stats || {}), drawBatches: batchCount },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
