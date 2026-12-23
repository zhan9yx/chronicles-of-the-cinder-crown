/**
 * @file src/content/packs/wardrobe/wave15a_v2/c4_mf_garment_veiled_bamboo_apothecary_hat.js
 * Wave-27C V3 Hero Wearable Headwear (L3): Veiled Bamboo Apothecary Hat.
 * Wide woven bamboo conical douli hat with radial underside struts, lacquered rim,
 * hanging jade spore-vial talisman, and pleated rear mist-silk veil.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DOULI_ID = 'c4_mf_garment_veiled_bamboo_apothecary_hat';
const STEP_M = 0.01;
const OFFSET_M = 0.036;
const DOULI_MATS = Object.freeze(['timber', 'silk', 'brass', 'glaze']);
const SAFE_Z = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DOULI_ID,
  entryId: DOULI_ID,
  label: 'Veiled Bamboo Apothecary Hat',
  labelZh: '垂纱竹编药师斗笠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'timber',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE_Z,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/mistfen_spore_alchemists_market/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveMistfenTones(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const bamboo = normalizeHexNumber(d.primary, 0xb89758);
  const veil = normalizeHexNumber(d.secondary, 0xd8e2dc);
  const jade = normalizeHexNumber(d.accent, 0x3b8c6e);
  const bronze = normalizeHexNumber(d.metal, 0xa87c3a);
  const lacquer = 0x3f2a1d;
  return {
    primary: hexNumberToString(bamboo),
    secondary: hexNumberToString(veil),
    accent: hexNumberToString(jade),
    metal: hexNumberToString(bronze),
    tones: {
      bamboo: [
        scaleLinearHex(bamboo, 0.72),
        scaleLinearHex(bamboo, 0.86),
        bamboo,
        scaleLinearHex(bamboo, 1.14),
      ],
      lacquer: [
        scaleLinearHex(lacquer, 0.82),
        lacquer,
        scaleLinearHex(lacquer, 1.22),
      ],
      veil: [
        scaleLinearHex(veil, 0.80),
        scaleLinearHex(veil, 0.91),
        veil,
        scaleLinearHex(veil, 1.07),
      ],
      jade: [
        scaleLinearHex(jade, 0.75),
        jade,
        scaleLinearHex(jade, 1.22),
      ],
      bronze: [
        scaleLinearHex(bronze, 0.78),
        bronze,
        scaleLinearHex(bronze, 1.16),
      ],
    },
  };
}

function weaveApothecaryHat(pal) {
  const table = new Map();
  const add = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (y <= 183 && ix >= -10 && ix <= 9 && iz >= -13 && iz <= 11) return;
    table.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: 'head', region: 'HEAD' });
  };
  const cx = -0.5;
  const cz = -1.0;
  const t = pal.tones;

  // Hollow woven bamboo skull-ring sitting securely above brow/ears (y=174..185)
  for (let y = 174; y <= 185; y += 1) {
    const rx = 11.4 - (y - 174) * 0.12;
    const rz = 12.8 - (y - 174) * 0.12;
    for (let z = -16; z <= 14; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qIn = (dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;
        const isBand = y <= 176;
        const col = isBand ? t.lacquer[Math.abs(x + z) % t.lacquer.length] : t.bamboo[Math.abs(y + x) % 2];
        add(x, y, z, col, 'timber');
      }
    }
  }

  // Broad conical woven bamboo canopy (y=177..194, solid closed apex at y=190..194)
  for (let y = 177; y <= 194; y += 1) {
    const hFrac = (y - 177) / 17;
    const rOut = 22.5 * Math.pow(1 - hFrac, 0.86) + 1.0;
    const rIn = y >= 189 ? 0 : Math.max(0, rOut - 2.8);
    const lim = Math.ceil(rOut) + 1;
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (y < 185 && ((dx / 10.2) ** 2 + (dz / 11.8) ** 2) < 1.0) continue;
        const angle = Math.atan2(dz, dx);
        const isRib = Math.abs(Math.sin(angle * 8)) < 0.13;
        const isOuterRim = y <= 178 && r > rOut - 2.1;
        const isApexCap = y >= 192;
        const isRingBand = y % 3 === 0;
        if (isApexCap) {
          add(px, y, pz, t.bronze[Math.abs(px + pz) % t.bronze.length], 'brass');
        } else if (isOuterRim) {
          add(px, y, pz, t.lacquer[Math.abs(px + pz) % t.lacquer.length], 'timber');
        } else if (isRib || isRingBand) {
          add(px, y, pz, t.bamboo[Math.abs(px + y) % 2], 'timber');
        } else {
          add(px, y, pz, t.bamboo[2 + (Math.abs(px + pz) % 2)], 'timber');
        }
      }
    }
  }

  // 8 radial bamboo support struts bracing skull-ring cleanly into outer canopy underside
  for (let spoke = 0; spoke < 8; spoke += 1) {
    const theta = (spoke / 8) * Math.PI * 2;
    for (let r = 10; r <= 19.5; r += 0.4) {
      const sx = cx + Math.cos(theta) * r;
      const sz = cz + Math.sin(theta) * r;
      const sy = 181 - (r - 10) * 0.34;
      add(sx, sy, sz, t.lacquer[1], 'timber');
      add(sx, sy + 1, sz, t.bamboo[0], 'timber');
    }
  }

  // Pleated translucent-toned mist-sage silk veil draping down back & sides (y=158..178)
  // Front (+Z) face window remains completely open so face/eyes are visible
  for (let y = 158; y <= 178; y += 1) {
    const drop = (178 - y) / 20;
    const baseR = 19.2 + drop * 1.6;
    const steps = Math.ceil((2 * Math.PI * baseR) / 0.4);
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      // Leave wide front opening where sin(ang) > 0.32 (+Z direction)
      if (Math.sin(ang) > 0.32) continue;
      const pleat = Math.sin(ang * 12 + drop * 1.6) * 0.7;
      for (let th = 0; th < 2; th += 1) {
        const rr = baseR + pleat - th * 0.8;
        const px = cx + Math.cos(ang) * rr;
        const pz = cz + Math.sin(ang) * rr;
        const isHem = y <= 159;
        const isTopBorder = y === 177;
        if (isHem) {
          add(px, y, pz, t.jade[Math.abs(i) % t.jade.length], 'glaze');
        } else if (isTopBorder) {
          add(px, y, pz, t.lacquer[0], 'timber');
        } else {
          const vi = pleat > 0.25 ? 3 : (pleat < -0.25 ? 0 : 2);
          add(px, y, pz, t.veil[vi], 'silk');
        }
      }
    }
  }

  // Hanging jade spore-vial talisman attached to front-right brim edge (x=13..15, z=11..13, y=169..177)
  for (let y = 169; y <= 177; y += 1) {
    const vx = 14;
    const vz = 12;
    const isCap = y >= 175 || y === 169;
    if (isCap) {
      add(vx, y, vz, t.bronze[y % t.bronze.length], 'brass');
      add(vx + 1, y, vz, t.bronze[(y + 1) % t.bronze.length], 'brass');
    } else {
      add(vx, y, vz, t.jade[y % t.jade.length], 'glaze');
      add(vx + 1, y, vz, t.jade[(y + 1) % t.jade.length], 'glaze');
      add(vx, y, vz + 1, t.jade[2], 'glaze');
    }
  }

  return [...table.values()];
}

function voxelsToCraftGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const s = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 1) / s) + 2),
    Math.max(4, Math.ceil((maxY - minY + 1) / s) + 2),
    Math.max(4, Math.ceil((maxZ - minZ + 1) / s) + 2),
    { voxelSizeMeters: STEP_M * s, materialKeys: DOULI_MATS },
  );
  for (const v of voxels) {
    const mi = DOULI_MATS.indexOf(v.material) + 1;
    g.set(
      Math.floor((v.x - minX) / s) + 1,
      Math.floor((v.y - minY) / s) + 1,
      Math.floor((v.z - minZ) / s) + 1,
      v.color,
      mi > 0 ? mi : 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveMistfenTones(o);
  const vox = weaveApothecaryHat(pal);
  const wearable = {
    id: DOULI_ID,
    name: DOULI_ID,
    voxelSizeMeters: STEP_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels: vox }],
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = voxelsToCraftGrid(vox, lodLevel);
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: STEP_M };
  const handle = buildCraftAssetHandle(DOULI_ID, grid, {
    lodLevel,
    id: DOULI_ID,
    entryId: DOULI_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'timber',
    garmentMeta: meta,
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: DOULI_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
