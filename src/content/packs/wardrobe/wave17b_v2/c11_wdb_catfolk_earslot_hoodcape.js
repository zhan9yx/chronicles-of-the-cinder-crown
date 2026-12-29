/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_catfolk_earslot_hoodcape.js
 * Wave-27C Hero Wearable v3 Headwear (L2): Catfolk Ear-Slotted Hooded Shortcape.
 * Contoured sea-teal cowl hood with twin unmistakably open carved feline ear cutouts
 * framed by fur-and-silk cuffs, flared shoulder shortcape, brass throat clasp, and swept tail tip.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const ITEM_ID = 'c11_wdb_catfolk_earslot_hoodcape';
const UNIT_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'silk', 'fur', 'brass']);
const HOOD_V7_META = Object.freeze({
  hairCoexistenceTier: 'HOOD_COWL',
  organCutouts: Object.freeze(['ears']),
  earSlotCenterY: 171,
  earSlotX: 8,
  yLiftOffsetV: -0.95,
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Catfolk Ear-Slotted Hooded Shortcape',
  labelZh: '猫裔开耳兜帽短披肩',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.023,
  clearanceM: 0.023,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_socket', 'face_opening', 'ear_slot.L', 'ear_slot.R']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  v7Meta: HOOD_V7_META,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixHoodTones(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const teal = normalizeHexNumber(d.primary, 0x2b5559);
  const trim = normalizeHexNumber(d.secondary, 0x62422e);
  const fur = normalizeHexNumber(d.accent, 0xd9cbb8);
  const brass = normalizeHexNumber(d.metal, 0xd4a44a);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(fur),
    metal: hexNumberToString(brass),
    teal,
    tealDk: scaleLinearHex(teal, 0.70),
    tealHi: scaleLinearHex(teal, 1.22),
    trim,
    trimHi: scaleLinearHex(trim, 1.24),
    fur,
    furDk: scaleLinearHex(fur, 0.80),
    brass,
  };
}

function modulateColor(hex, x, y, z) {
  const wave = Math.sin(x * 0.7 + y * 0.5 + z * 0.6) * 0.045;
  const grain = (((x * 31 ^ y * 17 ^ z * 13) & 7) - 3.5) * 0.011;
  const s = 1.0 + wave + grain;
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * s)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * s)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * s)));
  return (r << 16) | (g << 8) | b;
}

function isInsideEarAperture(dx, y, zAbs) {
  const ax = Math.abs(dx);
  // Twin symmetrical feline ear cutouts on upper crown + bilateral Option-3 side ear slots (y=169..174)
  if (y >= 179 && y <= 188) {
    const ex = (ax - 5.6) / 2.6;
    const ez = (zAbs - 0.5) / 3.4;
    if (ex * ex + ez * ez <= 1.0) return true;
  }
  if (y >= 169 && y <= 174 && ax >= 7.0 && zAbs >= -2.5 && zAbs <= 1.5) {
    return true;
  }
  return false;
}

function isOnEarCuffRing(dx, y, zAbs) {
  const ax = Math.abs(dx);
  if (isInsideEarAperture(dx, y, zAbs)) return false;
  if (y >= 178 && y <= 188) {
    const ex = (ax - 5.6) / 2.6;
    const ez = (zAbs - 0.5) / 3.4;
    const d2 = ex * ex + ez * ez;
    if (d2 > 1.0 && d2 <= 2.35) return true;
  }
  // Stitched reinforced brass/silk border framing the side ear slots (y=168..175)
  if (y >= 168 && y <= 175 && ax >= 7.0 && zAbs >= -4.0 && zAbs <= 3.0) {
    return true;
  }
  return false;
}

function constructCatfolkHood(opts) {
  const pal = mixHoodTones(opts);
  const store = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const setVox = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (iy >= 173 && iy <= 188 && iz >= -5 && iz <= 2 && ((ix >= -14 && ix <= -2) || (ix >= 1 && ix <= 13))) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  // Flared shoulder shortcape collar (y = 147..156) clearing neck and shoulders completely
  for (let y = 147; y <= 156; y += 1) {
    const k = (y - 147) / 9;
    const rx = 18.8 - k * 6.8;
    const rz = 14.8 - k * 4.4;
    const bone = 'head';
    const region = 'HEAD';

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        if (y >= 156 && dz > 3.5 && Math.abs(dx) < 5.8) continue;

        // Subtle front throat V-notch with brass toggle clasp bridge
        if (dz > 5.0 && Math.abs(dx) < 3.0 && y <= 151) continue;

        if (y <= 148) {
          setVox(x, y, z, modulateColor(pal.trim, x, y, z), 'silk', bone, region);
        } else {
          const base = dz < -3.0 ? pal.tealDk : pal.teal;
          setVox(x, y, z, modulateColor(base, x, y, z), 'fabric', bone, region);
        }
      }
    }
  }

  // Brass toggle clasp bar bridging the throat opening (y = 152..154)
  for (let dx = -4; dx <= 4; dx += 1) {
    const czBar = Math.round(cz + 11.2 - Math.abs(dx) * 0.25);
    setVox(cx + dx, 152, czBar, pal.brass, 'brass', 'head', 'HEAD');
    setVox(cx + dx, 153, czBar, pal.brass, 'brass', 'head', 'HEAD');
    if (Math.abs(dx) <= 1) {
      setVox(cx + dx, 154, czBar + 1, pal.brass, 'brass', 'head', 'HEAD');
    }
  }

  // Contoured hood dome (y = 157..188) with twin real carved cat-ear apertures
  for (let y = 157; y <= 188; y += 1) {
    const u = (y - 157) / 31;
    const domeScale = u < 0.48
      ? 1.0
      : Math.max(0.22, Math.cos(((u - 0.48) / 0.52) * Math.PI * 0.46));
    const backCurve = -Math.pow(u, 1.55) * 6.8;
    const rx = 13.6 * domeScale;
    const rz = 14.8 * (u < 0.48 ? 1.0 : Math.max(0.28, Math.cos(((u - 0.48) / 0.52) * Math.PI * 0.42)));
    const isApex = y >= 186;
    const headInRx = isApex ? 0 : Math.max(11.3, rx - 2.2);
    const headInRz = isApex ? 0 : Math.max(13.0, rz - 2.2);

    for (let z = Math.floor(cz + backCurve - rz - 1); z <= Math.ceil(cz + backCurve + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - (cz + backCurve);
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;

        if (!isApex) {
          if (y <= 183) {
            if (((x - cx) / headInRx) ** 2 + ((z - cz) / headInRz) ** 2 < 1.0) continue;
          } else {
            const innerR = Math.max(1.2, rx - 2.2);
            const innerZ = Math.max(1.2, rz - 2.2);
            if ((dx / innerR) ** 2 + (dz / innerZ) ** 2 < 1.0) continue;
          }
        }

        // Arched front face opening exposing catfolk face
        const browY = 177.0 - (Math.abs(dx) / 8.4) ** 2 * 3.0;
        if (dz > 4.2 && y <= browY && Math.abs(dx) < 8.2) continue;

        // Carve twin real through-cutouts for feline ears in upper crown
        const zFromHead = z - cz;
        if (isInsideEarAperture(dx, y, zFromHead)) continue;

        const onEarRim = isOnEarCuffRing(dx, y, zFromHead);
        const onFaceRim = dz > 3.6 && y <= browY + 1.5 && (Math.abs(dx) >= 7.0 || y >= browY - 1.0);
        const onRidge = Math.abs(dx) <= 0.7 && dz < -3.0 && y >= 166;

        if (onEarRim) {
          const isBrassStitch = y % 2 === 0 && (Math.round(Math.abs(dx) + zFromHead) % 2 === 0);
          const col = isBrassStitch ? pal.brass : modulateColor(y >= 184 ? pal.fur : pal.trimHi, x, y, z);
          const mat = isBrassStitch ? 'brass' : (y >= 184 ? 'fur' : 'silk');
          setVox(x, y, z, col, mat, 'head', 'HEAD');
          // Stepped 3D reinforced ear-slot flange protruding 1 voxel laterally on attached lower/front/rear borders
          if (y >= 168 && y <= 172 && Math.abs(dx) >= 11.5) {
            setVox(x + (dx < 0 ? -1 : 1), y, z, isBrassStitch ? pal.brass : modulateColor(pal.trimHi, x, y, z), isBrassStitch ? 'brass' : 'silk', 'head', 'HEAD');
          }
        } else if (onFaceRim) {
          setVox(x, y, z, modulateColor(pal.fur, x, y, z), 'fur', 'head', 'HEAD');
        } else if (onRidge) {
          setVox(x, y, z, modulateColor(pal.tealHi, x, y, z), 'fabric', 'head', 'HEAD');
        } else {
          const base = y >= 181 ? pal.tealHi : (dz < -4 ? pal.tealDk : pal.teal);
          setVox(x, y, z, modulateColor(base, x, y, z), 'fabric', 'head', 'HEAD');
        }
      }
    }
  }

  // Ear cuff rings omitted: the required ear-slot clearance cutout clips the inner/rear loop,
  // leaving detached floating fragments at z=3. Keep the clean hood edge around the open ear slots.

  // Sweeping pointed hood tail curving cleanly backward from apex with brass tassel
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const z = cz - 7.5 - t * 11.5;
    const y = 186.5 - Math.pow(t, 0.88) * 16.0;
    const r = Math.max(1.0, 3.6 * (1 - t * 0.72));
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
      for (let dy = -Math.ceil(r * 0.85); dy <= Math.ceil(r * 0.85); dy += 1) {
        if ((dx / r) ** 2 + (dy / (r * 0.85)) ** 2 > 1.0) continue;
        const tassel = i >= 12;
        const col = tassel ? pal.brass : modulateColor(dy > 0 ? pal.tealHi : pal.tealDk, cx + dx, y + dy, z);
        setVox(cx + dx, y + dy, z, col, tassel ? 'brass' : 'fabric', 'head', 'HEAD');
      }
    }
  }

  const byBone = new Map();
  for (const v of store.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    pal,
    all: [...store.values()],
    parts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function makeCraftGrid(voxels, lodLevel) {
  const idxMap = { fabric: 1, silk: 2, fur: 3, brass: 4 };
  let src = voxels;
  if (lodLevel >= 1) {
    const m = new Map();
    for (const v of voxels) {
      const bx = Math.floor(v.x / 2);
      const by = Math.floor(v.y / 2);
      const bz = Math.floor(v.z / 2);
      const key = `${bx},${by},${bz}`;
      if (!m.has(key)) m.set(key, { x: bx, y: by, z: bz, color: v.color, material: v.material });
    }
    src = [...m.values()];
  }

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of src) {
    minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z);
  }

  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 5),
    Math.max(4, maxY - minY + 5),
    Math.max(4, maxZ - minZ + 5),
    { voxelSizeMeters: lodLevel >= 1 ? UNIT_M * 2 : UNIT_M, materialKeys: MAT_LIST }
  );
  for (const v of src) {
    g.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, idxMap[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { pal, all, parts } = constructCatfolkHood(cfg);
  const wearable = {
    id: ITEM_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    v7Meta: HOOD_V7_META,
    wearableParts: parts,
  };
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod >= 1 ? 1 : 0;
  const grid = makeCraftGrid(all, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel: 0,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.023,
    clearanceM: 0.023,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
