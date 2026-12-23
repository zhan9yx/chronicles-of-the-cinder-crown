/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_sk_garment_wrestler_studded_zodog_vest.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L3): Steppe Wrestler Studded Zodog Vest.
 * Truly sleeveless open-front curved shoulder-and-back harness with dark fur edge trim,
 * cross-lacing cord spanning upper open chest, forged brass rivets, and corded lower hem.
 * Zero three imports. Zero U+00B7/emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ZODOG_ID = 'c4_sk_garment_wrestler_studded_zodog_vest';
const UNIT_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'fur', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ZODOG_ID,
  entryId: ZODOG_ID,
  label: 'Wrestler Studded Zodog Vest',
  labelZh: '摔跤手铆钉跤衣背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.028,
  clearanceM: 0.028,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/steppe_naadam_caravan_bazaar/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickSteppeSwatches(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ox = normalizeHexNumber(d.primary, 0x7d2324);
  const pelt = normalizeHexNumber(d.secondary, 0x472d1f);
  const rivet = normalizeHexNumber(d.metal, 0xdca747);
  return {
    primary: hexNumberToString(ox),
    secondary: hexNumberToString(pelt),
    accent: hexNumberToString(rivet),
    metal: hexNumberToString(rivet),
    crimsonSet: [0x591718, 0x6b1d1e, ox, 0x992e30],
    furSet: [0x2e1c13, 0x3b2519, pelt, 0x5d3d2b],
    brassSet: [0x9e7123, 0xbd8a31, rivet, 0xf2c86b],
  };
}

function hashTint(list, a, b, c) {
  const idx = ((a * 19 + b * 37 + c * 53) & 0x7fffffff) % list.length;
  return list[idx];
}

function composeZodogHarness(opts) {
  const pal = pickSteppeSwatches(opts);
  const store = [];
  const seen = new Set();
  const add = (x, y, z, color, material, bone, region) => {
    const k = `${x},${y},${z}`;
    if (seen.has(k) || y < 0) return;
    seen.add(k);
    store.push({ x, y, z, color, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Sleeveless open-front bolero/zodog wrapping upper torso (y=106..147)
  for (let y = 106; y <= 147; y += 1) {
    const p = (y - 106) / 41;
    const rx = 19.8 + Math.sin(p * Math.PI * 0.86) * 3.2;
    const rz = 13.4 + Math.sin(p * Math.PI * 0.82) * 2.1;
    const wall = y >= 142 ? 2.4 : 1.9;
    const openHalfW = Math.max(0, 10.5 - p * 5.2);

    for (let z = -18; z <= 16; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outside = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inside = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (outside > 1.0 || inside < 1.0) continue;

        // Wide open-front V cutout exposing sternum and abdomen
        if (dz > 1 && y < 138 && Math.abs(dx) < openHalfW) continue;
        // Open neck well
        if (y >= 143 && Math.hypot(dx, z + 2.2) < 8.4) continue;
        // Sculpted sleeveless lateral armhole scoop clear of shoulder/upperArm in all poses
        if (y >= 112 && y <= 143 && Math.abs(dx) > rx - 5.6 && z >= -10 && z <= 7) continue;
        if (y >= 138 && y <= 145 && ((x <= -15 && x >= -23) || (x >= 14 && x <= 22)) && z >= -9 && z <= 6) continue;

        const bone = y < 116 ? 'spine' : 'chest';
        const region = bone === 'spine' ? 'ABDOMEN' : (dz < 0 ? 'BACK' : 'CHEST');

        const isEdgeV = dz > 0 && y < 138 && Math.abs(Math.abs(dx) - openHalfW) <= 1.8;
        const isHemCord = y <= 109;
        const isCollarFur = y >= 143;
        const isSpineBand = dz < -rz + 3.2 && Math.abs(dx) <= 2.2;
        const isStud = (y % 5 === 0) && (isEdgeV || isSpineBand || (dz < -rz + 3.6 && Math.abs(Math.round(dx)) % 5 === 0));

        if (isStud) {
          add(x, y, z + (dz >= 0 ? 1 : -1), hashTint(pal.brassSet, Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2)), 'brass', bone, region);
        }
        if (isHemCord || isCollarFur || isEdgeV) {
          add(x, y, z, hashTint(pal.furSet, Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3)), 'fur', bone, region);
        } else if (isSpineBand) {
          add(x, y, z, hashTint(pal.brassSet, Math.floor(x / 2), Math.floor(y / 3), Math.floor(z / 2)), 'brass', bone, region);
        } else {
          add(x, y, z, hashTint(pal.crimsonSet, Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3)), 'fabric', bone, region);
        }
      }
    }
  }

  // Rawhide-look braided cord cross-lacing across upper open chest (y=124..134)
  for (let i = -7; i <= 7; i += 1) {
    const px = Math.round(cx + i);
    const pyA = Math.round(125 + (i + 7) * 0.55);
    const pyB = Math.round(133 - (i + 7) * 0.55);
    const pz = 13;
    add(px, pyA, pz, hashTint(pal.furSet, px, pyA, pz), 'fur', 'chest', 'CHEST');
    add(px, pyA, pz + 1, hashTint(pal.brassSet, Math.floor(px / 2), pyA, pz), Math.abs(i) % 3 === 0 ? 'brass' : 'fur', 'chest', 'CHEST');
    add(px, pyB, pz, hashTint(pal.furSet, px, pyB, pz), 'fur', 'chest', 'CHEST');
  }

  // Minimal high-cut fur & brass shoulder arches (NO sleeves, clear above shoulder bone)
  for (const dir of [-1, 1]) {
    const side = dir < 0 ? 'L' : 'R';
    for (let y = 144; y <= 147; y += 1) {
      for (let z = -7; z <= 3; z += 1) {
        const sx = dir < 0 ? -22 : 21;
        add(sx, y, z, hashTint(pal.furSet, sx, y, z), 'fur', `shoulder.${side}`, `UPPER_ARM_${side}`);
        if (y === 147 || Math.abs(z + 2) >= 4) {
          add(sx, y, z, hashTint(pal.brassSet, sx, y, z), 'brass', `shoulder.${side}`, `UPPER_ARM_${side}`);
        }
      }
    }
  }

  return { pal, store };
}

function makeSparseGrid(voxels, lodLevel) {
  const s = lodLevel >= 1 ? 2 : 1;
  const matTable = { fabric: 1, fur: 2, brass: 3 };
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < voxels.length; i += 1) {
    const v = voxels[i];
    const gx = Math.floor(v.x / s);
    const gy = Math.floor(v.y / s);
    const gz = Math.floor(v.z / s);
    if (gx < x0) x0 = gx;
    if (gy < y0) y0 = gy;
    if (gz < z0) z0 = gz;
    if (gx > x1) x1 = gx;
    if (gy > y1) y1 = gy;
    if (gz > z1) z1 = gz;
  }
  const grid = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, {
    voxelSizeMeters: UNIT_M * s,
    materialKeys: MAT_LIST,
  });
  for (let i = 0; i < voxels.length; i += 1) {
    const v = voxels[i];
    grid.set(Math.floor(v.x / s) - x0 + 1, Math.floor(v.y / s) - y0 + 1, Math.floor(v.z / s) - z0 + 1, v.color, matTable[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { pal, store } = composeZodogHarness(opts);
  const grouped = {};
  for (let i = 0; i < store.length; i += 1) {
    const v = store[i];
    if (!grouped[v.bone]) grouped[v.bone] = [];
    grouped[v.bone].push(v);
  }
  const wearable = {
    id: ZODOG_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Object.keys(grouped).map((bone) => ({ bone, voxels: grouped[bone] })),
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel ?? (opts.lod === 1 ? 1 : 0);
  const grid = makeSparseGrid(store, lodLevel);
  const handle = buildCraftAssetHandle(ZODOG_ID, grid, {
    lodLevel,
    id: ZODOG_ID,
    entryId: ZODOG_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.028,
    clearanceM: 0.028,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  const drawBatches = handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_LIST.length;
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
