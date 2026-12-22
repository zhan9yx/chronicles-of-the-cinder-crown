/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_cloak_morningstar_heraldic_halfcape.js
 * Wave-9C V2 Handcrafted Cloak (G-OPT13, L4): Morningstar Heraldic Half-Cape.
 * Asymmetric left-shoulder braided cord clasp, brass suncrest medallion brooch, scalloped velvet mantle + 16-field XPBD.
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

const HALF_ID = 'c2_ward_cloak_morningstar_heraldic_halfcape';
const UNIT = 0.01;
const L4_OFF = 0.062;
const H_MATS = Object.freeze(['silk', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'morningstar_heraldic_halfcape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L']),
    anchorOffset: Object.freeze([-0.08, -0.02, -0.14]),
    widthM: 0.34,
    heightM: 0.68,
    pinnedEdge: 'top',
    gridSize: Object.freeze([7, 10]),
    thicknessM: 0.006,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.68,
    damping: 0.16,
    windDrag: 0.50,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HALF_ID,
  entryId: HALF_ID,
  label: 'Morningstar Heraldic Half-Cape',
  labelZh: '晨星纹章半肩披风',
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
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'right_arm_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function heraldicColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x7a1f2d);
  const navy = normalizeHexNumber(s.secondary, 0x1e2c48);
  const gold = normalizeHexNumber(s.metal, 0xe5b84b);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(navy),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(normalizeHexNumber(s.leather, 0x3b241a)),
    raw: { crimson, crimsonDk: scaleLinearHex(crimson, 0.62), navy, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = heraldicColors(o);

  const g = new VoxelCraftGrid(58, 46, 42, { voxelSizeMeters: UNIT, materialKeys: H_MATS });
  const cCrim = makeScaledPaint('silk', pal.raw.crimson, UNIT, { blendBase: 0.42 });
  const cCrimDk = makeScaledPaint('silk', pal.raw.crimsonDk, UNIT, { blendBase: 0.46 });
  const cNavy = makeScaledPaint('silk', pal.raw.navy, UNIT, { blendBase: 0.45 });
  const cGold = makeScaledPaint('metal', pal.raw.gold, UNIT, { blendBase: 0.22 });

  const cx = 29;
  const cz = 20;
  const draw = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 44 && iz >= 2 && iz < 40) g.set(ix, iy, iz, col, m);
  };

  // Asymmetric scalloped left-shoulder velvet half-cape sweeping diagonally across back
  for (let y = 10; y <= 39; y += 1) {
    const f = (39 - y) / 29;
    const rx = 16.0 + f * 10.2;
    const rz = 12.2 + f * 5.2;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;

        // Asymmetric sweep: full over LEFT shoulder (-X), curving sharply diagonally across right side (+X)
        if (dx > 8 - f * 4 && dz > -3) continue;
        if (y < 15 && Math.sin(Math.atan2(dz, dx) * 7) < -0.25) continue;

        const isGoldTrim = y <= 13 || (dx >= 6 - f * 4 && dx <= 9 - f * 4);
        const isSunEmblem = dz < -4 && Math.abs(dx + 6) <= 3 && Math.abs(y - 24) <= 3;
        const isCord = y >= 34 && y <= 36 && dz > 0 && Math.abs(dx + 6) <= 8;
        if (isSunEmblem) draw(x, y, z - 1, cGold(x, y, z), 2);
        else if (isCord) draw(x, y, z + 1, cGold(x, y, z), 2);
        else if (isGoldTrim) draw(x, y, z, cGold(x, y, z), 2);
        else draw(x, y, z, dx < -12 ? cNavy(x, y, z) : (dz < 0 ? cCrim(x, y, z) : cCrimDk(x, y, z)), dx < -12 ? 3 : 1);
      }
    }
  }

  // Prominent brass suncrest medallion brooch anchoring left shoulder clasp
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (dx * dx + dy * dy <= 10) {
        draw(cx - 10 + dx, 34 + dy, cz + 12, cGold(cx - 10 + dx, 34 + dy, cz + 12), 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(HALF_ID, g, {
    lodLevel: lod,
    id: HALF_ID,
    entryId: HALF_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_OFF,
    clearanceM: L4_OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: CLOTH_PARTS,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: H_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
