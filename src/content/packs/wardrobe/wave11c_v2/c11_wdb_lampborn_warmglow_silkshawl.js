/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_warmglow_silkshawl.js
 * Wave-27E Hero Wearable v3 Cloak (L4): Lampborn Warmglow Silk Shawl.
 * Crescent bell-draped ivory and apricot silk shawl with luminous amber lantern runes,
 * scalloped hanging tassel drops, and brass sunburst collar clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHAWL_ID = 'c11_wdb_lampborn_warmglow_silkshawl';
const M_PER_VOX = 0.01;
const MAT_NAMES = Object.freeze(['silk', 'emissive_rune', 'brass']);
const SHAWL_PANEL = Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 });

const LEGACY_PANEL = Object.freeze([Object.freeze({
  id: 'warmglow_shawl_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.08]),
  widthM: 0.48,
  heightM: 0.46,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 8]),
  thicknessM: 0.018,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.5,
  damping: 0.19,
  windDrag: 0.58,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHAWL_ID,
  entryId: SHAWL_ID,
  label: 'Lampborn Warmglow Silk Shawl',
  labelZh: '灯裔暖辉丝绸披肩',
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
  voxelSizeMeters: M_PER_VOX,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'neck']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: LEGACY_PANEL,
  clothPanel: SHAWL_PANEL,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixShade(color, x, y, z, block) {
  const bx = Math.floor(x / block);
  const by = Math.floor(y / block);
  const bz = Math.floor(z / block);
  const h = ((bx * 43 + by * 29 + bz * 67) % 7) - 3;
  const shift = h * 4;
  const r = Math.max(0, Math.min(255, ((color >> 16) & 0xff) + shift));
  const g = Math.max(0, Math.min(255, ((color >> 8) & 0xff) + shift));
  const b = Math.max(0, Math.min(255, (color & 0xff) + shift));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function buildShawlCloud(hues) {
  const pts = new Map();
  const emit = (x, y, z, color, material, region, cloth = false) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0 || (yi < 128 && zi > -6)) return;
    const obj = { x: xi, y: yi, z: zi, color: color >>> 0, material, bone: 'chest', region };
    if (cloth && zi <= -14) obj.cloth = true;
    pts.set(`${xi},${yi},${zi}`, obj);
  };

  // Rolled silk collar lip framing rear/sides of neck (lowered and opened forward for head/beard clearance)
  for (let y = 145; y <= 148; y += 1) {
    for (let x = -11; x <= 10; x += 1) {
      for (let z = -15; z <= -3; z += 1) {
        const dx = x + 0.5;
        const dz = z + 5.5;
        const ell = (dx / 10.2) ** 2 + (dz / 8.8) ** 2;
        if (ell < 0.80 || ell > 1.18) continue;
        if (z > -4) continue;
        const trim = y === 148;
        emit(
          x, y, z,
          mixShade(trim ? hues.brass : hues.cream, x, y, z, 2),
          trim ? 'brass' : 'silk',
          'BACK',
          false,
        );
      }
    }
  }

  // Slim shoulder shawl straps & flush front brass sunburst clasp (cleared of upperArm.L/R and forearm.R)
  for (let y = 138; y <= 146; y += 1) {
    for (let x = -15; x <= 14; x += 1) {
      const ax = Math.abs(x + 0.5);
      if (ax > 14.5) continue;
      for (let z = -15; z <= 10; z += 1) {
        const topWrap = (y >= 145 && y <= 146 && ax >= 8.5 && ax <= 13.5 && z >= -13 && z <= 6);
        const backSeam = z >= -15 && z <= -12 && ax <= 14.5 && y >= 139 && y <= 145;
        const frontBridge = z >= 6 && z <= 10 && ax >= 7.5 && ax <= 11.5 && y >= 142 && y <= 145
          && !(y <= 144 && z <= 9);
        const claspBar = z === 10 && ax <= 8.5 && y >= 139 && y <= 141;
        const frontSun = z === 10 && ax <= 4.5 && y >= 138 && y <= 142;
        if (!topWrap && !backSeam && !frontBridge && !claspBar && !frontSun) continue;

        const isSunburst = z === 10 && ax <= 3.5 && y >= 138 && y <= 142;
        const isSunGem = z === 10 && ax <= 1.2 && y === 140;
        const isBorder = y === 138 || y === 146;
        let mat = 'silk';
        let base = hues.cream;
        if (isSunGem) {
          mat = 'emissive_rune';
          base = hues.amber;
        } else if (isSunburst || isBorder) {
          mat = 'brass';
          base = hues.brass;
        } else if (y <= 141 && z < 0) {
          base = hues.apricot;
        }
        emit(x, y, z, mixShade(base, x, y, z, 3), mat, (frontSun || frontBridge || claspBar) ? 'CHEST' : 'BACK', false);
      }
    }
  }

  // Crescent bell-shaped rear silk shawl panel (widest across upper back, rounded scoop hem)
  for (let y = 104; y <= 141; y += 1) {
    const progress = (141 - y) / 37;
    const bell = Math.sin(progress * Math.PI * 0.92) * 5.0;
    const maxSpan = 16.5 + bell;
    const zBack = -14 - Math.round(progress * 3.8 + Math.sin(progress * Math.PI) * 1.4);

    for (let x = -23; x <= 22; x += 1) {
      const ax = Math.abs(x + 0.5);
      if (ax > maxSpan) continue;

      const crescentY = 104 + Math.round((ax * ax) / 22);
      if (y < crescentY) continue;

      const isOuterPiping = ax >= maxSpan - 1.5;
      const isGlowBand = y >= crescentY + 1 && y <= crescentY + 3;
      const isBrassLine = y === crescentY + 4 || y === crescentY;
      const isApricotBand = y <= 118 || ((y + Math.floor(ax / 3)) % 10 < 2);

      for (let z = zBack - 1; z <= Math.min(-14, zBack); z += 1) {
        let mat = 'silk';
        let base = isApricotBand ? hues.apricot : hues.cream;
        if (isGlowBand && (Math.abs(x) % 2 === 0)) {
          mat = 'emissive_rune';
          base = hues.amber;
        } else if (isBrassLine || isOuterPiping) {
          mat = 'brass';
          base = hues.brass;
        }
        emit(x, y, z, mixShade(base, x, y, z, 3), mat, 'BACK', true);
      }
    }
  }

  // 7 small hanging lantern-bead tassels suspended seamlessly from the crescent hem
  const tasselXs = [-18, -12, -6, 0, 6, 12, 18];
  for (const tx of tasselXs) {
    const ax = Math.abs(tx + 0.5);
    const startY = 104 + Math.round((ax * ax) / 22);
    const zT = -17;
    for (let d = 0; d <= 5; d += 1) {
      const ty = startY - d;
      const mat = d <= 1 ? 'brass' : (d === 2 || d === 3 ? 'emissive_rune' : 'silk');
      const base = mat === 'brass' ? hues.brass : (mat === 'emissive_rune' ? hues.amber : hues.apricot);
      emit(tx, ty, zT, mixShade(base, tx, ty, zT, 2), mat, 'BACK', true);
    }
  }

  return Array.from(pts.values());
}

function voxelsToGrid(voxels, downsample) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const s = downsample ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 1) / s) + 2),
    Math.max(4, Math.ceil((maxY - minY + 1) / s) + 2),
    Math.max(4, Math.ceil((maxZ - minZ + 1) / s) + 2),
    { voxelSizeMeters: M_PER_VOX * s, materialKeys: MAT_NAMES },
  );
  for (const v of voxels) {
    const mi = MAT_NAMES.indexOf(v.material);
    g.set(
      Math.floor((v.x - minX) / s) + 1,
      Math.floor((v.y - minY) / s) + 1,
      Math.floor((v.z - minZ) / s) + 1,
      v.color,
      mi >= 0 ? mi + 1 : 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const input = options && typeof options === 'object' ? options : {};
  const dye = input.dyePalette && typeof input.dyePalette === 'object' ? input.dyePalette : {};
  const cream = normalizeHexNumber(dye.primary, 0xeadac0);
  const apricot = normalizeHexNumber(dye.secondary, 0xdca064);
  const amber = normalizeHexNumber(dye.accent, 0xf7be57);
  const brass = normalizeHexNumber(dye.metal, 0xcfa042);

  const voxels = buildShawlCloud({ cream, apricot, amber, brass });
  const wearable = {
    id: SHAWL_ID,
    name: 'Lampborn Warmglow Silk Shawl',
    voxelSizeMeters: M_PER_VOX,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
  if (input.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = input.lodLevel >= 1 || input.lod >= 1 ? 1 : 0;
  const grid = voxelsToGrid(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(cream),
    secondary: hexNumberToString(apricot),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(brass),
  };
  const handle = buildCraftAssetHandle(SHAWL_ID, grid, {
    lodLevel,
    id: SHAWL_ID,
    entryId: SHAWL_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    materialId: 'silk',
    clothParts: LEGACY_PANEL,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: M_PER_VOX },
  });

  const batchCount = handle?.stats?.drawBatches || handle?.stats?.drawCalls || MAT_NAMES.length;
  return {
    ...handle,
    stats: { ...(handle.stats || {}), drawBatches: batchCount },
    wearable,
    grid,
    materialKeys: MAT_NAMES,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: M_PER_VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: M_PER_VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
