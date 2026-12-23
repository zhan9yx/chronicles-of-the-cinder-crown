/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_hum_watch_wool_capelet.js
 * Wave-27E Hero Wearable v3 Cloak (L4): City Watch Wool Capelet.
 * Short flared military shoulder capelet with scalloped lower hem, crimson braid piping,
 * woven throat strap, and embossed brass lion badge.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WCP_ID = 'c11_wda_hum_watch_wool_capelet';
const STEP = 0.01;
const W_MATS = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WCP_ID,
  entryId: WCP_ID,
  label: 'City Watch Wool Capelet',
  labelZh: '守夜队呢料短披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  voxelSizeMeters: STEP,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/wave10c_v2/c11_wda_hum_watch_wool_capelet.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function watchPalette(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const wool = normalizeHexNumber(src.primary, 0x2a3f59);
  const braid = normalizeHexNumber(src.secondary, 0x8f2c2c);
  const badge = normalizeHexNumber(src.metal, 0xdcb44a);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(braid),
    accent: hexNumberToString(badge),
    metal: hexNumberToString(badge),
    woolShades: [
      scaleLinearHex(wool, 1.22),
      scaleLinearHex(wool, 1.12),
      scaleLinearHex(wool, 1.03),
      wool,
      scaleLinearHex(wool, 0.85),
      scaleLinearHex(wool, 0.70),
    ],
    braidShades: [
      scaleLinearHex(braid, 1.22),
      scaleLinearHex(braid, 1.08),
      braid,
      scaleLinearHex(braid, 0.76),
    ],
    badgeShades: [
      scaleLinearHex(badge, 1.16),
      scaleLinearHex(badge, 1.04),
      badge,
      scaleLinearHex(badge, 0.74),
    ],
  };
}

function sculptWatchCapelet(pal) {
  const out = new Map();
  const add = (x, y, z, color, material, region, cloth) => {
    const v = { x, y, z, color, material, bone: 'chest', region };
    if (cloth) v.cloth = true;
    out.set(`${x},${y},${z}`, v);
  };

  // Structured military shoulder yoke & crimson-piped collar (y 149..152)
  for (let y = 149; y <= 152; y += 1) {
    const zLimit = y >= 151 ? -8 : 11;
    const rx = 16.0 - (y - 149) * 0.9;
    const rz = 12.0;
    for (let x = -17; x <= 16; x += 1) {
      const ax = Math.abs(x + 0.5);
      for (let z = -14; z <= zLimit; z += 1) {
        if (z > -8 && z < 4 && ax < 7.6) continue;
        if (y === 149 && z > -12 && z < 11) continue;
        if (y === 152 && ax > 13.5) continue;
        if (z > -3 && ((ax / rx) ** 2 + ((z + 1) / rz) ** 2) > 1.0) continue;
        const block = Math.abs(Math.floor(x / 3) + y) % 5;
        const isPiping = y === 152 || ax >= rx - 1.4;
        const isBrassStud = y === 151 && z >= 8 && z <= 10 && ax >= 11.5 && ax <= 13.5;
        if (isBrassStud) {
          add(x, y, z, pal.badgeShades[0], 'brass', 'CHEST', false);
        } else if (isPiping) {
          add(x, y, z, pal.braidShades[block % pal.braidShades.length], 'silk', z > 0 ? 'CHEST' : 'BACK', false);
        } else {
          add(x, y, z, pal.woolShades[block], 'fabric', z > 0 ? 'CHEST' : 'BACK', false);
        }
      }
    }
  }

  // Front military throat strap with embossed brass lion badge (y 143..149, z 11..12)
  for (let y = 143; y <= 149; y += 1) {
    const span = y >= 147 ? 8 : 6;
    for (let x = -span; x < span; x += 1) {
      const ax = Math.abs(x + 0.5);
      const isBadge = y >= 144 && y <= 148 && ax <= 2.5;
      const isEdge = y === 143 || ax >= span - 1;
      if (isBadge) {
        const bi = Math.abs(x + y) % pal.badgeShades.length;
        add(x, y, 11, pal.badgeShades[bi], 'brass', 'CHEST', false);
        if (ax <= 1.5 && y >= 145 && y <= 147) {
          add(x, y, 12, pal.badgeShades[0], 'brass', 'CHEST', false);
        }
      } else if (y >= 145 || ax >= span - 2) {
        add(
          x, y, 11,
          isEdge ? pal.braidShades[Math.abs(x) % pal.braidShades.length] : pal.woolShades[Math.abs(x + y) % 5],
          isEdge ? 'silk' : 'fabric',
          'CHEST',
          false,
        );
      }
    }
  }

  // Back shoulder connector yoke (y 136..149, z -14..-12)
  for (let y = 136; y <= 149; y += 1) {
    for (let x = -16; x <= 15; x += 1) {
      const ax = Math.abs(x + 0.5);
      if (ax > 15.5) continue;
      for (let z = -14; z <= -12; z += 1) {
        const isPiping = y >= 148 || ax >= 14.2;
        const idx = Math.abs(Math.floor(x / 3) + Math.floor(y / 3)) % 5;
        add(
          x, y, z,
          isPiping ? pal.braidShades[idx % pal.braidShades.length] : pal.woolShades[idx],
          isPiping ? 'silk' : 'fabric',
          'BACK',
          z <= -14 && y <= 146,
        );
      }
    }
  }

  // Flared pleated watch wool capelet with scalloped crimson-bordered hem (y 98..146, cloth: true, z <= -14)
  for (let y = 98; y <= 146; y += 1) {
    const t = (146 - y) / 48;
    const halfW = 15.2 + Math.pow(t, 0.9) * 5.8;
    const zBack = -14.8 - Math.pow(t, 0.9) * 4.4;
    for (let x = -22; x <= 21; x += 1) {
      const dx = x + 0.5;
      const ax = Math.abs(dx);
      if (ax > halfW) continue;
      const scallop = Math.round(Math.abs(Math.sin(dx * 0.42)) * 3.2);
      const bottomY = 98 + scallop;
      if (y < bottomY) continue;
      const fold = Math.sin(dx * 0.65) * (0.4 + t * 0.8);
      const z = Math.min(-14, Math.round(zBack + fold));
      const isBorder = y <= bottomY + 2 || ax >= halfW - 1.3;
      const isEmblem = y >= 118 && y <= 128 && ax <= 3.0 && (Math.abs(y - 123) + ax <= 4.5);
      const isCenterPleat = Math.abs(dx) % 5 < 1.2 && !isBorder;
      const idx = Math.abs(Math.floor((x + 22) / 2) + Math.floor(y / 4)) % 5;
      if (isEmblem) {
        add(x, y, z, pal.badgeShades[idx % pal.badgeShades.length], 'brass', 'BACK', true);
      } else if (isBorder) {
        add(x, y, z, pal.braidShades[idx % pal.braidShades.length], 'silk', 'BACK', true);
      } else if (isCenterPleat) {
        add(x, y, z, pal.woolShades[Math.min(4, idx + 1)], 'fabric', 'BACK', true);
      } else {
        add(x, y, z, pal.woolShades[idx], 'fabric', 'BACK', true);
      }
    }
  }

  return [...out.values()];
}

function rasterize(voxels, matList, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / div) + 2,
    Math.ceil((maxY - minY + 1) / div) + 2,
    Math.ceil((maxZ - minZ + 1) / div) + 2,
    { voxelSizeMeters: STEP * div, materialKeys: matList },
  );
  const matId = new Map(matList.map((m, i) => [m, i + 1]));
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - minX) / div) + 1,
      Math.floor((v.y - minY) / div) + 1,
      Math.floor((v.z - minZ) / div) + 1,
      v.color,
      matId.get(v.material) || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const req = options && typeof options === 'object' ? options : {};
  const lod = req.lodLevel ?? req.lod ?? 0;
  const pal = watchPalette(req);
  const voxels = sculptWatchCapelet(pal);

  const wearable = {
    id: WCP_ID,
    name: WCP_ID,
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

  if (req.mode === 'wearable') return wearable;

  const grid = rasterize(voxels, W_MATS, lod);
  const handle = buildCraftAssetHandle(WCP_ID, grid, {
    lodLevel: lod,
    id: WCP_ID,
    entryId: WCP_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'cape',
    mountSlots: ['cape'],
    layer: 4,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = {
    ...handle.stats,
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? W_MATS.length,
  };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: W_MATS,
    dyePalette: { primary: pal.primary, secondary: pal.secondary, accent: pal.accent, metal: pal.metal },
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
