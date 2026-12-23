/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_angler_reed_capelet.js
 * Wave-27E Hero Wearable v3 Cloak (L4): Halfling Angler Reed Capelet.
 * Short wide three-tiered marsh-reed rain capelet tied at the throat with hemp cord and timber toggle.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ARC_ID = 'c11_wda_hlf_angler_reed_capelet';
const UNIT = 0.01;
const REED_MATS = Object.freeze(['thatch', 'timber', 'fabric']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ARC_ID,
  entryId: ARC_ID,
  label: 'Angler Reed Rain Capelet',
  labelZh: '钓手芦苇编织雨披',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  voxelSizeMeters: UNIT,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'thatch',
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
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wda_hlf_angler_reed_capelet.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tint(hex, mul) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * mul)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * mul)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * mul)));
  return (r << 16) | (g << 8) | b;
}

function generateReedCapelet(reedHex, darkHex, cordHex) {
  const thatchLights = [tint(reedHex, 1.15), tint(reedHex, 1.05), reedHex, tint(reedHex, 0.90), tint(reedHex, 0.80)];
  const thatchBands = [tint(darkHex, 1.12), darkHex, tint(darkHex, 0.82), tint(darkHex, 0.70)];
  const cordTones = [tint(cordHex, 1.16), cordHex, tint(cordHex, 0.78)];
  const toggleTones = [0x9e7142, 0x825932, 0x674425];

  const cells = new Map();
  const emit = (x, y, z, color, material, region, isCloth) => {
    const rec = { x, y, z, color, material, bone: 'chest', region };
    if (isCloth) rec.cloth = true;
    cells.set(`${x},${y},${z}`, rec);
  };

  // Braided collar ring resting cleanly around the neck/shoulders (y 150..152)
  for (let y = 150; y <= 152; y += 1) {
    const rx = y === 152 ? 11.2 : 14.0;
    const rz = y === 152 ? 10.5 : 12.2;
    for (let x = -15; x <= 14; x += 1) {
      const dx = Math.abs(x + 0.5);
      const zFrontMax = y === 152 ? -8 : 11;
      for (let z = -14; z <= zFrontMax; z += 1) {
        if (z > -8 && z < 4 && dx < 7.5) continue;
        if (y === 152 && dx > 11.5) continue;
        if (z > -3 && ((dx / rx) ** 2 + ((z + 1) / rz) ** 2) > 1.0) continue;
        const weave = (Math.floor((x + 18) / 2) + y + Math.floor((z + 18) / 2)) % 3;
        if (y === 152 || (z >= 10 && dx <= 9)) {
          emit(x, y, z, cordTones[weave], 'fabric', z > 0 ? 'CHEST' : 'BACK', false);
        } else {
          emit(x, y, z, thatchBands[(weave + 1) % thatchBands.length], 'thatch', 'BACK', false);
        }
      }
    }
  }

  // Front hemp tie cord and carved timber toggle button (y 144..150, z 11..12)
  for (let y = 144; y <= 150; y += 1) {
    const half = y >= 148 ? 8 : (y >= 146 ? 5 : 2);
    for (let x = -half; x < half; x += 1) {
      const dx = Math.abs(x + 0.5);
      if (y >= 147 && y <= 149 && dx <= 2.2) {
        emit(x, y, 11, toggleTones[(Math.abs(x) + y) % toggleTones.length], 'timber', 'CHEST', false);
        if (y === 148 && dx <= 1.2) emit(x, y, 12, toggleTones[0], 'timber', 'CHEST', false);
      } else if (y >= 148 || (dx <= 1.5 && y >= 144)) {
        emit(x, y, 11, cordTones[Math.abs(x + y) % cordTones.length], 'fabric', 'CHEST', false);
      }
    }
  }

  // Upper shoulder binding yoke connecting down to z=-14 (y 136..149)
  for (let y = 136; y <= 149; y += 1) {
    const hw = 14.5 + (149 - y) * 0.25;
    for (let x = -17; x <= 16; x += 1) {
      const dx = Math.abs(x + 0.5);
      if (dx > hw) continue;
      for (let z = -14; z <= -12; z += 1) {
        const isBinder = y === 149 || y === 143 || y === 137;
        const stripe = Math.abs(Math.floor(x / 2) + Math.floor(y / 2)) % 4;
        if (isBinder) {
          emit(x, y, z, cordTones[stripe % cordTones.length], 'fabric', 'BACK', false);
        } else {
          emit(x, y, z, thatchLights[stripe % thatchLights.length], 'thatch', 'BACK', z <= -14 && y <= 146);
        }
      }
    }
  }

  // Three overlapping rain-shedding thatch tiers on the back (cloth: true, z <= -14)
  const tiers = [
    { topY: 147, botY: 132, wTop: 15.5, wBot: 17.5, zOut: -14.5, zFlare: -2.8 },
    { topY: 134, botY: 118, wTop: 16.5, wBot: 19.5, zOut: -15.6, zFlare: -3.6 },
    { topY: 120, botY: 103, wTop: 17.5, wBot: 21.5, zOut: -17.0, zFlare: -4.2 },
  ];

  for (let ti = 0; ti < tiers.length; ti += 1) {
    const tier = tiers[ti];
    for (let y = tier.botY; y <= tier.topY; y += 1) {
      const p = (tier.topY - y) / (tier.topY - tier.botY);
      const halfW = tier.wTop + p * (tier.wBot - tier.wTop);
      const zCurve = tier.zOut + p * tier.zFlare;
      for (let x = -22; x <= 21; x += 1) {
        const dx = x + 0.5;
        const adx = Math.abs(dx);
        if (adx > halfW) continue;
        // Jagged uneven reed-stalk fringe at each tier bottom
        const stalkJag = (Math.abs(x * 7 + ti * 13) % 3);
        if (y < tier.botY + stalkJag) continue;
        const curveBack = (adx / halfW) ** 2 * 2.2;
        const zMain = Math.min(-14, Math.round(zCurve + curveBack));
        const straw = Math.abs(x * 3 + y * 5 + ti) % 5;
        const isLashing = y >= tier.topY - 1 && ti > 0;
        const isTip = y <= tier.botY + stalkJag + 2;
        if (isLashing) {
          emit(x, y, zMain, cordTones[straw % cordTones.length], 'fabric', 'BACK', true);
          const zJoin = zMain + 1 <= -14 ? zMain + 1 : zMain - 1;
          emit(x, y, zJoin, cordTones[straw % cordTones.length], 'fabric', 'BACK', true);
          if (zMain + 2 <= -14) emit(x, y, zMain + 2, cordTones[straw % cordTones.length], 'fabric', 'BACK', true);
        } else if (isTip) {
          emit(x, y, zMain, thatchBands[straw % thatchBands.length], 'thatch', 'BACK', true);
        } else {
          const rib = (Math.abs(x) % 2 === 0) ? straw : (straw + 2) % 5;
          emit(x, y, zMain, thatchLights[rib], 'thatch', 'BACK', true);
          if (p < 0.35) {
            emit(x, y, Math.min(-14, zMain + 1), thatchBands[rib % thatchBands.length], 'thatch', 'BACK', true);
          }
        }
      }
    }
  }

  return [...cells.values()];
}

function packToGrid(voxels, mats, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((x1 - x0 + 1) / stride) + 2,
    Math.ceil((y1 - y0 + 1) / stride) + 2,
    Math.ceil((z1 - z0 + 1) / stride) + 2,
    { voxelSizeMeters: UNIT * stride, materialKeys: mats },
  );
  const lookup = Object.fromEntries(mats.map((m, i) => [m, i + 1]));
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - x0) / stride) + 1,
      Math.floor((v.y - y0) / stride) + 1,
      Math.floor((v.z - z0) / stride) + 1,
      v.color,
      lookup[v.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const reed = normalizeHexNumber(dp.primary, 0xb59c62);
  const darker = normalizeHexNumber(dp.secondary, 0x7c693d);
  const cord = normalizeHexNumber(dp.accent, 0x523925);
  const dyePalette = {
    primary: hexNumberToString(reed),
    secondary: hexNumberToString(darker),
    accent: hexNumberToString(cord),
  };

  const voxels = generateReedCapelet(reed, darker, cord);
  const wearable = {
    id: ARC_ID,
    name: ARC_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (opts.mode === 'wearable') return wearable;

  const grid = packToGrid(voxels, REED_MATS, lod);
  const handle = buildCraftAssetHandle(ARC_ID, grid, {
    lodLevel: lod,
    id: ARC_ID,
    entryId: ARC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'cape',
    mountSlots: ['cape'],
    layer: 4,
    materialId: 'thatch',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = {
    ...handle.stats,
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? REED_MATS.length,
  };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: REED_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
