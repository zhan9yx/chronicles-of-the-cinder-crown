/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_cloak_rainproof_oilskin.js
 * Wave-27E Hero Wearable v3 Cape (G-OPT13, L4): Rainproof Oilskin Cloak.
 * Double-tiered waxed ochre-amber mariner storm cloak with overhanging teal storm-flap capelet,
 * rear resting peaked rain hood, welded seam ribs, and brass storm toggles.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const OILSKIN_ID = 'c7_cloth_cloak_rainproof_oilskin';
const RES = 0.01;
const OFF = 0.032;
const MAT_KEYS = Object.freeze(['glaze', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const OILSKIN_CLOTH = Object.freeze([
  Object.freeze({
    id: 'oilskin_rain_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.01, -0.14]),
    widthM: 0.48,
    heightM: 0.80,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.02,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.78,
    damping: 0.28,
    windDrag: 0.32,
    materialId: 'glaze',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: OILSKIN_ID,
  entryId: OILSKIN_ID,
  label: 'Rainproof Oilskin Cloak',
  labelZh: '防雨油布斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: RES,
  materialId: 'glaze',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: OILSKIN_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(hex, addR, addG, addB) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + addR));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + addG));
  const b = Math.max(0, Math.min(255, (hex & 255) + addB));
  return (r << 16) | (g << 8) | b;
}

function composeOilskinSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ochre = normalizeHexNumber(dp.primary, 0x8b6e38);
  const teal = normalizeHexNumber(dp.secondary, 0x2f4d52);
  const brass = normalizeHexNumber(dp.metal ?? dp.accent, 0xd4a84b);
  return {
    meta: {
      primary: hexNumberToString(ochre),
      secondary: hexNumberToString(teal),
      metal: hexNumberToString(brass),
    },
    waxLit: shadeHex(ochre, 26, 22, 12),
    waxBright: shadeHex(ochre, 12, 10, 6),
    waxMid: ochre,
    waxShade: shadeHex(ochre, -18, -14, -8),
    waxDeep: shadeHex(ochre, -32, -26, -15),
    tealLit: shadeHex(teal, 18, 26, 28),
    tealMid: teal,
    tealSoft: shadeHex(teal, 8, 12, 14),
    tealDark: shadeHex(teal, -12, -16, -18),
    brassHi: shadeHex(brass, 22, 22, 14),
    brassMid: brass,
    brassWarm: shadeHex(brass, -12, -10, -4),
    brassDark: shadeHex(brass, -30, -24, -12),
  };
}

function synthesizeOilskinVoxels(opts) {
  const sw = composeOilskinSwatches(opts);
  const buf = new Map();
  const write = (x, y, z, color, material, region, cloth = false) => {
    if (y < 128 && z > -6) return;
    if (cloth && z > -14) return;
    const rec = cloth
      ? { x, y, z, color, material, bone: 'chest', region, cloth: true }
      : { x, y, z, color, material, bone: 'chest', region };
    buf.set(`${x},${y},${z}`, rec);
  };

  // Phase A: Rigid high storm collar, shoulder capelet yoke, and twin brass toggles
  for (let x = -17; x <= 16; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax <= 16.5) {
      for (let z = -16; z <= 4; z += 1) {
        if (ax < 6.5 && z >= -7 && z <= 3) continue;
        const rim = (ax >= 14.5) || (z === 4);
        write(x, 150, z, rim ? sw.tealLit : sw.tealMid, 'fabric', z >= 0 ? 'CHEST' : 'BACK', false);
        if (ax >= 10 && z >= -15 && z <= 2) {
          write(x, 151, z, sw.tealDark, 'fabric', z >= 0 ? 'CHEST' : 'BACK', false);
        }
      }
    }
    // High collar wall around back/sides of neck
    if (ax >= 6.5 && ax <= 8.5) {
      for (let z = -11; z <= 3; z += 1) {
        for (let y = 151; y <= 154; y += 1) {
          write(x, y, z, y === 154 ? sw.brassMid : sw.tealMid, y === 154 ? 'brass' : 'fabric', 'BACK', false);
        }
      }
    }
  }
  // Connect rear of collar across neck back
  for (let x = -8; x <= 7; x += 1) {
    for (let z = -15; z <= -9; z += 1) {
      for (let y = 150; y <= 154; y += 1) {
        const isEdge = y === 154 && z === -9;
        write(x, y, z, isEdge ? sw.brassHi : sw.tealLit, isEdge ? 'brass' : 'fabric', 'BACK', false);
      }
    }
  }

  // Front lapels + twin brass storm toggles + brass rivet studs (z=11..12)
  for (let x = -11; x <= 10; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax >= 5 && ax <= 11) {
      for (let z = 3; z <= 11; z += 1) {
        write(x, 150, z, ax >= 9.5 ? sw.waxMid : sw.tealMid, ax >= 9.5 ? 'glaze' : 'fabric', 'CHEST', false);
      }
      for (let y = 136; y <= 149; y += 1) {
        const isEdge = y <= 137 || ax >= 10.2;
        const isRivet = (y === 147 || y === 141) && Math.abs(ax - 8.5) < 0.8;
        write(x, y, 11, isRivet ? sw.brassHi : (isEdge ? sw.waxLit : sw.tealMid), isRivet ? 'brass' : (isEdge ? 'glaze' : 'fabric'), 'CHEST', false);
      }
    }
    // Horizontal brass frog clasps across front opening (y=144 and y=139)
    if (ax <= 5.5) {
      for (const fy of [144, 139]) {
        const isCenter = ax <= 1.5;
        write(x, fy, 11, isCenter ? sw.brassHi : sw.brassMid, 'brass', 'CHEST', false);
        write(x, fy, 12, isCenter ? sw.brassMid : sw.brassDark, 'brass', 'CHEST', false);
      }
    }
  }

  // Phase B: Rear peaked resting rain hood (y=148..162, z=-15..-22)
  for (let y = 148; y <= 162; y += 1) {
    const hf = (y - 148) / 14;
    const hw = Math.round(11 * (1 - hf * 0.65));
    const zBack = -15 - Math.round(4 + hf * 3);
    for (let x = -hw; x <= hw - 1; x += 1) {
      for (let z = zBack; z <= -15; z += 1) {
        const isSpine = Math.abs(x + 0.5) <= 1.2;
        const isBrim = z === zBack || y === 162;
        const col = isBrim ? sw.tealLit : (isSpine ? sw.waxDeep : (hf > 0.5 ? sw.waxLit : sw.waxMid));
        const mat = isBrim ? 'fabric' : 'glaze';
        write(x, y, z, col, mat, 'BACK', true);
      }
    }
  }

  // Phase C: Broad overhanging scalloped teal storm-flap capelet (y=128..149, z=-16..-21)
  for (let y = 128; y <= 149; y += 1) {
    const cf = (149 - y) / 21;
    const halfW = 16 + cf * 5.2;
    for (let x = -22; x <= 21; x += 1) {
      const fx = x + 0.5;
      if (Math.abs(fx) > halfW) continue;
      // Scalloped wave along bottom hem
      const scallop = Math.round(Math.sin(fx * 0.65) * 1.4);
      if (y < 129 + scallop) continue;
      const zFace = Math.min(-16, Math.round(-16.5 - cf * 3.2));
      const isBottomRim = y <= 130 + scallop;
      const isFlapRivet = y === 133 && (Math.abs(x) === 12 || Math.abs(x) === 4);
      const col = isFlapRivet ? sw.brassHi : (isBottomRim ? sw.waxLit : ((Math.floor(x / 4) & 1) ? sw.tealDark : sw.tealMid));
      const mat = isFlapRivet ? 'brass' : (isBottomRim ? 'glaze' : 'fabric');
      write(x, y, zFace, col, mat, 'BACK', true);
      write(x, y, zFace - 1, isBottomRim ? sw.waxShade : sw.tealDark, isBottomRim ? 'glaze' : 'fabric', 'BACK', true);
    }
  }

  // Phase D: Lower waxed ochre oilskin bell-skirt with vertical teal welded seam ribs (y=66..146)
  for (let y = 66; y <= 146; y += 1) {
    const df = (146 - y) / 80;
    const halfW = 15.5 + df * 8.2;
    const zOuter = Math.min(-14, Math.round(-14.4 - df * 3.6));
    for (let x = -24; x <= 23; x += 1) {
      const fx = x + 0.5;
      if (Math.abs(fx) > halfW) continue;
      const isSeam = (Math.abs(x + 1) % 8 === 0);
      const isHem = y <= 69;
      const isEdge = Math.abs(fx) >= halfW - 1.5;
      const qPanel = Math.floor((x + 24) / 8) + Math.floor(y / 6);
      for (let d = 0; d < 2; d += 1) {
        const z = zOuter - d;
        if (isHem) {
          const isStud = y === 68 && Math.abs(x) % 6 === 0 && d === 1;
          write(x, y, z, isStud ? sw.brassHi : (d === 0 ? sw.tealMid : sw.tealDark), isStud ? 'brass' : 'fabric', 'BACK', true);
        } else if (isSeam || isEdge) {
          write(x, y, z, d === 1 ? (y % 4 < 2 ? sw.tealLit : sw.tealSoft) : sw.tealDark, 'fabric', 'BACK', true);
        } else {
          const tone = (qPanel % 4 === 0) ? sw.waxLit : (qPanel % 4 === 1 ? sw.waxBright : (qPanel % 4 === 2 ? sw.waxMid : sw.waxShade));
          write(x, y, z, d === 0 ? sw.waxDeep : tone, 'glaze', 'BACK', true);
        }
      }
    }
  }

  const voxels = Array.from(buf.values());
  return {
    voxels,
    sw,
    wearable: {
      id: OILSKIN_ID,
      name: 'Rainproof Oilskin Cloak',
      voxelSizeMeters: RES,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
      wearableParts: [{ bone: 'chest', voxels }],
    },
  };
}

function rasterizeGrid(voxels, halfRes) {
  const matIds = { glaze: 1, fabric: 2, brass: 3 };
  let minX = 9999, minY = 9999, minZ = 9999;
  let maxX = -9999, maxY = -9999, maxZ = -9999;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const s = halfRes ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.floor((maxX - minX) / s) + 3,
    Math.floor((maxY - minY) / s) + 3,
    Math.floor((maxZ - minZ) / s) + 3,
    { voxelSizeMeters: RES * s, materialKeys: MAT_KEYS },
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX) / s) + 1,
      Math.floor((v.y - minY) / s) + 1,
      Math.floor((v.z - minZ) / s) + 1,
      v.color,
      matIds[v.material] ?? 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, sw } = synthesizeOilskinVoxels(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const g = rasterizeGrid(voxels, lodLevel >= 1);
  const handle = buildCraftAssetHandle(OILSKIN_ID, g, {
    lodLevel,
    id: OILSKIN_ID,
    entryId: OILSKIN_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'glaze',
    clothParts: OILSKIN_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid: g,
    materialKeys: MAT_KEYS,
    dyePalette: sw.meta,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
