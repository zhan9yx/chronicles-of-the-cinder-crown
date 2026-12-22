/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_apex_gear_crystalcluster_blinddrake.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT1, L2): Crystalcluster Blinddrake Vestment.
 * Resonance mage-robe armored with asymmetric amethyst-quartz crystal clusters sprouting from
 * shoulders and dorsal ridge, ribbed dark-indigo undercoat, and faceted wrist bracers.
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

const DRAKE_ID = 'c7_apex_gear_crystalcluster_blinddrake';
const STEP_M = 0.01;
const GAP_M = 0.022;
const MAT_KEYS = Object.freeze(['silk', 'glass', 'scale', 'forged_metal']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DRAKE_ID,
  entryId: DRAKE_ID,
  label: 'Crystalcluster Blinddrake Vestment',
  labelZh: '共鸣晶法袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function blinddrakePalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x26294a);
  const amethyst = normalizeHexNumber(s.secondary, 0x8b4fd9);
  const quartz = normalizeHexNumber(s.accent, 0xd8c4ff);
  const pewter = normalizeHexNumber(s.metal, 0x7c8698);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(amethyst),
    accent: hexNumberToString(quartz),
    metal: hexNumberToString(pewter),
    leather: hexNumberToString(scaleLinearHex(indigo, 0.55)),
    hex: { indigo, indigoDk: scaleLinearHex(indigo, 0.58), amethyst, quartz, pewter },
  };
}

function growCrystalSpire(grid, base, dir, height, baseRad, paints) {
  for (let i = 0; i <= height; i += 1) {
    const t = i / height;
    const rad = Math.max(0.5, baseRad * (1 - t * 0.85));
    const px = base.x + dir.x * i;
    const py = base.y + dir.y * i;
    const pz = base.z + dir.z * i;
    const rCeil = Math.ceil(rad);
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      for (let dy = -rCeil; dy <= rCeil; dy += 1) {
        for (let dz = -rCeil; dz <= rCeil; dz += 1) {
          if (Math.hypot(dx, dy, dz) > rad) continue;
          const gx = Math.round(px + dx);
          const gy = Math.round(py + dy);
          const gz = Math.round(pz + dz);
          if (gx < 2 || gx >= 80 || gy < 2 || gy >= 68 || gz < 2 || gz >= 46) continue;
          const isTip = t > 0.62;
          grid.set(gx, gy, gz, isTip ? paints.quartz(gx, gy, gz) : paints.amethyst(gx, gy, gz), 2);
        }
      }
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = blinddrakePalette(o);

  const vg = new VoxelCraftGrid(82, 70, 48, { voxelSizeMeters: STEP_M, materialKeys: MAT_KEYS });
  const paints = {
    indigo: makeScaledPaint('silk', pal.hex.indigo, STEP_M, { blendBase: 0.44 }),
    indigoDk: makeScaledPaint('scale', pal.hex.indigoDk, STEP_M, { blendBase: 0.48 }),
    amethyst: makeScaledPaint('glaze', pal.hex.amethyst, STEP_M, { blendBase: 0.30 }),
    quartz: makeScaledPaint('glaze', pal.hex.quartz, STEP_M, { blendBase: 0.22 }),
    pewter: makeScaledPaint('metal', pal.hex.pewter, STEP_M, { blendBase: 0.28 }),
  };

  const cx = 41;
  const cz = 24;

  // Sculpted resonance mage-coat body (y=5..56) + high flared dorsal collar (y=57..64, back half)
  for (let y = 5; y <= 64; y += 1) {
    let rx = 18.2;
    let rz = 14.0;
    let wall = 2.3;
    if (y <= 18) {
      const f = (18 - y) / 13;
      rx = 18.4 + f * 3.5;
      rz = 14.2 + f * 2.5;
    } else if (y <= 28) {
      rx = 17.8;
      rz = 13.8;
    } else if (y <= 52) {
      const f = (y - 28) / 24;
      rx = 17.8 + f * 3.2;
      rz = 13.8 + f * 1.8;
    } else if (y <= 56) {
      const f = (y - 52) / 4;
      rx = 21.0 * (1 - f * 0.40);
      rz = 15.6 * (1 - f * 0.30);
      wall = 2.9;
    } else {
      const f = (y - 56) / 8;
      rx = 12.8 + f * 3.4;
      rz = 11.2 + f * 2.4;
      wall = 2.2;
    }

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(3, rx - wall)) ** 2 + (dz / Math.max(3, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front of high dorsal collar above y=56
        if (y > 56 && dz > 1) continue;
        // Front hem split chevron below y=13
        if (y <= 13 && dz > 6 && Math.abs(dx) < (14 - y) * 0.7) continue;

        const isRib = y >= 28 && y <= 50 && (y % 5 === 0) && Math.abs(dx) < 12;
        const isSpineRune = dz < -6 && Math.abs(dx) <= 1.5 && y >= 16 && y <= 56;
        const isWaistBand = y >= 22 && y <= 26;
        const isCollarRim = y === 64 || (y > 56 && Math.abs(dz - 1) <= 1.1);

        if (isSpineRune || isCollarRim) {
          vg.set(x, y, z, paints.quartz(x, y, z), 2);
        } else if (isWaistBand) {
          const gem = dz > 5 && Math.abs(dx) <= 2;
          vg.set(x, y, z, gem ? paints.amethyst(x, y, z) : paints.pewter(x, y, z), gem ? 2 : 4);
        } else if (isRib) {
          vg.set(x, y, z, paints.pewter(x, y, z), 4);
        } else {
          vg.set(x, y, z, dz < 0 ? paints.indigoDk(x, y, z) : paints.indigo(x, y, z), dz < 0 ? 3 : 1);
        }
      }
    }
  }

  // Asymmetric blinddrake crystal spires erupting from shoulders and upper spine
  growCrystalSpire(vg, { x: cx - 18, y: 51, z: cz - 2 }, { x: -0.55, y: 0.9, z: -0.15 }, 13, 2.8, paints);
  growCrystalSpire(vg, { x: cx - 16, y: 50, z: cz + 3 }, { x: -0.45, y: 0.75, z: 0.25 }, 9, 2.2, paints);
  growCrystalSpire(vg, { x: cx + 18, y: 51, z: cz - 1 }, { x: 0.60, y: 0.85, z: -0.10 }, 11, 2.5, paints);
  growCrystalSpire(vg, { x: cx + 15, y: 49, z: cz - 5 }, { x: 0.35, y: 0.80, z: -0.45 }, 8, 2.0, paints);
  growCrystalSpire(vg, { x: cx, y: 46, z: cz - 13 }, { x: 0, y: 0.45, z: -0.85 }, 8, 2.1, paints);

  // Carve genuine open armhole apertures through torso flank walls aligned with sleeve bores
  for (const side of [-1, 1]) {
    for (let y = 44; y <= 54; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 49.0) / 3.8;
        const dz = (z - cz) / 3.8;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 13; xOff <= 24; xOff += 1) {
          const gx = cx + side * xOff;
          if (vg.inBounds(gx, y, z)) vg.clear(gx, y, z);
        }
      }
    }
  }

  // Tapered sleeves with faceted crystal wrist bracers
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 25; s += 1) {
      const f = s / 25;
      const sx = cx + side * (18.8 + f * 15.0);
      const sy = 49.0 - f * 18.5;
      const sz = cz + f * 2.6;
      const r = 5.1 - f * 0.9;
      for (let a = 0; a < 52; a += 1) {
        const ang = (a / 52) * Math.PI * 2;
        const px = Math.round(sx + side * Math.cos(ang) * r * 0.6);
        const py = Math.round(sy + Math.cos(ang) * r * 0.8);
        const pz = Math.round(sz + Math.sin(ang) * r);
        if (px < 2 || px >= 80 || py < 2 || py >= 68 || pz < 2 || pz >= 46) continue;
        const isBracer = s >= 20;
        const isTrim = s === 20 || s === 25;
        const col = isTrim
          ? paints.quartz(px, py, pz)
          : isBracer
            ? paints.amethyst(px, py, pz)
            : paints.indigo(px, py, pz);
        vg.set(px, py, pz, col, isBracer ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DRAKE_ID, vg, {
    lodLevel: lod,
    id: DRAKE_ID,
    entryId: DRAKE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
