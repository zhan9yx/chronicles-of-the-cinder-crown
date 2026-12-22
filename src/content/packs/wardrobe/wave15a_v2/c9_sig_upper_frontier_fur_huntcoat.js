/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_upper_frontier_fur_huntcoat.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT1, L3): Frontier Fur Huntcoat.
 * Heavy frontier wilderness fur-trimmed hunting parka with wide wolf-pelt capelet shoulders,
 * raised resting fur hood, bone-toggle placket, quiver-strap crossbelt, and cuffed sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HUNT_ID = 'c9_sig_upper_frontier_fur_huntcoat';
const CELL = 0.01;
const OFFSET = 0.036;
const MATS = Object.freeze(['leather', 'fur', 'bone', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HUNT_ID,
  entryId: HUNT_ID,
  label: 'Frontier Fur Huntcoat',
  labelZh: '边疆毛领猎装大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET,
  clearanceM: OFFSET,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const chestnut = normalizeHexNumber(dp.primary, 0x6e4328);
  const pelt = normalizeHexNumber(dp.secondary, 0xd8cbb8);
  const ivory = normalizeHexNumber(dp.accent, 0xe8dec8);
  const bronze = normalizeHexNumber(dp.metal, 0xb8893c);
  const umber = normalizeHexNumber(dp.leather, 0x422616);
  return {
    primary: hexNumberToString(chestnut),
    secondary: hexNumberToString(pelt),
    accent: hexNumberToString(ivory),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(umber),
    hex: { chestnut, darkHide: scaleLinearHex(chestnut, 0.68), pelt, peltShade: scaleLinearHex(pelt, 0.78), ivory, bronze },
  };
}

function sculptSleeve(grid, side, cx, cz, paints) {
  let step = 0;
  while (step <= 22) {
    const frac = step / 22;
    const bx = cx + side * (19.4 + frac * 12.2);
    const by = 45.0 - frac * 15.0;
    const bz = cz + frac * 3.0;
    const isFurCuff = frac > 0.74;
    const radius = isFurCuff ? 5.6 : 5.4 - frac * 0.9;
    const count = Math.ceil((2 * Math.PI * radius) / 0.35);
    for (let k = 0; k < count; k += 1) {
      const th = (k / count) * Math.PI * 2;
      const sx = Math.round(bx + side * Math.cos(th) * radius * 0.60);
      const sy = Math.round(by + Math.cos(th) * radius * 0.80);
      const sz = Math.round(bz + Math.sin(th) * radius);
      if (sx < 2 || sx >= 74 || sy < 2 || sy >= 60 || sz < 2 || sz >= 48) continue;
      grid.set(sx, sy, sz, isFurCuff ? paints.fur(sx, sy, sz) : paints.hide(sx, sy, sz), isFurCuff ? 2 : 1);
    }
    step += 1;
  }
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = resolvePalette(cfg);
  const grid = new VoxelCraftGrid(76, 62, 50, { voxelSizeMeters: CELL, materialKeys: MATS });

  const paints = {
    hide: makeScaledPaint('timber', pal.hex.chestnut, CELL, { blendBase: 0.44 }),
    hideDk: makeScaledPaint('timber', pal.hex.darkHide, CELL, { blendBase: 0.46 }),
    fur: makeScaledPaint('fur', pal.hex.pelt, CELL, { blendBase: 0.34 }),
    furDk: makeScaledPaint('fur', pal.hex.peltShade, CELL, { blendBase: 0.38 }),
    ivory: makeScaledPaint('glaze', pal.hex.ivory, CELL, { blendBase: 0.28 }),
    bronze: makeScaledPaint('metal', pal.hex.bronze, CELL, { blendBase: 0.24 }),
  };

  const cx = 38;
  const cz = 25;

  // Polar-sampled belted hunting parka body (y=12..52) with thick lower fur hem and open vertical interior
  let y = 12;
  while (y <= 52) {
    const u = (y - 12) / 40;
    const waistCinched = Math.sin(u * Math.PI) * 1.6;
    const rx = y > 45 ? 20.8 - (y - 45) * 1.1 : 20.6 - waistCinched;
    const rz = y > 45 ? 15.6 - (y - 45) * 0.7 : 15.2 - waistCinched * 0.7;
    const nSteps = Math.ceil((2 * Math.PI * 22) / 0.35);

    for (let i = 0; i < nSteps; i += 1) {
      const ang = (i / nSteps) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      // Lower riding coat split in front (+Z)
      if (y <= 19 && sa > 0.85 && Math.abs(ca) < 0.16) continue;

      for (let d = 0; d < 3; d += 1) {
        const px = Math.round(cx + ca * (rx - d));
        const pz = Math.round(cz + sa * (rz - d));
        if (px < 2 || px >= 74 || pz < 2 || pz >= 48) continue;

        const isFurEdge = y <= 16;
        const isStrap = Math.abs((y - 32) + (px - cx) * 0.75) <= 2.1;
        const isBelt = y >= 24 && y <= 27;
        const isToggle = sa > 0.75 && Math.abs(px - cx) <= 3 && (y === 31 || y === 37 || y === 43);
        const isBuckle = isBelt && sa > 0.78 && Math.abs(px - cx) <= 2;

        if (isToggle) {
          grid.set(px, y, pz, paints.ivory(px, y, pz), 3);
        } else if (isBuckle) {
          grid.set(px, y, pz, paints.bronze(px, y, pz), 4);
        } else if (isFurEdge) {
          grid.set(px, y, pz, (px + y) % 4 === 0 ? paints.furDk(px, y, pz) : paints.fur(px, y, pz), 2);
        } else if (isBelt || isStrap) {
          grid.set(px, y, pz, paints.hideDk(px, y, pz), 1);
        } else {
          grid.set(px, y, pz, sa < -0.35 ? paints.hideDk(px, y, pz) : paints.hide(px, y, pz), 1);
        }
      }
    }
    y += 1;
  }

  // Broad plush wolf-pelt shoulder capelet & raised resting rear hood (y=42..58)
  for (let row = 42; row <= 58; row += 1) {
    const f = (row - 42) / 16;
    const rx = row <= 51 ? 24.0 - Math.abs(row - 46) * 0.8 : 13.0 - (row - 51) * 0.4;
    const rz = row <= 51 ? 17.5 - Math.abs(row - 46) * 0.5 : 13.5;
    const ring = Math.ceil((2 * Math.PI * rx) / 0.35);
    for (let k = 0; k < ring; k += 1) {
      const a = (k / ring) * Math.PI * 2;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      // Raised fur hood wraps rear half (-Z) above y=51
      if (row > 51 && sa > 0.15) continue;
      for (let t = 0; t < 2; t += 1) {
        const px = Math.round(cx + ca * (rx - t));
        const pz = Math.round(cz + sa * (rz - t) - (row > 51 ? 2.0 : 0));
        if (px < 2 || px >= 74 || pz < 2 || pz >= 48) continue;
        grid.set(px, row, pz, (k + row) % 5 === 0 ? paints.furDk(px, row, pz) : paints.fur(px, row, pz), 2);
      }
    }
  }

  sculptSleeve(grid, -1, cx, cz, paints);
  sculptSleeve(grid, 1, cx, cz, paints);

  // Carve hollow armhole bores through torso and capelet side wall into both sleeve tubes
  for (const side of [-1, 1]) {
    for (let step = -7; step <= 4; step += 0.5) {
      const frac = step / 22;
      const bx = cx + side * (19.4 + frac * 12.2);
      const by = 45.0 - frac * 15.0;
      const bz = cz + frac * 3.0;
      const bore = 3.2;
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dy, dz) <= bore) {
              const ix = Math.round(bx + dx);
              const iy = Math.round(by + dy);
              const iz = Math.round(bz + dz);
              if (ix >= 2 && ix < 74 && iy >= 2 && iy < 60 && iz >= 2 && iz < 48) grid.clear(ix, iy, iz);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(HUNT_ID, grid, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: HUNT_ID,
    entryId: HUNT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFFSET,
    clearanceM: OFFSET,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
