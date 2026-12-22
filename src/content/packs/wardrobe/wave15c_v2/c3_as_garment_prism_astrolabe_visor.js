/**
 * @file src/content/packs/wardrobe/wave15c_v2/c3_as_garment_prism_astrolabe_visor.js
 * Wave-15C V2 Handcrafted Face Accessory (G-OPT1, L3): Prism Astrolabe Visor.
 * Astral Monastic brass-framed optical visor with faceted prismatic lenses, projecting
 * right-temple astrolabe sighting ring, brow compass dial, and continuous rear leather strap.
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

const VISOR_ID = 'c3_as_garment_prism_astrolabe_visor';
const VS = 0.01;
const GAP = 0.032;
const MATS = Object.freeze(['brass', 'glass', 'leather', 'emissive_rune']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: VISOR_ID,
  entryId: VISOR_ID,
  label: 'Prism Astrolabe Visor',
  labelZh: '棱镜星盘护目面罩',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/neutral_astral_monastic_order/astralRecipes.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function astralVisorPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xd8a848);
  const prismCyan = normalizeHexNumber(s.accent, 0x4ae0f5);
  const lensViolet = normalizeHexNumber(s.primary, 0x5448a8);
  const strap = normalizeHexNumber(s.leather, 0x3b2a22);
  return {
    primary: hexNumberToString(lensViolet),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(prismCyan),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(strap),
    raw: { brass, brassDk: scaleLinearHex(brass, 0.64), prismCyan, lensViolet, strap },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = astralVisorPalette(o);

  const g = new VoxelCraftGrid(36, 22, 34, { voxelSizeMeters: VS, materialKeys: MATS });
  const cBrass = makeScaledPaint('metal', pal.raw.brass, VS, { blendBase: 0.24 });
  const cBrassDk = makeScaledPaint('metal', pal.raw.brassDk, VS, { blendBase: 0.30 });
  const cCyan = makeScaledPaint('glaze', pal.raw.prismCyan, VS, { blendBase: 0.22 });
  const cViol = makeScaledPaint('glaze', pal.raw.lensViolet, VS, { blendBase: 0.28 });
  const cStrap = makeScaledPaint('timber', pal.raw.strap, VS, { blendBase: 0.44 });

  const cx = 18;
  const cz = 17;

  // Continuous 360-degree visor & rear leather head-strap band (y=8..13) with zero rear gap
  const rxOut = 13.0;
  const rzOut = 13.6;
  const rxIn = 11.2;
  const rzIn = 11.8;
  for (let y = 8; y <= 13; y += 1) {
    for (let z = 2; z <= 32; z += 1) {
      for (let x = 3; x <= 33; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const qi = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const isFront = dz >= 6;
        if (!isFront && (y < 9 || y > 12)) continue;

        if (isFront) {
          const isLens = y >= 9 && y <= 12 && Math.abs(dx) >= 2 && Math.abs(dx) <= 8;
          const isPrismHighlight = isLens && ((dx + y) % 3 === 0);
          const col = isLens
            ? (isPrismHighlight ? cCyan(x, y, z) : cViol(x, y, z))
            : (y === 13 || y === 8 ? cBrass(x, y, z) : cBrassDk(x, y, z));
          g.set(x, y, z, col, isLens ? (isPrismHighlight ? 4 : 2) : 1);
        } else {
          const buckle = dz < -10 && Math.abs(dx) <= 2;
          g.set(x, y, z, buckle ? cBrass(x, y, z) : cStrap(x, y, z), buckle ? 1 : 3);
        }
      }
    }
  }

  // Sculpted brass brow compass dial & twin projecting prismatic ocular barrels (+Z)
  for (let y = 13; y <= 17; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx, y - 14.5) > 3.1) continue;
      const isGem = Math.hypot(dx, y - 14.5) <= 1.2;
      g.set(cx + dx, y, cz + 13, isGem ? cCyan(cx + dx, y, cz + 13) : cBrass(cx + dx, y, cz + 13), isGem ? 4 : 1);
    }
  }
  for (const sgn of [-1, 1]) {
    const ox = cx + sgn * 5;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 2.4) continue;
        const isRim = d >= 1.5;
        g.set(ox + dx, 11 + dy, cz + 14, isRim ? cBrass(ox + dx, 11 + dy, cz + 14) : cCyan(ox + dx, 11 + dy, cz + 14), isRim ? 1 : 2);
      }
    }
  }

  // Asymmetric brass astrolabe sighting ring mounted on right temple (+X)
  for (let a = 0; a < 44; a += 1) {
    const ang = (a / 44) * Math.PI * 2;
    const py = Math.round(12 + Math.sin(ang) * 5.2);
    const pz = Math.round(cz + 3 + Math.cos(ang) * 5.2);
    if (py >= 2 && py < 20 && pz >= 2 && pz < 32) {
      g.set(cx + 13, py, pz, a % 4 === 0 ? cBrassDk(cx + 13, py, pz) : cBrass(cx + 13, py, pz), 1);
      g.set(cx + 14, py, pz, cBrass(cx + 14, py, pz), 1);
    }
  }

  const handle = buildCraftAssetHandle(VISOR_ID, g, {
    lodLevel: lod,
    id: VISOR_ID,
    entryId: VISOR_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
