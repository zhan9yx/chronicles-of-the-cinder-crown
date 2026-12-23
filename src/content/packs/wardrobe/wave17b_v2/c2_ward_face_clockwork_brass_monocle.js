/**
 * @file src/content/packs/wardrobe/wave17b_v2/c2_ward_face_clockwork_brass_monocle.js
 * Wave-17B V2 Handcrafted Face Accessory (G-OPT1, L2): Clockwork Vernier Brass Monocle.
 * Asymmetric right-eye brass gear-ring monocle with cyan lens glass, vernier side dial, and draped temple chain.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const MON_ID = 'c2_ward_face_clockwork_brass_monocle';
const U = 0.01;
const GAP = 0.022;
const MON_MATS = Object.freeze(['brass', 'glass', 'metal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MON_ID,
  entryId: MON_ID,
  label: 'Clockwork Vernier Brass Monocle',
  labelZh: '发条游标黄铜单片镜',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function monoclePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xe0ae48);
  const lens = normalizeHexNumber(s.accent, 0x6dd6e8);
  const copper = normalizeHexNumber(s.secondary, 0x9e632b);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(copper),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(scaleLinearHex(copper, 0.7)),
    m: { brass, brHi: scaleLinearHex(brass, 1.24), lens, copper },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = monoclePalette(o);

  const g = new VoxelCraftGrid(32, 18, 32, { voxelSizeMeters: U, materialKeys: MON_MATS });
  const cBr = makeScaledPaint('metal', pal.m.brass, U, { blendBase: 0.22 });
  const cHi = makeScaledPaint('metal', pal.m.brHi, U, { blendBase: 0.18 });
  const cLens = makeScaledPaint('glaze', pal.m.lens, U, { blendBase: 0.16 });
  const cCop = makeScaledPaint('metal', pal.m.copper, U, { blendBase: 0.30 });

  const cx = 16;
  const cz = 15;
  // Sturdy 2-voxel-tall, 2-voxel-thick brass temple band wrapping cleanly around head with copper rivets
  for (let a = 0; a < 360; a += 1) {
    const th = (a / 180) * Math.PI;
    for (const rOff of [11.8, 12.6]) {
      const x = Math.round(cx + Math.cos(th) * rOff);
      const z = Math.round(cz - Math.sin(th) * rOff);
      const isRivet = rOff > 12.2 && a % 30 < 5;
      g.set(x, 9, z, isRivet ? cCop(x, 9, z) : cBr(x, 9, z), isRivet ? 3 : 1);
      g.set(x, 10, z, isRivet ? cHi(x, 10, z) : cBr(x, 10, z), 1);
    }
  }
  // Right-eye gear-toothed octagonal brass monocle bezel, inner copper ring & translucent cyan lens
  const lx = cx + 5;
  const ly = 10;
  const lz = cz + 12;
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      if (r <= 2.4) {
        g.set(lx + dx, ly + dy, lz, cLens(lx + dx, ly + dy, lz), 2);
      } else if (r <= 3.9) {
        const gearTooth = Math.abs(Math.sin(ang * 4)) > 0.68 && r > 3.2;
        g.set(lx + dx, ly + dy, lz, gearTooth ? cHi(lx + dx, ly + dy, lz) : cBr(lx + dx, ly + dy, lz), 1);
        g.set(lx + dx, ly + dy, lz + 1, r < 3.1 ? cCop(lx + dx, ly + dy, lz + 1) : cBr(lx + dx, ly + dy, lz + 1), r < 3.1 ? 3 : 1);
      } else if (r <= 4.7 && Math.abs(Math.sin(ang * 4)) > 0.78) {
        // Protruding clockwork gear teeth around outer bezel rim
        g.set(lx + dx, ly + dy, lz, cHi(lx + dx, ly + dy, lz), 1);
      }
    }
  }
  // Side vernier adjustment dial knob mounted on right rim
  g.set(lx + 4, ly, lz + 1, cHi(lx + 4, ly, lz + 1), 1);
  g.set(lx + 5, ly, lz + 1, cCop(lx + 5, ly, lz + 1), 3);
  g.set(lx + 5, ly + 1, lz + 1, cBr(lx + 5, ly + 1, lz + 1), 1);
  // Sturdy bridge arm connecting monocle bezel solidly into temple band
  for (let x = lx + 2; x <= cx + 12; x += 1) {
    const zBridge = Math.round(lz - ((x - (lx + 2)) / Math.max(1, (cx + 12) - (lx + 2))) * 6);
    for (const dy of [9, 10]) {
      g.set(x, dy, zBridge, cBr(x, dy, zBridge), 1);
      g.set(x, dy, zBridge + 1, cBr(x, dy, zBridge + 1), 1);
    }
  }
  for (let z = cz; z <= lz - 6; z += 1) {
    g.set(cx + 12, 9, z, cBr(cx + 12, 9, z), 1);
    g.set(cx + 12, 10, z, cBr(cx + 12, 10, z), 1);
  }
  // Hanging brass ear-drop chain off right bezel edge (connected solidly at y=9)
  for (let y = 4; y <= 9; y += 1) {
    g.set(lx + 4, y, lz - 1, y === 4 ? cHi(lx + 4, y, lz - 1) : cCop(lx + 4, y, lz - 1), y === 4 ? 1 : 3);
    if (y >= 8) g.set(lx + 3, y, lz, cBr(lx + 3, y, lz), 1);
  }

  const h = buildCraftAssetHandle(MON_ID, g, {
    lodLevel: lod,
    id: MON_ID,
    entryId: MON_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...h, grid: g, materialKeys: MON_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
