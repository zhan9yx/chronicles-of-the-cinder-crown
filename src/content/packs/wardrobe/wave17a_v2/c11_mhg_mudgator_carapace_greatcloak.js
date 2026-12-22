/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_mudgator_carapace_greatcloak.js
 * Wave-17A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Mudgator Carapace Armored Mantle.
 * Chunky beveled brown-olive mudgator scute plates across the back linked by charcoal iron clasps
 * over a heavy swamp-leather trailing skirt.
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

const GATOR_ID = 'c11_mhg_mudgator_carapace_greatcloak';
const U = 0.01;
const GAP_M = 0.064;
const GATOR_MATS = Object.freeze(['scale', 'leather', 'iron', 'bone']);
const SAFE_M = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const GATOR_CLOTH = Object.freeze([Object.freeze({
  id: 'mudgator_carapace_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.118]),
  widthM: 0.50,
  heightM: 0.60,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 9]),
  thicknessM: 0.020,
  minClearanceM: 0.058,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.84,
  damping: 0.34,
  windDrag: 0.22,
  materialId: 'leather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: GATOR_ID,
  entryId: GATOR_ID,
  label: 'Mudgator Carapace Armored Mantle',
  labelZh: '鳄龟泥铠重披',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE_M,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: GATOR_CLOTH,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mudPalette(opt) {
  const src = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const scute = normalizeHexNumber(src.primary, 0x4b5336);
  const mud = normalizeHexNumber(src.leather, 0x3b3326);
  const iron = normalizeHexNumber(src.metal, 0x32373c);
  const ridge = normalizeHexNumber(src.accent, 0x6f754d);
  const bone = normalizeHexNumber(src.secondary, 0xbab095);
  return {
    primary: hexNumberToString(scute),
    secondary: hexNumberToString(bone),
    accent: hexNumberToString(ridge),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(mud),
    raw: { scute, scuteDark: scaleLinearHex(scute, 0.58), mud, iron, ridge, bone },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = mudPalette(cfg);
  const grid = new VoxelCraftGrid(64, 68, 40, { voxelSizeMeters: U, materialKeys: GATOR_MATS });

  const cScute = makeScaledPaint('scale', pal.raw.scute, U, { blendBase: 0.36 });
  const cScuteD = makeScaledPaint('scale', pal.raw.scuteDark, U, { blendBase: 0.42 });
  const cMud = makeScaledPaint('timber', pal.raw.mud, U, { blendBase: 0.46 });
  const cIron = makeScaledPaint('metal', pal.raw.iron, U, { blendBase: 0.28 });
  const cRidge = makeScaledPaint('scale', pal.raw.ridge, U, { blendBase: 0.32 });
  const cBone = makeScaledPaint('glaze', pal.raw.bone, U, { blendBase: 0.30 });

  const ox = 32;
  const setPx = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 62 && iy >= 2 && iy < 66 && iz >= 2 && iz < 38) grid.set(ix, iy, iz, col, mat);
  };

  // Heavy swamp-leather backing drape (y=8..60)
  let row = 8;
  while (row <= 60) {
    const u = (60 - row) / 52;
    const hw = 17.5 + u * 5.8 - (u > 0.8 ? (u - 0.8) * 14.0 : 0);
    const zBase = 21.0 - u * 3.5;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const xn = dx / hw;
      const curve = zBase + xn * xn * 6.5;
      const isChainBand = (row >= 32 && row <= 35) || (row >= 55 && row <= 58);
      for (let t = 0; t <= 2.2; t += 0.7) {
        const px = ox + dx;
        const pz = curve - t;
        if (isChainBand && Math.abs(dx) % 4 < 2) {
          setPx(px, row, pz, cIron(px, row, pz), 3);
        } else {
          setPx(px, row, pz, cMud(px, row, pz), 2);
        }
      }
    }
    row += 1;
  }

  // Beveled turtle-gator carapace scutes stacked in 3 heavy columns across the upper back (y=28..60)
  const scuteRows = [53, 45, 37, 29];
  for (let r = 0; r < scuteRows.length; r += 1) {
    const cy = scuteRows[r];
    const cols = r === 0 ? [-11, 0, 11] : [-12, 0, 12];
    for (const cx of cols) {
      const sx = ox + cx;
      const hw = cx === 0 ? 6.2 : 5.4;
      const hh = 4.4;
      for (let dy = -hh; dy <= hh; dy += 1) {
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
          const dist = Math.abs(dx) / hw + Math.abs(dy) / hh;
          if (dist > 1.25) continue;
          const bulge = Math.max(0, 1.0 - dist * 0.72) * 3.6;
          const backZ = 20.5 - ((60 - (cy + dy)) / 52) * 3.5 + ((cx + dx) / 21) ** 2 * 6.5;
          const isKeel = Math.abs(dx) <= 1.1 && Math.abs(dy) <= 3.0;
          const isEdge = dist > 0.96;
          for (let d = 0; d <= bulge + 1.2; d += 0.75) {
            const pz = backZ - d;
            const col = isKeel ? cRidge(sx + dx, cy + dy, pz) : (isEdge ? cScuteD(sx + dx, cy + dy, pz) : cScute(sx + dx, cy + dy, pz));
            setPx(sx + dx, cy + dy, pz, col, 1);
          }
          if (isKeel && dy === 0) {
            setPx(sx, cy, backZ - bulge - 2.0, cBone(sx, cy, backZ - bulge - 2.0), 4);
          }
        }
      }
    }
  }

  // Iron-riveted shoulder yoke arch
  for (let i = 0; i <= 40; i += 1) {
    const a = (i / 40) * Math.PI;
    const x = ox + Math.cos(a) * 18.0;
    const z = 23.0 - Math.sin(a) * 5.2;
    for (let y = 57; y <= 61; y += 1) {
      const rivet = i % 6 === 0 && y === 59;
      setPx(x, y, z, rivet ? cBone(x, y, z) : cIron(x, y, z), rivet ? 4 : 3);
    }
  }

  const handle = buildCraftAssetHandle(GATOR_ID, grid, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: GATOR_ID,
    entryId: GATOR_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: GATOR_CLOTH,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    grid,
    materialKeys: GATOR_MATS,
    dyePalette: pal,
    clothParts: GATOR_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
