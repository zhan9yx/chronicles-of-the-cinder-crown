/**
 * @file src/content/packs/wardrobe/wave15c_v2/c2_ward_upper_emeraldbough_leafvein_tunic.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT1, L2): Emeraldbough Leafvein Tunic.
 * Woodland cinched-waist elven tunic featuring silver branching leaf-vein embroidery,
 * layered-petal shoulder caps, scalloped botanical hem, and fitted forest-velvet sleeves.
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

const TUNIC_ID = 'c2_ward_upper_emeraldbough_leafvein_tunic';
const GRID_STEP = 0.01;
const CLEAR_GAP = 0.022;
const TUNIC_MATS = Object.freeze(['silk', 'fabric', 'forged_metal', 'leather']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TUNIC_ID,
  entryId: TUNIC_ID,
  label: 'Emeraldbough Leafvein Tunic',
  labelZh: '翠环叶脉银丝束腰长衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_GAP,
  clearanceM: CLEAR_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: GRID_STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function woodlandPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const emerald = normalizeHexNumber(s.primary, 0x1d6847);
  const fern = normalizeHexNumber(s.secondary, 0x3b8f62);
  const silverVein = normalizeHexNumber(s.metal, 0xd4e2dc);
  const barkBelt = normalizeHexNumber(s.leather, 0x4c3624);
  return {
    primary: hexNumberToString(emerald),
    secondary: hexNumberToString(fern),
    accent: hexNumberToString(silverVein),
    metal: hexNumberToString(silverVein),
    leather: hexNumberToString(barkBelt),
    c: {
      emerald,
      emeraldShade: scaleLinearHex(emerald, 0.56),
      fern,
      silverVein,
      barkBelt,
    },
  };
}

function isLeafVeinMotif(dx, y) {
  if (Math.abs(dx) <= 1 && y >= 28 && y <= 50) return true;
  const branchPeriod = (y - 28) % 6;
  const distFromCenter = Math.abs(dx);
  return y >= 30 && y <= 49 && distFromCenter >= 2 && distFromCenter <= 10 && Math.abs(branchPeriod - (distFromCenter % 6)) <= 0.6;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = woodlandPalette(o);

  const vg = new VoxelCraftGrid(76, 62, 44, { voxelSizeMeters: GRID_STEP, materialKeys: TUNIC_MATS });
  const cEmer = makeScaledPaint('silk', pal.c.emerald, GRID_STEP, { blendBase: 0.42 });
  const cDeep = makeScaledPaint('silk', pal.c.emeraldShade, GRID_STEP, { blendBase: 0.48 });
  const cFern = makeScaledPaint('silk', pal.c.fern, GRID_STEP, { blendBase: 0.40 });
  const cSilv = makeScaledPaint('metal', pal.c.silverVein, GRID_STEP, { blendBase: 0.22 });
  const cBark = makeScaledPaint('timber', pal.c.barkBelt, GRID_STEP, { blendBase: 0.44 });

  const cx = 38;
  const cz = 22;
  const stamp = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 74 && iy >= 2 && iy < 60 && iz >= 2 && iz < 42) vg.set(ix, iy, iz, col, m);
  };

  // Sculpted leaf-scalloped torso with open vertical interior ray along (cx, cz)
  for (let y = 5; y <= 55; y += 1) {
    let rx;
    let rz;
    if (y <= 21) {
      const f = (21 - y) / 16;
      rx = 17.4 + f * 3.8;
      rz = 13.4 + f * 2.6;
    } else if (y <= 26) {
      rx = 16.8;
      rz = 13.0;
    } else if (y <= 48) {
      const f = (y - 26) / 22;
      rx = 16.8 + f * 2.8;
      rz = 13.0 + f * 1.6;
    } else {
      const f = (y - 48) / 7;
      rx = 19.6 * (1 - f * 0.46);
      rz = 14.6 * (1 - f * 0.36);
    }

    const wall = y >= 48 ? 2.8 : 2.2;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(3, rx - wall)) ** 2 + (dz / Math.max(3, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Scalloped leaf-petal lower edge (y=5..11)
        const ang = Math.atan2(dz, dx);
        const petalCut = 5 + Math.round((Math.sin(ang * 6) * 0.5 + 0.5) * 4.5);
        if (y < petalCut) continue;

        // V-neck leaf collar opening on front
        if (y >= 49 && dz > 3 && Math.abs(dx) < (y - 48) * 1.1) continue;

        if (y >= 22 && y <= 25) {
          const leafClasp = dz > 4 && Math.abs(dx) <= 2;
          stamp(x, y, z, leafClasp ? cSilv(x, y, z) : cBark(x, y, z), leafClasp ? 3 : 4);
        } else if (y === petalCut || y === 55) {
          stamp(x, y, z, cSilv(x, y, z), 3);
        } else if (isLeafVeinMotif(dx, y)) {
          stamp(x, y, z, dz > 0 ? cSilv(x, y, z) : cFern(x, y, z), dz > 0 ? 3 : 2);
        } else {
          stamp(x, y, z, dz < 0 ? cDeep(x, y, z) : cEmer(x, y, z), 1);
        }
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with sleeve bores
  for (const sgn of [-1, 1]) {
    for (let y = 41; y <= 53; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 47.0) / 4.2;
        const dz = (z - cz) / 4.0;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 13; xOff <= 23; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (vg.inBounds(gx, y, z)) vg.clear(gx, y, z);
        }
      }
    }
  }

  // Layered double-petal leaf shoulder caps + slim tapered forearm sleeves
  for (const sgn of [-1, 1]) {
    // Leaf shoulder cap
    for (let y = 42; y <= 52; y += 1) {
      const f = (52 - y) / 10;
      const capR = 5.2 + f * 2.2;
      const ox = cx + sgn * (17.5 + f * 3.8);
      for (let dz = -7; dz <= 7; dz += 1) {
        if (Math.abs(dz) > capR) continue;
        const px = ox + sgn * Math.sqrt(Math.max(0, capR * capR - dz * dz)) * 0.45;
        const rim = y === 42 || Math.abs(Math.abs(dz) - capR) < 1.1;
        stamp(px, y, cz + dz, rim ? cSilv(px, y, cz + dz) : cFern(px, y, cz + dz), rim ? 3 : 2);
      }
    }
    // Sculpted elbow-length 3/4 woodland sleeves with flared leaf-cuffs
    for (let k = 0; k <= 16; k += 1) {
      const f = k / 16;
      const sx = cx + sgn * (17.4 + f * 9.8);
      const sy = 48.0 - f * 11.5;
      const sz = cz + f * 2.0;
      const rad = 5.2 - f * 0.4 + (k >= 13 ? 0.9 : 0);
      for (let a = 0; a < 48; a += 1) {
        const ang = (a / 48) * Math.PI * 2;
        const px = sx + sgn * Math.cos(ang) * rad * 0.65;
        const py = sy + Math.cos(ang) * rad * 0.72;
        const pz = sz + Math.sin(ang) * rad;
        const isCuff = k >= 14;
        stamp(px, py, pz, isCuff ? cSilv(px, py, pz) : (k < 7 ? cFern(px, py, pz) : cEmer(px, py, pz)), isCuff ? 3 : 1);
      }
    }
  }
  // Asymmetric sweeping emerald leaf-bough mantle on left shoulder & upper back
  for (let y = 32; y <= 55; y += 1) {
    const f = (55 - y) / 23;
    const xOut = cx - 18 - f * 12;
    const zBack = cz - 10 - f * 9;
    for (let x = Math.round(xOut); x <= cx - 6 + Math.round(f * 14); x += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const z = Math.round(zBack - dz);
        const rim = y <= 34 || x <= Math.round(xOut) + 1;
        stamp(x, y, z, rim ? cSilv(x, y, z) : cFern(x, y, z), rim ? 3 : 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(TUNIC_ID, vg, {
    lodLevel: lod,
    id: TUNIC_ID,
    entryId: TUNIC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: CLEAR_GAP,
    clearanceM: CLEAR_GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: TUNIC_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
