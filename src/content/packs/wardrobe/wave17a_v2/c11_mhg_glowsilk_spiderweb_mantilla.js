/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_glowsilk_spiderweb_mantilla.js
 * Wave-17A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Glowsilk Spiderweb Gossamer Mantilla.
 * Luminous cyan-teal woven silk mantilla anchored beneath dark purple-obsidian arachnid shoulder plates,
 * edged with scalloped web ribs and glowing dewdrop bead knots.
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

const MANTILLA_ID = 'c11_mhg_glowsilk_spiderweb_mantilla';
const STEP = 0.01;
const OFF = 0.058;
const WEB_MATS = Object.freeze(['silk', 'chitin', 'crystal', 'silver']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const WEB_CLOTH = Object.freeze([Object.freeze({
  id: 'glowsilk_mantilla_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.105]),
  widthM: 0.56,
  heightM: 0.44,
  pinnedEdge: 'top',
  gridSize: Object.freeze([10, 8]),
  thicknessM: 0.012,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.52,
  damping: 0.24,
  windDrag: 0.48,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MANTILLA_ID,
  entryId: MANTILLA_ID,
  label: 'Glowsilk Spiderweb Gossamer Mantilla',
  labelZh: '毒丝蛛网纱帔',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: WEB_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function webColors(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const cyan = normalizeHexNumber(s.primary, 0x39b8b0);
  const carapace = normalizeHexNumber(s.secondary, 0x241930);
  const dew = normalizeHexNumber(s.accent, 0x9ef7ea);
  const silver = normalizeHexNumber(s.metal, 0xbecad4);
  const violet = normalizeHexNumber(s.leather, 0x4f3564);
  return {
    primary: hexNumberToString(cyan),
    secondary: hexNumberToString(carapace),
    accent: hexNumberToString(dew),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(violet),
    raw: { cyan, cyanDark: scaleLinearHex(cyan, 0.56), carapace, dew, silver, violet },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = webColors(cfg);
  const vg = new VoxelCraftGrid(70, 56, 36, { voxelSizeMeters: STEP, materialKeys: WEB_MATS });

  const cCyan = makeScaledPaint('silk', pal.raw.cyan, STEP, { blendBase: 0.30 });
  const cCyanD = makeScaledPaint('silk', pal.raw.cyanDark, STEP, { blendBase: 0.36 });
  const cCar = makeScaledPaint('scale', pal.raw.carapace, STEP, { blendBase: 0.38 });
  const cDew = makeScaledPaint('glaze', pal.raw.dew, STEP, { blendBase: 0.16 });
  const cSil = makeScaledPaint('metal', pal.raw.silver, STEP, { blendBase: 0.24 });
  const cVio = makeScaledPaint('scale', pal.raw.violet, STEP, { blendBase: 0.34 });

  const cx = 35;
  const setV = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 68 && iy >= 2 && iy < 54 && iz >= 2 && iz < 34) vg.set(ix, iy, iz, col, m);
  };

  // Sculpted wide scalloped spiderweb mantilla draping across upper back and shoulders (y=12..48)
  for (let y = 12; y <= 48; y += 1) {
    const u = (48 - y) / 36;
    const halfSpan = 20.5 + Math.sin(u * Math.PI * 0.85) * 9.5;
    const backZ = 18.0 - Math.pow(u, 0.8) * 6.5;

    for (let dx = -Math.ceil(halfSpan); dx <= Math.ceil(halfSpan); dx += 1) {
      const xn = dx / halfSpan;
      // Scalloped gothic web-arc hem at lower edge
      const scallop = Math.abs(Math.sin(xn * Math.PI * 4.0)) * 5.2;
      if (y < 12 + scallop) continue;

      // Radial web ribs & concentric glow rings
      const rib = Math.abs(Math.sin(xn * Math.PI * 4.0)) < 0.14;
      const ring = Math.abs(Math.sin(u * Math.PI * 5.0)) < 0.16;
      const curveZ = backZ + xn * xn * 9.5;
      const thick = rib || ring ? 2.2 : 1.5;

      for (let dz = 0; dz <= thick; dz += 0.65) {
        const px = cx + dx;
        const pz = curveZ - dz;
        if (y <= 14 + scallop && Math.abs(Math.sin(xn * Math.PI * 4.0)) < 0.18) {
          setV(px, y, pz, cDew(px, y, pz), 3);
        } else if (rib) {
          setV(px, y, pz, cSil(px, y, pz), 4);
        } else if (ring) {
          setV(px, y, pz, cDew(px, y, pz), 3);
        } else {
          setV(px, y, pz, u > 0.55 ? cCyanD(px, y, pz) : cCyan(px, y, pz), 1);
        }
      }
    }
  }

  // Paired obsidian arachnid carapace shoulder guards fusing onto mantilla yoke
  for (const side of [-1, 1]) {
    for (let y = 42; y <= 50; y += 1) {
      const f = (50 - y) / 8;
      for (let dx = 6; dx <= 24; dx += 1) {
        const normX = (dx - 15) / 9.2;
        if (normX * normX > 1.0 - f * 0.15) continue;
        const zBase = 17.5 + normX * normX * 5.0 + (y > 46 ? 1.5 : 0);
        for (let t = 0; t <= 2.4; t += 0.7) {
          const px = cx + side * dx;
          const pz = zBase - t;
          const seg = y % 3 === 0;
          setV(px, y, pz, seg ? cVio(px, y, pz) : cCar(px, y, pz), 2);
        }
      }
    }
  }

  // Rear neck collar arch binding both carapace shoulders
  for (let a = 0; a < 42; a += 1) {
    const th = (a / 41) * Math.PI;
    const px = cx + Math.cos(th) * 10.5;
    const pz = 22.0 - Math.sin(th) * 4.5;
    for (let py = 46; py <= 50; py += 1) {
      setV(px, py, pz, py === 50 ? cDew(px, py, pz) : cCar(px, py, pz), py === 50 ? 3 : 2);
    }
  }

  const handle = buildCraftAssetHandle(MANTILLA_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: MANTILLA_ID,
    entryId: MANTILLA_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: WEB_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: WEB_MATS,
    dyePalette: pal,
    clothParts: WEB_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
