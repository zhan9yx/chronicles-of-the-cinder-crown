/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_crown_whitebirch_silverleaf.js
 * Wave-27C Headwear v3 (hat, L2): Whitebirch Silverleaf Crown.
 * Airy open woodland royal circlet of braided pale birch twigs, hammered silver
 * leaf spires, and faceted seafoam glass dew-gems.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CROWN_ID = 'c9_sig_crown_whitebirch_silverleaf';
const SCALE_M = 0.01;
const MATS_CROWN = Object.freeze(['forged_metal', 'timber', 'glass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CROWN_ID,
  entryId: CROWN_ID,
  label: 'Whitebirch Silverleaf Crown',
  labelZh: '白桦银叶王冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  mountSlot: 'hat',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const clampByte = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
const rgbShift = (hex, dr, dg, db) =>
  (clampByte(((hex >> 16) & 255) + dr) << 16) |
  (clampByte(((hex >> 8) & 255) + dg) << 8) |
  clampByte((hex & 255) + db);

class CrownBuilder {
  constructor(silver, birch, dew) {
    this.silver = silver;
    this.birch = birch;
    this.dew = dew;
    this.cx = -0.5;
    this.cz = -1.0;
    this.cells = new Map();
  }

  plot(x, y, z, color, material) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: 'head', region: 'HEAD' });
  }

  ringPoint(angle, extraR = 0) {
    const rx = 12.2 + extraR;
    const rz = 14.2 + extraR;
    return [this.cx + Math.cos(angle) * rx, this.cz + Math.sin(angle) * rz];
  }

  addTwigBand() {
    const steps = 104;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const frontBias = Math.max(0, Math.sin(a));
      const baseY = 175 + Math.round(Math.sin(a * 4) * 0.7);
      const [px, pz] = this.ringPoint(a);
      const [ox, oz] = this.ringPoint(a, 0.85);
      const barkNotch = i % 11 === 0 || i % 17 === 0;
      const birchCol = barkNotch
        ? rgbShift(this.birch, -38, -36, -34)
        : rgbShift(this.birch, (i % 3) * 6 - 4, (i % 3) * 5 - 4, (i % 3) * 4 - 2);

      this.plot(px, baseY, pz, birchCol, 'timber');
      this.plot(px, baseY + 1, pz, rgbShift(this.silver, (i % 4) * 5 - 6, (i % 4) * 6 - 6, (i % 4) * 7 - 4), 'forged_metal');
      if (i % 2 === 0 || frontBias > 0.25) {
        const braidY = baseY + (Math.sin(a * 8) >= 0 ? 2 : 0);
        this.plot(ox, braidY, oz, i % 3 === 0 ? rgbShift(this.birch, 10, 8, 5) : rgbShift(this.silver, -12, -8, -4), i % 3 === 0 ? 'timber' : 'forged_metal');
      }
      // Subtle lower vine rim to anchor silhouette
      if (frontBias > 0.65 && Math.cos(a) > -0.35 && Math.cos(a) < 0.35) {
        this.plot(px, baseY - 1, pz, rgbShift(this.silver, 14, 16, 20), 'forged_metal');
      }
    }
  }

  addLeafSpire(angle, height, width, hasGem) {
    for (let h = 1; h <= height; h += 1) {
      const f = h / height;
      const flare = f * 1.4;
      const [sx, sz] = this.ringPoint(angle, flare);
      const half = Math.max(0, Math.round(width * Math.sin(f * Math.PI * 0.92)));
      const tx = -Math.sin(angle);
      const tz = Math.cos(angle);
      for (let w = -half; w <= half; w += 1) {
        const x = sx + tx * w;
        const z = sz + tz * w;
        const y = 176 + h;
        const ridge = w === 0 ? 18 : -10;
        const col = rgbShift(this.silver, ridge + Math.round(f * 16), ridge + Math.round(f * 18), ridge + Math.round(f * 24));
        this.plot(x, y, z, col, 'forged_metal');
      }
      if (hasGem && h >= Math.floor(height * 0.52) && h <= Math.floor(height * 0.72)) {
        const [gx, gz] = this.ringPoint(angle, flare + 0.95);
        this.plot(gx, 176 + h, gz, rgbShift(this.dew, h % 2 === 0 ? 12 : -14, h % 2 === 0 ? 16 : -10, 8), 'glass');
      }
    }
    if (hasGem) {
      const [tipX, tipZ] = this.ringPoint(angle, 1.55);
      this.plot(tipX, 176 + height + 1, tipZ, rgbShift(this.dew, 24, 20, 22), 'glass');
    }
  }

  addRearLeaflets() {
    for (const deg of [210, 245, 295, 330]) {
      const a = (deg * Math.PI) / 180;
      this.addLeafSpire(a, 5, 1, false);
    }
  }

  finalize() {
    this.addTwigBand();
    // Seven signature silverleaf spires sweeping around the brow (angle pi/2 = +Z front)
    this.addLeafSpire(Math.PI * 0.5, 14, 2, true);
    this.addLeafSpire(Math.PI * 0.5 - 0.38, 10, 1.5, true);
    this.addLeafSpire(Math.PI * 0.5 + 0.38, 10, 1.5, true);
    this.addLeafSpire(Math.PI * 0.5 - 0.78, 8, 1, false);
    this.addLeafSpire(Math.PI * 0.5 + 0.78, 8, 1, false);
    this.addLeafSpire(Math.PI * 0.5 - 1.22, 6, 1, false);
    this.addLeafSpire(Math.PI * 0.5 + 1.22, 6, 1, false);
    this.addRearLeaflets();
    return [...this.cells.values()];
  }
}

function makeCrownGrid(voxels, lodLevel) {
  const s = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < voxels.length; i += 1) {
    const v = voxels[i];
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const grid = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 3) / s),
    Math.ceil((maxY - minY + 3) / s),
    Math.ceil((maxZ - minZ + 3) / s),
    { voxelSizeMeters: SCALE_M * s, materialKeys: MATS_CROWN },
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX + 1) / s),
      Math.floor((v.y - minY + 1) / s),
      Math.floor((v.z - minZ + 1) / s),
      v.color,
      MATS_CROWN.indexOf(v.material) + 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const dye = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const silver = normalizeHexNumber(dye.primary, 0xcad6e6);
  const birch = normalizeHexNumber(dye.secondary, 0xe7dfd0);
  const dew = normalizeHexNumber(dye.accent, 0x8ef0dc);
  const palette = {
    primary: hexNumberToString(silver),
    secondary: hexNumberToString(birch),
    accent: hexNumberToString(dew),
  };

  const voxels = new CrownBuilder(silver, birch, dew).finalize();
  const wearable = {
    id: CROWN_ID,
    name: CROWN_ID,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lod = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = makeCrownGrid(voxels, lod);
  const handle = buildCraftAssetHandle(CROWN_ID, grid, {
    lodLevel: lod,
    id: CROWN_ID,
    entryId: CROWN_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS_CROWN,
    dyePalette: palette,
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
