/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lizardfolk_bonebead_ritualkilt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Lizardfolk Bonebead Ritual Kilt.
 * Woven swamp-marsh reed wrap kilt with diamond hide-scale trim, braided peat belt, bronze totem
 * buckle, and hanging bead-fringe hem tassels anchored to left/right thigh panels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const KILT_ID = 'c11_wdb_lizardfolk_bonebead_ritualkilt';
const UNIT = 0.01;
const MATS = Object.freeze(['fabric', 'scale', 'brass']);
const MAT_LUT = Object.freeze({ fabric: 1, scale: 2, brass: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: KILT_ID,
  entryId: KILT_ID,
  label: 'Lizardfolk Bonebead Ritual Kilt',
  labelZh: '蜥蜴人骨珠祭礼战裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'skirt',
  mountSlots: Object.freeze(['skirt']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shiftColor(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
  const b = Math.max(0, Math.min(255, (hex & 255) + db));
  return (r << 16) | (g << 8) | b;
}

function reedNoise(x, y, z) {
  const cell = (((x >> 1) * 29) + ((y >> 1) * 41) + ((z >> 1) * 17)) & 15;
  return Math.round((cell - 7) * 1.8);
}

function boxRoundDist(dx, dz, rx, rz) {
  return Math.pow(Math.abs(dx / rx), 4.0) + Math.pow(Math.abs(dz / rz), 4.0);
}

function addPelvisSash(voxels, c) {
  const cx = -0.5;
  const cz = -1.0;
  for (let y = 90; y <= 98; y += 1) {
    const rxI = 20.4;
    const rzI = 13.0;
    const rxO = 22.4;
    const rzO = 14.8;
    for (let x = -24; x <= 23; x += 1) {
      for (let z = -17; z <= 15; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (boxRoundDist(dx, dz, rxO, rzO) > 1.0) continue;
        if (boxRoundDist(dx, dz, rxI, rzI) < 1.0) continue;
        const n = reedNoise(x, y, z);
        const isBelt = y >= 93 && y <= 97;
        const isRing = y === 95 && dz > 11.8 && Math.abs(dx) <= 2.4;
        const isBeadBand = y === 92 && (Math.abs(Math.round(dx)) % 3 === 0);
        if (isRing) {
          voxels.set(`${x},${y},${z}`, { x, y, z, color: shiftColor(c.bronze, n, n, 0), material: 'brass', bone: 'pelvis', region: 'PELVIS' });
        } else if (isBeadBand) {
          voxels.set(`${x},${y},${z}`, { x, y, z, color: shiftColor(c.boneScale, n, n, n), material: 'scale', bone: 'pelvis', region: 'PELVIS' });
        } else if (isBelt) {
          voxels.set(`${x},${y},${z}`, { x, y, z, color: shiftColor(c.peat, n, n, n), material: 'fabric', bone: 'pelvis', region: 'PELVIS' });
        } else {
          voxels.set(`${x},${y},${z}`, { x, y, z, color: shiftColor(c.reedDark, n, n, 0), material: 'fabric', bone: 'pelvis', region: 'PELVIS' });
        }
      }
    }
  }
}

function addSplitWrapKilt(voxels, c) {
  const cx = -0.5;
  const cz = -1.0;

  for (const side of ['L', 'R']) {
    const left = side === 'L';
    const bone = `thigh.${side}`;
    const xStart = left ? -28 : 0;
    const xEnd = left ? -1 : 27;
    const hemAnchor = [];

    for (let y = 58; y <= 89; y += 1) {
      const drop = (88 - y) / 30;
      const rxO = 22.4 + drop * 2.6;
      const rzO = 14.8 + drop * 2.0;
      const rxI = rxO - 2.1;
      const rzI = rzO - 2.1;

      for (let x = xStart; x <= xEnd; x += 1) {
        for (let z = Math.floor(cz - rzO - 1); z <= Math.ceil(cz + rzO + 1); z += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if (boxRoundDist(dx, dz, rxO, rzO) > 1.0) continue;
          if (boxRoundDist(dx, dz, rxI, rzI) < 1.0) continue;

          // Stepped diagonal tribal hem variation
          const chevron = Math.round(Math.abs(((x >> 1) % 6) - 3) * 0.65);
          if (y < 59 + chevron) continue;

          // Open hip side slit on outer edge below y=79
          const outer = Math.abs(dx) > rxO * 0.72;
          if (y <= 79 && outer && Math.abs(dz) < 3.4) continue;

          const n = reedNoise(x, y, z);
          const isChevronBand = (y === 64 + chevron) || (y === 74 && Math.abs(dz) > 7.0);
          const isWeaveLight = ((x >> 1) + (y >> 1)) % 3 === 0;
          const isBronzeStud = y === 82 && (Math.abs(Math.round(dx)) % 5 === 0) && Math.abs(dz) > 8.0;

          const key = `${x},${y},${z}`;
          const canonRegion = left ? 'THIGH_L' : 'THIGH_R';
          if (isBronzeStud) {
            voxels.set(key, { x, y, z, color: shiftColor(c.bronze, n, n, 0), material: 'brass', bone, region: canonRegion });
          } else if (isChevronBand) {
            voxels.set(key, { x, y, z, color: shiftColor(c.boneScale, n, n, n), material: 'scale', bone, region: canonRegion });
          } else {
            const base = isWeaveLight ? c.reedLight : (y < 68 ? c.reedDark : c.reed);
            voxels.set(key, { x, y, z, color: shiftColor(base, n, n + 2, 0), material: 'fabric', bone, region: canonRegion });
          }

          // Collect solidly-attached front/back hem voxels for hanging bonebead tassels
          if (y === 59 + chevron && Math.abs(dx) < rxO * 0.62 && Math.abs(dz) > rzO - 2.2 && (Math.abs(x) % 5 === 2)) {
            hemAnchor.push([x, y, z]);
          }
        }
      }
    }

    // Hang bonebead tassels directly from verified hem anchor voxels (with overlapping top voxel y = fy)
    for (let i = 0; i < hemAnchor.length; i += 1) {
      const [fx, fy, fz] = hemAnchor[i];
      const len = 5 + (i % 3) * 2;
      for (let y = fy - len; y < fy; y += 1) {
        const key = `${fx},${y},${fz}`;
        if (voxels.has(key)) continue;
        const n = reedNoise(fx, y, fz);
        const mat = y === fy - len ? 'brass' : ((y & 1) === 0 ? 'scale' : 'fabric');
        const col = mat === 'scale' ? c.boneScale : (mat === 'brass' ? c.bronze : c.peat);
        voxels.set(key, { x: fx, y, z: fz, color: shiftColor(col, n, n, 0), material: mat, bone, region: left ? 'THIGH_L' : 'THIGH_R' });
      }
    }
  }
}

function makeKiltWearable(c) {
  const map = new Map();
  addPelvisSash(map, c);
  addSplitWrapKilt(map, c);

  const groups = new Map();
  for (const v of map.values()) {
    if (!groups.has(v.bone)) groups.set(v.bone, []);
    groups.get(v.bone).push(v);
  }
  return {
    id: KILT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'skirt',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...groups.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function rasterizeGrid(wearable, lodLevel) {
  let loX = Infinity; let hiX = -Infinity;
  let loY = Infinity; let hiY = -Infinity;
  let loZ = Infinity; let hiZ = -Infinity;
  const pts = [];
  for (const p of wearable.wearableParts) {
    for (const v of p.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      if (v.x < loX) loX = v.x;
      if (v.x > hiX) hiX = v.x;
      if (v.y < loY) loY = v.y;
      if (v.y > hiY) hiY = v.y;
      if (v.z < loZ) loZ = v.z;
      if (v.z > hiZ) hiZ = v.z;
      pts.push(v);
    }
  }
  const grid = new VoxelCraftGrid(
    Math.max(1, hiX - loX + 1),
    Math.max(1, hiY - loY + 1),
    Math.max(1, hiZ - loZ + 1),
    { voxelSizeMeters: UNIT, materialKeys: MATS },
  );
  for (const v of pts) {
    grid.set(v.x - loX, v.y - loY, v.z - loZ, v.color, MAT_LUT[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const reed = normalizeHexNumber(dp.primary, 0x5c7046);
  const boneScale = normalizeHexNumber(dp.secondary, 0xdfd5bc);
  const bronze = normalizeHexNumber(dp.accent, 0xb88f46);

  const c = {
    reed,
    reedLight: shiftColor(reed, 16, 18, 10),
    reedDark: shiftColor(reed, -16, -14, -10),
    peat: 0x453322,
    boneScale,
    bronze,
  };
  const dyePalette = {
    primary: hexNumberToString(reed),
    secondary: hexNumberToString(boneScale),
    accent: hexNumberToString(bronze),
  };

  const wearable = makeKiltWearable(c);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = rasterizeGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(KILT_ID, grid, {
    lodLevel,
    id: KILT_ID,
    entryId: KILT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlot: 'skirt',
    mountSlots: ['skirt'],
    layer: 2,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
