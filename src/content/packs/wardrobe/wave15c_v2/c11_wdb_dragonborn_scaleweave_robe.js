/**
 * @file src/content/packs/wardrobe/wave15c_v2/c11_wdb_dragonborn_scaleweave_robe.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT1, L2): Dragonborn Scaleweave Robe.
 * Ceremonial scale-quilted dragonborn robe with standing mandarin collar, overlapping
 * diagonal gold-trimmed lapel, braided obi sash, and angled wide bell sleeves.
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

const ROBE_ID = 'c11_wdb_dragonborn_scaleweave_robe';
const V_SIZE = 0.01;
const LAYER_GAP = 0.022;
const ROBE_MATS = Object.freeze(['silk', 'scale', 'brass', 'leather']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Dragonborn Scaleweave Robe',
  labelZh: '龙裔鳞纹织袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: LAYER_GAP,
  clearanceM: LAYER_GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_SIZE,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function dragonbornDyeSet(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(src.primary, 0x7a1f24);
  const obsidianScale = normalizeHexNumber(src.secondary, 0x2b262c);
  const goldTrim = normalizeHexNumber(src.metal, 0xd8a74a);
  const sashHide = normalizeHexNumber(src.leather, 0x452b1f);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(obsidianScale),
    accent: hexNumberToString(goldTrim),
    metal: hexNumberToString(goldTrim),
    leather: hexNumberToString(sashHide),
    raw: {
      crimson,
      crimsonDark: scaleLinearHex(crimson, 0.58),
      obsidianScale,
      goldTrim,
      sashHide,
    },
  };
}

function torsoRadiusAtY(y) {
  if (y < 20) {
    const t = (20 - y) / 14;
    return { rx: 18.2 + t * 2.8, rz: 14.0 + t * 2.2, wall: 2.3 };
  }
  if (y <= 27) {
    return { rx: 17.8, rz: 13.6, wall: 2.5 };
  }
  if (y <= 52) {
    const t = (y - 27) / 25;
    return { rx: 17.8 + t * 2.4, rz: 13.6 + t * 1.4, wall: 2.3 };
  }
  if (y <= 57) {
    const t = (y - 52) / 5;
    return { rx: 20.2 * (1 - t * 0.44), rz: 15.0 * (1 - t * 0.34), wall: 2.8 };
  }
  // Standing dragonborn mandarin collar
  const t = (y - 57) / 6;
  return { rx: 11.2 + t * 0.6, rz: 9.8 + t * 0.5, wall: 2.1 };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = dragonbornDyeSet(o);

  const grid = new VoxelCraftGrid(80, 68, 46, { voxelSizeMeters: V_SIZE, materialKeys: ROBE_MATS });
  const cCrim = makeScaledPaint('silk', pal.raw.crimson, V_SIZE, { blendBase: 0.44 });
  const cCrimDk = makeScaledPaint('silk', pal.raw.crimsonDark, V_SIZE, { blendBase: 0.50 });
  const cScale = makeScaledPaint('scale', pal.raw.obsidianScale, V_SIZE, { blendBase: 0.38 });
  const cGold = makeScaledPaint('metal', pal.raw.goldTrim, V_SIZE, { blendBase: 0.24 });
  const cObi = makeScaledPaint('timber', pal.raw.sashHide, V_SIZE, { blendBase: 0.44 });

  const cx = 40;
  const cz = 23;
  const write = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 78 && iy >= 2 && iy < 66 && iz >= 2 && iz < 44) {
      grid.set(ix, iy, iz, col, mat);
    }
  };

  // Hollow contiguous torso + standing collar (strictly clear vertical center axis at x=cx, z=cz)
  for (let y = 6; y <= 63; y += 1) {
    const { rx, rz, wall } = torsoRadiusAtY(y);
    const isCollar = y >= 58;
    const isObi = y >= 21 && y <= 26;
    const isScaleYoke = y >= 42 && y <= 56;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outer = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inner = (dx / Math.max(3, rx - wall)) ** 2 + (dz / Math.max(3, rz - wall)) ** 2;
        if (outer > 1.0 || inner < 1.0) continue;

        // Collar front V-notch
        if (isCollar && dz > 3 && Math.abs(dx) < 3.0) continue;

        // Overlapping diagonal gold lapel seam on front torso
        const lapelLine = dz > 2 && y >= 26 && y <= 57 && Math.abs(dx - (52 - y) * 0.32) <= 1.4;
        const scaleDiamond = isScaleYoke && (((Math.abs(dx) + y) % 4 === 0) || ((Math.abs(dx - y)) % 4 === 0));
        const hemTrim = y <= 8 || y === 63;

        if (isObi) {
          const clasp = dz > 4 && Math.abs(dx) <= 2.5 && y >= 22 && y <= 25;
          write(x, y, z, clasp ? cGold(x, y, z) : cObi(x, y, z), clasp ? 3 : 4);
        } else if (lapelLine || hemTrim) {
          write(x, y, z, cGold(x, y, z), 3);
        } else if (scaleDiamond) {
          write(x, y, z, cScale(x, y, z), 2);
        } else {
          write(x, y, z, dz < 0 ? cCrimDk(x, y, z) : cCrim(x, y, z), 1);
        }
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with sleeve bores
  for (const side of [-1, 1]) {
    for (let y = 45; y <= 56; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 50.5) / 4.2;
        const dz = (z - cz) / 4.0;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 13; xOff <= 23; xOff += 1) {
          const gx = cx + side * xOff;
          if (grid.inBounds(gx, y, z)) grid.clear(gx, y, z);
        }
      }
    }
  }

  // Wide flared ceremonial bell sleeves angled down cleanly from shoulders (hollow cuffs)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 26; s += 1) {
      const f = s / 26;
      const sx = cx + side * (18.2 + f * 15.8);
      const sy = 50.5 - f * 21.5;
      const sz = cz + f * 1.8;
      const rY = 5.4 + f * 2.8;
      const rZ = 5.2 + f * 1.4;
      const angCount = 64;
      for (let a = 0; a < angCount; a += 1) {
        const theta = (a / angCount) * Math.PI * 2;
        const cs = Math.cos(theta);
        const sn = Math.sin(theta);
        for (let t = 0; t <= 1; t += 1) {
          const px = sx + side * cs * 1.1;
          const py = sy + cs * (rY - t * 1.1);
          const pz = sz + sn * (rZ - t * 1.1);
          const cuffBand = s >= 23;
          const scaleBand = s >= 4 && s <= 10 && (a % 6 < 3);
          const col = cuffBand
            ? cGold(px, py, pz)
            : scaleBand
              ? cScale(px, py, pz)
              : cCrim(px, py, pz);
          const mat = cuffBand ? 3 : scaleBand ? 2 : 1;
          write(px, py, pz, col, mat);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(ROBE_ID, grid, {
    lodLevel: lod,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: LAYER_GAP,
    clearanceM: LAYER_GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  });

  return {
    ...handle,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
