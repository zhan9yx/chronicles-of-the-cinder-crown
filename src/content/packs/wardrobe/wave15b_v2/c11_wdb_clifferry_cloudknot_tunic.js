/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_clifferry_cloudknot_tunic.js
 * Wave-15B V2 Handcrafted Upper Outfit (G-OPT1, L2): Clifferry Cloudknot Tunic.
 * Sky-cerulean wind-ferryman tunic with mandarin stand collar, horizontal cloud-knot frogging, and wide belled sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CLOUD_ID = 'c11_wdb_clifferry_cloudknot_tunic';
const CELL = 0.01;
const GAP = 0.022;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CLOUD_ID,
  entryId: CLOUD_ID,
  label: 'Clifferry Cloudknot Tunic',
  labelZh: '崖渡云结短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const sky = normalizeHexNumber(dp.primary, 0x4f7fa6);
  const cloud = normalizeHexNumber(dp.secondary, 0xe8edf2);
  const indigo = normalizeHexNumber(dp.accent, 0x263f63);
  const brass = normalizeHexNumber(dp.metal, 0xd4b05a);

  const pal = {
    primary: hexNumberToString(sky),
    secondary: hexNumberToString(cloud),
    accent: hexNumberToString(indigo),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(0x304257),
  };

  const g = new VoxelCraftGrid(78, 64, 44, { voxelSizeMeters: CELL, materialKeys: MAT_KEYS });
  const cSky = makeScaledPaint('silk', sky, CELL, { blendBase: 0.42 });
  const cSkyD = makeScaledPaint('silk', scaleLinearHex(sky, 0.7), CELL, { blendBase: 0.44 });
  const cCloud = makeScaledPaint('silk', cloud, CELL, { blendBase: 0.34 });
  const cIndigo = makeScaledPaint('silk', indigo, CELL, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', brass, CELL, { blendBase: 0.24 });

  const cx = 39;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 62 && iz >= 2 && iz < 42) g.set(ix, iy, iz, col, m);
  };

  // Mandarin-collared cloudknot tunic torso (clears 1.14 upper_refRx=0.1526, refRz=0.1151)
  for (let y = 7; y <= 58; y += 1) {
    const isCollar = y >= 53;
    const isSash = y >= 21 && y <= 25;
    let rx = 17.5;
    let rz = 13.4;
    if (isCollar) {
      rx = 10.2;
      rz = 9.0;
    } else if (y >= 47) {
      const f = (y - 47) / 6;
      rx = 19.4 * (1 - f * 0.44);
      rz = 14.0 * (1 - f * 0.32);
    } else if (isSash) {
      rx = 17.0;
      rz = 13.0;
    } else if (y < 21) {
      const f = (21 - y) / 14;
      rx = 17.5 + f * 3.8;
      rz = 13.4 + f * 2.6;
    } else {
      const f = (y - 25) / 22;
      rx = 17.0 + f * 2.4;
      rz = 13.0 + f * 1.0;
    }

    const wall = 2.2;
    for (let z = 3; z <= 40; z += 1) {
      for (let x = 3; x <= 74; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / Math.max(2, rx - wall)) ** 2 + (dz / Math.max(2, rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Short side vents at tunic hem
        if (y <= 14 && Math.abs(dz) <= 2.2) continue;

        // Open shoulder armholes cleanly through torso flank walls to match hollow bell sleeve bore
        const ahDy = (y - 45.2) / 3.1;
        const ahDz = (z - (cz + 0.5)) / 4.0;
        if (Math.abs(dx) >= 13.5 && ahDy * ahDy + ahDz * ahDz <= 1.0) continue;

        // Horizontal cloud-knot frog buttons down center chest
        const isFrog = dz > 8 && Math.abs(dx) <= 4.5 && (y === 31 || y === 37 || y === 43 || y === 49);
        const isKnotBead = isFrog && Math.abs(dx) <= 1.0;
        const isHemCloud = y <= 11 && (y <= 9 || ((Math.abs(dx) + y) % 5 < 2));

        if (isCollar) {
          put(x, y, z, y === 58 ? cCloud(x, y, z) : cIndigo(x, y, z), 1);
        } else if (isSash) {
          put(x, y, z, y === 23 ? cCloud(x, y, z) : cIndigo(x, y, z), 2);
        } else if (isKnotBead) {
          put(x, y, z, cBrass(x, y, z), 3);
        } else if (isFrog) {
          put(x, y, z, cCloud(x, y, z), 1);
        } else if (isHemCloud) {
          put(x, y, z, y <= 8 ? cIndigo(x, y, z) : cCloud(x, y, z), 1);
        } else {
          put(x, y, z, dz < 0 ? cSkyD(x, y, z) : cSky(x, y, z), 1);
        }
      }
    }
  }

  // Wide wind-catching bell sleeves flaring dramatically toward the wrists
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 28; s += 1) {
      const t = s / 28;
      const sx = cx + sgn * (18.0 + t * 14.8);
      const sy = 47.0 - t * 17.5;
      const sz = cz + t * 2.5;
      const rad = 5.0 + Math.pow(t, 1.5) * 3.8;
      const steps = Math.ceil((Math.PI * 2) / (0.36 / rad));
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const px = sx + sgn * Math.cos(a) * rad * 0.55;
        const py = sy + Math.cos(a) * rad * 0.85;
        const pz = sz + Math.sin(a) * rad;
        const isEdge = s >= 26;
        const isBand = s === 24 || s === 25;
        put(px, py, pz, isEdge ? cIndigo(px, py, pz) : (isBand ? cCloud(px, py, pz) : cSky(px, py, pz)), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(CLOUD_ID, g, {
    lodLevel: lod,
    id: CLOUD_ID,
    entryId: CLOUD_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
