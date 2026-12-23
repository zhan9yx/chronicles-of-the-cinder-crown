/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_catfolk_sandgauze_bloomers.js
 * Wave-27B Hero Wearable v3 (lower_outfit, outer_bottom, L2): Catfolk Sandgauze Bloomers.
 * Billowing desert silk harem trousers with draped hip sash, cleanly separated balloon legs,
 * and gathered brass-ringed ankle cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString, scaleLinearHex } from '../../../../avatar/HumanoidBodyCage.js';

const BLOOMER_ID = 'c11_wdb_catfolk_sandgauze_bloomers';
const UNIT = 0.01;
const MATS = Object.freeze(['silk', 'fabric', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BLOOMER_ID,
  entryId: BLOOMER_ID,
  label: 'Catfolk Sandgauze Bloomers',
  labelZh: '猫裔沙纱灯笼裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['waist_open', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixTone(hexVal, gx, gy, gz, spread) {
  const wave = Math.sin(gx * 0.91 + gy * 1.37 + gz * 0.63) + Math.cos(gx * 0.43 - gy * 0.77 + gz * 1.19);
  const shift = Math.round(wave * spread * 0.5);
  const r = Math.min(255, Math.max(0, ((hexVal >> 16) & 255) + shift));
  const g = Math.min(255, Math.max(0, ((hexVal >> 8) & 255) + shift));
  const b = Math.min(255, Math.max(0, (hexVal & 255) + shift));
  return (r << 16) | (g << 8) | b;
}

function getDunePalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const sand = normalizeHexNumber(d.primary, 0xd9ba8c);
  const terracotta = normalizeHexNumber(d.secondary, 0xa83e2a);
  const brass = normalizeHexNumber(d.metal, 0xd9b154);
  const fold = scaleLinearHex(sand, 0.78);
  return {
    primary: hexNumberToString(sand),
    secondary: hexNumberToString(terracotta),
    accent: hexNumberToString(fold),
    metal: hexNumberToString(brass),
    raw: { sand, terracotta, fold, brass },
  };
}

function constructBloomerParts(pal) {
  const buckets = {
    pelvis: [],
    'thigh.L': [],
    'thigh.R': [],
    'shin.L': [],
    'shin.R': [],
  };
  const seen = new Set();
  const put = (x, y, z, col, mat, bone, region) => {
    const key = (x + 256) * 1000000 + (y + 256) * 1000 + (z + 256);
    if (seen.has(key)) return;
    seen.add(key);
    buckets[bone].push({ x, y, z, color: col, material: mat, bone, region });
  };

  const c = pal.raw;

  // Draped pelvis hip sash and waistband yoke: y=88..99
  for (let y = 88; y <= 99; y += 1) {
    const t = (y - 88) / 11;
    const rx = 20.6 - t * 1.4;
    const rz = 14.2 - t * 2.4;
    const thick = 2.1;
    for (let z = -16; z <= 16; z += 1) {
      for (let x = -23; x <= 22; x += 1) {
        const dx = x + 0.5;
        const dz = z + 0.5;
        const oDist = (dx / rx) ** 2 + (dz / rz) ** 2;
        const iDist = (dx / (rx - thick)) ** 2 + (dz / (rz - thick)) ** 2;
        if (oDist > 1.0 || iDist < 1.0) continue;
        if (x >= -17 && x <= 16 && z >= -10 && z <= (y <= 91 ? 12 : 8) && y <= 98) continue;

        const isSash = y >= 92 || (dz > 6 && y >= 90 + Math.sin(dx * 0.22) * 1.8);
        const isCoin = isSash && y === 91 && dz > 7 && Math.abs(Math.round(dx)) % 4 === 0;
        const mat = isCoin ? 'brass' : isSash ? 'fabric' : 'silk';
        const base = isCoin ? c.brass : isSash ? c.terracotta : c.sand;
        put(x, y, z, mixTone(base, x >> 1, y >> 1, z >> 1, 14), mat, 'pelvis', 'PELVIS');
      }
    }
  }

  // Ballooning legs: L centered near x=-11.5, R centered near x=10.5
  const legSpecs = [
    { sign: -1, thighBone: 'thigh.L', shinBone: 'shin.L', thighReg: 'THIGH_L', shinReg: 'CALF_L', cxBase: -11.5 },
    { sign: 1, thighBone: 'thigh.R', shinBone: 'shin.R', thighReg: 'THIGH_R', shinReg: 'CALF_R', cxBase: 10.5 },
  ];

  for (const leg of legSpecs) {
    for (let y = 14; y <= 87; y += 1) {
      const p = (y - 14) / 73;
      // Billow peaks in mid-thigh/upper-calf then gathers snugly at ankle cuff (y=14..19)
      const balloon = y <= 19 ? 0.6 : Math.sin(Math.min(1, (y - 19) / 68) * Math.PI) * 5.2;
      const hipFlare = y > 76 ? (y - 76) / 11 : 0;
      const isShin = y <= 44;

      // Calf center shifts backward slightly to match HeroBody shin envelope
      const cz = isShin ? -3.4 + ((y - 14) / 30) * 3.0 : -0.2;
      const cx = leg.cxBase + (isShin ? -leg.sign * 0.6 : leg.sign * hipFlare * 0.8);
      const rxOut = (isShin ? 7.6 : 8.0) + balloon * 0.75 + hipFlare * 2.2;
      const rxIn = Math.max(5.4, Math.min(8.6, (isShin ? 6.8 : 7.0) + balloon * 0.42));
      const rz = (isShin ? 8.2 : 9.8) + balloon * 0.85 + hipFlare * 1.4;
      const wall = y <= 19 ? 2.2 : 2.3;

      for (let dz = -17; dz <= 17; dz += 1) {
        for (let dx = -17; dx <= 17; dx += 1) {
          const isMedial = leg.sign * dx < 0;
          const rx = isMedial ? rxIn : rxOut;
          const ext = Math.hypot(dx / rx, dz / rz);
          const inn = Math.hypot(dx / Math.max(2.0, rx - wall), dz / Math.max(2.0, rz - wall));
          if (ext > 1.0 || inn < 1.0) continue;

          const wx = Math.round(cx + dx);
          const wz = Math.round(cz + dz);
          // Enforce clean midline separation between billowing legs
          if (leg.sign < 0 && wx > -1) continue;
          if (leg.sign > 0 && wx < 0) continue;
          if (y < 80 && Math.abs(wx + 0.5) < 1.3) continue;

          // Guarantee clearance from HeroBody bounds
          if (isShin) {
            if (leg.sign < 0 && wx >= -17 && wx <= -6 && wz >= -9 && wz <= 6) continue;
            if (leg.sign > 0 && wx >= 5 && wx <= 16 && wz >= -9 && wz <= 6) continue;
          } else {
            if (leg.sign < 0 && wx >= -17 && wx <= -1 && wz >= -10 && wz <= 9) continue;
            if (leg.sign > 0 && wx >= 0 && wx <= 16 && wz >= -10 && wz <= 9) continue;
          }

          const bone = isShin ? leg.shinBone : leg.thighBone;
          const region = isShin ? leg.shinReg : leg.thighReg;
          const isCuff = y <= 19;
          const isBell = isCuff && (y === 19 || (y === 16 && (Math.abs(wx) + Math.abs(wz)) % 4 === 0));
          const isGatherFold = !isCuff && (p < 0.2 || ((wx + wz) & 3) === 0 && y % 5 < 2);

          if (isBell) {
            put(wx, y, wz, mixTone(c.brass, wx >> 1, y >> 1, wz >> 1, 14), 'brass', bone, region);
          } else if (isCuff) {
            put(wx, y, wz, mixTone(c.terracotta, wx >> 1, y >> 1, wz >> 1, 12), 'fabric', bone, region);
          } else if (isGatherFold) {
            put(wx, y, wz, mixTone(c.fold, wx >> 1, y >> 1, wz >> 1, 11), 'silk', bone, region);
          } else {
            put(wx, y, wz, mixTone(c.sand, wx >> 1, y >> 1, wz >> 1, 13), 'silk', bone, region);
          }
        }
      }
    }
  }

  return ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']
    .map((bone) => ({ bone, voxels: buckets[bone] }))
    .filter((entry) => entry.voxels.length > 0);
}

function makeWearable(opts) {
  const pal = getDunePalette(opts);
  return {
    id: BLOOMER_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: constructBloomerParts(pal),
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel === 1 || opts.lod === 1 ? 1 : 0;
  const wearable = makeWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const pal = getDunePalette(opts);
  const flat = wearable.wearableParts.flatMap((part) => part.voxels);
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (let i = 0; i < flat.length; i += 1) {
    const v = flat[i];
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const g = new VoxelCraftGrid(hiX - loX + 3, hiY - loY + 3, hiZ - loZ + 3, {
    voxelSizeMeters: UNIT,
    materialKeys: MATS,
  });
  for (let i = 0; i < flat.length; i += 1) {
    const v = flat[i];
    if (lod >= 1 && (v.y & 1)) continue;
    g.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, MATS.indexOf(v.material) + 1);
  }

  const handle = buildCraftAssetHandle(BLOOMER_ID, g, {
    lodLevel: lod,
    id: BLOOMER_ID,
    entryId: BLOOMER_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.024,
    clearanceM: 0.024,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
