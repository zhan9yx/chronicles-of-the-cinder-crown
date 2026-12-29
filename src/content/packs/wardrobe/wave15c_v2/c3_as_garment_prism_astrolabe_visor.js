/**
 * @file src/content/packs/wardrobe/wave15c_v2/c3_as_garment_prism_astrolabe_visor.js
 * Wave-27C Hero Wearable v3 Face Accessory (L3, mask): Prism Astrolabe Visor.
 * Astral Monastic brass-framed optical visor with faceted violet-cyan prism lenses,
 * projecting brow compass dial with glowing emissive_rune core, asymmetric right-temple
 * concentric astrolabe sighting ring on gimbal struts, and continuous woven fabric head strap.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ASTRO_ID = 'c3_as_garment_prism_astrolabe_visor';
const STEP = 0.01;
const MARGIN = 0.032;
const ASTRO_MATS = Object.freeze(['brass', 'glass', 'fabric', 'emissive_rune']);
const ASTRO_V7_META = Object.freeze({
  hairCoexistenceTier: 'OPEN_CROWN',
  eyeWindowAlign: Object.freeze({ eyeCenterLyV: 9.5, eyeSpanX: 6.0, faceFrontLzV: 8.2 }),
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ASTRO_ID,
  entryId: ASTRO_ID,
  label: 'Prism Astrolabe Visor',
  labelZh: '棱镜星盘护目面罩',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: MARGIN,
  clearanceM: MARGIN,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  v7Meta: ASTRO_V7_META,
  sourceRefPath: 'src/content/packs/cultures/neutral_astral_monastic_order/astralRecipes.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function astralColors(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xd8a848);
  const brassBright = scaleLinearHex(brass, 1.30);
  const brassDark = scaleLinearHex(brass, 0.62);
  const violet = normalizeHexNumber(s.primary, 0x5448a8);
  const indigo = scaleLinearHex(violet, 0.65);
  const prismCyan = normalizeHexNumber(s.accent, 0x4ae0f5);
  const cyanDeep = scaleLinearHex(prismCyan, 0.58);
  const runeLight = 0x8ef7ff;
  const strap = normalizeHexNumber(s.secondary, 0x3b2c3d);
  const strapTrim = scaleLinearHex(strap, 1.32);
  return {
    primary: hexNumberToString(violet),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(prismCyan),
    metal: hexNumberToString(brass),
    c: { brass, brassBright, brassDark, violet, indigo, prismCyan, cyanDeep, runeLight, strap, strapTrim },
  };
}

function phaseColor(base, idx) {
  const w = Math.sin(idx * 0.91) * 0.06;
  return scaleLinearHex(base, 1 + w) & 0xffffff;
}

function sculptAstrolabeVisor(pal) {
  const c = pal.c;
  const bucket = new Map();
  const stamp = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    bucket.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'head', region: 'HEAD' });
  };

  // Continuous 360-degree visor & rear woven fabric head strap (y=166..171) clearing HeroBody skull
  const cx = -0.5;
  const cz = -1.5;
  const rxO = 12.8;
  const rzO = 15.2;
  const rxI = 11.3;
  const rzI = 13.7;

  for (let y = 166; y <= 171; y += 1) {
    for (let z = -17; z <= 14; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const oVal = (dx / rxO) ** 2 + (dz / rzO) ** 2;
        const iVal = (dx / rxI) ** 2 + (dz / rzI) ** 2;
        if (oVal > 1.0 || iVal < 1.0) continue;

        const isFront = dz >= 6.5;
        if (!isFront && (y < 167 || y > 170)) continue;

        if (isFront) {
          const isGlassBand = y >= 167 && y <= 170 && Math.abs(dx) >= 1.8 && Math.abs(dx) <= 8.2;
          if (isGlassBand) {
            const prismFacet = ((x + y) % 3 === 0);
            if (prismFacet) {
              stamp(x, y, z, y === 169 ? c.runeLight : phaseColor(c.prismCyan, x + y), y === 169 ? 'emissive_rune' : 'glass');
            } else {
              stamp(x, y, z, phaseColor(y === 167 ? c.indigo : c.violet, x * 2 + z), 'glass');
            }
          } else {
            const isRim = y === 171 || y === 166;
            stamp(x, y, z, phaseColor(isRim ? c.brassBright : c.brassDark, x + y), 'brass');
          }
        } else {
          const rearClasp = dz <= -11.5 && Math.abs(dx) <= 2.4;
          if (rearClasp) {
            const gem = Math.abs(dx) <= 0.7 && (y === 168 || y === 169);
            stamp(x, y, z, gem ? c.prismCyan : phaseColor(c.brass, x + y), gem ? 'emissive_rune' : 'brass');
          } else {
            const trim = y === 167 || y === 170;
            stamp(x, y, z, phaseColor(trim ? c.strapTrim : c.strap, x + z), 'fabric');
          }
        }
      }
    }
  }

  // Sculpted brass brow compass dial centered above nose bridge (y=172..177, z=12)
  for (let y = 171; y <= 177; y += 1) {
    for (let x = -4; x <= 3; x += 1) {
      const d = Math.hypot(x + 0.5, y - 174);
      if (d > 3.2) continue;
      if (d <= 1.15) {
        stamp(x, y, 12, d <= 0.55 ? c.runeLight : c.prismCyan, 'emissive_rune');
      } else if (d >= 2.2) {
        const notch = Math.abs(x + 0.5) < 0.7 || Math.abs(y - 174) < 0.7;
        stamp(x, y, 12, notch ? c.brassBright : c.brass, 'brass');
      } else {
        stamp(x, y, 12, c.indigo, 'glass');
      }
    }
  }

  // Twin projecting prismatic ocular bezels (z=12..14) with recessed prism-glazed lenses (z=12..13)
  // Centered squarely at y=168, x=-5 / +4 (aligns cleanly with Option-3 eyes ly=9.5)
  for (const ox of [-5, 4]) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 2.45) continue;
        const rim = d >= 1.45;
        if (rim) {
          stamp(ox + dx, 168 + dy, 14, dy >= 0 ? c.brassBright : c.brass, 'brass');
          stamp(ox + dx, 168 + dy, 13, dy > 0 ? c.brass : c.brassDark, 'brass');
          stamp(ox + dx, 168 + dy, 12, c.brassDark, 'brass');
        } else {
          // Recessed glazed optical lens seated 1 voxel inside the z=14 brass bezel lip
          const isGlint = dx === -1 && dy === 1;
          stamp(ox + dx, 168 + dy, 13, isGlint ? c.runeLight : c.cyanDeep, isGlint ? 'emissive_rune' : 'glass');
          stamp(ox + dx, 168 + dy, 12, c.indigo, 'glass');
        }
      }
    }
  }

  // Asymmetric right-temple concentric astrolabe sighting ring (+X side, x=12..13)
  for (let i = 0; i < 48; i += 1) {
    const theta = (i / 48) * Math.PI * 2;
    const py = Math.round(169 + Math.sin(theta) * 5.2);
    const pz = Math.round(1 + Math.cos(theta) * 5.2);
    const tick = i % 6 === 0;
    stamp(12, py, pz, tick ? c.brassBright : c.brass, 'brass');
    if (tick) {
      stamp(13, py, pz, c.brassDark, 'brass');
    }
  }
  // Inner cardinal crosshair jewel inside astrolabe ring
  for (let k = -4; k <= 4; k += 1) {
    stamp(12, 169, 1 + k, k === 0 ? c.runeLight : c.brassDark, k === 0 ? 'emissive_rune' : 'brass');
  }
  // Twin gimbal struts binding astrolabe ring solidly into right visor side strap
  for (let x = 10; x <= 12; x += 1) {
    stamp(x, 169, 6, c.brass, 'brass');
    stamp(x, 169, -4, c.brass, 'brass');
    stamp(x, 168, 6, c.brassDark, 'brass');
  }

  return Array.from(bucket.values());
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lodLevel = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const pal = astralColors(o);
  const voxels = sculptAstrolabeVisor(pal);

  const wearable = {
    id: ASTRO_ID,
    name: ASTRO_ID,
    voxelSizeMeters: STEP,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 3,
    occludesBodyRegions: [],
    v7Meta: ASTRO_V7_META,
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const matTable = new Map(ASTRO_MATS.map((m, i) => [m, i + 1]));
  const grid = new VoxelCraftGrid(32, 20, 34, { voxelSizeMeters: STEP, materialKeys: ASTRO_MATS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    grid.set(v.x + 15, v.y - 161, v.z + 17, v.color, matTable.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(ASTRO_ID, grid, {
    lodLevel,
    id: ASTRO_ID,
    entryId: ASTRO_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: MARGIN,
    clearanceM: MARGIN,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: ASTRO_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default ASSET_ENTRY;
