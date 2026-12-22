/**
 * @file src/content/packs/wardrobe/wave15c_v2/c5_wrd_cloak_clasped_wool_shoulder_capelet.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Clasped Wool Shoulder Capelet.
 * Compact weatherproof wool half-capelet with embossed bronze medallion throat clasp,
 * ridged rain-shedding shoulder yoke, leather edge binding, and 16-field XPBD cloth panel.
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

const CAPELET_ID = 'c5_wrd_cloak_clasped_wool_shoulder_capelet';
const V_UNIT = 0.01;
const L4_GAP = 0.064;
const MAT_KEYS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'wool_shoulder_capelet_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.01, -0.14]),
    widthM: 0.46,
    heightM: 0.42,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 8]),
    thicknessM: 0.012,
    minClearanceM: 0.038,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine']),
    stiffness: 0.72,
    damping: 0.25,
    windDrag: 0.34,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CAPELET_ID,
  entryId: CAPELET_ID,
  label: 'Clasped Wool Shoulder Capelet',
  labelZh: '浮雕胸扣防雨羊毛半身披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: L4_GAP,
  clearanceM: L4_GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: V_UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function capeletTones(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const heather = normalizeHexNumber(s.primary, 0x4b534a);
  const peat = normalizeHexNumber(s.secondary, 0x323833);
  const trim = normalizeHexNumber(s.leather, 0x5c3e26);
  const bronze = normalizeHexNumber(s.metal, 0xc79244);
  return {
    primary: hexNumberToString(heather),
    secondary: hexNumberToString(peat),
    accent: hexNumberToString(bronze),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(trim),
    h: { heather, peat, trim, bronze, bronzeHi: scaleLinearHex(bronze, 1.25) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = capeletTones(o);

  const vg = new VoxelCraftGrid(64, 38, 44, { voxelSizeMeters: V_UNIT, materialKeys: MAT_KEYS });
  const cWool = makeScaledPaint('fur', pal.h.heather, V_UNIT, { blendBase: 0.44 });
  const cPeat = makeScaledPaint('fur', pal.h.peat, V_UNIT, { blendBase: 0.48 });
  const cTrim = makeScaledPaint('timber', pal.h.trim, V_UNIT, { blendBase: 0.44 });
  const cBrz = makeScaledPaint('metal', pal.h.bronze, V_UNIT, { blendBase: 0.25 });
  const cBrzHi = makeScaledPaint('metal', pal.h.bronzeHi, V_UNIT, { blendBase: 0.20 });

  const cx = 32;
  const cz = 22;

  // Compact rain-shedding shoulder capelet dome (y=10..33) with front clasp opening
  for (let y = 10; y <= 33; y += 1) {
    const f = (33 - y) / 23;
    const rx = 12.2 + Math.sin(f * Math.PI * 0.52) * 16.5;
    const rz = 11.0 + Math.sin(f * Math.PI * 0.52) * 8.4;
    const wall = 2.7;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(3, rx - wall)) ** 2 + (dz / Math.max(3, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front below throat clasp (y < 24)
        if (dz > 3 && y < 24 && Math.abs(dx) < 5.5 + (24 - y) * 0.55) continue;
        // Slightly longer rounded back curve
        if (dz > 0 && y < 14) continue;

        const isHem = y <= 12 || (dz > 0 && y <= 15);
        const isCollarRim = y >= 31;
        const isRainRib = (y === 21 || y === 27) && Math.abs(dx) > 6;

        if (isHem || isCollarRim) {
          vg.set(x, y, z, cTrim(x, y, z), 2);
        } else if (isRainRib) {
          vg.set(x, y, z, cPeat(x, y, z), 1);
        } else {
          vg.set(x, y, z, dz < 0 ? cPeat(x, y, z) : cWool(x, y, z), 1);
        }
      }
    }
  }

  // Embossed circular bronze throat medallion clasp + leather anchor tabs at front chest (+Z)
  for (let y = 24; y <= 30; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const dist = Math.hypot(dx, y - 27);
      if (dist > 4.6) continue;
      const gz = cz + 14;
      const isMedallion = dist <= 3.1;
      const isBoss = dist <= 1.3;
      const col = isBoss ? cBrzHi(cx + dx, y, gz) : (isMedallion ? cBrz(cx + dx, y, gz) : cTrim(cx + dx, y, gz));
      vg.set(cx + dx, y, gz, col, isMedallion ? 3 : 2);
      if (isMedallion) vg.set(cx + dx, y, gz + 1, isBoss ? cBrzHi(cx + dx, y, gz + 1) : cBrz(cx + dx, y, gz + 1), 3);
    }
  }

  const handle = buildCraftAssetHandle(CAPELET_ID, vg, {
    lodLevel: lod,
    id: CAPELET_ID,
    entryId: CAPELET_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: L4_GAP,
    clearanceM: L4_GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: CLOTH_PARTS,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_UNIT },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: CLOTH_PARTS,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
