/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_upper_goldbuckle_forgemaster_robe.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT1, L3): Goldbuckle Forgemaster Robe.
 * Ceremonial charcoal-and-crimson forgemaster artisan robe with oversized hammered-gold anvil buckle,
 * leather heat-shield shoulder mantle, wide bell-cuff sleeves, and full 1.14 clearance.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ROBE_ID = 'c9_sig_upper_goldbuckle_forgemaster_robe';
const CELL = 0.01;
const GAP = 0.032;
const ROBE_MATS = Object.freeze(['fabric', 'leather', 'brass', 'silk']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Goldbuckle Forgemaster Robe',
  labelZh: '金扣锻造大师长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function forgemasterColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const soot = normalizeHexNumber(s.primary, 0x312c32);
  const crimson = normalizeHexNumber(s.secondary, 0x8b2323);
  const gold = normalizeHexNumber(s.metal, 0xe0b238);
  const leather = normalizeHexNumber(s.leather, 0x4c2e1e);
  return {
    primary: hexNumberToString(soot),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(leather),
    p: { soot, sootHi: scaleLinearHex(soot, 1.3), crimson, gold, leather },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = forgemasterColors(o);
  const vg = new VoxelCraftGrid(80, 68, 50, { voxelSizeMeters: CELL, materialKeys: ROBE_MATS });

  const cSoot = makeScaledPaint('silk', pal.p.soot, CELL, { blendBase: 0.44 });
  const cSootHi = makeScaledPaint('silk', pal.p.sootHi, CELL, { blendBase: 0.40 });
  const cCrim = makeScaledPaint('silk', pal.p.crimson, CELL, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.p.gold, CELL, { blendBase: 0.22 });
  const cHide = makeScaledPaint('timber', pal.p.leather, CELL, { blendBase: 0.44 });

  const cx = 40;
  const cz = 25;

  // Long flaring ceremonial forgemaster robe body (y=4..60) with hollow vertical interior
  let y = 4;
  while (y <= 60) {
    const skirtFactor = Math.max(0, (28 - y) / 24);
    const yokeFactor = Math.max(0, (y - 52) / 8);
    const rx = (18.8 + skirtFactor * 6.4) * (1 - yokeFactor * 0.42);
    const rz = (14.4 + skirtFactor * 4.2) * (1 - yokeFactor * 0.34);
    const wall = 2.6;

    for (let z = 3; z <= 47; z += 1) {
      for (let x = 3; x <= 77; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;

        const isGirdle = y >= 25 && y <= 31;
        const isAnvilBuckle = isGirdle && dz > 10 && Math.abs(dx) <= 4.5;
        const isMantle = y >= 47 && y <= 55;
        const isCrimsonStole = dz > 7 && Math.abs(Math.abs(dx) - 5.5) <= 2.2 && y >= 10 && y <= 52;
        const isGoldHem = y <= 7 || (y === 47) || (isGirdle && (y === 25 || y === 31));

        if (isAnvilBuckle || isGoldHem) {
          vg.set(x, y, z, cGold(x, y, z), 3);
        } else if (isGirdle || isMantle) {
          vg.set(x, y, z, cHide(x, y, z), 2);
        } else if (isCrimsonStole) {
          vg.set(x, y, z, cCrim(x, y, z), 4);
        } else {
          vg.set(x, y, z, (x + y) % 7 === 0 ? cSootHi(x, y, z) : cSoot(x, y, z), 1);
        }
      }
    }
    y += 1;
  }

  // Wide flaring ceremonial bell-cuff sleeves with crimson lining & gold cuff bands
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 28; s += 1) {
      const t = s / 28;
      const sx = cx + sgn * (19.2 + t * 15.2);
      const sy = 50.0 - t * 22.0;
      const sz = cz + t * 2.5;
      // Bell-sleeve flare widening at wrist
      const rad = 5.2 + Math.pow(t, 1.8) * 2.6;
      const steps = Math.ceil((2 * Math.PI * rad) / 0.35);
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        for (let w = 0; w < 2; w += 1) {
          const px = Math.round(sx + sgn * Math.cos(a) * (rad - w) * 0.62);
          const py = Math.round(sy + Math.cos(a) * (rad - w) * 0.80);
          const pz = Math.round(sz + Math.sin(a) * (rad - w));
          if (px < 2 || px >= 78 || py < 2 || py >= 66 || pz < 2 || pz >= 48) continue;
          const isBand = s >= 25;
          const isInner = w === 1 && s >= 18;
          vg.set(px, py, pz, isBand ? cGold(px, py, pz) : isInner ? cCrim(px, py, pz) : cSoot(px, py, pz), isBand ? 3 : isInner ? 4 : 1);
        }
      }
    }
  }

  // Carve hollow armhole bores connecting torso interior directly into both bell-sleeve tubes (preserving leather mantle)
  for (const sgn of [-1, 1]) {
    for (let s = -6; s <= 4; s += 0.5) {
      const t = s / 28;
      const sx = cx + sgn * (19.2 + t * 15.2);
      const sy = 46.5 - t * 22.0;
      const sz = cz + t * 2.5;
      const bore = 2.6;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dy, dz) <= bore) {
              const ix = Math.round(sx + dx);
              const iy = Math.round(sy + dy);
              const iz = Math.round(sz + dz);
              if (ix >= 2 && ix < 78 && iy >= 2 && iy <= 48 && iz >= 2 && iz < 48) vg.clear(ix, iy, iz);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(ROBE_ID, vg, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
