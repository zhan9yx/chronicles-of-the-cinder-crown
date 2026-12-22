/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_dwf_thick_forge_apron.js
 * Wave-10C V2 Handcrafted Lower Outfit (G-OPT1, L3): Dwarf Thick Forge Apron.
 * Heavy riveted oxhide smithing apron wrapping waist with lower thigh shield panels, tool pocket, brass rivets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DFA_ID = 'c11_wda_dwf_thick_forge_apron';
const VS = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['leather', 'brass', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DFA_ID,
  entryId: DFA_ID,
  label: 'Dwarf Thick Forge Apron',
  labelZh: '矮人厚革锻炉皮围裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function forgeColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x4b2b1a);
  const soot = normalizeHexNumber(s.secondary, 0x261e1b);
  const brass = normalizeHexNumber(s.metal, 0xd4a23c);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    p: { hide, soot, brass, iron: 0x5c6169 },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = forgeColors(o);
  const g = new VoxelCraftGrid(44, 56, 40, { voxelSizeMeters: VS, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', pal.p.hide, VS, { blendBase: 0.42 });
  const cSoot = makeScaledPaint('timber', pal.p.soot, VS, { blendBase: 0.48 });
  const cBrass = makeScaledPaint('metal', pal.p.brass, VS, { blendBase: 0.24 });
  const cIron = makeScaledPaint('metal', pal.p.iron, VS, { blendBase: 0.28 });

  const cx = 22;
  const cz = 20;
  // Thick waist belt ring (y=46..51) clear of pelvis
  for (let y = 46; y <= 51; y += 1) {
    for (let z = 2; z <= 38; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.2) ** 2 + (dz / 15.0) ** 2 > 1.0) continue;
        if ((dx / 15.8) ** 2 + (dz / 12.6) ** 2 < 1.0) continue;
        const isBuckle = dz > 10 && Math.abs(dx) <= 2.6 && y >= 47 && y <= 50;
        g.set(x, y, z, isBuckle ? cBrass(x, y, z) : cSoot(x, y, z), isBuckle ? 2 : 1);
      }
    }
  }
  // Heavy front leather apron shield + side wraps (y=4..47)
  for (let y = 4; y <= 47; y += 1) {
    const f = (47 - y) / 43;
    const w = 13.8 + f * 3.0;
    for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x += 1) {
      const dx = x - cx;
      const zCurve = Math.round(cz + 14.2 - (dx * dx) / 30);
      for (let t = 0; t < 3; t += 1) {
        const z = zCurve + t;
        if (z >= 38) continue;
        const isHem = y <= 7;
        const isPocket = y >= 28 && y <= 37 && Math.abs(dx) <= 6 && t === 2;
        const isRivet = (y === 45 || y === 6 || (y === 37 && Math.abs(dx) === 6)) && (Math.abs(dx) % 5 === 0) && t === 2;
        const col = isRivet ? cIron(x, y, z) : (isHem ? cSoot(x, y, z) : (isPocket ? cSoot(x, y, z) : cHide(x, y, z)));
        g.set(x, y, z, col, isRivet ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DFA_ID, g, {
    lodLevel: lod,
    id: DFA_ID,
    entryId: DFA_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
