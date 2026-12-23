/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_scarf_chunky_wool.js
 * Wave-27D Hero Wearable v3 (outer_top, L3): Chunky Wool Scarf.
 * Cream, rust-ochre, and cocoa twisted cable-knit cowl scarf wrapped high
 * around the collar with a plush knotted tail and fringed tassels draped down
 * the front-right chest.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SCARF_ID = 'c6_rc_scarf_chunky_wool';
const U = 0.01;
const OFFSET_M = 0.032;
const YARN_MATS = Object.freeze(['fabric', 'fur']);
const KEEP_PARTS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SCARF_ID,
  entryId: SCARF_ID,
  label: 'Chunky Wool Scarf',
  labelZh: '粗织羊毛围巾',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'neck']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST']),
  preserveMask: KEEP_PARTS,
  declaredOpenings: Object.freeze(['neck', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function yarnPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cream = normalizeHexNumber(dp.primary, 0xd8cdb4);
  const rust = normalizeHexNumber(dp.secondary, 0xa84c32);
  const cocoa = normalizeHexNumber(dp.accent, 0x6a4634);

  return {
    primary: hexNumberToString(cream),
    secondary: hexNumberToString(rust),
    accent: hexNumberToString(cocoa),
    creamTones: [
      scaleLinearHex(cream, 1.12),
      cream,
      scaleLinearHex(cream, 0.86),
      scaleLinearHex(cream, 0.72),
    ],
    rustTones: [
      scaleLinearHex(rust, 1.20),
      rust,
      scaleLinearHex(rust, 0.76),
      scaleLinearHex(rust, 0.58),
    ],
    cocoaTones: [
      scaleLinearHex(cocoa, 1.24),
      cocoa,
      scaleLinearHex(cocoa, 0.74),
      scaleLinearHex(cocoa, 0.54),
    ],
  };
}

function knitPhase(x, y, z) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 2);
  const bz = Math.floor(z / 2);
  return Math.abs((bx * 11 + by * 5 + bz * 17) % 4);
}

function clearOfBody(x, y, z) {
  if (y >= 116 && y <= 149 && x >= -19 && x <= 18 && z >= -11 && z <= 10) return false;
  if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return false;
  if (y >= 156 && y <= 161 && x >= -5 && x <= 4 && z >= 4 && z <= 9) return false;
  if (y >= 157 && y <= 183 && x >= -10 && x <= 9 && z >= -13 && z <= 11) return false;
  if (y >= 139 && y <= 144 && ((x >= -20 && x <= -16) || (x >= 15 && x <= 19)) && z >= -7 && z <= 4) return false;
  if (y >= 112 && y <= 143 && x >= -31 && x <= -18 && z >= -8 && z <= 4) return false;
  if (y >= 112 && y <= 143 && x >= 17 && x <= 30 && z >= -8 && z <= 4) return false;
  return true;
}

function weaveScarf(pal) {
  const cells = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0 || !clearOfBody(ix, iy, iz)) return;
    cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  // Plush multi-coil infinity cowl centered over upper chest & neck base
  const cx = -0.5;
  const cz = -1.5;

  // Lower wide shoulder-hugging wrap (y=147..152) sitting safely on top of chest
  for (let y = 147; y <= 152; y += 1) {
    const f = (y - 147) / 5;
    const bulge = Math.sin(f * Math.PI) * 1.4;
    const rx = 14.2 - f * 2.2 + bulge;
    const rz = 12.2 - f * 1.6 + bulge;
    const steps = Math.ceil(Math.PI * 2 * Math.max(rx, rz) * 1.8);
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const cable = Math.sin(th * 8 + y * 0.65) * 0.9;
      for (let t = 0; t < 4; t += 1) {
        const px = cx + Math.cos(th) * (rx + cable - t * 0.85);
        const pz = cz + Math.sin(th) * (rz + cable - t * 0.85);
        const ph = knitPhase(px, y, pz);
        const isRustStripe = y === 148 || y === 149;
        const isRidge = cable > 0.3;
        const col = isRustStripe
          ? pal.rustTones[ph]
          : (cable < -0.3 ? pal.cocoaTones[ph] : (isRidge ? pal.creamTones[ph] : pal.creamTones[2]));
        const mat = isRustStripe ? 'fabric' : 'fur';
        const bone = y >= 151 ? 'chest' : 'chest';
        plot(px, y, pz, col, mat, bone, pz < -1 ? 'BACK' : 'CHEST');
      }
    }
  }

  // Upper snug twisted collar coil wrapping around neck (y=151..157)
  for (let y = 151; y <= 157; y += 1) {
    const f = (y - 151) / 6;
    const swell = Math.sin(f * Math.PI) * 1.6;
    const rx = 10.6 - f * 1.0 + swell;
    const rz = 8.8 - f * 0.6 + swell;
    const steps = Math.ceil(Math.PI * 2 * Math.max(rx, rz) * 2.0);
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const twist = Math.cos(th * 7 - y * 0.72) * 0.85;
      for (let t = 0; t < 3; t += 1) {
        const px = cx + Math.cos(th) * (rx + twist - t * 0.85);
        const pz = cz + Math.sin(th) * (rz + twist - t * 0.85);
        const ph = knitPhase(px, y, pz);
        const isAccent = y === 156;
        const isCocoa = twist < -0.35;
        const col = isAccent
          ? pal.rustTones[ph]
          : (isCocoa ? pal.cocoaTones[ph] : pal.creamTones[ph]);
        plot(px, y, pz, col, isAccent ? 'fabric' : 'fur', 'chest', pz < -1 ? 'BACK' : 'CHEST');
      }
    }
  }

  // Front scarf collar apron linking upper cowl cleanly down onto chest (y=142..149, z=11..13)
  for (let y = 142; y <= 149; y += 1) {
    const span = 7 + Math.round((y - 142) * 0.55);
    for (let x = -span; x <= span; x += 1) {
      for (let z = 11; z <= 13; z += 1) {
        const ph = knitPhase(x, y, z);
        const stripe = y === 144 || y === 145;
        const col = stripe ? pal.rustTones[ph] : pal.creamTones[ph];
        plot(x, y, z, col, stripe ? 'fabric' : 'fur', 'chest', 'CHEST');
      }
    }
  }

  // Thick knotted puff on front-right chest where the scarf tail anchors (x=4..12, y=139..147, z=11..15)
  for (let y = 139; y <= 147; y += 1) {
    for (let x = 4; x <= 12; x += 1) {
      for (let z = 11; z <= 15; z += 1) {
        const d = Math.hypot((x - 8) / 4.2, (y - 143) / 4.2, (z - 13) / 2.4);
        if (d > 1.0) continue;
        const ph = knitPhase(x, y, z);
        const band = Math.abs(y - 143) <= 1;
        plot(x, y, z, band ? pal.rustTones[ph] : pal.creamTones[ph], band ? 'fabric' : 'fur', 'chest', 'CHEST');
      }
    }
  }

  // Thick hanging wool tail cascading down right chest (y=115..140, z=11..14)
  for (let y = 115; y <= 140; y += 1) {
    const f = (140 - y) / 25;
    const cxTail = 8.0 + Math.sin(f * Math.PI * 0.8) * 1.8;
    const isTassel = y <= 119;
    const zWave = Math.round(Math.sin(f * Math.PI) * 0.9);
    for (let dx = -4; dx <= 4; dx += 1) {
      if (isTassel && Math.abs(dx) % 2 === 1) continue;
      for (let dz = 0; dz <= 2; dz += 1) {
        const px = Math.round(cxTail + dx);
        const pz = 11 + zWave + dz;
        const ph = knitPhase(px, y, pz);
        const isStripeA = y >= 122 && y <= 125;
        const isStripeB = y >= 132 && y <= 134;
        const isCableEdge = Math.abs(dx) === 4;
        let col;
        let mat;
        if (isTassel) {
          col = pal.cocoaTones[ph];
          mat = 'fur';
        } else if (isStripeA || isStripeB) {
          col = pal.rustTones[ph];
          mat = 'fabric';
        } else if (isCableEdge) {
          col = pal.cocoaTones[ph];
          mat = 'fabric';
        } else {
          col = pal.creamTones[ph];
          mat = 'fur';
        }
        plot(px, y, pz, col, mat, 'chest', 'CHEST');
      }
    }
  }

  // Shorter tucked back-left tail over upper back (y=129..148, z=-14..-12) for 360 silhouette richness
  for (let y = 129; y <= 148; y += 1) {
    const f = (148 - y) / 19;
    const isFringe = y <= 132;
    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && Math.abs(dx) % 2 === 0) continue;
      const px = Math.round(-6 - f * 2 + dx);
      for (let z = -14; z <= -12; z += 1) {
        const ph = knitPhase(px, y, z);
        const stripe = y >= 135 && y <= 137;
        const col = isFringe ? pal.cocoaTones[ph] : (stripe ? pal.rustTones[ph] : pal.creamTones[ph]);
        plot(px, y, z, col, stripe ? 'fabric' : 'fur', 'chest', 'BACK');
      }
    }
  }

  return [...cells.values()];
}

function createWearable(pal) {
  const all = weaveScarf(pal);
  const byBone = new Map();
  for (const v of all) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: SCARF_ID,
    name: 'Chunky Wool Scarf',
    voxelSizeMeters: U,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function toGrid(voxels, decimate) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const p = 2;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((x1 - x0 + 1) / decimate) + p * 2),
    Math.max(4, Math.ceil((y1 - y0 + 1) / decimate) + p * 2),
    Math.max(4, Math.ceil((z1 - z0 + 1) / decimate) + p * 2),
    { voxelSizeMeters: U * decimate, materialKeys: YARN_MATS },
  );
  const lut = new Map(YARN_MATS.map((m, i) => [m, i + 1]));
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - x0) / decimate) + p,
      Math.floor((v.y - y0) / decimate) + p,
      Math.floor((v.z - z0) / decimate) + p,
      v.color,
      lut.get(v.material) || 1,
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = yarnPalette(o);
  const wearable = createWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((part) => part.voxels);
  const grid = toGrid(flat, lodLevel >= 1 ? 2 : 1);

  const handle = buildCraftAssetHandle(SCARF_ID, grid, {
    lodLevel,
    id: SCARF_ID,
    entryId: SCARF_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? YARN_MATS.length },
    wearable,
    grid,
    materialKeys: YARN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
