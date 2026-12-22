/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_cloak_ash_wool.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Ash Wool Hooded Cloak.
 * Weathered charcoal-ash woven wool travel cloak with folded rear hood, ochre lining border, and diagonal leather clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ASH_ID = 'c6_rc_cloak_ash_wool';
const U = 0.01;
const CLR = 0.064;
const MATS = Object.freeze(['fabric', 'leather', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const ASH_CLOTH = Object.freeze([
  Object.freeze({
    id: 'ash_wool_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, 0.0, -0.095]),
    widthM: 0.45,
    heightM: 0.54,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.018,
    minClearanceM: 0.056,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.74,
    damping: 0.26,
    windDrag: 0.34,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ASH_ID,
  entryId: ASH_ID,
  label: 'Ash Wool Cloak',
  labelZh: '灰烬厚呢兜帽斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLR,
  clearanceM: CLR,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: ASH_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const ash = normalizeHexNumber(dp.primary, 0x585e66);
  const sand = normalizeHexNumber(dp.secondary, 0xb5a689);
  const strap = normalizeHexNumber(dp.leather, 0x4b3626);
  const iron = normalizeHexNumber(dp.metal, 0x6f757c);

  const pal = {
    primary: hexNumberToString(ash),
    secondary: hexNumberToString(sand),
    accent: hexNumberToString(sand),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(strap),
  };

  const g = new VoxelCraftGrid(58, 62, 44, { voxelSizeMeters: U, materialKeys: MATS });
  const cAsh = makeScaledPaint('silk', ash, U, { blendBase: 0.45 });
  const cAshD = makeScaledPaint('silk', scaleLinearHex(ash, 0.68), U, { blendBase: 0.48 });
  const cSand = makeScaledPaint('silk', sand, U, { blendBase: 0.4 });
  const cStrap = makeScaledPaint('timber', strap, U, { blendBase: 0.42 });
  const cIron = makeScaledPaint('metal', iron, U, { blendBase: 0.28 });

  const cx = 29;
  const cz = 22;

  // Dense polar arc sweep for heavy ash-wool cloak body (dTheta <= 0.35 / maxR -> zero pinholes)
  for (let y = 5; y <= 52; y += 1) {
    const f = (52 - y) / 47;
    const rx = 18.0 + f * 7.8;
    const rz = 12.8 + f * 5.2;
    const maxR = Math.max(rx, rz);
    // Open front gap widens below shoulder clasp
    const gapHalf = y >= 46 ? 0.28 : 0.72 + f * 0.25;
    const startAng = Math.PI * 0.5 + gapHalf;
    const endAng = Math.PI * 2.5 - gapHalf;
    const steps = Math.ceil((endAng - startAng) / (0.35 / maxR));

    for (let i = 0; i <= steps; i += 1) {
      const th = startAng + (i / steps) * (endAng - startAng);
      const wave = Math.sin(th * 6) * (0.2 + f * 0.7);
      for (let t = 0; t <= 2; t += 1) {
        const px = Math.round(cx + Math.cos(th) * (rx + wave - t * 0.85));
        const pz = Math.round(cz + Math.sin(th) * (rz + wave - t * 0.85));
        if (px < 2 || px >= 56 || pz < 2 || pz >= 42) continue;
        const isHem = y <= 8;
        const isEdge = i < 4 || i > steps - 4;
        const weave = (y % 4 === 0) && (i % 6 < 2);
        const col = (isHem || isEdge) ? cSand(px, y, pz) : (t === 2 || weave ? cAshD(px, y, pz) : cAsh(px, y, pz));
        g.set(px, y, pz, col, 1);
      }
    }
  }

  // Folded traveler's hood resting neatly behind collar (y=46..58, z=cz-11..cz-19)
  for (let y = 46; y <= 58; y += 1) {
    const hf = (y - 46) / 12;
    const hWidth = 10.5 - Math.abs(hf - 0.45) * 4.0;
    const zOuter = cz - 10.5 - Math.sin(hf * Math.PI) * 7.5;
    for (let dx = -Math.ceil(hWidth); dx <= Math.ceil(hWidth); dx += 1) {
      const nx = dx / Math.max(1, hWidth);
      const zCurve = zOuter + nx * nx * 4.0;
      for (let dz = 0; dz < 3; dz += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(zCurve + dz);
        if (px >= 2 && px < 56 && pz >= 2 && pz < 42) {
          const isCuff = y >= 56 || dz === 2;
          g.set(px, y, pz, isCuff ? cSand(px, y, pz) : cAshD(px, y, pz), 1);
        }
      }
    }
  }

  // Diagonal front leather clasp strap + forged iron ring pin across collarbone
  for (let dx = -9; dx <= 9; dx += 1) {
    const py = Math.round(48 + dx * 0.12);
    const pz = Math.round(cz + 11.8 - (dx * dx) * 0.03);
    for (let dy = -1; dy <= 1; dy += 1) {
      const isRing = Math.abs(dx - 3) <= 2 && Math.abs(dy) <= 1;
      g.set(cx + dx, py + dy, pz, isRing ? cIron(cx + dx, py + dy, pz) : cStrap(cx + dx, py + dy, pz), isRing ? 3 : 2);
      g.set(cx + dx, py + dy, pz - 1, cStrap(cx + dx, py + dy, pz - 1), 2);
    }
  }

  const handle = buildCraftAssetHandle(ASH_ID, g, {
    lodLevel: lod,
    id: ASH_ID,
    entryId: ASH_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLR,
    clearanceM: CLR,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: ASH_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASH_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
