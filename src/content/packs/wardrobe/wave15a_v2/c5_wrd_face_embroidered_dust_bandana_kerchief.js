/**
 * @file src/content/packs/wardrobe/wave15a_v2/c5_wrd_face_embroidered_dust_bandana_kerchief.js
 * Wave-27C Hero Wearable v3 Face Accessory (L2): Embroidered Dust Bandana Kerchief.
 * Desert caravan triangular lower-face dust mask wrapping cleanly over the nose bridge and
 * dipping to a pointed kerchief hem over the chin/neck, with indigo borders, sand zigzag
 * embroidery, brass studs, and a pleated rear knot with twin trailing tails behind the nape.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const KERCHIEF_ID = 'c5_wrd_face_embroidered_dust_bandana_kerchief';
const STEP = 0.01;
const OFFSET = 0.018;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: KERCHIEF_ID,
  entryId: KERCHIEF_ID,
  label: 'Embroidered Dust Bandana Kerchief',
  labelZh: '刺绣防沙面巾',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: OFFSET,
  clearanceM: OFFSET,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['rear_tie_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function desertBandanaColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const rust = normalizeHexNumber(s.primary, 0xa8462c);
  const indigo = normalizeHexNumber(s.secondary, 0x284366);
  const sand = normalizeHexNumber(s.accent, 0xe2c78e);
  const gold = normalizeHexNumber(s.metal, 0xd4a442);
  return {
    primary: hexNumberToString(rust),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(sand),
    metal: hexNumberToString(gold),
    c: {
      rust,
      rustDk: scaleLinearHex(rust, 0.70),
      rustHi: scaleLinearHex(rust, 1.18),
      indigo,
      indigoDk: scaleLinearHex(indigo, 0.72),
      sand,
      gold,
      goldHi: scaleLinearHex(gold, 1.24),
    },
  };
}

function weaveBandanaVoxels(pal) {
  const pRust = makeScaledPaint('silk', pal.c.rust, STEP, { blendBase: 0.34 });
  const pRustDk = makeScaledPaint('silk', pal.c.rustDk, STEP, { blendBase: 0.38 });
  const pRustHi = makeScaledPaint('silk', pal.c.rustHi, STEP, { blendBase: 0.28 });
  const pInd = makeScaledPaint('silk', pal.c.indigo, STEP, { blendBase: 0.30 });
  const pIndDk = makeScaledPaint('silk', pal.c.indigoDk, STEP, { blendBase: 0.36 });
  const pSand = makeScaledPaint('silk', pal.c.sand, STEP, { blendBase: 0.26 });
  const pGold = makeScaledPaint('metal', pal.c.gold, STEP, { blendBase: 0.18 });
  const pGoldHi = makeScaledPaint('metal', pal.c.goldHi, STEP, { blendBase: 0.12 });

  const lattice = new Map();
  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const bone = iy <= 156 ? 'neck' : 'head';
    const region = iy <= 156 ? 'NECK' : 'HEAD';
    lattice.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  // Lower face + jaw/neck kerchief envelope:
  // head y=160..166 z<=10, jaw y=156..161 z<=9, neck y=150..158 x=[-6,5] z=[-7,2]
  const cx = -0.5;
  const cz = -1.0;

  // Sweep around lower face in dense angular steps
  const ringSteps = 148;
  for (let y = 152; y <= 166; y += 1) {
    const foldWave = Math.sin(y * 1.15) * 0.4;
    for (let i = 0; i < ringSteps; i += 1) {
      const a = (i / ringSteps) * Math.PI * 2;
      const sa = Math.sin(a);
      const ca = Math.cos(a);

      // Triangular bandana silhouette: highest at nose (+Z, y=166), dipping to chin point (+Z, y=152), rear nape band (y=158..162)
      const minY = sa > 0 ? 152 + Math.pow(1 - sa, 1.3) * 8.0 : 158;
      const maxY = sa > 0 ? 162 + sa * 4.2 : 162;
      if (y < minY || y > maxY) continue;

      // Taper radii smoothly so lower triangular apron hugs neck/chin without clipping HeroBody
      let rx = 8.4 + Math.max(0, y - 157) * 0.45 + foldWave;
      let rzBack = 10.6;
      let rzFront = 12.2 + (y <= 159 ? (159 - y) * 0.16 : 0) + foldWave;
      if (y >= 164) {
        rx = Math.max(rx, 10.8);
      }
      const rz = sa >= 0 ? rzFront : rzBack;

      for (let t = 0; t <= 1; t += 1) {
        const px = Math.round(cx + ca * (rx + t * 0.9));
        const pz = Math.round(cz + sa * (rz + t * 0.9));

        const isTopBorder = y >= maxY - 1.15;
        const isBottomEdge = y <= minY + 1.15;
        const isZigzag = sa > 0.25 && Math.abs(((px + y) % 6 + 6) % 6 - 3) <= 0.65;
        const isGoldStud = sa > 0.45 && y === 160 && (Math.abs(px) % 4 === 0);

        let col;
        let mat;
        if (isGoldStud && t === 1) {
          col = px % 8 === 0 ? pGoldHi(px, y, pz) : pGold(px, y, pz);
          mat = 'brass';
        } else if (isTopBorder || isBottomEdge) {
          col = t === 0 ? pIndDk(px, y, pz) : pInd(px, y, pz);
          mat = 'silk';
        } else if (isZigzag && t === 1) {
          col = pSand(px, y, pz);
          mat = 'silk';
        } else {
          col = y % 4 === 0 ? pRustDk(px, y, pz) : (y % 3 === 1 ? pRustHi(px, y, pz) : pRust(px, y, pz));
          mat = 'fabric';
        }
        plot(px, y, pz, col, mat);
      }
    }
  }

  // Sculpted rear tie-knot at nape (z=-12..-13, y=158..162)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.hypot(dx, dy) <= 2.3) {
        plot(Math.round(cx + dx), 160 + dy, -12, pInd(cx + dx, 160 + dy, -12), 'silk');
        plot(Math.round(cx + dx), 160 + dy, -13, pRust(cx + dx, 160 + dy, -13), 'fabric');
      }
    }
  }

  // Twin short trailing knot-tails draped slightly outward at rear nape with brass-tasseled tips
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 6; k += 1) {
      const tx = Math.round(cx + sgn * (1.2 + k * 0.65));
      const ty = 159 - k;
      const tz = -12 - Math.floor(k / 3);
      const isTip = k === 6;
      plot(tx, ty, tz, isTip ? pGoldHi(tx, ty, tz) : pRustDk(tx, ty, tz), isTip ? 'brass' : 'fabric');
      plot(tx, ty, tz - 1, isTip ? pGold(tx, ty, tz - 1) : pRust(tx, ty, tz - 1), isTip ? 'brass' : 'fabric');
    }
  }

  return Array.from(lattice.values());
}

function splitPartsByBone(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return Array.from(byBone.entries()).map(([bone, list]) => ({ bone, voxels: list }));
}

function toWearable(opts) {
  const pal = desertBandanaColors(opts);
  const all = weaveBandanaVoxels(pal);
  return {
    id: KERCHIEF_ID,
    name: KERCHIEF_ID,
    voxelSizeMeters: STEP,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: splitPartsByBone(all),
  };
}

function buildGridFromList(voxels) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const grid = new VoxelCraftGrid(hiX - loX + 3, hiY - loY + 3, hiZ - loZ + 3, {
    voxelSizeMeters: STEP,
    materialKeys: MATS,
  });
  for (const v of voxels) {
    const m = MATS.indexOf(v.material) + 1;
    grid.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, m > 0 ? m : 1);
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const wearable = toWearable(cfg);
  const all = wearable.wearableParts.flatMap((p) => p.voxels);
  const pal = desertBandanaColors(cfg);
  const grid = buildGridFromList(all);

  const handle = buildCraftAssetHandle(KERCHIEF_ID, grid, {
    lodLevel: cfg.lodLevel ?? cfg.lod ?? 0,
    id: KERCHIEF_ID,
    entryId: KERCHIEF_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlot: 'mask',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: OFFSET,
    clearanceM: OFFSET,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  if (cfg.mode === 'wearable') return toWearable(cfg);
  return build(cfg);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
