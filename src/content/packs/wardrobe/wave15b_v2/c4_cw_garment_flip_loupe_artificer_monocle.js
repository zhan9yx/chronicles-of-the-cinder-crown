/**
 * @file src/content/packs/wardrobe/wave15b_v2/c4_cw_garment_flip_loupe_artificer_monocle.js
 * Wave-27C Hero Wearable v3 Face Accessory (L3): Flip-Loupe Artificer Monocle.
 * Knurled brass gear-rimmed right-eye monocle with cool cyan optical glass lens, hinged
 * forged-metal side post holding a flipped-up twin jeweler loupe, and woven dark-fabric head strap.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c4_cw_garment_flip_loupe_artificer_monocle';
const VX = 0.01;
const LAYER_OFF = 0.036;
const MAT_LIST = Object.freeze(['brass', 'glass', 'fabric', 'forged_metal']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Flip-Loupe Artificer Monocle',
  labelZh: '翻折倍率工匠单镜',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: LAYER_OFF,
  clearanceM: LAYER_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VX,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head_interior', 'left_eye_clear']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/clockwork_grand_orrery_foundry/attireToolsDishesAndQuest.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveClockworkPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(dp.metal ?? dp.primary, 0xc8963e);
  const copper = normalizeHexNumber(dp.secondary, 0x9b5a2e);
  const lens = normalizeHexNumber(dp.accent, 0x6cb8d6);
  const strap = normalizeHexNumber(dp.fabric, 0x4b2f1e);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(copper),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    fabric: hexNumberToString(strap),
    raw: {
      brass,
      brassDark: scaleLinearHex(brass, 0.64),
      brassBright: scaleLinearHex(brass, 1.24),
      copper,
      copperDark: scaleLinearHex(copper, 0.68),
      lens,
      lensBright: scaleLinearHex(lens, 1.26),
      lensDeep: scaleLinearHex(lens, 0.66),
      strap,
      strapDark: scaleLinearHex(strap, 0.68),
      steel: 0x5c646c,
      steelHi: 0x8a95a0,
    },
  };
}

function sculptArtificerMonocle(pal) {
  const pBrass = makeScaledPaint('metal', pal.raw.brass, VX, { blendBase: 0.24 });
  const pBrassD = makeScaledPaint('metal', pal.raw.brassDark, VX, { blendBase: 0.28 });
  const pBrassB = makeScaledPaint('metal', pal.raw.brassBright, VX, { blendBase: 0.16 });
  const pCopper = makeScaledPaint('metal', pal.raw.copper, VX, { blendBase: 0.26 });
  const pCopperD = makeScaledPaint('metal', pal.raw.copperDark, VX, { blendBase: 0.30 });
  const pGlass = makeScaledPaint('glaze', pal.raw.lens, VX, { blendBase: 0.20 });
  const pGlassHi = makeScaledPaint('glaze', pal.raw.lensBright, VX, { blendBase: 0.14 });
  const pGlassDp = makeScaledPaint('glaze', pal.raw.lensDeep, VX, { blendBase: 0.24 });
  const pStrap = makeScaledPaint('timber', pal.raw.strap, VX, { blendBase: 0.36 });
  const pStrapD = makeScaledPaint('timber', pal.raw.strapDark, VX, { blendBase: 0.40 });
  const pSteel = makeScaledPaint('metal', pal.raw.steel, VX, { blendBase: 0.26 });
  const pSteelHi = makeScaledPaint('metal', pal.raw.steelHi, VX, { blendBase: 0.18 });

  const cells = new Map();
  const stamp = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  const cx = -0.5;
  const cy = 169;
  const cz = -1.0;

  // Continuous head strap wrapping temples and rear occiput; rises gently over left brow leaving left eye clear
  const strapRx = 12.2;
  const strapRz = 13.7;
  const steps = 140;
  for (let i = 0; i < steps; i += 1) {
    const th = (i / steps) * Math.PI * 2;
    const bx = cx + Math.cos(th) * strapRx;
    const bz = cz + Math.sin(th) * strapRz;
    const isLeftBrow = bz > 7.5 && bx < 2.0;
    const yBase = isLeftBrow ? cy + 2.8 * Math.sin(Math.max(0, Math.min(1, (bx + 9.0) / 11.0)) * Math.PI) : cy;
    for (let dy = -1; dy <= 1; dy += 1) {
      if (isLeftBrow && dy === -1) continue;
      for (let dr = 0; dr <= 1; dr += 1) {
        const px = cx + Math.cos(th) * (strapRx + dr * 0.9);
        const pz = cz + Math.sin(th) * (strapRz + dr * 0.9);
        const isRivet = (i % 14 === 0) && dy === 0 && dr === 1;
        const col = isRivet
          ? pBrassB(px, yBase + dy, pz)
          : (dy === 1 || dy === -1 ? pStrapD(px, yBase + dy, pz) : pStrap(px, yBase + dy, pz));
        stamp(px, yBase + dy, pz, col, isRivet ? 'brass' : 'fabric');
      }
    }
  }

  // Rear copper-brass tension clasp at occiput
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      if (Math.abs(dx) === 2 || Math.abs(dy) === 2 || dx === 0) {
        stamp(cx + dx, cy + dy, -15, Math.abs(dx) === 2 ? pCopperD(cx + dx, cy + dy, -15) : pCopper(cx + dx, cy + dy, -15), 'brass');
      }
    }
  }

  // Right-eye primary knurled gear-rimmed brass monocle barrel (centered at x=3.5, y=168.5, z=11..14)
  const ex = 3.5;
  const ey = 168.5;
  const ez = 11.0;
  for (let a = 0; a < 72; a += 1) {
    const ang = (a / 72) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let dz = 0; dz <= 3; dz += 1) {
      const rOuter = 3.9 + (dz === 2 && a % 5 === 0 ? 0.95 : 0);
      for (let r = 2.7; r <= rOuter; r += 0.55) {
        const px = ex + ca * r;
        const py = ey + sa * r;
        const pz = ez + dz * 0.9;
        const col = dz === 3
          ? pBrassB(px, py, pz)
          : dz === 2
            ? pBrass(px, py, pz)
            : (dz === 0 ? pCopper(px, py, pz) : pBrassD(px, py, pz));
        stamp(px, py, pz, col, 'brass');
      }
    }
  }

  // Multi-tone optical glass lens inside primary monocle barrel
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 2.8) continue;
      const glint = dx + dy >= 2;
      const col = glint ? pGlassHi(ex + dx, ey + dy, ez + 2) : (d > 2.0 ? pGlassDp(ex + dx, ey + dy, ez + 2) : pGlass(ex + dx, ey + dy, ez + 2));
      stamp(ex + dx, ey + dy, ez + 2, col, 'glass');
    }
  }

  // Forged-metal hinge post rising from outer edge of monocle barrel
  for (let h = 0; h <= 5; h += 1) {
    stamp(ex + 3.8, ey + 1 + h * 0.85, ez + 2, h % 2 === 0 ? pSteel(ex + 4, ey + h, ez + 2) : pSteelHi(ex + 4, ey + h, ez + 2), 'forged_metal');
    stamp(ex + 4.8, ey + 1 + h * 0.85, ez + 2, pBrass(ex + 5, ey + h, ez + 2), 'brass');
  }

  // Flipped-up secondary jeweler loupe angled upward at ~45 deg
  const lx = ex + 2.5;
  const ly = ey + 6.6;
  const lz = ez + 3.2;
  for (let a = 0; a < 56; a += 1) {
    const ang = (a / 56) * Math.PI * 2;
    for (let r = 2.0; r <= 3.0; r += 0.5) {
      const px = lx + Math.cos(ang) * r;
      const py = ly + Math.sin(ang) * r * 0.8;
      const pz = lz + Math.sin(ang) * r * 0.6;
      stamp(px, py, pz, r > 2.6 ? pCopper(px, py, pz) : pBrassB(px, py, pz), 'brass');
    }
  }
  for (let u = -2; u <= 2; u += 1) {
    for (let v = -2; v <= 2; v += 1) {
      if (u * u + v * v <= 4.2) {
        stamp(lx + u, ly + v * 0.8, lz + v * 0.6, pGlassHi(lx + u, ly + v, lz), 'glass');
      }
    }
  }

  // Right-side brass bridge arm locking monocle rim to right temple strap
  for (let t = 0; t <= 12; t += 1) {
    const f = t / 12;
    const bx = (ex + 3.2) + f * 5.2;
    const bz = (ez + 1.0) - f * 7.2;
    stamp(bx, ey, bz, pBrass(bx, ey, bz), 'brass');
    stamp(bx, ey + 1, bz, pBrassD(bx, ey + 1, bz), 'brass');
  }

  // Left-side joiner securing left brow strap endpoint cleanly into left edge of monocle rim
  for (let t = 0; t <= 10; t += 1) {
    const f = t / 10;
    const lx2 = (ex - 3.3) - f * 2.4;
    const ly2 = ey + f * 1.4;
    const lz2 = (ez + 1.2) + f * 0.5;
    stamp(lx2, ly2, lz2, t < 5 ? pBrassB(lx2, ly2, lz2) : pStrap(lx2, ly2, lz2), t < 5 ? 'brass' : 'fabric');
    stamp(lx2, ly2 + 1, lz2, pBrassD(lx2, ly2 + 1, lz2), 'brass');
  }

  return Array.from(cells.values());
}

function makeWearablePayload(opts) {
  const pal = resolveClockworkPalette(opts);
  const voxels = sculptArtificerMonocle(pal);
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VX,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
}

function packIntoGrid(voxels) {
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
  const grid = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, {
    voxelSizeMeters: VX,
    materialKeys: MAT_LIST,
  });
  for (const v of voxels) {
    const idx = MAT_LIST.indexOf(v.material) + 1;
    grid.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, idx > 0 ? idx : 1);
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const wearable = makeWearablePayload(cfg);
  const lod = cfg.lodLevel ?? cfg.lod ?? 0;
  const pal = resolveClockworkPalette(cfg);
  const grid = packIntoGrid(wearable.wearableParts[0].voxels);

  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel: lod,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlot: 'mask',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: LAYER_OFF,
    clearanceM: LAYER_OFF,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
  };
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  if (cfg.mode === 'wearable') return makeWearablePayload(cfg);
  return build(cfg);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
