/**
 * @file src/content/packs/wardrobe/wave11c_v2/c6_mhg_arm_frosthorn_helm.js
 * Wave-11C V2 Handcrafted Headwear Hat (G-OPT1, L3): Frosthorn Great Helm.
 * Hollow forged glacier-steel helm flanked by sweeping curved ivory frost horns.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FHH_ID = 'c6_mhg_arm_frosthorn_helm';
const U = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['forged_metal', 'bone', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FHH_ID,
  entryId: FHH_ID,
  label: 'Frosthorn Great Helm',
  labelZh: '霜角重装钢盔',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_cavity', 'face_window']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sculptFrostHorns(g, cx, cz, cHorn) {
  for (const s of [-1, 1]) {
    for (let t = 0; t <= 16; t += 1) {
      const f = t / 16;
      const hx = cx + s * (11.5 + f * 9.5);
      const hy = 11 + Math.pow(f, 1.35) * 14.0;
      const hz = cz + Math.sin(f * Math.PI * 0.8) * 3.0;
      const r = Math.max(1.0, 2.8 * (1 - f * 0.72));
      for (let ox = -3; ox <= 3; ox += 1) {
        for (let oy = -3; oy <= 3; oy += 1) {
          for (let oz = -3; oz <= 3; oz += 1) {
            if (Math.hypot(ox, oy, oz) > r) continue;
            const px = Math.round(hx + ox);
            const py = Math.round(hy + oy);
            const pz = Math.round(hz + oz);
            if (px >= 1 && px < 45 && py >= 1 && py < 29 && pz >= 1 && pz < 35) g.set(px, py, pz, cHorn(px, py, pz), 2);
          }
        }
      }
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const steel = normalizeHexNumber(s.metal, 0x6f849c);
  const horn = normalizeHexNumber(s.secondary, 0xdfe8f0);
  const ice = normalizeHexNumber(s.accent, 0x7bdcf5);
  const pal = {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(horn),
    accent: hexNumberToString(ice),
    metal: hexNumberToString(steel),
    leather: hexNumberToString(0x2d323b),
  };
  const g = new VoxelCraftGrid(46, 30, 36, { voxelSizeMeters: U, materialKeys: MATS });
  const cSteel = makeScaledPaint('metal', steel, U, { blendBase: 0.24 });
  const cHorn = makeScaledPaint('glaze', horn, U, { blendBase: 0.28 });
  const cIce = makeScaledPaint('glaze', ice, U, { blendBase: 0.20 });
  const cx = 23;
  const cz = 18;

  for (let y = 3; y <= 20; y += 1) {
    const f = Math.max(0, (y - 12) / 8);
    const r = 13.0 - f * 4.5;
    for (let x = 8; x <= 38; x += 1) {
      for (let z = 3; z <= 33; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d > r || (y < 18 && d < r - 2.3)) continue;
        // Open front visor face window
        if (y <= 11 && dz > 5 && Math.abs(dx) <= 6.5) continue;
        const isRidge = Math.abs(dx) <= 1 && y >= 12;
        const isGem = y === 14 && dz > 8 && Math.abs(dx) <= 1;
        g.set(x, y, z, isGem ? cIce(x, y, z) : (isRidge ? cHorn(x, y, z) : cSteel(x, y, z)), isGem ? 3 : isRidge ? 2 : 1);
      }
    }
  }
  sculptFrostHorns(g, cx, cz, cHorn);

  const handle = buildCraftAssetHandle(FHH_ID, g, {
    lodLevel: lod, id: FHH_ID, entryId: FHH_ID, slot: 'headwear_hat', hostSlot: 'headwear_hat',
    mountSlots: ['hat'], layer: 3, shellOffsetMeters: OFF, clearanceM: OFF, optTier: 'G-OPT1',
    materialId: 'forged_metal', hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, hairCoexistence: 'hair.under_hat', garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
