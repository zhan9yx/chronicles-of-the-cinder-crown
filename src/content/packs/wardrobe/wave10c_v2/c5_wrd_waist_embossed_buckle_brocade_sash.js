/**
 * @file src/content/packs/wardrobe/wave10c_v2/c5_wrd_waist_embossed_buckle_brocade_sash.js
 * Wave-27F Hero Wearable v3 Waist Ornament (G-OPT1, L3): Embossed Buckle Brocade Sash.
 * Tall contoured diamond-brocade cummerbund sash with stepped embossed bronze medallion buckle
 * and swallowtail silk ribbon drops on thigh.L / thigh.R.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const EBB_ID = 'c5_wrd_waist_embossed_buckle_brocade_sash';
const VS = 0.01;
const OFF = 0.042;
const BROCADE_MATS = Object.freeze(['silk', 'brass', 'fabric']);
const SAFE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: EBB_ID,
  entryId: EBB_ID,
  label: 'Embossed Buckle Brocade Sash',
  labelZh: '浮雕铜扣织锦腰封',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE_MASK,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function brocadeColorTable(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const plum = normalizeHexNumber(src.primary, 0x3b2a5c);
  const goldThread = normalizeHexNumber(src.secondary, 0xc99c42);
  const bronze = normalizeHexNumber(src.metal, 0xb88435);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(goldThread),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(bronze),
    c: {
      plumMain: plum,
      plumDeep: scaleLinearHex(plum, 0.70),
      plumBright: scaleLinearHex(plum, 1.24),
      plumVelvet: 0x24183b,
      goldMain: goldThread,
      goldBright: 0xe8c468,
      goldDark: 0x99732a,
      bronzeMain: bronze,
      bronzeDark: 0x7d5720,
      bronzeHighlight: 0xdca74c,
      lining: 0x1e1530,
      rubyCore: 0x7a2b3f,
    },
  };
}

function brocadeBlockTone(x, y, z, dark, base, light) {
  const idx = (Math.floor(x / 2) * 13 + Math.floor(y / 2) * 23 + Math.floor(z / 2) * 17) & 3;
  if (idx === 0) return dark;
  if (idx === 2) return light;
  return base;
}

function buildBrocadeWearable(pal) {
  const c = pal.c;
  const gridMap = new Map();

  function record(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    gridMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  }

  const cx = -0.5;
  const cz = -1.0;

  // Contoured tall diamond-brocade cummerbund sash (y=90..104)
  for (let y = 90; y <= 104; y += 1) {
    const u = (y - 90) / 14;
    const bulge = Math.sin(u * Math.PI) * 0.55;
    const rxOut = 19.8 + bulge;
    const rzOut = 12.1 + bulge * 0.55;
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';

    for (let z = -14; z <= 12; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rIn = y <= 91
          ? (dx / 19.1) ** 2 + (dz / 11.4) ** 2
          : (dx / 18.2) ** 2 + (dz / 10.6) ** 2;
        if ((dx / (rxOut + (y <= 91 ? 0.5 : 0))) ** 2 + (dz / (rzOut + (y <= 91 ? 0.5 : 0))) ** 2 > 1.0) continue;
        if (rIn < 1.0) continue;

        const isPiping = y === 90 || y === 104;
        const isInnerBorder = y === 91 || y === 103;
        const diagA = (Math.abs(Math.round(dx)) + y) % 5 === 0;
        const diagB = (Math.abs(Math.round(dx)) - y + 60) % 5 === 0;
        const isDiamondCenter = ((Math.abs(Math.round(dx)) + y) % 5 === 2) && ((Math.abs(Math.round(dx)) - y + 60) % 5 === 2);

        if (isPiping) {
          record(x, y, z, y === 90 ? c.bronzeDark : c.bronzeMain, 'brass', bone, region);
        } else if (isInnerBorder) {
          record(x, y, z, c.lining, 'fabric', bone, region);
        } else if (diagA || diagB) {
          const gc = (diagA && diagB) ? c.goldBright : c.goldMain;
          record(x, y, z, gc, 'silk', bone, region);
        } else if (isDiamondCenter) {
          record(x, y, z, c.plumBright, 'silk', bone, region);
        } else {
          record(x, y, z, brocadeBlockTone(x, y, z, c.plumDeep, c.plumMain, c.plumBright), 'silk', bone, region);
        }
      }
    }
  }

  // Stepped embossed bronze medallion buckle in front (z=11..13, y=91..103)
  for (let y = 91; y <= 103; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    for (let x = -6; x <= 5; x += 1) {
      const dist = Math.hypot(x - cx, (y - 97) * 0.92);
      if (dist > 5.4) continue;
      if (dist >= 4.0) {
        const sc = dist > 4.8 ? c.bronzeDark : c.bronzeMain;
        record(x, y, 11, sc, 'brass', bone, region);
        if (Math.cos(Math.atan2(y - 97, x - cx) * 6) > 0.25) {
          record(x, y, 12, c.bronzeHighlight, 'brass', bone, region);
        }
      } else if (dist >= 2.2) {
        record(x, y, 11, c.bronzeMain, 'brass', bone, region);
        record(x, y, 12, c.bronzeHighlight, 'brass', bone, region);
      } else {
        record(x, y, 11, c.plumVelvet, 'fabric', bone, region);
        record(x, y, 12, dist <= 1.2 ? c.goldBright : c.rubyCore, dist <= 1.2 ? 'brass' : 'silk', bone, region);
        if (dist <= 1.3) {
          record(x, y, 13, c.bronzeHighlight, 'brass', bone, region);
        }
      }
    }
  }

  // Twin asymmetric swallowtail brocade ribbon tails (pelvis, anchored flush into sash rim)
  const tails = [
    { x0: -9, x1: -4, yMin: 69, bone: 'pelvis', region: 'PELVIS', notch: true },
    { x0: 3, x1: 8, yMin: 73, bone: 'pelvis', region: 'PELVIS', notch: true },
  ];
  for (const tl of tails) {
    const mid = (tl.x0 + tl.x1) / 2;
    for (let y = tl.yMin; y <= 92; y += 1) {
      const b = 'pelvis';
      const r = 'PELVIS';
      const drop = Math.max(0, 90 - y);
      const flare = Math.round(drop * 0.28);
      const zFront = Math.min(18, 12 + flare);
      const zBack = zFront - 1;
      for (let x = tl.x0; x <= tl.x1; x += 1) {
        // Swallowtail V-notch cutout at the bottom tip
        if (tl.notch && y <= tl.yMin + 2 && Math.abs(x - mid) < 0.75 + (tl.yMin + 2 - y) * 0.38) continue;
        const isEdge = x === tl.x0 || x === tl.x1;
        const isTip = y <= tl.yMin + 3;
        const isLattice = ((Math.abs(x) + y) % 4 === 0);
        if (isTip && y === tl.yMin) {
          record(x, y, zFront, c.goldBright, 'brass', b, r);
          record(x, y, zBack, c.goldDark, 'brass', b, r);
        } else if (isEdge) {
          record(x, y, zFront, c.goldMain, 'silk', b, r);
          record(x, y, zBack, c.goldDark, 'silk', b, r);
        } else if (isLattice) {
          record(x, y, zFront, c.goldDark, 'silk', b, r);
          record(x, y, zBack, c.lining, 'fabric', b, r);
        } else {
          record(x, y, zFront, brocadeBlockTone(x, y, zFront, c.plumDeep, c.plumMain, c.plumBright), 'silk', b, r);
          record(x, y, zBack, c.lining, 'fabric', b, r);
        }
        // Keep step transition vertically continuous when zFront steps forward
        if (y < 90 && flare !== Math.round(Math.max(0, 90 - (y + 1)) * 0.28)) {
          record(x, y + 1, zFront, isEdge ? c.goldMain : c.plumDeep, 'silk', b, r);
        }
      }
    }
  }

  // Rear satin lacing trim bow (pelvis z=-13)
  for (let y = 93; y <= 101; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    for (let x = -5; x <= 4; x += 1) {
      const cross = Math.abs(Math.abs(x + 0.5) - Math.abs(y - 97)) <= 0.8;
      if (cross && Math.abs(x + 0.5) <= 4.0) {
        record(x, y, -13, c.goldMain, 'silk', bone, region);
      } else if (Math.abs(x + 0.5) <= 1.2 && y >= 96 && y <= 98) {
        record(x, y, -13, c.bronzeHighlight, 'brass', bone, region);
      }
    }
  }

  const byBone = new Map();
  for (const v of gridMap.values()) {
    const arr = byBone.get(v.bone) || [];
    arr.push(v);
    byBone.set(v.bone, arr);
  }
  const wearableParts = [];
  for (const bone of ['pelvis', 'spine', 'thigh.L', 'thigh.R']) {
    if (byBone.has(bone)) wearableParts.push({ bone, voxels: byBone.get(bone) });
  }

  return {
    id: EBB_ID,
    name: EBB_ID,
    voxelSizeMeters: VS,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function buildBrocadeGrid(wearable, lod) {
  const matIds = new Map(BROCADE_MATS.map((m, i) => [m, i + 1]));
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const flat = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      flat.push(v);
      minX = Math.min(minX, v.x);
      minY = Math.min(minY, v.y);
      minZ = Math.min(minZ, v.z);
      maxX = Math.max(maxX, v.x);
      maxY = Math.max(maxY, v.y);
      maxZ = Math.max(maxZ, v.z);
    }
  }
  const div = lod >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / div) + 2,
    Math.ceil((maxY - minY + 1) / div) + 2,
    Math.ceil((maxZ - minZ + 1) / div) + 2,
    { voxelSizeMeters: VS * div, materialKeys: BROCADE_MATS },
  );
  for (const v of flat) {
    g.set(
      Math.floor((v.x - minX) / div) + 1,
      Math.floor((v.y - minY) / div) + 1,
      Math.floor((v.z - minZ) / div) + 1,
      v.color,
      matIds.get(v.material) || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = brocadeColorTable(o);
  const wearable = buildBrocadeWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const g = buildBrocadeGrid(wearable, lod);
  const handle = buildCraftAssetHandle(EBB_ID, g, {
    lodLevel: lod,
    id: EBB_ID,
    entryId: EBB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? BROCADE_MATS.length,
    },
    wearable,
    grid: g,
    materialKeys: BROCADE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-10,90,10","-10,90,9","-10,91,10","-10,91,9","-11,90,9","-11,91,9","-11,92,8","-11,93,8","-12,90,9","-12,91,9","-12,92,8","-12,93,8","-13,90,8","-13,91,8","-13,91,9","-13,92,7","-13,92,8","-13,93,7","-13,93,8","-14,90,8","-14,91,8","-14,92,7","-14,93,7","-15,90,7","-15,91,7","-15,92,6","-15,92,7","-16,90,6","-16,90,7","-16,91,6","-16,92,5","-17,90,5","-5,88,10","-5,89,10","-6,88,10","-6,89,10","-7,87,12","-7,88,10","-7,88,11","-7,89,10","-8,86,13","-8,87,12","-8,88,10","-8,88,11","-8,89,10","-8,89,11","-8,90,10","-9,86,13","-9,87,12","-9,88,10","-9,88,11","-9,89,10","-9,89,11","-9,90,10","-9,91,10","10,90,9","10,91,9","10,92,8","10,92,9","10,93,8","11,90,9","11,91,9","11,92,8","11,92,9","11,93,8","12,90,8","12,91,8","12,91,9","12,92,7","12,92,8","12,93,7","12,93,8","12,94,7","13,90,8","13,91,8","13,92,7","13,93,7","14,90,7","14,91,7","14,92,6","14,92,7","14,93,6","15,90,6","15,90,7","15,91,6","15,91,7","15,92,5","15,92,6","16,90,5","16,92,4","3,88,10","4,87,12","4,88,10","4,88,11","4,89,10","4,90,10","5,81,16","5,87,12","5,88,10","5,88,11","5,89,10","5,90,10","6,78,18","6,79,17","6,81,16","6,87,12","6,88,10","6,88,11","6,89,10","6,90,10","6,92,9","7,76,19","7,78,18","7,79,17","7,81,16","7,83,15","7,84,15","7,85,14","7,86,13","7,87,12","7,88,10","7,88,11","7,89,10","7,89,11","7,90,10","7,90,11","7,91,10","7,92,9","8,73,21","8,74,20","8,76,19","8,78,18","8,79,17","8,81,16","8,82,16","8,83,15","8,84,15","8,85,14","8,86,13","8,87,12","8,88,10","8,88,11","8,89,10","8,89,11","8,90,10","8,90,11","8,91,10","8,92,10","8,92,9","9,90,10","9,90,9","9,91,10","9,91,9","9,92,9"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
