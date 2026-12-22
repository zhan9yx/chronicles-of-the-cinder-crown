/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_cloak_ash_linen.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Ash Linen Cloak.
 * Pilgrim coarse ash-linen cloak with folded rear cowl hood resting behind the shoulders,
 * carved wood throat toggle, vertical box-pleats, and charcoal woven border stripes.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LINEN_ID = 'c7_cloth_cloak_ash_linen';
const CELL_M = 0.01;
const OFF = 0.064;
const LINEN_MATS = Object.freeze(['fabric', 'timber', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const ASH_CLOTH = Object.freeze([Object.freeze({
  id: 'ash_linen_back_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, -0.01, -0.09]),
  widthM: 0.45,
  heightM: 0.56,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.013,
  minClearanceM: 0.055,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.64,
  damping: 0.25,
  windDrag: 0.40,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LINEN_ID,
  entryId: LINEN_ID,
  label: 'Ash Linen Cloak',
  labelZh: '灰麻行旅披风',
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
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_cowl', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: ASH_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function ashSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ash = normalizeHexNumber(s.primary, 0x8e8b84);
  const soot = normalizeHexNumber(s.secondary, 0x4b4945);
  const wood = normalizeHexNumber(s.leather, 0x5c3e26);
  const hemp = normalizeHexNumber(s.accent, 0xbcb5a2);
  return {
    primary: hexNumberToString(ash),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(hemp),
    metal: hexNumberToString(0x887c68),
    leather: hexNumberToString(wood),
    tone: { ash, ashDk: scaleLinearHex(ash, 0.72), soot, wood, hemp },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = ashSwatches(o);
  const vg = new VoxelCraftGrid(54, 62, 42, { voxelSizeMeters: CELL_M, materialKeys: LINEN_MATS });

  const cAsh = makeScaledPaint('silk', pal.tone.ash, CELL_M, { blendBase: 0.44 });
  const cAshDk = makeScaledPaint('silk', pal.tone.ashDk, CELL_M, { blendBase: 0.46 });
  const cSoot = makeScaledPaint('silk', pal.tone.soot, CELL_M, { blendBase: 0.45 });
  const cHemp = makeScaledPaint('silk', pal.tone.hemp, CELL_M, { blendBase: 0.40 });
  const cWood = makeScaledPaint('timber', pal.tone.wood, CELL_M, { blendBase: 0.44 });

  const cx = 27;
  const cz = 22;

  // Box-pleated coarse ash-linen cloak curtain (y=4..52)
  for (let y = 4; y <= 52; y += 1) {
    const t = (52 - y) / 48;
    const halfW = 16.5 + t * 7.8;
    const depth = 11.5 + t * 4.8;
    for (let dx = -25; dx <= 25; dx += 1) {
      if (Math.abs(dx) > halfW) continue;
      const u = dx / halfW;
      const boxPleat = Math.cos(dx * 0.55) * 0.85;
      const zCurve = -Math.sqrt(Math.max(0.02, 1 - u * u)) * depth + boxPleat * t;
      for (let d = 0; d < 3; d += 1) {
        const px = cx + dx;
        const pz = Math.round(cz + zCurve + d);
        if (px < 2 || px >= 52 || pz < 2 || pz >= 40) continue;
        const isStripe = y === 8 || y === 9 || y === 13;
        const isHem = y <= 5;
        const col = isStripe ? cSoot(px, y, pz) : isHem ? cHemp(px, y, pz) : (boxPleat > 0 ? cAsh(px, y, pz) : cAshDk(px, y, pz));
        vg.set(px, y, pz, col, 1);
      }
    }
  }

  // Draped shoulder yoke & folded rear resting cowl hood (y=46..58)
  for (let y = 46; y <= 58; y += 1) {
    const f = (y - 46) / 12;
    const rx = 17.0 - f * 2.5;
    const rz = 12.2 - f * 1.2;
    const n = Math.ceil((2 * Math.PI * rx) / 0.35);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      // Folded cowl bunches thicker in the back (-Z)
      const cowlBulk = sa < -0.2 ? 3.5 * Math.sin(f * Math.PI) : 0;
      if (y > 53 && sa > 0.35) continue;
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (rx - w));
        const pz = Math.round(cz + sa * (rz + cowlBulk - w));
        if (px < 2 || px >= 52 || pz < 2 || pz >= 40) continue;
        const isToggle = sa > 0.72 && y >= 48 && y <= 51 && Math.abs(px - cx) <= 3;
        const isCord = sa > 0.65 && y === 50 && Math.abs(px - cx) <= 6;
        vg.set(px, y, pz, isToggle ? cWood(px, y, pz) : isCord ? cSoot(px, y, pz) : cHemp(px, y, pz), isToggle ? 2 : isCord ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(LINEN_ID, vg, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: LINEN_ID,
    entryId: LINEN_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: ASH_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASH_CLOTH,
    materialKeys: LINEN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
