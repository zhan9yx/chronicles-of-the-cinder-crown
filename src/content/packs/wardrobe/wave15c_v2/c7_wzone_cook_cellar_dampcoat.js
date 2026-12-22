/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_wzone_cook_cellar_dampcoat.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Cellar Cook Waxed Dampcoat.
 * Waxed olive-drab oilcloth cellar storm-poncho cape with double rain-baffle yoke,
 * high damp-proof collar, wooden toggle closures, and 16-field XPBD oilcloth drape.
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

const DAMP_ID = 'c7_wzone_cook_cellar_dampcoat';
const STEP_V = 0.01;
const L4_OFF = 0.064;
const MATS = Object.freeze(['leather', 'fabric', 'timber', 'brass']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const DAMP_CLOTH = Object.freeze([
  Object.freeze({
    id: 'cellar_dampcoat_oilcloth_skirt',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.50,
    heightM: 0.72,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.011,
    minClearanceM: 0.040,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.76,
    damping: 0.28,
    windDrag: 0.30,
    materialId: 'leather',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DAMP_ID,
  entryId: DAMP_ID,
  label: 'Cellar Cook Waxed Dampcoat',
  labelZh: '酒窖防潮衣',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: L4_OFF,
  clearanceM: L4_OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP_V,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: DAMP_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cellarTones(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const waxOlive = normalizeHexNumber(s.primary, 0x4e5735);
  const cellarSlate = normalizeHexNumber(s.secondary, 0x353b2c);
  const toggleWood = normalizeHexNumber(s.leather, 0x7a502d);
  const brass = normalizeHexNumber(s.metal, 0xc29848);
  return {
    primary: hexNumberToString(waxOlive),
    secondary: hexNumberToString(cellarSlate),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(toggleWood),
    raw: { waxOlive, waxShine: scaleLinearHex(waxOlive, 1.24), cellarSlate, toggleWood, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = cellarTones(o);

  const vg = new VoxelCraftGrid(64, 52, 46, { voxelSizeMeters: STEP_V, materialKeys: MATS });
  const cWax = makeScaledPaint('timber', pal.raw.waxOlive, STEP_V, { blendBase: 0.42 });
  const cShine = makeScaledPaint('glaze', pal.raw.waxShine, STEP_V, { blendBase: 0.34 });
  const cSlate = makeScaledPaint('silk', pal.raw.cellarSlate, STEP_V, { blendBase: 0.46 });
  const cWood = makeScaledPaint('timber', pal.raw.toggleWood, STEP_V, { blendBase: 0.40 });
  const cBrass = makeScaledPaint('metal', pal.raw.brass, STEP_V, { blendBase: 0.24 });

  const cx = 32;
  const cz = 22;

  // Boxy waxed oilcloth storm-poncho coat body (y=6..45) with double shoulder rain-baffle
  for (let y = 6; y <= 45; y += 1) {
    const isHoodCollar = y >= 39;
    const isBaffle = y >= 28 && y <= 38;
    let rx;
    let rz;
    if (isHoodCollar) {
      const f = (y - 39) / 6;
      rx = 13.0 + f * 2.5;
      rz = 11.8 + f * 2.2;
    } else if (isBaffle) {
      const f = (38 - y) / 10;
      rx = 15.0 + f * 13.5;
      rz = 13.0 + f * 6.5;
    } else {
      const f = (28 - y) / 22;
      rx = 21.5 + f * 5.0;
      rz = 15.5 + f * 4.5;
    }

    const wall = isBaffle ? 3.2 : 2.6;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(3, rx - wall)) ** 2 + (dz / Math.max(3, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front cellar work slit below toggle placket
        if (dz > 4 && isHoodCollar && Math.abs(dx) < 4.5) continue;
        if (dz > 5 && y < 22 && Math.abs(dx) < 6.5 + (22 - y) * 0.35) continue;

        const isPlacket = dz > 8 && Math.abs(dx) <= 3.0 && y >= 22 && y <= 38;
        const isToggle = isPlacket && (y === 25 || y === 30 || y === 35);
        const isBaffleHem = y === 28 || y <= 8;
        const isSeam = Math.abs(dx) === 12 && y < 28;

        if (isToggle) {
          vg.set(x, y, z + 1, Math.abs(dx) <= 1 ? cWood(x, y, z) : cBrass(x, y, z), Math.abs(dx) <= 1 ? 3 : 4);
          vg.set(x, y, z, cSlate(x, y, z), 2);
        } else if (isBaffleHem) {
          vg.set(x, y, z, cSlate(x, y, z), 2);
        } else if (isSeam) {
          vg.set(x, y, z, cShine(x, y, z), 1);
        } else {
          vg.set(x, y, z, dz < 0 ? cSlate(x, y, z) : cWax(x, y, z), dz < 0 ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(DAMP_ID, vg, {
    lodLevel: lod,
    id: DAMP_ID,
    entryId: DAMP_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_OFF,
    clearanceM: L4_OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: DAMP_CLOTH,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_V },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: DAMP_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
