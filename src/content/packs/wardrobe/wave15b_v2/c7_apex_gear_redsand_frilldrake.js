/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_apex_gear_redsand_frilldrake.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Redsand Frilldrake Mantle.
 * Apex desert frilldrake heat-shield mantle with wide ribbed sun-fan collar crest, terracotta scale baffles, and forked tail hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FRILL_ID = 'c7_apex_gear_redsand_frilldrake';
const V = 0.01;
const OFF = 0.064;
const MAT_KEYS = Object.freeze(['scale', 'leather', 'bone']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const FRILL_CLOTH = Object.freeze([
  Object.freeze({
    id: 'redsand_frilldrake_tail',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.0, -0.095]),
    widthM: 0.50,
    heightM: 0.58,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.018,
    minClearanceM: 0.06,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.78,
    damping: 0.28,
    windDrag: 0.32,
    materialId: 'leather',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FRILL_ID,
  entryId: FRILL_ID,
  label: 'Redsand Frilldrake Mantle',
  labelZh: '扇龙隔热氅',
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
  voxelSizeMeters: V,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: FRILL_CLOTH,
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const terra = normalizeHexNumber(dp.primary, 0xb84a27);
  const sand = normalizeHexNumber(dp.secondary, 0xdca55a);
  const flare = normalizeHexNumber(dp.accent, 0xe87a24);
  const spine = normalizeHexNumber(dp.leather, 0x5c2b1a);

  const pal = {
    primary: hexNumberToString(terra),
    secondary: hexNumberToString(sand),
    accent: hexNumberToString(flare),
    metal: hexNumberToString(0xc4954a),
    leather: hexNumberToString(spine),
  };

  const g = new VoxelCraftGrid(68, 76, 42, { voxelSizeMeters: V, materialKeys: MAT_KEYS });
  const cTerra = makeScaledPaint('glaze', terra, V, { blendBase: 0.4 });
  const cTerraD = makeScaledPaint('glaze', scaleLinearHex(terra, 0.65), V, { blendBase: 0.44 });
  const cSand = makeScaledPaint('silk', sand, V, { blendBase: 0.38 });
  const cFlare = makeScaledPaint('glaze', flare, V, { blendBase: 0.3 });
  const cSpine = makeScaledPaint('timber', spine, V, { blendBase: 0.42 });

  const cx = 34;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 66 && iy >= 2 && iy < 74 && iz >= 2 && iz < 40) g.set(ix, iy, iz, col, m);
  };

  // Armored heat-baffle scale mantle (y=6..52) with forked swallowtail drake hem
  for (let y = 6; y <= 52; y += 1) {
    const f = (52 - y) / 46;
    const halfW = 19.0 + Math.sin(f * Math.PI * 0.8) * 5.0;
    const zBack = cz - 10.0 - f * 4.5;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / Math.max(1, halfW);
      // Deep central V-fork at bottom hem
      if (y < 18 && Math.abs(dx) < (18 - y) * 0.8) continue;
      const zCurve = zBack + nx * nx * 8.0;
      const baffle = (y % 6 < 3) ? 0.8 : 0;
      for (let t = 0; t < 3; t += 1) {
        const px = cx + dx;
        const pz = zCurve - baffle - t * 0.9;
        const isRidge = Math.abs(dx) <= 1.2 || (y % 6 === 0);
        const isEdge = Math.abs(Math.abs(dx) - halfW) <= 1.8;
        put(px, y, pz, isRidge ? cSpine(px, y, pz) : (isEdge ? cSand(px, y, pz) : (baffle > 0 ? cTerra(px, y, pz) : cTerraD(px, y, pz))), isRidge ? 3 : 1);
      }
    }
  }

  // Collar harness band wrapping shoulders & front clasp (y=48..54)
  for (let y = 48; y <= 54; y += 1) {
    const rx = 18.8;
    const rz = 13.0;
    const steps = Math.ceil((Math.PI * 2) / (0.35 / rx));
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      for (let t = 0; t < 2; t += 1) {
        const px = cx + Math.cos(th) * (rx - t * 0.9);
        const pz = cz + Math.sin(th) * (rz - t * 0.9);
        put(px, y, pz, y === 51 ? cFlare(px, y, pz) : cSpine(px, y, pz), y === 51 ? 1 : 2);
      }
    }
  }

  // Wide fan-ribbed Frilldrake neck-crest flaring out dramatically behind head (y=52..72)
  const fanRMax = 21.5;
  const fanSteps = 90;
  for (let i = 0; i <= fanSteps; i += 1) {
    const ang = -Math.PI * 0.12 + (i / fanSteps) * Math.PI * 1.24;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const isBoneRib = (i % 15 <= 1);
    const scallop = 0.86 + Math.abs(Math.sin((i / fanSteps) * Math.PI * 6)) * 0.14;
    const rLim = fanRMax * scallop;
    for (let r = 8.5; r <= rLim; r += 0.7) {
      const px = cx + ca * r * 1.38;
      const py = 52.0 + sa * r;
      const pz = cz - 11.5 - (r - 8.5) * 0.25 + (isBoneRib ? 0.6 : 0);
      if (py < 50) continue;
      const isBand = r > rLim - 3.0;
      const col = isBoneRib ? cSpine(px, py, pz) : (isBand ? cFlare(px, py, pz) : (r > rLim - 7 ? cSand(px, py, pz) : cTerra(px, py, pz)));
      put(px, py, pz, col, isBoneRib ? 3 : 1);
      put(px, py, pz - 1, cTerraD(px, py, pz - 1), 1);
    }
  }

  const handle = buildCraftAssetHandle(FRILL_ID, g, {
    lodLevel: lod,
    id: FRILL_ID,
    entryId: FRILL_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'scale',
    clothParts: FRILL_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    grid: g,
    clothParts: FRILL_CLOTH,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
