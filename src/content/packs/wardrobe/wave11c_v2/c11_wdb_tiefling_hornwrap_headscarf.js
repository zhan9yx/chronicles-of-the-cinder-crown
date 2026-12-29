/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_tiefling_hornwrap_headscarf.js
 * Wave-27C Hero Wearable v3 Headwear Hat (L2): Tiefling Hornwrap Headscarf.
 * Draped crimson-silk desert headscarf sculpted with bilateral horn cutouts,
 * twisted plum brow sash, hammered brass coin drops, and pleated rear tail.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SCARF_ID = 'c11_wdb_tiefling_hornwrap_headscarf';
const UNIT_M = 0.01;
const MAT_PAL = Object.freeze(['silk', 'fabric', 'brass']);
const MAT_CODE = Object.freeze({ silk: 1, fabric: 2, brass: 3 });
const SCARF_V7_META = Object.freeze({
  hairCoexistenceTier: 'HOOD_COWL',
  organCutouts: Object.freeze(['horns']),
  hornSlotCenterY: 174,
  hornSlotX: 6,
  yLiftOffsetV: -0.95,
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SCARF_ID,
  entryId: SCARF_ID,
  label: 'Tiefling Hornwrap Headscarf',
  labelZh: '提夫林绕角丝绸头巾',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: UNIT_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  hairCoexistence: 'hair.under_hat',
  v7Meta: SCARF_V7_META,
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wdb_tiefling_hornwrap_headscarf.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function modulateColor(hex, scale) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * scale)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * scale)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * scale)));
  return (r << 16) | (g << 8) | b;
}

function wrapHash(x, y, z) {
  return ((Math.imul(x + 97, 73856093) ^ Math.imul(y + 31, 19349663) ^ Math.imul(z + 53, 83492791)) >>> 0) % 256 / 256;
}

function sampleScarfPalette(opts) {
  const p = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(p.primary, 0x922234);
  const plum = normalizeHexNumber(p.secondary, 0x2b1927);
  const brass = normalizeHexNumber(p.metal, 0xe0b24a);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(plum),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    crimson,
    plum,
    brass,
  };
}

function isInHornPort(x, y, z, cx) {
  // Bilateral sculpted horn-exit apertures aligned with Option-3 horn roots & upward sweep (y=174..188, |dx|=4.2..9.5)
  const adx = Math.abs(x - cx);
  return y >= 174 && y <= 188 && adx >= 4.2 && adx <= 9.5 && z >= 2 && z <= 10;
}

function isHornPortBorder(x, y, z, cx) {
  const adx = Math.abs(x - cx);
  if (isInHornPort(x, y, z, cx)) return false;
  return y >= 173 && y <= 183 && adx >= 3.2 && adx <= 10.6 && z >= 1 && z <= 11;
}

function buildHeadscarfVoxels(pal) {
  const map = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const put = (x, y, z, color, material, bone = 'head', region = 'HEAD') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (iy >= 173 && iy <= 188 && iz >= -5 && iz <= 2 && ((ix >= -14 && ix <= -2) || (ix >= 1 && ix <= 13))) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  // 1. Hollow wrapped dome with turban fold relief & bilateral horn cutouts (y=172..188)
  for (let y = 172; y <= 188; y += 1) {
    const normY = (y - 172) / 16;
    const domeCurve = Math.sin(normY * Math.PI * 0.52);
    const rxOut = 13.4 - Math.pow(Math.max(0, normY - 0.52) * 2.08, 1.8) * 5.2 + (y <= 175 ? 0.6 : 0);
    const rzOut = 15.0 - Math.pow(Math.max(0, normY - 0.52) * 2.08, 1.8) * 5.8 + (y <= 175 ? 0.5 : 0);
    const isTopCap = y >= 184;
    const rxIn = isTopCap ? Math.max(0, rxOut - 2.6) : 11.7;
    const rzIn = isTopCap ? Math.max(0, rzOut - 2.6) : 13.5;

    for (let x = -16; x <= 15; x += 1) {
      for (let z = -18; z <= 16; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = (dx / Math.max(1.0, rxOut)) ** 2 + (dz / Math.max(1.0, rzOut)) ** 2;
        if (dOut > 1.0) continue;

        if (!isTopCap || y <= 185) {
          const dIn = (dx / Math.max(0.5, rxIn)) ** 2 + (dz / Math.max(0.5, rzIn)) ** 2;
          if (dIn < 1.0) continue;
        }
        if (isInHornPort(x, y, z, cx)) continue;

        const ang = Math.atan2(dz, dx);
        const twistFold = 0.90 + 0.14 * Math.sin(ang * 5 + y * 0.85 + domeCurve * 2.0);
        const h = wrapHash(x, y, z);

        if (y <= 174) {
          // Twisted dark-plum brow sash with woven diagonal stripes
          const isGoldThread = (Math.round(ang * 10 + y) % 4 === 0) && y === 173;
          put(
            x, y, z,
            isGoldThread ? modulateColor(pal.brass, 0.92 + h * 0.18) : modulateColor(pal.plum, twistFold * (0.90 + h * 0.22)),
            isGoldThread ? 'brass' : 'fabric',
          );
        } else if (isHornPortBorder(x, y, z, cx)) {
          // Raised 3D brass & silk eyelet collar rings wrapping bilateral horn-exit apertures
          const isBrassRing = (y === 173 || y === 182 || Math.abs(dx) <= 4.6 || Math.abs(dx) >= 9.4);
          put(x, y, z, isBrassRing ? modulateColor(pal.brass, 0.88 + h * 0.24) : modulateColor(pal.crimson, 1.06 + h * 0.14), isBrassRing ? 'brass' : 'silk');
          if (z >= 3 && (y === 173 || y === 182 || Math.abs(dx) <= 4.4)) {
            const outX = x + (dx < 0 ? -1 : 1);
            put(outX, y, z, modulateColor(pal.brass, 0.94 + h * 0.18), 'brass');
          }
        } else {
          // Draped crimson silk folds
          const stripeBand = y === 179 || y === 180;
          const col = stripeBand && Math.abs(Math.sin(ang * 8)) > 0.65
            ? modulateColor(pal.plum, 0.96 + h * 0.18)
            : modulateColor(pal.crimson, twistFold * (0.88 + h * 0.24));
          put(x, y, z, col, stripeBand ? 'fabric' : 'silk');
        }
      }
    }
  }

  // 2. Shimmering hanging brass coins along upper forehead brow (y=170..172)
  for (let x = -8; x <= 7; x += 3) {
    const dx = x - cx;
    const zSurf = Math.round(cz + 14.9 * Math.sqrt(Math.max(0.1, 1 - (dx / 13.8) ** 2)));
    const h = wrapHash(x, 171, zSurf);
    put(x, 172, zSurf, modulateColor(pal.brass, 0.94 + h * 0.16), 'brass');
    put(x, 171, zSurf, modulateColor(pal.brass, 0.98 + h * 0.16), 'brass');
    if (Math.abs(x + 0.5) < 3) {
      // Slightly longer center brow medallion
      put(x, 170, zSurf, modulateColor(pal.brass, 1.04), 'brass');
    }
  }

  // 3. Flowing pleated rear desert scarf tail welded cleanly to back rim (y=151..175)
  for (let y = 151; y <= 175; y += 1) {
    const drop = (175 - y) / 24;
    const sway = Math.sin(drop * Math.PI * 1.1) * 1.6;
    const halfWidth = Math.round(6.2 - drop * 1.4);
    const zOuter = Math.round(-15.1 - Math.sin(drop * Math.PI * 0.7) * 1.4);

    for (let ox = -halfWidth; ox <= halfWidth; ox += 1) {
      const px = Math.round(cx + sway + ox);
      const pleat = 0.88 + 0.14 * Math.cos(ox * 1.4);
      const h = wrapHash(px, y, zOuter);
      const isBottomHem = y <= 153;
      const isBorder = Math.abs(ox) === halfWidth;
      const bone = 'head';
      const region = 'HEAD';

      let col;
      let mat = 'silk';
      if (isBottomHem) {
        mat = y === 151 && (ox % 2 === 0) ? 'brass' : 'fabric';
        col = mat === 'brass'
          ? modulateColor(pal.brass, 0.92 + h * 0.18)
          : modulateColor(pal.plum, 0.92 + h * 0.18);
      } else if (isBorder) {
        mat = 'brass';
        col = modulateColor(pal.brass, 0.86 + h * 0.22);
      } else {
        col = modulateColor(pal.crimson, pleat * (0.88 + h * 0.22));
      }

      put(px, y, zOuter, col, mat, bone, region);
      // Add slight thickness / solid weld into rear rim clear of z=-13 occiput
      if (y === 175 || Math.abs(ox) <= 2) {
        if (zOuter + 1 <= -14 || y >= 175) {
          put(px, y, zOuter + 1, col, mat, bone, region);
        }
      }
    }
  }

  return Array.from(map.values());
}

function voxelsToCraftGrid(voxels, decimated) {
  let loX = Infinity, hiX = -Infinity;
  let loY = Infinity, hiY = -Infinity;
  let loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }

  const s = decimated ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((hiX - loX + 1) / s) + 2),
    Math.max(1, Math.ceil((hiY - loY + 1) / s) + 2),
    Math.max(1, Math.ceil((hiZ - loZ + 1) / s) + 2),
    { voxelSizeMeters: UNIT_M * s, materialKeys: MAT_PAL },
  );
  const seen = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - loX) / s) + 1;
    const gy = Math.floor((v.y - loY) / s) + 1;
    const gz = Math.floor((v.z - loZ) / s) + 1;
    const key = `${gx},${gy},${gz}`;
    if (decimated && seen.has(key)) continue;
    seen.add(key);
    g.set(gx, gy, gz, v.color, MAT_CODE[v.material] || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = sampleScarfPalette(o);
  const voxels = buildHeadscarfVoxels(pal);
  const headVox = [];
  const neckVox = [];
  for (const v of voxels) {
    if (v.bone === 'neck') neckVox.push(v);
    else headVox.push(v);
  }
  const parts = [{ bone: 'head', voxels: headVox }];
  if (neckVox.length > 0) parts.push({ bone: 'neck', voxels: neckVox });

  const wearable = {
    id: SCARF_ID,
    name: SCARF_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    v7Meta: SCARF_V7_META,
    wearableParts: parts,
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = voxelsToCraftGrid(voxels, lod >= 1);
  const dyePalette = {
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    metal: pal.metal,
  };
  const garmentMeta = { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M };
  const handle = buildCraftAssetHandle(SCARF_ID, grid, {
    lodLevel: lod,
    id: SCARF_ID,
    entryId: SCARF_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    materialId: 'silk',
    hairCoexistence: 'hair.under_hat',
    garmentMeta,
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PAL,
    dyePalette,
    garmentMeta,
    meta: garmentMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
