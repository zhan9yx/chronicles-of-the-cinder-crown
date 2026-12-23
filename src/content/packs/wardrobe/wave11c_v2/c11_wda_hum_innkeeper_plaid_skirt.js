/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_hum_innkeeper_plaid_skirt.js
 * Wave-11C V2 Handcrafted Lower Outfit Split Skirt (G-OPT12, L2): Human Innkeeper Plaid Skirt.
 * Warm hearth-woven tartan A-line skirt with pleated front/back aprons and open lateral slits >= 45%.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const INN_ID = 'c11_wda_hum_innkeeper_plaid_skirt';
const U = 0.01;
const OFF = 0.022;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: INN_ID,
  entryId: INN_ID,
  label: 'Innkeeper Plaid Split Skirt',
  labelZh: '旅店女掌柜格纹开衩裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tavernDyes(opt) {
  const src = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const wool = normalizeHexNumber(src.primary, 0x8f342c);
  const cream = normalizeHexNumber(src.secondary, 0xdccbb0);
  const moss = normalizeHexNumber(src.accent, 0x3b593d);
  const brass = normalizeHexNumber(src.metal, 0xc9a04e);
  const belt = normalizeHexNumber(src.leather, 0x4b3322);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(cream),
    accent: hexNumberToString(moss),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(belt),
    c: { wool, cream, moss, brass, belt },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const pal = tavernDyes(opts);
  const grid = new VoxelCraftGrid(54, 56, 46, { voxelSizeMeters: U, materialKeys: MATS });
  const pWool = makeScaledPaint('silk', pal.c.wool, U, { blendBase: 0.42 });
  const pCream = makeScaledPaint('silk', pal.c.cream, U, { blendBase: 0.36 });
  const pMoss = makeScaledPaint('silk', pal.c.moss, U, { blendBase: 0.40 });
  const pBelt = makeScaledPaint('timber', pal.c.belt, U, { blendBase: 0.44 });
  const pBrass = makeScaledPaint('metal', pal.c.brass, U, { blendBase: 0.24 });

  const mx = 27;
  const mz = 23;
  for (let y = 3; y <= 52; y += 1) {
    const t = (52 - y) / 49;
    const pleat = Math.sin((y * 0.12) + 0.8) * 0.18;
    const rx = 14.6 + Math.pow(t, 0.92) * 9.8;
    const rz = 11.4 + Math.pow(t, 0.92) * 7.6;
    for (let z = 2; z <= 44; z += 1) {
      for (let x = 1; x <= 52; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        const w = 1 + 0.06 * Math.sin(dx * 0.85 + pleat);
        const outE = (dx / (rx * w)) ** 2 + (dz / rz) ** 2;
        const inE = (dx / Math.max(2, rx * w - 2.4)) ** 2 + (dz / Math.max(2, rz - 2.4)) ** 2;
        if (outE > 1.0 || inE < 1.0) continue;
        // Subtle tapered side walking vents so the skirt reads as a continuous wrapped garment
        if (y <= 15 && Math.abs(dx) > rx - 6.5) {
          const ventHalfZ = 3.6 * Math.sqrt(Math.max(0, (15 - y) / 12));
          if (Math.abs(dz) < ventHalfZ) continue;
        }
        // Wide front hearth apron panel accent
        const isBelt = y >= 46;
        const isApron = y >= 14 && y <= 45 && dz > 5 && Math.abs(dx) <= 8;
        const isBuckle = isBelt && dz > 8 && Math.abs(dx) <= 2.6;
        const plaid = ((Math.abs(dx) + 2) % 6 < 2) ? 'moss' : (y % 6 < 2 ? 'cream' : 'wool');
        const col = isBuckle ? pBrass(x, y, z) : (isBelt ? pBelt(x, y, z) : (isApron ? pCream(x, y, z) : (plaid === 'moss' ? pMoss(x, y, z) : (plaid === 'cream' ? pCream(x, y, z) : pWool(x, y, z)))));
        grid.set(x, y, z, col, isBuckle ? 3 : isBelt ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(INN_ID, grid, {
    lodLevel: lod,
    id: INN_ID,
    entryId: INN_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT12',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...handle, grid, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
