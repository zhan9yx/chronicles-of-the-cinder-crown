/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_woodsplitter_ironmane_mantle.js
 * Wave-27A V3 Hero Garment: Woodsplitter Ironmane Shoulder Mantle (cloak_backpiece / cape / L4).
 * Thick bristling charcoal-iron boar mane woven over a dark fabric backing,
 * spiked hem silhouette, iron shoulder clasps, and curved ivory boar tusks.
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

const MANTLE_ID = 'c11_mhg_woodsplitter_ironmane_mantle';
const UNIT = 0.01;
const MAT_SET = Object.freeze(['fur', 'fabric', 'glaze', 'iron']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MANTLE_ID,
  entryId: MANTLE_ID,
  label: 'Woodsplitter Ironmane Shoulder Mantle',
  labelZh: '裂木铁鬃披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixBoarSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const bristle = normalizeHexNumber(s.primary, 0x2f3136);
  const ash = normalizeHexNumber(s.secondary, 0x5c5f68);
  const hide = normalizeHexNumber(s.trim, 0x5a3b26);
  const tusk = normalizeHexNumber(s.accent, 0xe8dfc8);
  const iron = normalizeHexNumber(s.metal, 0x4b5058);
  return {
    primary: hexNumberToString(bristle),
    secondary: hexNumberToString(ash),
    accent: hexNumberToString(tusk),
    metal: hexNumberToString(iron),
    raw: {
      brisLo: scaleLinearHex(bristle, 0.78),
      brisMid: bristle,
      brisHi: scaleLinearHex(bristle, 1.24),
      ashLo: scaleLinearHex(ash, 0.86),
      ashHi: scaleLinearHex(ash, 1.14),
      hideLo: scaleLinearHex(hide, 0.72),
      hideMid: hide,
      hideHi: scaleLinearHex(hide, 1.14),
      tuskLo: scaleLinearHex(tusk, 0.82),
      tuskMid: tusk,
      tuskHi: scaleLinearHex(tusk, 1.06),
      ironLo: scaleLinearHex(iron, 0.74),
      ironMid: iron,
      ironHi: scaleLinearHex(iron, 1.26),
    },
  };
}

function createIronmaneForge(raw) {
  const placed = new Map();

  function jitter(x, y, z) {
    return ((Math.abs(x * 37 + y * 91 + z * 53) % 17) / 16);
  }

  function put(x, y, z, material, color, clothFlag) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const k = `${ix},${iy},${iz}`;
    if (placed.has(k)) return;
    const item = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region: 'BACK' };
    if (clothFlag) item.cloth = true;
    placed.set(k, item);
  }

  function combBristles() {
    // Compact heavy bristled boar-mane cape (y=96..142) with jagged spiked hem
    for (let y = 96; y <= 142; y += 1) {
      const f = (142 - y) / 46;
      const halfW = 19 + Math.sin(f * Math.PI * 0.85) * 8;
      const baseZ = -14 - f * 2.4;

      for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
        const xn = x / halfW;
        const spike = Math.abs(Math.sin(xn * Math.PI * 6.0)) * 6.5;
        if (y < 98 + spike) continue;

        const isRidge = Math.sin(xn * 22 + y * 0.35) > 0.2;
        const bow = xn * xn * -2.6;
        const zFace = Math.min(-14, Math.round(baseZ + bow));
        const thick = isRidge ? 3 : 2;

        for (let d = 0; d < thick; d += 1) {
          const pz = zFace - d;
          const j = jitter(x, y, pz);
          if (y >= 137) {
            const stud = x % 4 === 0 && d === thick - 1;
            put(x, y, pz, stud ? 'iron' : 'fabric', stud ? raw.ironHi : (j > 0.5 ? raw.hideHi : raw.hideMid), true);
          } else if (d === 0) {
            put(x, y, pz, 'fabric', j > 0.5 ? raw.hideMid : raw.hideLo, true);
          } else if (isRidge) {
            put(x, y, pz, 'fur', j > 0.45 ? raw.ashHi : raw.ashLo, true);
          } else {
            put(x, y, pz, 'fur', j > 0.6 ? raw.brisHi : j > 0.25 ? raw.brisMid : raw.brisLo, true);
          }
        }
      }
    }
  }

  function sweepArcYoke() {
    // Rear shoulder yoke bridge (y=139..145) linking chest back to top of mantle
    for (let y = 139; y <= 145; y += 1) {
      const span = y >= 144 ? 13 : 18;
      for (let x = -span; x <= span; x += 1) {
        const zMax = y >= 144 ? -11 : -12;
        for (let z = -14; z <= zMax; z += 1) {
          const j = jitter(x, y, z);
          const ironBand = y === 145 || (y === 141 && Math.abs(x) % 3 === 0);
          put(x, y, z, ironBand ? 'iron' : 'fabric', ironBand ? (j > 0.5 ? raw.ironHi : raw.ironMid) : (j > 0.5 ? raw.hideHi : raw.hideLo), false);
        }
      }
    }
    // High spiky boar-mane hackle crest behind the collar (stays behind z=-10)
    for (let x = -13; x <= 13; x += 1) {
      const crestH = 146 + Math.round(Math.abs(Math.sin(x * 0.7)) * 4);
      for (let y = 146; y <= crestH; y += 1) {
        const pz = -12 - (y % 2);
        const j = jitter(x, y, pz);
        put(x, y, pz, 'fur', y === crestH ? raw.ashHi : (j > 0.5 ? raw.brisHi : raw.brisMid), false);
      }
    }
  }

  function helixTusks() {
    // Twin forged iron shoulder brackets + short curved ivory boar tusks
    for (const side of [-1, 1]) {
      // Bracket anchored onto rear outer yoke
      for (let y = 139; y <= 144; y += 1) {
        for (let dx = 14; dx <= 19; dx += 1) {
          for (let z = -15; z <= -11; z += 1) {
            if (y <= 143 && dx <= 17 && z >= -11) continue;
            put(side * dx, y, z, 'iron', (dx + y) % 2 === 0 ? raw.ironMid : raw.ironLo, false);
          }
        }
      }
      // Curved ivory tusk emerging laterally & sweeping upward (dense sampling for 0 floating voxels)
      for (let step = 0; step <= 28; step += 1) {
        const f = step / 28;
        const cx = side * (19 + f * 7);
        const cy = 141 + Math.pow(f, 1.2) * 9;
        const cz = -13 + f * 2;
        const rad = Math.max(0.85, 2.0 * (1 - f * 0.65));
        for (let oy = -2; oy <= 2; oy += 1) {
          for (let oz = -2; oz <= 2; oz += 1) {
            if (oy * oy + oz * oz <= rad * rad) {
              const isBase = step < 6;
              const j = jitter(cx, cy + oy, cz + oz);
              put(
                cx, cy + oy, cz + oz,
                isBase ? 'iron' : 'glaze',
                isBase ? raw.ironHi : (j > 0.45 ? raw.tuskHi : j > 0.15 ? raw.tuskMid : raw.tuskLo),
                false
              );
            }
          }
        }
      }
    }
  }

  return {
    execute() {
      combBristles();
      sweepArcYoke();
      helixTusks();
      return Array.from(placed.values());
    },
  };
}

function buildWearableData(opts) {
  const pal = mixBoarSwatches(opts);
  const forge = createIronmaneForge(pal.raw);
  return {
    id: MANTLE_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels: forge.execute() }],
  };
}

function toCraftGrid(wearable, lodLevel) {
  const vox = wearable.wearableParts[0].voxels;
  const stride = lodLevel >= 1 ? 2 : 1;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of vox) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.ceil((x1 - x0 + 1) / stride) + 2,
    Math.ceil((y1 - y0 + 1) / stride) + 2,
    Math.ceil((z1 - z0 + 1) / stride) + 2,
    { voxelSizeMeters: UNIT * stride, materialKeys: MAT_SET }
  );
  for (const v of vox) {
    const mid = MAT_SET.indexOf(v.material) + 1;
    g.set(
      Math.floor((v.x - x0) / stride) + 1,
      Math.floor((v.y - y0) / stride) + 1,
      Math.floor((v.z - z0) / stride) + 1,
      v.color,
      mid > 0 ? mid : 1
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  if (opts.mode === 'wearable') return buildWearableData(opts);

  const pal = mixBoarSwatches(opts);
  const wearable = buildWearableData(opts);
  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0);
  const grid = toCraftGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(MANTLE_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: MANTLE_ID,
    entryId: MANTLE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_SET,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
