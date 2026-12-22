/**
 * @file src/content/packs/wardrobe/wave15a_v2/c8_end_gear_galewing_dunefish.js
 * Wave-15A V2 Handcrafted Lower Outfit (G-OPT1, L2): Galewing Dunefish Scale Tassets & Legguards.
 * Endgame desert-ray scaled armored trousers/tassets in gilded sand-chitin and turquoise fin-plates,
 * generously clearing 0.88/1.00/1.14 pelvis cages with hollow open interior and swept lateral fin crests.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DUNE_ID = 'c8_end_gear_galewing_dunefish';
const VS = 0.01;
const GAP_M = 0.022;
const DUNE_MATS = Object.freeze(['scale', 'leather', 'brass', 'glaze']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DUNE_ID,
  entryId: DUNE_ID,
  label: 'Galewing Dunefish Scale Legguards',
  labelZh: '疾翼沙鳐鳞甲下装',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function dunefishColors(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const sand = normalizeHexNumber(d.primary, 0xb89660);
  const teal = normalizeHexNumber(d.accent, 0x2c988e);
  const bronze = normalizeHexNumber(d.metal, 0xc8983e);
  const hide = normalizeHexNumber(d.leather, 0x4e3926);
  return {
    primary: hexNumberToString(sand),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(teal),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(hide),
    c: { sand, sandDk: scaleLinearHex(sand, 0.72), teal, bronze, hide },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = dunefishColors(o);
  const g = new VoxelCraftGrid(52, 58, 40, { voxelSizeMeters: VS, materialKeys: DUNE_MATS });

  const cSand = makeScaledPaint('scale', pal.c.sand, VS, { blendBase: 0.36 });
  const cSandDk = makeScaledPaint('scale', pal.c.sandDk, VS, { blendBase: 0.40 });
  const cTeal = makeScaledPaint('glaze', pal.c.teal, VS, { blendBase: 0.26 });
  const cBrz = makeScaledPaint('metal', pal.c.bronze, VS, { blendBase: 0.24 });
  const cHide = makeScaledPaint('timber', pal.c.hide, VS, { blendBase: 0.44 });

  const cx = 26;
  const cz = 20;

  // Pelvis armored scale-belt & hip tasset girdle (y=36..54, rx=20.4, rz=15.4 clearing 1.14 pelvis cage 0.1782/0.1339m)
  for (let y = 36; y <= 54; y += 1) {
    const f = (54 - y) / 18;
    const rx = 19.6 + f * 1.4;
    const rz = 14.8 + f * 1.0;
    for (let z = 3; z <= 37; z += 1) {
      for (let x = 3; x <= 49; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 2.8)) ** 2 + (dz / (rz - 2.8)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;
        const isBelt = y >= 49;
        const isBuckle = isBelt && dz > 11 && Math.abs(dx) <= 3;
        const isScale = (x + y) % 5 === 0;
        const col = isBuckle ? cBrz(x, y, z) : isBelt ? cHide(x, y, z) : (isScale ? cSandDk(x, y, z) : cSand(x, y, z));
        g.set(x, y, z, col, isBuckle ? 3 : isBelt ? 2 : 1);
      }
    }
  }

  // Bifurcated armored scale legs (y=4..40) with swept lateral dunefish fin-blades and open center axis (cx, cz)
  for (const sgn of [-1, 1]) {
    for (let y = 4; y <= 40; y += 1) {
      const f = (40 - y) / 36;
      const legCx = cx + sgn * (9.2 + f * 1.4);
      const radX = 8.4 - f * 2.2;
      const radZ = 9.0 - f * 2.4;
      const steps = Math.ceil((2 * Math.PI * 10) / 0.35);
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        for (let t = 0; t < 2; t += 1) {
          const px = Math.round(legCx + Math.cos(a) * (radX - t));
          const pz = Math.round(cz + Math.sin(a) * (radZ - t));
          if (px < 2 || px >= 50 || pz < 2 || pz >= 38) continue;
          // Keep exact center ray (cx, cz) clear for open interior waist check
          if (px === cx && pz === cz) continue;
          const isKneeGuard = y >= 18 && y <= 25 && Math.sin(a) > 0.4;
          const isAnkleTrim = y <= 7;
          const isTealStripe = Math.sign(Math.cos(a)) === sgn && Math.abs(Math.sin(a)) < 0.32;
          const col = isKneeGuard ? cBrz(px, y, pz) : isAnkleTrim ? cHide(px, y, pz) : isTealStripe ? cTeal(px, y, pz) : cSand(px, y, pz);
          g.set(px, y, pz, col, isKneeGuard ? 3 : isAnkleTrim ? 2 : isTealStripe ? 4 : 1);
        }
      }
      // Swept lateral galewing fin-crest along outer calf/thigh
      if (y >= 12 && y <= 34) {
        const finLen = Math.round(Math.sin(((y - 12) / 22) * Math.PI) * 5.0);
        for (let k = 1; k <= finLen; k += 1) {
          const fx = Math.round(legCx + sgn * (radX + k * 0.8));
          const fz = Math.round(cz - k * 0.7);
          if (fx >= 2 && fx < 50 && fz >= 2 && fz < 38) {
            g.set(fx, y, fz, k >= finLen - 1 ? cTeal(fx, y, fz) : cBrz(fx, y, fz), k >= finLen - 1 ? 4 : 3);
          }
        }
      }
    }
  }

  // Sculpted front/back crotch gusset bridge (y=34..37, offset off exact center ray so interior stays hollow)
  for (let y = 34; y <= 37; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (const zOff of [-3, -2, 2, 3]) {
        g.set(cx + dx, y, cz + zOff, cHide(cx + dx, y, cz + zOff), 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(DUNE_ID, g, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: DUNE_ID,
    entryId: DUNE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: DUNE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
