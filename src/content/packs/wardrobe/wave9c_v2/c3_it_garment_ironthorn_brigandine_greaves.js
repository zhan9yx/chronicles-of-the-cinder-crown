/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_it_garment_ironthorn_brigandine_greaves.js
 * Wave-27B Hero Wearable v3: Ironthorn Brigandine Greaves.
 * Paired 2-component articulated L/R greaves with domed poleyn knee cups, lateral thorn wings,
 * overlapping riveted brigandine lames, and triple rear calf buckle straps.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const GREAVE_ID = 'c3_it_garment_ironthorn_brigandine_greaves';
const GREAVE_LABEL = 'Ironthorn Brigandine Greaves';
const RES_M = 0.01;
const L3_OFF = 0.035;
const G_MATS = Object.freeze(['forged_metal', 'iron', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GREAVE_ID,
  entryId: GREAVE_ID,
  label: GREAVE_LABEL,
  labelZh: '铁棘锁子胫甲',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'greaves',
  mountSlots: Object.freeze(['greaves']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: RES_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CALF_L', 'CALF_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['knee.L', 'knee.R', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/marches_ironthorn/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function greaveColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const plate = normalizeHexNumber(s.metal, 0x5c6672);
  const darkIron = normalizeHexNumber(s.secondary, 0x353b44);
  const brass = normalizeHexNumber(s.accent, 0xc99c4a);
  const strap = normalizeHexNumber(s.primary, 0x423026);
  return {
    primary: hexNumberToString(plate),
    secondary: hexNumberToString(darkIron),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(plate),
    v: {
      plate,
      plateHi: scaleLinearHex(plate, 1.24),
      plateLo: scaleLinearHex(plate, 0.78),
      darkIron,
      darkIronLo: scaleLinearHex(darkIron, 0.74),
      brass,
      brassHi: scaleLinearHex(brass, 1.18),
      strap,
      strapLo: scaleLinearHex(strap, 0.78),
    },
  };
}

function plateTone(base, x, y, z) {
  const bucket = (((x >> 1) * 19) + ((y >> 1) * 31) + ((z >> 1) * 13)) % 5;
  if (bucket === 0) return scaleLinearHex(base, 1.10);
  if (bucket === 4) return scaleLinearHex(base, 0.86);
  return base;
}

const LAME_BANDS = [
  { y0: 15, y1: 20, rxPad: 2.6, rzPad: 2.6, lame: true },
  { y0: 21, y1: 27, rxPad: 3.0, rzPad: 3.0, lame: true },
  { y0: 28, y1: 34, rxPad: 3.6, rzPad: 3.8, lame: true },
  { y0: 35, y1: 40, rxPad: 3.2, rzPad: 3.4, lame: true },
  { y0: 41, y1: 47, rxPad: 3.3, rzPad: 3.7, knee: true },
];

function shinSlice(side, y) {
  const t = Math.max(0, Math.min(1, (y - 12) / 32));
  const cx = side < 0 ? -12.1 + t * 0.6 : 11.1 - t * 0.6;
  const cz = -3.8 + t * 4.8;
  const rx = 3.5 + t * 1.4;
  const rz = 3.8 + t * 1.3;
  return { cx, cz, rx, rz };
}

function buildGreaveWearable(options = {}) {
  const pal = greaveColors(options);
  const v = pal.v;
  const leftVoxels = [];
  const rightVoxels = [];
  const seen = new Set();

  function put(arr, x, y, z, colHex, mat, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix},${iy},${iz}`;
    if (seen.has(key)) return;
    seen.add(key);
    arr.push({
      x: ix,
      y: iy,
      z: iz,
      color: colHex >>> 0,
      material: mat,
      bone,
      region,
    });
  }

  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'shin.L' : 'shin.R';
    const region = side < 0 ? 'shin_left' : 'shin_right';
    const bucket = side < 0 ? leftVoxels : rightVoxels;

    for (const band of LAME_BANDS) {
      for (let y = band.y0; y <= band.y1; y += 1) {
        const s = shinSlice(side, y);
        const rxIn = s.rx + band.rxPad - 0.5;
        const rzIn = s.rz + band.rzPad - 0.5;
        const rxOut = rxIn + 1.8;
        const rzOut = rzIn + 1.8;

        for (let z = Math.floor(s.cz - rzOut - 2); z <= Math.ceil(s.cz + rzOut + 3); z += 1) {
          for (let x = Math.floor(s.cx - rxOut - 2); x <= Math.ceil(s.cx + rxOut + 2); x += 1) {
            const dx = x - s.cx;
            const dz = z - s.cz;
            const isFront = dz >= -1.2;
            const isStrapRow = (y === 18 || y === 19 || y === 29 || y === 30 || y === 38 || y === 39);

            if (!isFront && !isStrapRow) continue;

            // Slight extra knee dome bulge on front
            const dome = band.knee && dz > 0 ? Math.sin(((y - 41) / 6) * Math.PI) * 1.1 : 0;
            const rEffZOut = rzOut + dome;
            const rEffZIn = rzIn + dome * 0.6;
            const dOut = Math.abs(dx / rxOut) ** 4 + Math.abs(dz / rEffZOut) ** 4;
            const dIn = Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rEffZIn) ** 4;
            if (dOut > 1.0 || dIn < 1.0) continue;

            // Keep crisp gap between left and right greaves
            if (side < 0 && x >= -1) continue;
            if (side > 0 && x <= 0) continue;

            if (!isFront && isStrapRow) {
              const isBuckle = side * dx > rxOut * 0.55 && Math.abs(dz + 2.0) <= 1.2;
              put(bucket, x, y, z, isBuckle ? plateTone(v.brass, x, y, z) : plateTone(v.strap, x, y, z), isBuckle ? 'brass' : 'fabric', bone, region);
              continue;
            }

            const isEdge = y === band.y0 || y === band.y1;
            const isCenterFlute = Math.abs(dx) <= 1.1 && dz > 0;
            const isRivet = (y === band.y1 - 1) && (Math.abs(Math.round(dx)) === 3 || Math.abs(Math.round(dx)) === 5) && dz > 1;
            let col = plateTone(v.plate, x, y, z);
            let mat = 'forged_metal';

            if (isRivet) {
              col = v.brassHi;
              mat = 'brass';
            } else if (isCenterFlute) {
              col = band.knee ? plateTone(v.plateHi, x, y, z) : plateTone(v.plateHi, x, y, z);
              mat = 'forged_metal';
            } else if (isEdge) {
              col = plateTone(v.darkIron, x, y, z);
              mat = 'iron';
            } else if (band.knee && (y === 44 && dz > 2.5)) {
              col = v.brass;
              mat = 'brass';
            } else if (Math.abs(dx) > rxOut * 0.72) {
              col = plateTone(v.darkIron, x, y, z);
              mat = 'iron';
            }
            put(bucket, x, y, z, col, mat, bone, region);
          }
        }
      }
    }

    // Ironthorn pointed lateral wing fin on outer edge of knee poleyn (y = 40..47)
    const ks = shinSlice(side, 43);
    for (let y = 40; y <= 47; y += 1) {
      const wingLen = (y >= 42 && y <= 45) ? 3 : 2;
      const baseX = Math.round(ks.cx + side * (ks.rx + 2.8));
      const baseZ = Math.round(ks.cz);
      for (let w = 0; w < wingLen; w += 1) {
        const wx = baseX + side * w;
        const wz = baseZ - (w > 1 ? 1 : 0);
        const col = w === wingLen - 1 ? v.brass : (y === 40 || y === 47 ? v.darkIronLo : v.plateHi);
        const mat = w === wingLen - 1 ? 'brass' : 'iron';
        put(bucket, wx, y, wz, col, mat, bone, region);
        put(bucket, wx, y, wz + 1, col, mat, bone, region);
      }
    }
  }

  return {
    wearable: {
      id: GREAVE_ID,
      name: GREAVE_LABEL,
      voxelSizeMeters: RES_M,
      hostSlot: 'lower_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'greaves',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: [
        { bone: 'shin.L', voxels: leftVoxels },
        { bone: 'shin.R', voxels: rightVoxels },
      ],
    },
    pal,
  };
}

function packGrid(wearable, lodLevel) {
  const flat = [];
  for (const part of wearable.wearableParts) {
    for (const vox of part.voxels) flat.push(vox);
  }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const vox of flat) {
    if (vox.x < x0) x0 = vox.x;
    if (vox.x > x1) x1 = vox.x;
    if (vox.y < y0) y0 = vox.y;
    if (vox.y > y1) y1 = vox.y;
    if (vox.z < z0) z0 = vox.z;
    if (vox.z > z1) z1 = vox.z;
  }
  const g = new VoxelCraftGrid(x1 - x0 + 5, y1 - y0 + 5, z1 - z0 + 5, {
    voxelSizeMeters: RES_M,
    materialKeys: G_MATS,
  });
  const mMap = { forged_metal: 1, iron: 2, brass: 3, fabric: 4 };
  for (const vox of flat) {
    if (lodLevel >= 1 && (vox.y & 1)) continue;
    g.set(vox.x - x0 + 2, vox.y - y0 + 2, vox.z - z0 + 2, vox.color >>> 0, mMap[vox.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = buildGreaveWearable(opts);
  if (opts.mode === 'wearable') return wearable;

  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const g = packGrid(wearable, lod);
  const handle = buildCraftAssetHandle(GREAVE_ID, g, {
    lodLevel: lod,
    id: GREAVE_ID,
    entryId: GREAVE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['greaves'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES_M },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: G_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
