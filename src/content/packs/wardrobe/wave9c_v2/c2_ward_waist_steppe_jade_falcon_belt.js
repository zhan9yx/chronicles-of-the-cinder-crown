/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_waist_steppe_jade_falcon_belt.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Steppe Jade Falcon Belt.
 * Wide nomadic woven-hide belt with brass edge piping, forged-metal steppe bosses,
 * carved celadon-jade falcon plaque, right-hip saddle pouch, and left-hip jade disc charm.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BELT_ID = 'c2_ward_waist_steppe_jade_falcon_belt';
const UNIT = 0.01;
const L3_OFF = 0.04;
const B_MATS = Object.freeze(['fabric', 'brass', 'glaze', 'forged_metal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BELT_ID,
  entryId: BELT_ID,
  label: 'Steppe Jade Falcon Belt',
  labelZh: '草原翠鹰玉带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeSteppePalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const umber = normalizeHexNumber(d.primary, 0x573722);
  const jade = normalizeHexNumber(d.accent, 0x2c9b82);
  const brass = normalizeHexNumber(d.secondary, 0xdca944);
  const steel = normalizeHexNumber(d.metal, 0xb2bcc4);
  return {
    primary: hexNumberToString(umber),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(jade),
    metal: hexNumberToString(steel),
    shades: {
      band: [
        scaleLinearHex(umber, 0.52),
        scaleLinearHex(umber, 0.72),
        umber,
        scaleLinearHex(umber, 1.22),
      ],
      jade: [
        scaleLinearHex(jade, 0.55),
        scaleLinearHex(jade, 0.80),
        jade,
        scaleLinearHex(jade, 1.28),
      ],
      brass: [
        scaleLinearHex(brass, 0.65),
        scaleLinearHex(brass, 0.88),
        brass,
        scaleLinearHex(brass, 1.20),
      ],
      forged: [
        scaleLinearHex(steel, 0.58),
        scaleLinearHex(steel, 0.82),
        steel,
        scaleLinearHex(steel, 1.22),
      ],
    },
  };
}

function createVoxelAccumulator() {
  const store = new Map();
  return {
    put(x, y, z, color, material, bone, region) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      if (iy < 0) return;
      store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
    },
    dump() {
      return [...store.values()];
    },
  };
}

function carveBandAndBosses(acc, sh) {
  const midX = -0.5;
  const midZ = -1.0;
  for (let y = 94; y <= 104; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const isRim = y === 94 || y === 104;
    const isInnerGroove = y === 97 || y === 101;
    const rxOut = 19.6;
    const rzOut = 12.1;
    const rxIn = 17.5;
    const rzIn = 10.1;

    for (let z = -14; z <= 13; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x - midX;
        const dz = z - midZ;
        const outside = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const inside = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (outside > 1.0 || inside < 1.0) continue;

        if (isRim) {
          const bi = Math.abs(Math.floor((x + 25) / 4)) % 4;
          acc.put(x, y, z, sh.brass[bi], 'brass', bone, region);
        } else {
          const hi = isInnerGroove ? 0 : Math.min(3, 1 + (Math.floor((x + z + 30) / 3) & 1) + (dz > 0 ? 1 : 0));
          acc.put(x, y, z, sh.band[hi], 'fabric', bone, region);
        }

        // Raised steppe bosses spaced around outer belt circumference
        if (y >= 98 && y <= 100 && outside >= 0.80) {
          const angleDeg = (Math.atan2(dz, dx) * 180) / Math.PI;
          const bossAngles = [-145, -90, -35, 35, 145];
          for (const a of bossAngles) {
            if (Math.abs(angleDeg - a) < 7) {
              const ox = x + Math.round(Math.cos((a * Math.PI) / 180));
              const oz = z + Math.round(Math.sin((a * Math.PI) / 180));
              const fi = y === 99 ? 3 : 1;
              acc.put(ox, y, oz, sh.forged[fi], 'forged_metal', bone, region);
            }
          }
        }
      }
    }
  }
}

function carveFalconPlaque(acc, sh) {
  // Stepped octagonal jade falcon buckle at front waist (z = 11..13)
  const cx = 0;
  const cy = 99;
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -7; dx <= 6; dx += 1) {
      const adx = Math.abs(dx + 0.5);
      const ady = Math.abs(dy);
      if (adx > 6.6 || ady > 6.0 || adx + ady > 9.4) continue;
      const x = cx + dx;
      const y = cy + dy;
      const bone = y >= 99 ? 'spine' : 'pelvis';
      const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';

      const onFrame = adx > 5.4 || ady > 4.9 || adx + ady > 8.1;
      acc.put(x, y, 11, sh.brass[0], 'brass', bone, region);
      if (onFrame) {
        const rivet = (Math.abs(dy) === 4 && Math.abs(dx + 0.5) > 4.0);
        acc.put(x, y, 12, rivet ? sh.forged[3] : sh.brass[dy > 0 ? 3 : 2], rivet ? 'forged_metal' : 'brass', bone, region);
      } else {
        // Carved jade falcon wing silhouette
        const inBody = adx <= 1.2 && dy >= -3 && dy <= 4;
        const inWings = ady <= 2.4 && dy >= -1 && dy <= 3 && adx <= 4.8 && (dy >= Math.floor(adx * 0.4) - 1);
        const isBird = inBody || inWings;
        const jTone = isBird ? sh.jade[dy >= 1 ? 3 : 2] : sh.jade[0];
        acc.put(x, y, 12, jTone, 'glaze', bone, region);
        if (inBody && dy >= -1 && dy <= 2) {
          acc.put(x, y, 13, sh.jade[3], 'glaze', bone, region);
        } else if (dy === 3 && Math.abs(dx + 0.5) <= 4.2 && Math.abs(dx + 0.5) >= 2.2) {
          acc.put(x, y, 13, sh.brass[3], 'brass', bone, region);
        }
      }
    }
  }
}

function carveRightSaddlePouch(acc, sh) {
  // Right-hip (+X) chamfered nomad pouch joined flush to belt
  for (let y = 82; y <= 96; y += 1) {
    const bone = y >= 90 ? 'pelvis' : 'thigh.R';
    const region = y >= 90 ? 'PELVIS' : 'THIGH_R';
    for (let z = -5; z <= 3; z += 1) {
      const az = Math.abs(z + 1);
      for (let x = 18; x <= 23; x += 1) {
        if (y === 82 && (az === 4 || x === 23)) continue;
        if (y === 83 && az === 4 && x === 23) continue;
        if (az === 4 && x === 23 && y <= 90) continue;
        const rim = y === 82 || y === 96 || az === 4;
        const shade = rim ? sh.band[0] : sh.band[Math.min(3, 1 + ((x + y) & 1))];
        acc.put(x, y, z, shade, 'fabric', bone, region);
      }
    }
  }
  // Tapered overhanging flap on x=24 with brass piping and jade toggle clasp
  for (let y = 87; y <= 95; y += 1) {
    const bone = y >= 90 ? 'pelvis' : 'thigh.R';
    const region = y >= 90 ? 'PELVIS' : 'THIGH_R';
    const halfSpan = y >= 91 ? 4 : Math.max(1, y - 86);
    for (let dz = -halfSpan; dz <= halfSpan; dz += 1) {
      const z = -1 + dz;
      const edge = y === 87 || Math.abs(dz) === halfSpan;
      acc.put(24, y, z, edge ? sh.brass[2] : sh.band[0], edge ? 'brass' : 'fabric', bone, region);
    }
  }
  // Jade/forged clasp stud on outer flap point
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const y = 88 + dy;
      const bone = y >= 90 ? 'pelvis' : 'thigh.R';
      const region = y >= 90 ? 'PELVIS' : 'THIGH_R';
      const center = dy === 0 && dz === 0;
      acc.put(25, y, -1 + dz, center ? sh.jade[3] : sh.forged[2], center ? 'glaze' : 'forged_metal', bone, region);
    }
  }
}

function carveLeftJadeCharm(acc, sh) {
  // Left-hip (-X) forged D-ring and suspended carved jade steppe medallion
  for (let y = 90; y <= 96; y += 1) {
    for (let z = -3; z <= 1; z += 1) {
      acc.put(-19, y, z, sh.forged[1], 'forged_metal', 'pelvis', 'PELVIS');
      acc.put(-20, y, z, Math.abs(z + 1) === 2 ? sh.brass[2] : sh.forged[3], Math.abs(z + 1) === 2 ? 'brass' : 'forged_metal', 'pelvis', 'PELVIS');
    }
  }
  // Hanging strap segment down to y=82
  for (let y = 83; y <= 90; y += 1) {
    const bone = y >= 90 ? 'pelvis' : 'thigh.L';
    const region = y >= 90 ? 'PELVIS' : 'THIGH_L';
    acc.put(-21, y, -1, y % 2 === 0 ? sh.brass[2] : sh.band[1], y % 2 === 0 ? 'brass' : 'fabric', bone, region);
    acc.put(-21, y, 0, sh.band[0], 'fabric', bone, region);
  }
  // Circular jade disc talisman with brass bezel
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist > 3.2) continue;
      const y = 84 + dy;
      const z = -1 + dz;
      const bone = y >= 90 ? 'pelvis' : 'thigh.L';
      const region = y >= 90 ? 'PELVIS' : 'THIGH_L';
      const rim = dist >= 2.2;
      acc.put(-22, y, z, rim ? sh.brass[3] : sh.jade[dist < 1.2 ? 3 : 1], rim ? 'brass' : 'glaze', bone, region);
    }
  }
}

function assembleWearable(pal) {
  const acc = createVoxelAccumulator();
  carveBandAndBosses(acc, pal.shades);
  carveFalconPlaque(acc, pal.shades);
  carveRightSaddlePouch(acc, pal.shades);
  carveLeftJadeCharm(acc, pal.shades);
  const flat = acc.dump();
  const grouped = new Map();
  for (const v of flat) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  return {
    id: BELT_ID,
    name: BELT_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function toCraftGrid(wearable, lodLevel) {
  const list = wearable.wearableParts.flatMap((p) => p.voxels);
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const v of list) {
    if (v.x < lo[0]) lo[0] = v.x;
    if (v.y < lo[1]) lo[1] = v.y;
    if (v.z < lo[2]) lo[2] = v.z;
    if (v.x > hi[0]) hi[0] = v.x;
    if (v.y > hi[1]) hi[1] = v.y;
    if (v.z > hi[2]) hi[2] = v.z;
  }
  const g = new VoxelCraftGrid(hi[0] - lo[0] + 3, hi[1] - lo[1] + 3, hi[2] - lo[2] + 3, {
    voxelSizeMeters: UNIT,
    materialKeys: B_MATS,
  });
  const mLookup = new Map(B_MATS.map((m, idx) => [m, idx + 1]));
  for (const v of list) {
    if (lodLevel >= 1 && ((v.x ^ v.y ^ v.z) & 1) === 1) continue;
    g.set(v.x - lo[0] + 1, v.y - lo[1] + 1, v.z - lo[2] + 1, v.color, mLookup.get(v.material) || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = makeSteppePalette(o);
  const wearable = assembleWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = toCraftGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(BELT_ID, g, {
    lodLevel,
    id: BELT_ID,
    entryId: BELT_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  const drawBatches = Math.max(1, Math.min(4, new Set(wearable.wearableParts.flatMap((p) => p.voxels.map((v) => v.material))).size));
  const stats = { ...(handle.stats || {}), drawBatches };
  if (handle.object3D) handle.object3D.stats = stats;
  return {
    ...handle,
    stats,
    wearable,
    grid: g,
    materialKeys: B_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
