/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_apex_gear_ashplume_firebird.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Ashplume Firebird Cloak.
 * Apex volcanic phoenix-plume mantle with high flaring obsidian collar crest,
 * winged dorsal feather-spine ridge, forked swallowtail embers hem, and gold gorget clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const APEX_ID = 'c7_apex_gear_ashplume_firebird';
const VOX = 0.01;
const LAYER_M = 0.064;
const FIRE_MATS = Object.freeze(['feather', 'emissive_rune', 'brass', 'scale']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const FIRE_CLOTH = Object.freeze([Object.freeze({
  id: 'ashplume_phoenix_tail',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  anchorOffset: Object.freeze([0, 0.02, -0.10]),
  widthM: 0.54,
  heightM: 0.62,
  pinnedEdge: 'top',
  gridSize: Object.freeze([9, 11]),
  thicknessM: 0.016,
  minClearanceM: 0.060,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.68,
  damping: 0.24,
  windDrag: 0.42,
  materialId: 'feather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: APEX_ID,
  entryId: APEX_ID,
  label: 'Ashplume Firebird Cloak',
  labelZh: '烬羽火鸟霸主披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: LAYER_M,
  clearanceM: LAYER_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_crest', 'front_open', 'forked_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: FIRE_CLOTH,
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function phoenixPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ash = normalizeHexNumber(s.primary, 0x2d292c);
  const ember = normalizeHexNumber(s.accent, 0xe85a1c);
  const flame = normalizeHexNumber(s.secondary, 0xf4a628);
  const gold = normalizeHexNumber(s.metal, 0xd4a438);
  return {
    primary: hexNumberToString(ash),
    secondary: hexNumberToString(flame),
    accent: hexNumberToString(ember),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a241c),
    p: { ash, ashHi: scaleLinearHex(ash, 1.38), ember, flame, gold },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = phoenixPalette(cfg);
  const grid = new VoxelCraftGrid(64, 68, 46, { voxelSizeMeters: VOX, materialKeys: FIRE_MATS });

  const cAsh = makeScaledPaint('feather', pal.p.ash, VOX, { blendBase: 0.40 });
  const cAshHi = makeScaledPaint('scale', pal.p.ashHi, VOX, { blendBase: 0.34 });
  const cEmber = makeScaledPaint('glaze', pal.p.ember, VOX, { blendBase: 0.24 });
  const cFlame = makeScaledPaint('glaze', pal.p.flame, VOX, { blendBase: 0.22 });
  const cGold = makeScaledPaint('metal', pal.p.gold, VOX, { blendBase: 0.22 });

  const cx = 32;
  const cz = 24;

  // Sweep winged phoenix plume cloak with forked V-tail hem (y=4..54)
  for (let y = 4; y <= 54; y += 1) {
    const f = (54 - y) / 50;
    const wingSpread = 17.5 + Math.sin(f * Math.PI * 0.72) * 11.5;
    const backSweep = 13.0 + f * 7.2;
    for (let dx = -29; dx <= 29; dx += 1) {
      const xn = dx / wingSpread;
      if (Math.abs(xn) > 1.0) continue;
      // Forked swallowtail cutout in center bottom hem
      const forkFloor = 4 + Math.max(0, 12 - Math.abs(dx) * 0.85);
      if (y < forkFloor) continue;

      const arcZ = -Math.sqrt(Math.max(0.02, 1 - xn * xn)) * backSweep;
      const spineFin = Math.abs(dx) <= 2 ? -2.2 : 0;
      const featherWave = Math.sin(dx * 0.65 + y * 0.12) * 0.8;
      for (let th = 0; th < 3; th += 1) {
        const px = cx + dx;
        const pz = Math.round(cz + arcZ + spineFin + featherWave + th);
        if (px < 2 || px >= 62 || pz < 2 || pz >= 44) continue;

        const isTip = y <= forkFloor + 3.5;
        const isEmberEdge = y <= forkFloor + 7.5 || Math.abs(xn) > 0.88;
        const isSpine = Math.abs(dx) <= 2 && th === 0;
        if (isTip) {
          grid.set(px, y, pz, cFlame(px, y, pz), 2);
        } else if (isEmberEdge) {
          grid.set(px, y, pz, cEmber(px, y, pz), 2);
        } else if (isSpine) {
          grid.set(px, y, pz, y % 4 === 0 ? cGold(px, y, pz) : cAshHi(px, y, pz), y % 4 === 0 ? 3 : 4);
        } else {
          grid.set(px, y, pz, (Math.abs(dx) + y) % 7 === 0 ? cAshHi(px, y, pz) : cAsh(px, y, pz), 1);
        }
      }
    }
  }

  // High flaring phoenix collar crest + gilded front shoulder gorget (y=48..64)
  for (let y = 48; y <= 64; y += 1) {
    const t = (y - 48) / 16;
    const rx = 18.2 - t * 2.5 + Math.pow(t, 1.5) * 4.2;
    const rz = 13.8 - t * 1.2 + Math.pow(t, 1.5) * 2.5;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      // Open front chest above gorget band
      if (y > 53 && sa > 0.15) continue;
      // Crown notches along top crest
      if (y > 58 && Math.abs(Math.sin(a * 5)) < 0.22) continue;
      const maxW = y <= 54 ? 3 : 2;
      for (let w = 0; w < maxW; w += 1) {
        const px = Math.round(cx + ca * (rx - w));
        const pz = Math.round(cz + sa * (rz - w));
        if (px < 2 || px >= 62 || pz < 2 || pz >= 44) continue;
        const isClasp = sa > 0.65 && y >= 49 && y <= 53;
        const isCrestFlame = y >= 61;
        const col = isClasp ? cGold(px, y, pz) : isCrestFlame ? cFlame(px, y, pz) : (y >= 58 ? cEmber(px, y, pz) : cAshHi(px, y, pz));
        grid.set(px, y, pz, col, isClasp ? 3 : isCrestFlame || y >= 58 ? 2 : 4);
      }
    }
  }

  const handle = buildCraftAssetHandle(APEX_ID, grid, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: APEX_ID,
    entryId: APEX_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: LAYER_M,
    clearanceM: LAYER_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'feather',
    clothParts: FIRE_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid,
    clothParts: FIRE_CLOTH,
    materialKeys: FIRE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
