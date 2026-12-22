/**
 * @file src/content/packs/wardrobe/wave15b_v2/c4_cw_garment_flip_loupe_artificer_monocle.js
 * Wave-15B V2 Handcrafted Face Accessory (G-OPT1, L3): Flip-Loupe Artificer Monocle.
 * Brass gear-rimmed monocle with hinged flip-up twin jeweler loupes and continuous rear leather head-strap.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c4_cw_garment_flip_loupe_artificer_monocle';
const VX = 0.01;
const LAYER_OFF = 0.036;
const MAT_LIST = Object.freeze(['brass', 'glass', 'leather', 'forged_metal']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Flip-Loupe Artificer Monocle',
  labelZh: '翻折倍率工匠单镜',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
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
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head_interior', 'left_eye_clear']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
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
  const strap = normalizeHexNumber(dp.leather, 0x4b2f1e);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(copper),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(strap),
    raw: {
      brass,
      brassDark: scaleLinearHex(brass, 0.65),
      copper,
      lens,
      lensBright: scaleLinearHex(lens, 1.2),
      strap,
      steel: 0x5c646c,
    },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lod === 1 ? 1 : 0;
  const pal = resolveClockworkPalette(cfg);

  const grid = new VoxelCraftGrid(30, 22, 30, { voxelSizeMeters: VX, materialKeys: MAT_LIST });
  const pBrass = makeScaledPaint('metal', pal.raw.brass, VX, { blendBase: 0.28 });
  const pBrassD = makeScaledPaint('metal', pal.raw.brassDark, VX, { blendBase: 0.32 });
  const pCopper = makeScaledPaint('metal', pal.raw.copper, VX, { blendBase: 0.3 });
  const pGlass = makeScaledPaint('glaze', pal.raw.lens, VX, { blendBase: 0.35 });
  const pGlassHi = makeScaledPaint('glaze', pal.raw.lensBright, VX, { blendBase: 0.25 });
  const pStrap = makeScaledPaint('timber', pal.raw.strap, VX, { blendBase: 0.44 });
  const pSteel = makeScaledPaint('metal', pal.raw.steel, VX, { blendBase: 0.3 });

  const cx = 15;
  const cy = 10;
  const cz = 15;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 29 && iy >= 1 && iy < 21 && iz >= 1 && iz < 29) {
      grid.set(ix, iy, iz, col, m);
    }
  };

  // Continuous leather head-strap wrapping around temples and rear occiput (dense angular step)
  const strapRx = 11.2;
  const strapRz = 11.6;
  const steps = Math.ceil((Math.PI * 2) / (0.35 / strapRz));
  for (let i = 0; i < steps; i += 1) {
    const th = (i / steps) * Math.PI * 2;
    const bx = cx + Math.cos(th) * strapRx;
    const bz = cz + Math.sin(th) * strapRz;
    // Across left-eye front brow region, rise gently as a sleek temple-to-monocle leather strap
    const isBrowBridge = bz > cz + 8.0 && bx < cx + 1.5;
    if (isBrowBridge) {
      const f = Math.max(0, Math.min(1, (bx - (cx - 8.2)) / 9.7));
      const yLift = cy + 2.0 * Math.sin(f * Math.PI);
      for (let dr = 0; dr <= 1; dr += 1) {
        const px = cx + Math.cos(th) * (strapRx + dr * 0.85);
        const pz = cz + Math.sin(th) * (strapRz + dr * 0.85);
        const isClasp = bx >= cx + 0.2;
        put(px, yLift, pz, isClasp ? pBrass(px, yLift, pz) : pStrap(px, yLift, pz), isClasp ? 1 : 3);
        put(px, yLift + 0.8, pz, isClasp ? pBrassD(px, yLift + 1, pz) : pStrap(px, yLift + 1, pz), isClasp ? 1 : 3);
      }
      continue;
    }
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dr = 0; dr <= 1; dr += 1) {
        const px = cx + Math.cos(th) * (strapRx + dr * 0.85);
        const pz = cz + Math.sin(th) * (strapRz + dr * 0.85);
        const isRivet = (i % 14 === 0) && dy === 0 && dr === 1;
        put(px, cy + dy, pz, isRivet ? pBrass(px, cy, pz) : pStrap(px, cy + dy, pz), isRivet ? 1 : 3);
      }
    }
  }

  // Rear tension buckle at occiput (z = cz - strapRz)
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      if (Math.abs(dx) === 2 || Math.abs(dy) === 2 || dx === 0) {
        put(cx + dx, cy + dy, cz - 12.2, pCopper(cx + dx, cy + dy, cz - 12), 1);
      }
    }
  }

  // Right-eye primary brass monocle barrel + knurled gear teeth (centered at x=cx+4.5, y=cy, z=cz+11.5)
  const ex = cx + 4.5;
  const ey = cy;
  const ez = cz + 11.2;
  const barrelSteps = 64;
  for (let a = 0; a < barrelSteps; a += 1) {
    const ang = (a / barrelSteps) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let dz = 0; dz <= 3; dz += 1) {
      const rOuter = 4.2 + (dz === 2 && a % 4 === 0 ? 0.8 : 0);
      for (let r = 3.0; r <= rOuter; r += 0.6) {
        const px = ex + ca * r;
        const py = ey + sa * r;
        const pz = ez + dz * 0.75;
        const col = dz === 2 ? pBrass(px, py, pz) : (dz === 0 ? pCopper(px, py, pz) : pBrassD(px, py, pz));
        put(px, py, pz, col, 1);
      }
    }
  }

  // Optical glass pane inside primary monocle barrel
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (dx * dx + dy * dy <= 9.2) {
        const glint = dx + dy >= 2;
        put(ex + dx, ey + dy, ez + 1.5, glint ? pGlassHi(ex + dx, ey + dy, ez + 2) : pGlass(ex + dx, ey + dy, ez + 2), 2);
      }
    }
  }

  // Steel hinge post on upper temple + flipped-up secondary jeweler loupe angled at 45 deg
  for (let h = 0; h <= 4; h += 1) {
    put(ex + 3.6, ey + 1.5 + h * 0.7, ez + 1.2, pSteel(ex + 4, ey + 2 + h, ez + 1), 4);
    put(ex + 4.4, ey + 1.5 + h * 0.7, ez + 1.2, pBrass(ex + 4, ey + 2 + h, ez + 1), 1);
  }
  const lx = ex + 2.2;
  const ly = ey + 5.8;
  const lz = ez + 2.4;
  for (let a = 0; a < 48; a += 1) {
    const ang = (a / 48) * Math.PI * 2;
    for (let r = 2.1; r <= 3.0; r += 0.5) {
      const px = lx + Math.cos(ang) * r;
      const py = ly + Math.sin(ang) * r * 0.8;
      const pz = lz + Math.sin(ang) * r * 0.6;
      put(px, py, pz, pCopper(px, py, pz), 1);
    }
  }
  for (let u = -2; u <= 2; u += 1) {
    for (let v = -2; v <= 2; v += 1) {
      if (u * u + v * v <= 4.2) {
        put(lx + u, ly + v * 0.8, lz + v * 0.6, pGlassHi(lx + u, ly + v, lz), 2);
      }
    }
  }

  // Bridge arm connecting monocle rim smoothly to right temple strap
  for (let t = 0; t <= 10; t += 1) {
    const f = t / 10;
    const bx = ex + 3.2 + f * 3.8;
    const bz = ez + 0.5 - f * 5.0;
    put(bx, ey, bz, pBrass(bx, ey, bz), 1);
    put(bx, ey + 1, bz, pBrassD(bx, ey + 1, bz), 1);
  }

  // Smooth leather joiner securing left brow strap endpoint cleanly into left edge of monocle rim
  for (let t = 0; t <= 6; t += 1) {
    const f = t / 6;
    const lx2 = (cx + 1.0) + f * 0.8;
    const ly2 = cy + (1 - f) * 0.5;
    const lz2 = (cz + 11.7) + f * 0.3;
    put(lx2, ly2, lz2, t >= 4 ? pBrass(lx2, ly2, lz2) : pStrap(lx2, ly2, lz2), t >= 4 ? 1 : 3);
    put(lx2, ly2 + 1, lz2, t >= 4 ? pBrassD(lx2, ly2 + 1, lz2) : pStrap(lx2, ly2 + 1, lz2), t >= 4 ? 1 : 3);
  }

  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel: lod,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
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
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
