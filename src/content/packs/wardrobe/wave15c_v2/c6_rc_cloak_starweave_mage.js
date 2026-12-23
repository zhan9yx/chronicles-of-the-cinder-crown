/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_cloak_starweave_mage.js
 * Wave-27D Hero Wearable v3 Cloak (G-OPT13, L4): Starweave Astral Mage Cloak.
 * Midnight-celestial wizard cloak with tall crescent-pointed upturned collar,
 * glowing constellation star-nodes on a swallowtail back cape, and moon throat clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MAGE_ID = 'c6_rc_cloak_starweave_mage';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'emissive_rune', 'forged_metal', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const STARWEAVE_CLOTH = Object.freeze([
  Object.freeze({
    id: 'starweave_mage_constellation_cape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.54,
    heightM: 1.24,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.008,
    minClearanceM: 0.03,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.60,
    damping: 0.19,
    windDrag: 0.48,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MAGE_ID,
  entryId: MAGE_ID,
  label: 'Starweave Astral Mage Cloak',
  labelZh: '星织秘法长披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  mountSlot: 'cape',
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: STARWEAVE_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function astralCellTint(hex, x, y, z, cellSpan) {
  const cx = Math.floor(x / cellSpan);
  const cy = Math.floor(y / cellSpan);
  const cz = Math.floor(z / cellSpan);
  const v = ((cx * 31 + cy * 17 + cz * 13) & 3) - 1.5;
  return scaleLinearHex(hex, 1 + v * 0.055);
}

function assembleStarweave(cfg) {
  const s = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const midnight = normalizeHexNumber(s.primary, 0x1a2044);
  const nebula = normalizeHexNumber(s.secondary, 0x42307a);
  const deepIndigo = scaleLinearHex(midnight, 0.72);
  const runeCyan = normalizeHexNumber(s.accent, 0x9de6ff);
  const runeCore = 0xdff8ff;
  const trimSteel = normalizeHexNumber(s.metal, 0xd4dde8);
  const trimBrass = 0xe8bd58;

  const palette = {
    primary: hexNumberToString(midnight),
    secondary: hexNumberToString(nebula),
    accent: hexNumberToString(runeCyan),
    metal: hexNumberToString(trimSteel),
    leather: hexNumberToString(deepIndigo),
  };

  const starCoords = [
    [0, 126], [-8, 114], [9, 108], [-12, 92], [3, 88],
    [13, 76], [-7, 66], [8, 56], [-1, 44],
  ];

  const cells = new Map();
  const stamp = (x, y, z, color, material, isCloth) => {
    const px = Math.round(x);
    const py = Math.round(y);
    const pz = Math.round(z);
    if (py < 128 && pz > -6) return;
    if (isCloth && pz > -14) return;
    const rec = {
      x: px,
      y: py,
      z: pz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region: 'BACK',
    };
    if (isCloth) rec.cloth = true;
    cells.set(`${px},${py},${pz}`, rec);
  };

  // Swallowtail sweeping dorsal cape (y=26..150, strictly z <= -14, cloth: true)
  for (let y = 26; y <= 150; y += 1) {
    const drop = (150 - y) / 124;
    const halfSpan = 14 + drop * 12;
    const zBack = -18 - drop * 8;
    for (let x = -Math.ceil(halfSpan); x <= Math.ceil(halfSpan); x += 1) {
      const ratio = x / Math.max(1, halfSpan);
      const swallowFloor = 26 + Math.round(Math.abs(ratio) * 14);
      if (y < swallowFloor) continue;
      const curveZ = Math.round(zBack + ratio * ratio * 4.5 + Math.sin(ratio * Math.PI * 3) * drop * 1.1);
      const edgeTrim = y <= swallowFloor + 1 || Math.abs(Math.abs(x) - halfSpan) <= 1.3;
      const hitStar = starCoords.some(([sx, sy]) => Math.abs(x - sx) + Math.abs(y - sy) <= 1);
      const innerNebula = Math.abs(ratio) < 0.58 && ((y + x * 2) % 13 < 4);

      const pz = Math.min(-14, curveZ);
      if (hitStar) {
        const core = starCoords.some(([sx, sy]) => x === sx && y === sy);
        stamp(x, y, pz, core ? runeCore : runeCyan, 'emissive_rune', true);
        stamp(x, y, pz - 1, core ? runeCore : runeCyan, 'emissive_rune', true);
      } else if (edgeTrim) {
        stamp(x, y, pz, astralCellTint(trimSteel, x, y, pz, 2), 'forged_metal', true);
      } else {
        const silkHue = innerNebula ? nebula : (y % 9 === 0 ? deepIndigo : midnight);
        stamp(x, y, pz, astralCellTint(silkHue, x, y, pz, 4), 'silk', true);
      }
    }
  }

  // Tall upturned crescent sorcerous collar behind neck and lower head (y=150..176)
  for (let y = 150; y <= 176; y += 1) {
    const rise = (y - 150) / 26;
    const widthX = 13 + rise * 7;
    const backZ = -14 - rise * 4;
    for (let x = -Math.ceil(widthX); x <= Math.ceil(widthX); x += 1) {
      const hornPeak = 171 + Math.round(Math.min(5, Math.abs(x) * 0.25));
      if (y > hornPeak) continue;
      const nx = x / Math.max(1, widthX);
      const pz = Math.round(backZ + nx * nx * 5.0);
      const isCollarRim = y >= hornPeak - 1 || Math.abs(Math.abs(x) - widthX) <= 1.2;
      if (isCollarRim) {
        stamp(x, y, pz, astralCellTint(trimBrass, x, y, pz, 2), 'brass', false);
      } else {
        const col = pz <= -16 ? nebula : midnight;
        stamp(x, y, pz, astralCellTint(col, x, y, pz, 3), 'silk', false);
      }
      stamp(x, y, pz - 1, astralCellTint(midnight, x, y, pz - 1, 3), 'silk', false);
    }
  }

  // Shoulder silk ribbons curving cleanly forward over the chest shoulder crest
  for (const sgn of [-1, 1]) {
    for (let z = -15; z <= 12; z += 1) {
      const sy = z >= -6 && z <= 4 ? 151 : 150;
      for (let w = 9; w <= 13; w += 1) {
        const px = sgn * w;
        const border = w === 13;
        stamp(
          px,
          sy,
          z,
          border ? astralCellTint(trimBrass, px, sy, z, 2) : astralCellTint(nebula, px, sy, z, 3),
          border ? 'brass' : 'silk',
          false,
        );
        stamp(px, sy + 1, z, astralCellTint(midnight, px, sy + 1, z, 3), 'silk', false);
      }
    }
    // Front drop straps descending to crescent moon brooch
    for (let y = 142; y <= 150; y += 1) {
      for (let w = 9; w <= 11; w += 1) {
        stamp(sgn * w, y, 11, astralCellTint(midnight, sgn * w, y, 11, 2), 'silk', false);
        stamp(sgn * w, y, 12, astralCellTint(trimSteel, sgn * w, y, 12, 2), 'forged_metal', false);
      }
    }
  }

  // Crescent moon astral throat clasp spanning chest (y=141..145, z=12..13)
  for (let x = -9; x <= 9; x += 1) {
    const midStar = Math.abs(x) <= 2;
    for (let y = 142; y <= 144; y += 1) {
      if (Math.abs(x) <= 4 && y === 142) {
        stamp(x, y, 13, runeCyan, 'emissive_rune', false);
      }
      stamp(
        x,
        y,
        12,
        midStar ? runeCore : astralCellTint(trimSteel, x, y, 12, 2),
        midStar ? 'emissive_rune' : 'forged_metal',
        false,
      );
    }
  }

  const voxels = [...cells.values()];
  const wearable = {
    id: MAGE_ID,
    name: 'Starweave Astral Mage Cloak',
    voxelSizeMeters: VOX,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
  return { wearable, voxels, palette };
}

function packCraftGrid(voxels, lodLevel) {
  const matLookup = { silk: 1, emissive_rune: 2, forged_metal: 3, brass: 4 };
  const stride = lodLevel >= 1 ? 2 : 1;
  const dedup = new Map();
  let loX = 1e9, loY = 1e9, loZ = 1e9;
  let hiX = -1e9, hiY = -1e9, hiZ = -1e9;
  for (const cell of voxels) {
    const qx = Math.floor(cell.x / stride);
    const qy = Math.floor(cell.y / stride);
    const qz = Math.floor(cell.z / stride);
    const k = `${qx}:${qy}:${qz}`;
    if (!dedup.has(k)) {
      dedup.set(k, { qx, qy, qz, color: cell.color, m: matLookup[cell.material] || 1 });
      if (qx < loX) loX = qx;
      if (qy < loY) loY = qy;
      if (qz < loZ) loZ = qz;
      if (qx > hiX) hiX = qx;
      if (qy > hiY) hiY = qy;
      if (qz > hiZ) hiZ = qz;
    }
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: VOX * stride, materialKeys: MATS },
  );
  for (const d of dedup.values()) {
    grid.set(d.qx - loX + 1, d.qy - loY + 1, d.qz - loZ + 1, d.color, d.m);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, palette } = assembleStarweave(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = packCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(MAGE_ID, grid, {
    lodLevel,
    id: MAGE_ID,
    entryId: MAGE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: STARWEAVE_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length,
    },
    wearable,
    grid,
    clothParts: STARWEAVE_CLOTH,
    materialKeys: MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
