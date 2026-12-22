/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_lower_forestweave_shimmer_skirt.js
 * Wave-15C V2 Handcrafted Lower Outfit (G-OPT12, L2): Forestweave Shimmer Skirt.
 * Long flowing elven tiered silk split-skirt with braided gold-leaf waist girdle,
 * iridescent viridian-teal shimmer bands, scalloped petal hem, and tall lateral slits.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const FOREST_ID = 'c9_sig_lower_forestweave_shimmer_skirt';
const GRID_M = 0.01;
const CLEAR_M = 0.022;
const MATS = Object.freeze(['silk', 'brass', 'leather']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FOREST_ID,
  entryId: FOREST_ID,
  label: 'Forestweave Shimmer Skirt',
  labelZh: '森织微光分片长裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: GRID_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shimmerPalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const viridian = normalizeHexNumber(s.primary, 0x1e6b58);
  const mistTeal = normalizeHexNumber(s.secondary, 0x45a68e);
  const gold = normalizeHexNumber(s.metal, 0xdfb85a);
  const vine = normalizeHexNumber(s.leather, 0x3b4d2b);
  return {
    primary: hexNumberToString(viridian),
    secondary: hexNumberToString(mistTeal),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(vine),
    c: { viridian, viridianDk: scaleLinearHex(viridian, 0.56), mistTeal, gold, vine },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = shimmerPalette(o);

  const grid = new VoxelCraftGrid(68, 52, 54, { voxelSizeMeters: GRID_M, materialKeys: MATS });
  const cVir = makeScaledPaint('silk', pal.c.viridian, GRID_M, { blendBase: 0.40 });
  const cVirDk = makeScaledPaint('silk', pal.c.viridianDk, GRID_M, { blendBase: 0.46 });
  const cMist = makeScaledPaint('glaze', pal.c.mistTeal, GRID_M, { blendBase: 0.30 });
  const cGold = makeScaledPaint('metal', pal.c.gold, GRID_M, { blendBase: 0.22 });
  const cVine = makeScaledPaint('timber', pal.c.vine, GRID_M, { blendBase: 0.42 });

  const cx = 34;
  const cz = 27;

  // Long ankle-sweeping split skirt (y=4..47) with soft fluted waves and clear interior center
  for (let y = 4; y <= 47; y += 1) {
    const isSash = y >= 42;
    const f = Math.max(0, (42 - y) / 38);
    const rxBase = 19.6 + (f ** 1.15) * 9.2;
    const rzBase = 14.8 + (f ** 1.15) * 7.6;

    for (let z = Math.floor(cz - rzBase - 3); z <= Math.ceil(cz + rzBase + 3); z += 1) {
      for (let x = Math.floor(cx - rxBase - 3); x <= Math.ceil(cx + rxBase + 3); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const ripple = isSash ? 0 : Math.sin(ang * 8) * (1.4 * f);
        const rx = rxBase + ripple;
        const rz = rzBase + ripple * 0.8;
        const wall = isSash ? 2.6 : 2.1;

        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Tall lateral G-OPT12 slits spanning y=4..28 (~58% of skirt height)
        if (y <= 28 && Math.abs(dz) <= 5.4) continue;

        // Asymmetric high-low woodland petal hem (arched higher in front, sweeping lower in back)
        const frontArch = dz > 4 ? Math.round((dz / Math.max(1, rz)) * 10.0) : 0;
        const hemWave = 4 + frontArch + Math.round((Math.cos(ang * 4) * 0.5 + 0.5) * 2.5);
        if (y < hemWave) continue;

        const isSlitGold = y <= 29 && Math.abs(dz) <= 6.8;
        const isHemGold = y <= hemWave + 1;
        const isShimmerTier = !isSash && ((y >= 16 && y <= 22) || (y >= 31 && y <= 35));

        if (isSash) {
          const clasp = dz > 6 && Math.abs(dx) <= 2.4 && y >= 43 && y <= 46;
          grid.set(x, y, z, clasp ? cGold(x, y, z) : cVine(x, y, z), clasp ? 2 : 3);
        } else if (isSlitGold || isHemGold) {
          grid.set(x, y, z, cGold(x, y, z), 2);
        } else if (isShimmerTier) {
          grid.set(x, y, z, cMist(x, y, z), 1);
        } else {
          grid.set(x, y, z, ripple < 0 ? cVirDk(x, y, z) : cVir(x, y, z), 1);
        }
      }
    }
  }

  // Sweeping rear woodland leaf-train (-Z) extending gracefully behind the lower hem
  for (let y = 3; y <= 38; y += 1) {
    const t = (38 - y) / 35;
    const halfW = Math.round(13 + t * 9);
    const zTrain = Math.round(cz - 13 - t * 12.5);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const arch = Math.round(Math.cos((dx / Math.max(1, halfW)) * Math.PI * 0.5) * 2.5);
      for (let dz = 0; dz <= 2; dz += 1) {
        const px = cx + dx;
        const pz = zTrain - arch - dz;
        if (px >= 2 && px < grid.dimX - 2 && pz >= 2 && pz < grid.dimZ - 2) {
          const isRim = Math.abs(dx) >= halfW - 1 || y <= 5;
          grid.set(px, y, pz, isRim ? cGold(px, y, pz) : (y % 5 === 0 ? cMist(px, y, pz) : cVir(px, y, pz)), isRim ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(FOREST_ID, grid, {
    lodLevel: lod,
    id: FOREST_ID,
    entryId: FOREST_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
  });

  return {
    ...handle,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
