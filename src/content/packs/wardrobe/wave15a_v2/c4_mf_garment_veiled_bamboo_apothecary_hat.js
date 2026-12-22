/**
 * @file src/content/packs/wardrobe/wave15a_v2/c4_mf_garment_veiled_bamboo_apothecary_hat.js
 * Wave-15A V2 Handcrafted Headwear (G-OPT1, L3): Veiled Bamboo Apothecary Hat.
 * Wide woven bamboo conical hat with hollow head cavity, radial bamboo support struts, lacquered rim,
 * jade vial charm, and sculpted rear mist veil.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HAT_ID = 'c4_mf_garment_veiled_bamboo_apothecary_hat';
const STEP_M = 0.01;
const OFFSET = 0.036;
const BAMBOO_MATS = Object.freeze(['timber', 'silk', 'brass', 'glaze']);
const SAFE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HAT_ID,
  entryId: HAT_ID,
  label: 'Veiled Bamboo Apothecary Hat',
  labelZh: '垂纱竹编药师斗笠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET,
  clearanceM: OFFSET,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'timber',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_MASK,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/mistfen_spore_alchemists_market/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function apothecaryColors(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const bamboo = normalizeHexNumber(d.primary, 0xb89758);
  const veil = normalizeHexNumber(d.secondary, 0xd8e2dc);
  const jade = normalizeHexNumber(d.accent, 0x3b8c6e);
  const bronze = normalizeHexNumber(d.metal, 0xa87c3a);
  const lacquer = normalizeHexNumber(d.leather, 0x3f2a1d);
  return {
    primary: hexNumberToString(bamboo),
    secondary: hexNumberToString(veil),
    accent: hexNumberToString(jade),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(lacquer),
    raw: { bamboo, bambooDk: scaleLinearHex(bamboo, 0.72), veil, jade, bronze, lacquer },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = apothecaryColors(o);

  const g = new VoxelCraftGrid(48, 34, 48, { voxelSizeMeters: STEP_M, materialKeys: BAMBOO_MATS });
  const cBam = makeScaledPaint('timber', pal.raw.bamboo, STEP_M, { blendBase: 0.42 });
  const cBamDk = makeScaledPaint('timber', pal.raw.bambooDk, STEP_M, { blendBase: 0.45 });
  const cVeil = makeScaledPaint('silk', pal.raw.veil, STEP_M, { blendBase: 0.36 });
  const cJade = makeScaledPaint('glaze', pal.raw.jade, STEP_M, { blendBase: 0.28 });
  const cBrz = makeScaledPaint('metal', pal.raw.bronze, STEP_M, { blendBase: 0.24 });
  const cLac = makeScaledPaint('timber', pal.raw.lacquer, STEP_M, { blendBase: 0.46 });

  const ox = 24;
  const oz = 24;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 46 && iy >= 2 && iy < 32 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // Hollow inner bamboo skull-ring (y=12..23) rising cleanly to meet the conical canopy
  for (let y = 12; y <= 23; y += 1) {
    const rx = 11.4 - (y - 12) * 0.16;
    const rz = 12.2 - (y - 12) * 0.16;
    for (let z = oz - 14; z <= oz + 14; z += 1) {
      for (let x = ox - 14; x <= ox + 14; x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        const qOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qIn = (dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2;
        if (qOut <= 1.0 && qIn >= 1.0) {
          put(x, y, z, y <= 14 ? cLac(x, y, z) : cBamDk(x, y, z), 1);
        }
      }
    }
  }

  // Wide conical woven bamboo canopy (y=15..30, solid closed apex at y=27..30)
  for (let y = 15; y <= 30; y += 1) {
    const t = (y - 15) / 15;
    const rOut = 21.2 * Math.pow(1 - t, 0.88) + 1.2;
    const rIn = Math.max(0, rOut - (y >= 26 ? rOut + 1 : 2.8));
    for (let z = Math.floor(oz - rOut - 1); z <= Math.ceil(oz + rOut + 1); z += 1) {
      for (let x = Math.floor(ox - rOut - 1); x <= Math.ceil(ox + rOut + 1); x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        if (y < 23 && ((dx / 9.0) ** 2 + (dz / 9.6) ** 2) < 1.0) continue;
        const ang = Math.atan2(dz, dx);
        const rib = Math.abs(Math.sin(ang * 8)) < 0.12;
        const isRim = y <= 16 && r > rOut - 2.0;
        const isFinial = y >= 29;
        const col = isFinial ? cBrz(x, y, z) : isRim ? cLac(x, y, z) : (rib || y % 3 === 0 ? cBamDk(x, y, z) : cBam(x, y, z));
        put(x, y, z, col, isFinial ? 3 : 1);
      }
    }
  }

  // 8 radial bamboo underside struts bracing skull-ring directly into canopy (6-connected)
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2;
    let prevX = null;
    let prevY = null;
    let prevZ = null;
    for (let r = 10; r <= 18.5; r += 0.25) {
      const ix = Math.round(ox + Math.cos(ang) * r);
      const iz = Math.round(oz + Math.sin(ang) * r);
      const iy = Math.round(19 - (r - 10) * 0.45);
      if (prevX !== null) {
        if (ix !== prevX && iz !== prevZ) {
          put(ix, prevY, prevZ, cBamDk(ix, prevY, prevZ), 1);
          put(ix, prevY + 1, prevZ, cBamDk(ix, prevY + 1, prevZ), 1);
        }
        if (iy !== prevY && (ix !== prevX || iz !== prevZ)) {
          put(ix, prevY, iz, cBamDk(ix, prevY, iz), 1);
          put(ix, prevY + 1, iz, cBamDk(ix, prevY + 1, iz), 1);
        }
      }
      put(ix, iy, iz, cBamDk(ix, iy, iz), 1);
      put(ix, iy + 1, iz, cBamDk(ix, iy + 1, iz), 1);
      prevX = ix;
      prevY = iy;
      prevZ = iz;
    }
  }

  // Sculpted mist-gauze rear & side apothecary veil draping smoothly underneath brim (y=4..15)
  for (let y = 4; y <= 15; y += 1) {
    const drop = (15 - y) / 11;
    const rVeil = 18.8 + drop * 1.1;
    const angSteps = Math.ceil((2 * Math.PI * rVeil) / 0.35);
    for (let i = 0; i < angSteps; i += 1) {
      const a = (i / angSteps) * Math.PI * 2;
      if (Math.sin(a) > 0.38) continue;
      const pleat = Math.sin(a * 10 + drop * 1.8) * 0.65;
      for (let th = 0; th < 2; th += 1) {
        const rr = rVeil + pleat - th * 0.9;
        const px = ox + Math.cos(a) * rr;
        const pz = oz + Math.sin(a) * rr;
        const isHem = y === 4 || y === 5;
        put(px, y, pz, isHem ? cJade(px, y, pz) : cVeil(px, y, pz), isHem ? 4 : 2);
      }
    }
  }

  // Jade spore-vial talisman fused to right-front brim edge (y=10..16)
  for (let dy = 0; dy <= 6; dy += 1) {
    const py = 10 + dy;
    const vx = ox + 12;
    const vz = oz + 14;
    put(vx, py, vz, dy >= 5 || dy === 0 ? cBrz(vx, py, vz) : cJade(vx, py, vz), dy >= 5 || dy === 0 ? 3 : 4);
    put(vx + 1, py, vz, dy >= 5 || dy === 0 ? cBrz(vx + 1, py, vz) : cJade(vx + 1, py, vz), dy >= 5 || dy === 0 ? 3 : 4);
  }

  const handle = buildCraftAssetHandle(HAT_ID, g, {
    lodLevel: lod,
    id: HAT_ID,
    entryId: HAT_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: OFFSET,
    clearanceM: OFFSET,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'timber',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: BAMBOO_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
