/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_pi_garment_shell_beaded_voyager_tunic.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L2): Shell-Beaded Voyager Tunic.
 * Sea-teal sleeveless islander tunic with concentric mother-of-pearl glaze shell bead collar,
 * coral waist tie with brass ring clasp, open lined boat-neck, and wave-patterned flared hem.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const TUNIC_ID = 'c3_pi_garment_shell_beaded_voyager_tunic';
const CELL = 0.01;
const TUNIC_LAYER = 2;
const TUNIC_MATS = Object.freeze(['fabric', 'glaze', 'brass']);
const MAT_CODE = Object.freeze({ fabric: 1, glaze: 2, brass: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TUNIC_ID,
  entryId: TUNIC_ID,
  label: 'Shell-Beaded Voyager Tunic',
  labelZh: '贝珠航海者短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: TUNIC_LAYER,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/pelagic_eight_isles/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pelagicColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x1a6f7c);
  const coral = normalizeHexNumber(s.secondary, 0xd8664e);
  const pearl = normalizeHexNumber(s.accent, 0xf3ede1);
  const brass = normalizeHexNumber(s.metal, 0xd5a44c);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(coral),
    accent: hexNumberToString(pearl),
    metal: hexNumberToString(brass),
    k: {
      tealLit: scaleLinearHex(teal, 1.24),
      tealMid: teal,
      tealDeep: scaleLinearHex(teal, 0.70),
      seafoam: 0x5ab0b5,
      coralLit: scaleLinearHex(coral, 1.18),
      coralMid: coral,
      coralLo: scaleLinearHex(coral, 0.68),
      pearlLit: 0xfffaf0,
      pearlMid: pearl,
      pearlShade: scaleLinearHex(pearl, 0.82),
      liner: 0xd9cbb3,
      brassHi: scaleLinearHex(brass, 1.18),
      brassLo: scaleLinearHex(brass, 0.72),
    },
  };
}

function bandPattern(x, y, z, a, b) {
  const m = Math.floor((x + 80) / 3) + Math.floor((y + 80) / 3) + Math.floor((z + 80) / 2);
  return (m & 1) === 0 ? a : b;
}

function tunicHull(dx, dz, rx, rz, p = 3.0) {
  return Math.pow(Math.abs(dx) / rx, p) + Math.pow(Math.abs(dz) / rz, p);
}

function carveVoyagerTunic(opts) {
  const pal = pelagicColors(opts);
  const k = pal.k;
  const gridMap = new Map();
  const plot = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const region = bone === 'pelvis' ? 'PELVIS' : (bone === 'spine' ? 'ABDOMEN' : (iz < -1 ? 'BACK' : 'CHEST'));
    gridMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Sleeveless islander voyager tunic (y = 78..145) centered on (-0.5, -0.5)
  for (let y = 78; y <= 145; y += 1) {
    const bone = y <= 98 ? 'pelvis' : (y <= 115 ? 'spine' : 'chest');
    let rx = 20.0;
    let rzF = 11.8;
    let rzB = 13.0;
    if (y < 86) {
      const f = (86 - y) / 8;
      rx = 20.4 + f * 1.8;
      rzF = 12.2 + f * 2.8;
      rzB = 13.4 + f * 3.6;
    } else if (y <= 98) {
      const f = (y - 86) / 12;
      rx = 20.0 - f * 1.4;
      rzF = 12.6 - f * 1.2;
      rzB = 13.8 - f * 1.2;
    } else if (y <= 115) {
      const f = (y - 98) / 17;
      rx = 18.6 + f * 1.6;
      rzF = 11.4 + f * 1.0;
      rzB = 12.6 + f * 0.8;
    } else if (y <= 139) {
      const f = (y - 115) / 24;
      const chestCurve = Math.sin(f * Math.PI * 0.82) * 1.2;
      rx = 20.6 + chestCurve;
      rzF = 12.6 + chestCurve * 0.7;
      rzB = 13.6 + chestCurve * 0.5;
    } else {
      const f = (y - 139) / 6;
      rx = 21.4 - f * 2.0;
      rzF = 12.2 - f * 1.2;
      rzB = 13.4 - f * 1.2;
    }
    const wall = 1.7;
    const isCoralSash = y >= 97 && y <= 103;
    const isWaveBand = y <= 84;

    for (let z = -19; z <= 18; z += 1) {
      const dz = z + 0.5;
      const rz = dz >= 0 ? rzF : rzB;
      for (let x = -24; x <= 23; x += 1) {
        const dx = x + 0.5;
        const qO = tunicHull(dx, dz, rx, rz, 3.0);
        const qI = tunicHull(dx, dz, Math.max(2, rx - wall), Math.max(2, rz - wall), 3.0);
        if (qO > 1.0 || qI < 1.0) continue;

        // Open armholes clear of arms in step pose
        if (y >= 117 && y <= 144 && Math.abs(dx) > rx - 4.4 && dz >= -10.5 && dz <= 7.5) continue;
        // Boat-neck open collar
        if (y >= 142 && Math.abs(dx) < 8.8 && dz > -7.5 && dz < 4.5) continue;
        // Shallow V-notch at front neckline
        if (y >= 136 && dz > 3.5 && Math.abs(dx) < (y - 135) * 0.7) continue;
        // Side vents on flared hem
        if (y <= 82 && Math.abs(dz) <= 3.0) continue;

        let col = bandPattern(x, y, z, k.tealMid, k.tealLit);
        let mat = 'fabric';

        const beadRow1 = y >= 137 && y <= 139 && (Math.abs(x + z) % 2 === 0);
        const beadRow2 = y >= 133 && y <= 134 && dz > -2 && (Math.abs(x) % 3 === 0);
        const beadDrop = dz > 5 && y >= 127 && y <= 132 && Math.abs(dx) <= 4.2 && ((Math.round(Math.abs(dx)) + y) % 2 === 0);
        const waveCrest = isWaveBand && (y === 81 + Math.round(Math.sin((x + z) * 0.45) * 1.4));

        if (y >= 141 && y <= 144 && Math.abs(dx) <= 9.8 && dz > -7.8 && dz < 5.0 && qI < 1.35) {
          col = k.liner;
          mat = 'fabric';
        } else if (isCoralSash) {
          const isClasp = dz > 5 && Math.abs(dx) <= 2.0 && y >= 99 && y <= 101;
          col = isClasp ? bandPattern(x, y, z, k.brassHi, k.brassLo) : bandPattern(x, y, z, k.coralMid, k.coralLit);
          mat = isClasp ? 'brass' : 'fabric';
        } else if (beadRow1 || beadRow2 || beadDrop) {
          col = beadRow1 ? k.pearlLit : bandPattern(x, y, z, k.pearlMid, k.pearlShade);
          mat = 'glaze';
          if (beadDrop) plot(x, y, z + 1, k.pearlLit, 'glaze', bone);
        } else if (isWaveBand) {
          if (waveCrest) {
            col = k.pearlMid;
            mat = 'glaze';
          } else if (y <= 79) {
            col = k.seafoam;
          } else {
            col = k.tealDeep;
          }
        } else if (y >= 104 && y <= 106) {
          col = k.coralLo;
        }
        plot(x, y, z, col, mat, bone);
      }
    }
  }

  const buckets = new Map();
  for (const v of gridMap.values()) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearable = {
    id: TUNIC_ID,
    name: TUNIC_ID,
    voxelSizeMeters: CELL,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: TUNIC_LAYER,
    occludesBodyRegions: [],
    wearableParts: (() => {
      buckets.delete('pelvis');
      appendSleeveCuffs(buckets, { upperColor: 0xd9c9a8, cuffColor: 0x3b6e8c, material: 'fabric', includeUpper: true });
      return [...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels }));
    })(),
  };
  return { wearable, pal, voxels: [...gridMap.values()] };
}

function buildLodGrid(voxels, lodLevel) {
  let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
  let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < mnX) mnX = v.x;
    if (v.y < mnY) mnY = v.y;
    if (v.z < mnZ) mnZ = v.z;
    if (v.x > mxX) mxX = v.x;
    if (v.y > mxY) mxY = v.y;
    if (v.z > mxZ) mxZ = v.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((mxX - mnX + 1) / step) + 2,
    Math.ceil((mxY - mnY + 1) / step) + 2,
    Math.ceil((mxZ - mnZ + 1) / step) + 2,
    { voxelSizeMeters: CELL * step, materialKeys: TUNIC_MATS }
  );
  for (const v of voxels) {
    g.set(Math.floor((v.x - mnX) / step) + 1, Math.floor((v.y - mnY) / step) + 1, Math.floor((v.z - mnZ) / step) + 1, v.color, MAT_CODE[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = carveVoyagerTunic(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = buildLodGrid(voxels, lod);
  const handle = buildCraftAssetHandle(TUNIC_ID, grid, {
    lodLevel: lod,
    id: TUNIC_ID,
    entryId: TUNIC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: TUNIC_LAYER,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? TUNIC_MATS.length)),
    },
    wearable,
    grid,
    materialKeys: TUNIC_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };



function appendSleeveCuffs(buckets, { upperColor, cuffColor, material = 'fabric', includeUpper = true }) {
  const push = (bone, voxels) => {
    if (!buckets.has(bone)) buckets.set(bone, []);
    buckets.get(bone).push(...voxels);
  };
  const occupied = new Set();
  for (const list of buckets.values()) {
    for (const v of list) occupied.add(`${v.x},${v.y},${v.z}`);
  }
  const ringFor = (yMin, yMax, cxFn, czFn, rx, rz, bone, region, colFn, minAbsX = 0) => {
    const out = [];
    for (let y = yMin; y <= yMax; y += 1) {
      const cx = cxFn(y);
      const cz = czFn(y);
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        if (Math.abs(x) < minAbsX) continue;
        for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
          const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
          if (d < 0.88 || d > 1.12) continue;
          const key = `${x},${y},${z}`;
          if (occupied.has(key)) continue;
          occupied.add(key);
          out.push({ x, y, z, color: colFn(x, y, z), material, bone, region });
        }
      }
    }
    return out;
  };
  if (includeUpper) {
    push('upperArm.L', ringFor(116, 134, (y) => -26.5 + (y - 116) * 0.05, () => -2.0, 7.8, 8.6, 'upperArm.L', 'UPPER_ARM_L', (_x, y) => (y <= 117 ? cuffColor : upperColor), 23));
    push('upperArm.R', ringFor(116, 134, (y) => 25.5 - (y - 116) * 0.05, () => -2.0, 7.8, 8.6, 'upperArm.R', 'UPPER_ARM_R', (_x, y) => (y <= 117 ? cuffColor : upperColor), 23));
  }
  push('forearm.L', ringFor(96, 108, () => -28.5, () => 0.0, 7.0, 7.6, 'forearm.L', 'FOREARM_L', (_x, y) => (y <= 98 || y >= 107 ? cuffColor : upperColor), 23));
  push('forearm.R', ringFor(96, 108, () => 27.5, () => 0.0, 7.0, 7.6, 'forearm.R', 'FOREARM_R', (_x, y) => (y <= 98 || y >= 107 ? cuffColor : upperColor), 23));
}
