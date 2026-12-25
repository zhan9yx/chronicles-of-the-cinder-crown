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

  // Rear braided marsh-reed collar seated behind neck/trapezius (y 142..145, z -15..-12)
  // Clears head tilt, myconid fungal_cap, and upperArm overhead swing across all races
  for (let y = 142; y <= 145; y += 1) {
    const hw = y >= 144 ? 13.5 : 14.5;
    for (let x = -15; x <= 14; x += 1) {
      const dx = Math.abs(x + 0.5);
      if (dx > hw) continue;
      for (let z = -15; z <= -12; z += 1) {
        const weave = (Math.floor((x + 18) / 2) + y + Math.floor((z + 18) / 2)) % 3;
        if (y >= 144 || z === -12) {
          emit(x, y, z, cordTones[weave], 'fabric', 'BACK', false);
        } else {
          emit(x, y, z, thatchBands[(weave + 1) % thatchBands.length], 'thatch', 'BACK', false);
        }
      }
    }
  }

  // Rear-left braided hemp collar wrap clearing left arm sweep and twisted beard
  for (let z = -14; z <= -2; z += 1) {
    const yL = z <= -6 ? 145 : 146;
    const wv = Math.abs(z + yL) % cordTones.length;
    emit(-10, yL, z, cordTones[wv], 'fabric', 'BACK', false);
    if (z === -6) emit(-10, 146, -6, cordTones[wv], 'fabric', 'BACK', false);
    if (z <= -6) emit(-9, yL, z, cordTones[(wv + 1) % cordTones.length], 'fabric', 'BACK', false);
  }

  // Continuous 6-connected right inner-collarbone braided hemp cord clearing all 10 poses
  const rightCord = [
    [8, 146, -14], [7, 146, -14], [7, 145, -14],
    [7, 144, -14], [7, 144, -13], [7, 144, -12], [7, 144, -11], [7, 144, -10],
    [7, 144, -9], [7, 144, -8], [7, 144, -7], [7, 144, -6], [7, 144, -5], [7, 144, -4], [7, 144, -3],
    [7, 145, -3], [7, 146, -3], [7, 147, -3], [7, 147, -2], [7, 147, -1], [7, 147, 0], [7, 147, 1],
    [6, 147, 1], [6, 147, 2], [6, 146, 2], [6, 145, 2], [6, 145, 3], [5, 145, 3], [4, 145, 3],
    [4, 145, 4], [4, 144, 4], [3, 145, 4], [3, 144, 4], [3, 144, 5], [3, 143, 5],
    [2, 144, 5], [2, 143, 5], [2, 143, 6], [2, 142, 6], [1, 142, 6], [0, 142, 6],
    [2, 142, 7], [2, 141, 7], [2, 140, 7], [3, 140, 7], [3, 140, 8], [3, 139, 8],
    [3, 139, 9], [3, 138, 9], [3, 138, 10], [3, 138, 11], [3, 137, 9], [3, 137, 10],
  ];
  for (let i = 0; i < rightCord.length; i += 1) {
    const [bx, by, bz] = rightCord[i];
    emit(bx, by, bz, cordTones[i % cordTones.length], 'fabric', bz > 0 ? 'CHEST' : 'BACK', false);
  }
  // Right front hemp cord descending cleanly to chest tie (y 128..137, x 3..5, z 11..12)
  for (let y = 128; y <= 137; y += 1) {
    for (let x = 3; x <= 5; x += 1) {
      const cTone = cordTones[Math.abs(x + y) % cordTones.length];
      if (y >= 129 || x >= 5) emit(x, y, 11, cTone, 'fabric', 'CHEST', false);
      emit(x, y, 12, cTone, 'fabric', 'CHEST', false);
    }
  }

  // Front hemp tie cord and carved timber toggle button (y 128..131, z 12..13, clear of beard & bow draw)
  for (let x = -10; x <= 5; x += 1) {
    const isToggle = x >= -3 && x <= 1;
    for (let y = 128; y <= 130; y += 1) {
      if (isToggle) {
        emit(x, y, 13, toggleTones[Math.abs(x + y) % toggleTones.length], 'timber', 'CHEST', false);
      } else {
        emit(x, y, 13, cordTones[Math.abs(x + y) % cordTones.length], 'fabric', 'CHEST', false);
      }
      if (x <= -4 || x >= 3) {
        emit(x, y, 12, cordTones[Math.abs(x + y + 1) % cordTones.length], 'fabric', 'CHEST', false);
      }
    }
  }
  // Left front braided hemp tie & reed accent climbing left chest (x -10..-8, y 128..145)
  for (let y = 128; y <= 145; y += 1) {
    const zF = y >= 142 ? 9 : (y >= 138 ? 10 : 11);
    for (let x = -10; x <= -8; x += 1) {
      const isKnot = y >= 143 && y <= 145 && x === -9;
      emit(x, y, zF, isKnot ? toggleTones[1] : cordTones[Math.abs(x + y) % cordTones.length], isKnot ? 'timber' : 'fabric', 'CHEST', false);
      emit(x, y, zF + 1, isKnot ? toggleTones[0] : cordTones[Math.abs(x + y + 1) % cordTones.length], isKnot ? 'timber' : 'fabric', 'CHEST', false);
    }
  }

  // Upper shoulder binding yoke strictly behind dorsal scapula (y 136..145, z -15..-14)
  for (let y = 136; y <= 145; y += 1) {
    const hw = 14.5 + (145 - y) * 0.25;
    for (let x = -17; x <= 16; x += 1) {
      const dx = Math.abs(x + 0.5);
      if (dx > hw) continue;
      for (let z = -15; z <= -14; z += 1) {
        const isBinder = y === 145 || y === 141 || y === 137;
        const stripe = Math.abs(Math.floor(x / 2) + Math.floor(y / 2)) % 4;
        if (isBinder) {
          emit(x, y, z, cordTones[stripe % cordTones.length], 'fabric', 'BACK', false);
        } else {
          emit(x, y, z, thatchLights[stripe % thatchLights.length], 'thatch', 'BACK', z <= -14 && y <= 143);
        }
      }
    }
  }

  // Three overlapping rain-shedding thatch tiers on the back (cloth: true, z <= -14)
  const tiers = [
    { topY: 144, botY: 129, wTop: 15.5, wBot: 17.5, zOut: -14.8, zFlare: -2.4 },
    { topY: 131, botY: 115, wTop: 16.5, wBot: 19.5, zOut: -15.8, zFlare: -2.8 },
    { topY: 117, botY: 100, wTop: 17.5, wBot: 21.0, zOut: -17.0, zFlare: -3.2 },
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
        const curveBack = (adx / halfW) ** 2 * 2.0;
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
          if (p < 0.45) {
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
