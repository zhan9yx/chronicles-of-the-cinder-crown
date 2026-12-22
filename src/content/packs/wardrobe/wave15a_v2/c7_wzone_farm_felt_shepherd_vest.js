/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_wzone_farm_felt_shepherd_vest.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT1, L3): Felt Shepherd Vest.
 * Rustic felted wool shepherd's vest with shearling fleece trim, horn toggle buttons,
 * deep patch pockets, braided hemp belt, and rolled peasant linen short sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const VEST_ID = 'c7_wzone_farm_felt_shepherd_vest';
const VS = 0.01;
const CLEAR_M = 0.032;
const VEST_MATS = Object.freeze(['fabric', 'fur', 'leather', 'bone']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: VEST_ID,
  entryId: VEST_ID,
  label: 'Felt Shepherd Vest',
  labelZh: '毛毡牧羊人背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shepherdSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const felt = normalizeHexNumber(s.primary, 0x7b634a);
  const fleece = normalizeHexNumber(s.secondary, 0xe4dac6);
  const shirt = normalizeHexNumber(s.accent, 0xc7bba0);
  const rope = normalizeHexNumber(s.leather, 0x5c462e);
  return {
    primary: hexNumberToString(felt),
    secondary: hexNumberToString(fleece),
    accent: hexNumberToString(shirt),
    metal: hexNumberToString(0x8e7c5a),
    leather: hexNumberToString(rope),
    raw: { felt, feltDk: scaleLinearHex(felt, 0.72), fleece, shirt, rope, horn: 0x3f2e22 },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = shepherdSwatches(cfg);
  const g = new VoxelCraftGrid(64, 54, 44, { voxelSizeMeters: VS, materialKeys: VEST_MATS });

  const cFelt = makeScaledPaint('silk', pal.raw.felt, VS, { blendBase: 0.44 });
  const cFeltDk = makeScaledPaint('silk', pal.raw.feltDk, VS, { blendBase: 0.46 });
  const cFleece = makeScaledPaint('fur', pal.raw.fleece, VS, { blendBase: 0.34 });
  const cShirt = makeScaledPaint('silk', pal.raw.shirt, VS, { blendBase: 0.40 });
  const cRope = makeScaledPaint('timber', pal.raw.rope, VS, { blendBase: 0.44 });
  const cHorn = makeScaledPaint('glaze', pal.raw.horn, VS, { blendBase: 0.30 });

  const cx = 32;
  const cz = 22;

  // Cozy peasant under-shirt + thick felted shepherd vest (y=8..50, generous 1.14 clearance rx>=19, rz>=14.2)
  for (let y = 8; y <= 50; y += 1) {
    const norm = (y - 8) / 42;
    const shoulderTaper = y > 43 ? (y - 43) / 7 : 0;
    const rx = (19.0 + Math.sin(norm * Math.PI) * 1.4) * (1 - shoulderTaper * 0.38);
    const rz = (14.2 + Math.sin(norm * Math.PI) * 1.0) * (1 - shoulderTaper * 0.30);
    for (let z = 4; z <= 40; z += 1) {
      for (let x = 4; x <= 60; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;

        const isShirtV = dz > 7 && y >= 34 && Math.abs(dx) < (y - 33) * 0.55;
        const isFleeceTrim = y <= 11 || (dz > 6 && Math.abs(Math.abs(dx) - Math.max(2, (y - 33) * 0.55)) <= 1.6) || y >= 47;
        const isBelt = y >= 19 && y <= 21;
        const isButton = dz > 10 && Math.abs(dx) <= 1.5 && (y === 25 || y === 30 || y === 35);
        const isPocket = dz > 8 && y >= 12 && y <= 18 && Math.abs(dx) >= 5 && Math.abs(dx) <= 12;

        if (isButton) {
          g.set(x, y, z, cHorn(x, y, z), 4);
        } else if (isBelt) {
          g.set(x, y, z, cRope(x, y, z), 3);
        } else if (isShirtV) {
          g.set(x, y, z, cShirt(x, y, z), 1);
        } else if (isFleeceTrim) {
          g.set(x, y, z, cFleece(x, y, z), 2);
        } else if (isPocket) {
          g.set(x, y, z, y === 18 ? cFleece(x, y, z) : cFeltDk(x, y, z), y === 18 ? 2 : 1);
        } else {
          g.set(x, y, z, (x + y) % 6 === 0 ? cFeltDk(x, y, z) : cFelt(x, y, z), 1);
        }
      }
    }
  }

  // Short rolled linen peasant shirt sleeves emerging from vest armholes
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 11; s += 1) {
      const f = s / 11;
      const sx = cx + sgn * (18.6 + f * 8.0);
      const sy = 43.0 - f * 5.2;
      const rad = 5.4 - f * 0.4;
      const steps = Math.ceil((2 * Math.PI * rad) / 0.35);
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const px = Math.round(sx + sgn * Math.cos(a) * rad * 0.55);
        const py = Math.round(sy + Math.cos(a) * rad * 0.80);
        const pz = Math.round(cz + Math.sin(a) * rad);
        if (px >= 2 && px < 62 && py >= 2 && py < 52 && pz >= 2 && pz < 42) {
          g.set(px, py, pz, s >= 9 ? cFleece(px, py, pz) : cShirt(px, py, pz), s >= 9 ? 2 : 1);
        }
      }
    }
  }

  // Carve hollow armhole bores connecting vest torso interior directly into both short sleeves (preserving shoulder fleece)
  for (const sgn of [-1, 1]) {
    for (let s = -6; s <= 4; s += 0.5) {
      const f = s / 11;
      const sx = cx + sgn * (18.6 + f * 8.0);
      const sy = 40.5 - f * 5.2;
      const bore = 2.6;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dy, dz) <= bore) {
              const ix = Math.round(sx + dx);
              const iy = Math.round(sy + dy);
              const iz = Math.round(cz + dz);
              if (ix >= 2 && ix < 62 && iy >= 2 && iy <= 42 && iz >= 2 && iz < 42) g.clear(ix, iy, iz);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(VEST_ID, g, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: VEST_ID,
    entryId: VEST_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: VEST_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
