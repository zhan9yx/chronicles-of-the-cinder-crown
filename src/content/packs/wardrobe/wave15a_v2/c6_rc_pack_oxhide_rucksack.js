/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_pack_oxhide_rucksack.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Oxhide Rucksack.
 * Heavy stitched oxhide expedition backpack with rolled canvas bedroll, twin brass-buckled pockets,
 * cross-chest leather shoulder harness, and trailing oiled-canvas weather flap (clothParts).
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PACK_ID = 'c6_rc_pack_oxhide_rucksack';
const VS = 0.01;
const GAP = 0.064;
const PACK_MATS = Object.freeze(['leather', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PACK_CLOTH = Object.freeze([Object.freeze({
  id: 'oxhide_pack_trail_flap',
  socketId: 'back.low',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, -0.06, -0.18]),
  widthM: 0.30,
  heightM: 0.28,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.012,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.72,
  damping: 0.28,
  windDrag: 0.32,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PACK_ID,
  entryId: PACK_ID,
  label: 'Oxhide Expedition Rucksack',
  labelZh: '牛皮探险行囊',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['back.low']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['arm_loop.L', 'arm_loop.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: PACK_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function packSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oxhide = normalizeHexNumber(s.primary, 0x6b3e24);
  const bedroll = normalizeHexNumber(s.secondary, 0x546848);
  const canvas = normalizeHexNumber(s.accent, 0xcabca0);
  const brass = normalizeHexNumber(s.metal, 0xc89a3e);
  const strap = normalizeHexNumber(s.leather, 0x422616);
  return {
    primary: hexNumberToString(oxhide),
    secondary: hexNumberToString(bedroll),
    accent: hexNumberToString(canvas),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(strap),
    v: { oxhide, oxDk: scaleLinearHex(oxhide, 0.70), bedroll, canvas, brass, strap },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = packSwatches(cfg);
  const vg = new VoxelCraftGrid(48, 52, 46, { voxelSizeMeters: VS, materialKeys: PACK_MATS });

  const cOx = makeScaledPaint('timber', pal.v.oxhide, VS, { blendBase: 0.44 });
  const cOxDk = makeScaledPaint('timber', pal.v.oxDk, VS, { blendBase: 0.46 });
  const cBed = makeScaledPaint('silk', pal.v.bedroll, VS, { blendBase: 0.42 });
  const cCan = makeScaledPaint('silk', pal.v.canvas, VS, { blendBase: 0.40 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, VS, { blendBase: 0.22 });
  const cStrap = makeScaledPaint('timber', pal.v.strap, VS, { blendBase: 0.46 });

  const cx = 24;
  const cz = 28;

  // Main rounded rectangular oxhide rucksack sack mounted on back (-Z: z=8..21, y=10..38)
  for (let y = 10; y <= 38; y += 1) {
    for (let z = 8; z <= 21; z += 1) {
      for (let x = 10; x <= 38; x += 1) {
        const dx = (x - cx) / 14.0;
        const dy = (y - 24) / 14.2;
        const dz = (z - 14.5) / 6.8;
        if (Math.pow(Math.abs(dx), 3) + Math.pow(Math.abs(dy), 3) + Math.pow(Math.abs(dz), 3) > 1.0) continue;
        const isFlap = y >= 27 && z <= 13;
        const isStrapVert = (Math.abs(x - (cx - 6)) <= 1 || Math.abs(x - (cx + 6)) <= 1) && z <= 10;
        const isBuckle = isStrapVert && y >= 22 && y <= 25;
        const isPocket = y >= 12 && y <= 21 && Math.abs(x - cx) <= 10 && z <= 9;
        if (isBuckle) {
          vg.set(x, y, z, cBrass(x, y, z), 3);
        } else if (isStrapVert) {
          vg.set(x, y, z, cStrap(x, y, z), 1);
        } else if (isFlap || isPocket) {
          vg.set(x, y, z, cOxDk(x, y, z), 1);
        } else {
          vg.set(x, y, z, cOx(x, y, z), 1);
        }
      }
    }
  }

  // Rolled olive canvas bedroll cylinder lashed across top of rucksack (y=38..47, z=10..19)
  for (let x = 7; x <= 41; x += 1) {
    for (let y = 38; y <= 47; y += 1) {
      for (let z = 10; z <= 19; z += 1) {
        const dist = Math.hypot(y - 42.5, z - 14.5);
        if (dist > 4.6) continue;
        const isLash = Math.abs(x - (cx - 8)) <= 1 || Math.abs(x - (cx + 8)) <= 1;
        const isEndSpiral = (x <= 8 || x >= 40) && dist < 3.4;
        vg.set(x, y, z, isLash ? cStrap(x, y, z) : isEndSpiral ? cCan(x, y, z) : cBed(x, y, z), isLash ? 1 : 2);
      }
    }
  }

  // Trailing canvas trail-flap hanging beneath rucksack base (y=4..12, z=9..12)
  for (let y = 4; y <= 12; y += 1) {
    for (let x = 13; x <= 35; x += 1) {
      for (let z = 9; z <= 11; z += 1) {
        vg.set(x, y, z, y <= 5 ? cStrap(x, y, z) : cCan(x, y, z), y <= 5 ? 1 : 2);
      }
    }
  }

  // Continuous twin leather shoulder harness loops wrapping over shoulders to front chest (+Z)
  for (const sgn of [-1, 1]) {
    const sx = cx + sgn * 10;
    const steps = 192;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const py = Math.round(28 + Math.sin(a) * 12.5);
      const pz = Math.round(28 + Math.cos(a) * 11.2);
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let t = 0; t < 2; t += 1) {
          const x = sx + dx;
          const z = pz + t;
          if (x >= 2 && x < 46 && py >= 2 && py < 50 && z >= 2 && z < 44) {
            vg.set(x, py, z, cStrap(x, py, z), 1);
          }
        }
      }
    }
  }
  // Front sternum cinch strap with brass buckle connecting left & right shoulder loops
  for (let x = cx - 10; x <= cx + 10; x += 1) {
    for (let y = 29; y <= 32; y += 1) {
      const isBuckle = Math.abs(x - cx) <= 2;
      vg.set(x, y, 39, isBuckle ? cBrass(x, y, 39) : cStrap(x, y, 39), isBuckle ? 3 : 1);
      vg.set(x, y, 40, isBuckle ? cBrass(x, y, 40) : cStrap(x, y, 40), isBuckle ? 3 : 1);
    }
  }

  const handle = buildCraftAssetHandle(PACK_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: PACK_ID,
    entryId: PACK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'leather',
    clothParts: PACK_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: PACK_CLOTH,
    materialKeys: PACK_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
