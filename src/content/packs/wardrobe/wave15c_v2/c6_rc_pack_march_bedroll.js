/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_pack_march_bedroll.js
 * Wave-15C V2 Handcrafted Backpiece (G-OPT13, L4): Marching Bedroll Travel Pack.
 * Weathered leather marching rucksack topped with a strapped rolled wool bedroll,
 * brass side canteen, continuous shoulder harness straps, and fluttering rain-flap clothPart.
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

const PACK_ID = 'c6_rc_pack_march_bedroll';
const VS = 0.01;
const L4_M = 0.064;
const PACK_MATS = Object.freeze(['leather', 'fabric', 'brass', 'timber']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PACK_CLOTH = Object.freeze([
  Object.freeze({
    id: 'march_pack_rainflap',
    socketId: 'back.high',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.04, -0.22]),
    widthM: 0.34,
    heightM: 0.38,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 8]),
    thicknessM: 0.010,
    minClearanceM: 0.045,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['chest', 'spine', 'pelvis']),
    stiffness: 0.80,
    damping: 0.26,
    windDrag: 0.28,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PACK_ID,
  entryId: PACK_ID,
  label: 'Marching Bedroll Travel Pack',
  labelZh: '行军睡袋背囊披挂',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: L4_M,
  clearanceM: L4_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['back.high']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: PACK_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function packTones(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const saddle = normalizeHexNumber(s.leather, 0x6b4528);
  const blanket = normalizeHexNumber(s.primary, 0x7c362c);
  const canvas = normalizeHexNumber(s.secondary, 0xb8a37e);
  const brass = normalizeHexNumber(s.metal, 0xd4a44a);
  return {
    primary: hexNumberToString(blanket),
    secondary: hexNumberToString(canvas),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(saddle),
    raw: { saddle, saddleDk: scaleLinearHex(saddle, 0.62), blanket, canvas, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = packTones(o);

  const vg = new VoxelCraftGrid(54, 52, 50, { voxelSizeMeters: VS, materialKeys: PACK_MATS });
  const cSad = makeScaledPaint('timber', pal.raw.saddle, VS, { blendBase: 0.44 });
  const cSadDk = makeScaledPaint('timber', pal.raw.saddleDk, VS, { blendBase: 0.48 });
  const cBlank = makeScaledPaint('fur', pal.raw.blanket, VS, { blendBase: 0.42 });
  const cCanv = makeScaledPaint('silk', pal.raw.canvas, VS, { blendBase: 0.40 });
  const cBrass = makeScaledPaint('metal', pal.raw.brass, VS, { blendBase: 0.24 });

  const cx = 27;
  const cz = 26;

  // Main sturdy leather marching pack box behind back (z=8..20, y=10..34, x=15..39)
  for (let y = 10; y <= 34; y += 1) {
    for (let z = 8; z <= 20; z += 1) {
      for (let x = 15; x <= 39; x += 1) {
        const edge = (x === 15 || x === 39) && (z === 8 || z === 20);
        if (edge) continue;
        const isLid = y >= 29;
        const isStrapX = Math.abs(x - cx) === 6;
        const isBuckle = z <= 9 && isStrapX && y >= 22 && y <= 24;
        const isPocket = z <= 10 && y >= 13 && y <= 21 && Math.abs(x - cx) <= 8;
        if (isBuckle) {
          vg.set(x, y, z, cBrass(x, y, z), 3);
        } else if (isStrapX && z <= 11) {
          vg.set(x, y, z, cSadDk(x, y, z), 1);
        } else if (isLid) {
          vg.set(x, y, z, cCanv(x, y, z), 2);
        } else if (isPocket) {
          vg.set(x, y, z, cSadDk(x, y, z), 1);
        } else {
          vg.set(x, y, z, cSad(x, y, z), 1);
        }
      }
    }
  }

  // Tightly rolled cylindrical tartan wool bedroll strapped atop the pack (y=35..46, x=10..44)
  const rollCY = 40;
  const rollCZ = 14;
  for (let x = 10; x <= 44; x += 1) {
    const isEnd = x <= 11 || x >= 43;
    const isLash = Math.abs(x - 19) <= 1 || Math.abs(x - 35) <= 1;
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const dist = Math.hypot(dy, dz);
        if (dist > 5.8) continue;
        const py = rollCY + dy;
        const pz = rollCZ + dz;
        if (isLash && dist > 4.4) {
          vg.set(x, py, pz, cSadDk(x, py, pz), 1);
        } else if (isEnd) {
          const spiral = Math.floor(dist) % 2 === 0;
          vg.set(x, py, pz, spiral ? cBlank(x, py, pz) : cCanv(x, py, pz), 2);
        } else {
          const plaid = (x % 5 === 0) || (Math.abs(dy) === 2);
          vg.set(x, py, pz, plaid ? cCanv(x, py, pz) : cBlank(x, py, pz), 2);
        }
      }
    }
  }

  // Brass side canteen clipped to right flank of pack (+X)
  for (let y = 14; y <= 23; y += 1) {
    for (let z = 12; z <= 17; z += 1) {
      for (let x = 40; x <= 44; x += 1) {
        if (Math.hypot((y - 18.5) * 0.85, (z - 14.5) * 1.4) > 4.2) continue;
        const cap = y >= 22 && Math.abs(z - 14.5) <= 1;
        vg.set(x, y, z, cap ? cSadDk(x, y, z) : cBrass(x, y, z), cap ? 4 : 3);
      }
    }
  }

  // Continuous twin leather shoulder harness straps arching forward over shoulders + sternum clasp
  for (const side of [-1, 1]) {
    const sx = cx + side * 9;
    // Upper shoulder arch from z=20 forward to z=40
    for (let z = 20; z <= 40; z += 1) {
      const f = (z - 20) / 20;
      const sy = Math.round(34 + Math.sin(f * Math.PI) * 5.5 - f * 2.0);
      for (let dx = -1; dx <= 1; dx += 1) {
        vg.set(sx + dx, sy, z, cSad(sx + dx, sy, z), 1);
        vg.set(sx + dx, sy - 1, z, cSadDk(sx + dx, sy - 1, z), 1);
      }
    }
    // Front vertical strap dropping down chest to underarm return
    for (let y = 16; y <= 32; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        vg.set(sx + dx, y, 40, cSad(sx + dx, y, 40), 1);
        vg.set(sx + dx, y, 39, cSadDk(sx + dx, y, 39), 1);
      }
    }
    // Lower side cinch strap returning cleanly back into pack base
    for (let z = 20; z <= 40; z += 1) {
      const f = (z - 20) / 20;
      const xLoop = Math.round(cx + side * (11 + Math.sin(f * Math.PI) * 5.0));
      vg.set(xLoop, 16, z, cSadDk(xLoop, 16, z), 1);
      vg.set(xLoop, 17, z, cSad(xLoop, 17, z), 1);
    }
  }
  // Chest sternum cross-buckle connecting left & right harness straps
  for (let x = cx - 9; x <= cx + 9; x += 1) {
    const buckle = Math.abs(x - cx) <= 2;
    vg.set(x, 26, 40, buckle ? cBrass(x, 26, 40) : cSadDk(x, 26, 40), buckle ? 3 : 1);
    vg.set(x, 27, 40, buckle ? cBrass(x, 27, 40) : cSad(x, 27, 40), buckle ? 3 : 1);
  }

  const handle = buildCraftAssetHandle(PACK_ID, vg, {
    lodLevel: lod,
    id: PACK_ID,
    entryId: PACK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_M,
    clearanceM: L4_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: PACK_CLOTH,
    materialId: 'leather',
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
