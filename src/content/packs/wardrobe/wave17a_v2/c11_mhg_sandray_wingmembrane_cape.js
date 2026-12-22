/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_sandray_wingmembrane_cape.js
 * Wave-17A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Sandray Wing-Membrane Windcloak.
 * Broad desert-gold wing-membrane cape flaring like a gliding sandray, paired with russet
 * shoulder armor fins and warm sandstone ribbing.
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

const RAY_ID = 'c11_mhg_sandray_wingmembrane_cape';
const SZ = 0.01;
const GAP_RAY = 0.056;
const RAY_MATS = Object.freeze(['leather', 'scale', 'silk', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const RAY_CLOTH = Object.freeze([Object.freeze({
  id: 'sandray_membrane_wing',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.105]),
  widthM: 0.64,
  heightM: 0.54,
  pinnedEdge: 'top',
  gridSize: Object.freeze([10, 8]),
  thicknessM: 0.013,
  minClearanceM: 0.054,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.58,
  damping: 0.25,
  windDrag: 0.46,
  materialId: 'leather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: RAY_ID,
  entryId: RAY_ID,
  label: 'Sandray Wing-Membrane Windcloak',
  labelZh: '沙鳐翼膜风氅',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP_RAY,
  clearanceM: GAP_RAY,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: SZ,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: RAY_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rayColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const gold = normalizeHexNumber(s.primary, 0xc7a262);
  const russet = normalizeHexNumber(s.secondary, 0x8f432b);
  const rib = normalizeHexNumber(s.accent, 0xe3cca0);
  const dusk = normalizeHexNumber(s.leather, 0x735638);
  const brass = normalizeHexNumber(s.metal, 0xb88b3d);
  return {
    primary: hexNumberToString(gold),
    secondary: hexNumberToString(russet),
    accent: hexNumberToString(rib),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(dusk),
    c: { gold, goldDk: scaleLinearHex(gold, 0.72), russet, rib, dusk, brass },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = rayColors(opts);
  const g = new VoxelCraftGrid(62, 72, 36, { voxelSizeMeters: SZ, materialKeys: RAY_MATS });

  const cGold = makeScaledPaint('silk', pal.c.gold, SZ, { blendBase: 0.34 });
  const cGoldD = makeScaledPaint('silk', pal.c.goldDk, SZ, { blendBase: 0.38 });
  const cRusset = makeScaledPaint('scale', pal.c.russet, SZ, { blendBase: 0.34 });
  const cRib = makeScaledPaint('silk', pal.c.rib, SZ, { blendBase: 0.28 });
  const cDusk = makeScaledPaint('timber', pal.c.dusk, SZ, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, SZ, { blendBase: 0.24 });

  const mx = 31;
  const setVox = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 60 && iy >= 2 && iy < 70 && iz >= 2 && iz < 34) g.set(ix, iy, iz, col, m);
  };

  // Manta-shaped windcloak: widest near mid-back, tapering sharply into center sandray tail tip
  for (let y = 4; y <= 62; y += 1) {
    const u = (62 - y) / 58;
    const wingSpan = 16.5 + u * 8.0 + Math.sin(u * Math.PI) * 2.5;
    const centerZ = 18.0 - Math.sin(u * Math.PI * 0.9) * 3.8;

    for (let dx = -Math.ceil(wingSpan); dx <= Math.ceil(wingSpan); dx += 1) {
      const xn = dx / Math.max(1, wingSpan);
      const wave = Math.sin(xn * xn * 5.2 + u * 3.1) * 1.4;
      const pzOuter = centerZ + xn * xn * 7.8 + wave;
      const isEdge = Math.abs(xn) > 0.88 || y <= 9;
      const isRib = Math.abs(Math.abs(dx) - Math.round((y - 6) * 0.35)) <= 0.9 && y >= 20;

      for (let t = 0; t <= (isRib ? 2.1 : 1.5); t += 0.65) {
        const px = mx + dx;
        const pz = pzOuter - t;
        if (isEdge) {
          setVox(px, y, pz, cDusk(px, y, pz), 1);
        } else if (isRib) {
          setVox(px, y, pz, cRib(px, y, pz), 3);
        } else {
          setVox(px, y, pz, u > 0.6 ? cGoldD(px, y, pz) : cGold(px, y, pz), 3);
        }
      }
    }
  }

  // Twin russet flattened sandray spine shoulder guards
  for (const side of [-1, 1]) {
    for (let y = 54; y <= 65; y += 1) {
      const f = (y - 54) / 11;
      for (let dx = 7; dx <= 20; dx += 1) {
        const xn = (dx - 13.5) / 7.0;
        if (xn * xn + (f - 0.45) * (f - 0.45) * 1.2 > 1.0) continue;
        const px = mx + side * dx;
        const pz = 20.5 + xn * xn * 4.2;
        setVox(px, y, pz, y === 65 ? cBrass(px, y, pz) : cRusset(px, y, pz), y === 65 ? 4 : 2);
        setVox(px, y, pz - 0.9, cRusset(px, y, pz - 0.9), 2);
      }
    }
  }

  // Collar connector strap across upper back
  for (let i = 0; i <= 32; i += 1) {
    const th = (i / 32) * Math.PI;
    const x = mx + Math.cos(th) * 12.0;
    const z = 22.0 - Math.sin(th) * 4.0;
    for (let y = 59; y <= 63; y += 1) {
      setVox(x, y, z, y === 63 ? cBrass(x, y, z) : cDusk(x, y, z), y === 63 ? 4 : 1);
    }
  }

  const handle = buildCraftAssetHandle(RAY_ID, g, {
    lodLevel: opts.lod === 1 ? 1 : 0,
    id: RAY_ID,
    entryId: RAY_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP_RAY,
    clearanceM: GAP_RAY,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: RAY_CLOTH,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: RAY_MATS,
    dyePalette: pal,
    clothParts: RAY_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SZ },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
