/**
 * @file src/content/packs/wardrobe/wave15a_v2/c8_end_gear_abyssjaw_lanternwhale.js
 * Wave-27A Hero V3 Cape Backpiece (cape, L4 + clothPanel): Abyssjaw Lanternwhale Mantle.
 * Deep-sea leviathan manta-wing drape (cloth: true, chest/BACK, strictly z<=-14) tapering into
 * a forked whale fluke, pale ashlar dorsal keel, glowing cyan photophore dots, rigid jaw-tooth
 * shoulder yoke (y>=133), and an asymmetric overhanging angler-whale lantern stalk.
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

const WHALE_ID = 'c8_end_gear_abyssjaw_lanternwhale';
const WHALE_NAME = 'Abyssjaw Lanternwhale Mantle';
const UNIT_M = 0.01;
const MAT_KEYS = Object.freeze(['scale', 'emissive_rune', 'ashlar', 'fabric']);
const MAT_NUM = Object.freeze({ scale: 1, emissive_rune: 2, ashlar: 3, fabric: 4 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WHALE_ID,
  entryId: WHALE_ID,
  label: WHALE_NAME,
  labelZh: '渊颌灯鲸海兽披氅',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_collar', 'front_open', 'fluke_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([
    Object.freeze({
      id: 'abyssjaw_fluke_mantle',
      socketId: 'cape.root',
      anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
      pinnedEdge: 'top',
      minClearanceM: 0.025,
      materialId: 'fabric',
    }),
  ]),
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveAbyssTones(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const deep = normalizeHexNumber(dp.primary, 0x15253a);
  const belly = normalizeHexNumber(dp.secondary, 0x2d4e6b);
  const lure = normalizeHexNumber(dp.accent, 0x3cf0e0);
  const ivory = normalizeHexNumber(dp.metal, 0xe0d8c2);
  return {
    dye: {
      primary: hexNumberToString(deep),
      secondary: hexNumberToString(belly),
      accent: hexNumberToString(lure),
      metal: hexNumberToString(ivory),
      fabric: hexNumberToString(scaleLinearHex(belly, 0.85)),
    },
    t: {
      deep,
      deepHi: scaleLinearHex(deep, 1.50),
      deepDark: scaleLinearHex(deep, 0.65),
      belly,
      bellyShade: scaleLinearHex(belly, 0.78),
      lure,
      lureCore: 0xc2fff8,
      lureHalo: 0x25a8b0,
      ivory,
      ivoryShade: scaleLinearHex(ivory, 0.78),
      slateEdge: 0x3e6282,
      midnight: 0x0f1a28,
    },
  };
}

function sculptLanternWhale(opts = {}) {
  const { dye, t } = resolveAbyssTones(opts);
  const cells = new Map();

  const stamp = (x, y, z, color, material, bone, region, isCloth) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (cells.has(key)) return;
    const obj = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (isCloth) obj.cloth = true;
    cells.set(key, obj);
  };

  // 1. Over-the-shoulder rigid jaw-tooth yoke (chest)
  for (let x = -17; x <= 16; x += 1) {
    // Rear upper yoke bar
    for (let y = 140; y <= 146; y += 1) {
      if (y === 146 && Math.abs(x) > 13) continue;
      const tooth = y === 145 && ((Math.round(x) & 3) === 0);
      stamp(x, y, -12, tooth ? t.ivory : t.deep, tooth ? 'ashlar' : 'scale', 'chest', 'BACK', false);
      stamp(x, y, -13, y === 144 ? t.ivoryShade : t.bellyShade, y === 144 ? 'ashlar' : 'fabric', 'chest', 'BACK', false);
    }
    // Front collarbone strap & whale-tooth clasp (strictly between arms)
    if (x >= -14 && x <= 13) {
      const zFront = Math.abs(x) <= 7 ? 10 : (Math.abs(x) <= 11 ? 9 : 8);
      for (let y = 138; y <= 141; y += 1) {
        if (Math.abs(x) > 11 && y < 140) continue;
        const isClasp = Math.abs(x) <= 3 && y >= 138 && y <= 140;
        const isGlow = Math.abs(x) <= 1 && y === 139;
        const col = isGlow ? t.lureCore : (isClasp ? t.ivory : (y === 141 ? t.ivoryShade : t.deep));
        const mat = isGlow ? 'emissive_rune' : ((isClasp || y === 141) ? 'ashlar' : 'scale');
        stamp(x, y, zFront, col, mat, 'chest', 'CHEST', false);
        if (isClasp) stamp(x, y, zFront + 1, isGlow ? t.lure : t.ivoryShade, isGlow ? 'emissive_rune' : 'ashlar', 'chest', 'CHEST', false);
      }
    }
  }
  // Curved shoulder straps connecting front collarbone bar over clavicle to rear yoke
  for (const side of [-1, 1]) {
    const xBase = side < 0 ? -13 : 12;
    for (let z = -12; z <= 8; z += 1) {
      const py = z > 5 ? 142 : (z > -6 ? 146 : 145);
      for (let w = 0; w < 3; w += 1) {
        const px = xBase + side * w;
        const isEdge = w === 2;
        stamp(px, py, z, isEdge ? t.ivoryShade : t.deep, isEdge ? 'ashlar' : 'scale', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
        stamp(px, py + 1, z, isEdge ? t.ivory : t.belly, isEdge ? 'ashlar' : 'fabric', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      }
    }
    for (let i = 0; i <= 4; i += 1) {
      const px = xBase + side * 0.5;
      stamp(px, 141 + i, 8 - i, t.ivoryShade, 'ashlar', 'chest', 'CHEST', false);
      stamp(px + side, 141 + i, 8 - i, t.deepHi, 'scale', 'chest', 'CHEST', false);
    }
  }

  // 2. Shoulder saddles sitting cleanly above shoulder.L/R (y=145..146), bonded to chest straps
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let k = 0; k <= 5; k += 1) {
      const px = side < 0 ? -15 - k : 14 + k;
      for (let z = -11; z <= 4; z += 1) {
        const rim = k === 5 || z === 4 || z === -11;
        stamp(px, 146, z, rim ? t.ivoryShade : t.deepHi, rim ? 'ashlar' : 'scale', bone, region, false);
        stamp(px, 145, z, t.belly, 'fabric', bone, region, false);
      }
    }
  }

  // 3. Asymmetric overhanging angler-whale bioluminescent lantern stalk (right shoulder yoke, y >= 143)
  const stalkSteps = 22;
  for (let i = 0; i <= stalkSteps; i += 1) {
    const u = i / stalkSteps;
    const sx = 17 + Math.sin(u * Math.PI * 0.85) * 8.5;
    const sy = 144 + Math.sin(u * Math.PI * 0.90) * 14.5 + u * 2.5;
    const sz = -6 + u * 13.0;
    const isBulb = u >= 0.80;
    const r = isBulb ? 2.7 : 1.15;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dy = -ri; dy <= ri; dy += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist > r) continue;
          const col = isBulb
            ? (dist < 1.5 ? t.lureCore : (dist < 2.2 ? t.lure : t.lureHalo))
            : (i % 3 === 0 ? t.ivoryShade : t.ivory);
          const mat = isBulb ? 'emissive_rune' : 'ashlar';
          stamp(sx + dx, sy + dy, sz + dz, col, mat, 'shoulder.R', 'UPPER_ARM_R', false);
        }
      }
    }
  }

  // 4. Solid back bridge joining yoke (y=139..142) to top of manta drape (z=-14..-12)
  for (let x = -18; x <= 17; x += 1) {
    for (let y = 139; y <= 142; y += 1) {
      for (let z = -15; z <= -12; z += 1) {
        const keel = Math.abs(x) <= 2;
        stamp(x, y, z, keel ? t.ivory : t.deepDark, keel ? 'ashlar' : 'scale', 'chest', 'BACK', false);
      }
    }
  }

  // 5. Wide manta-wing leviathan cape tapering into notched whale fluke (cloth: true, chest / BACK, strictly z<=-14)
  for (let y = 84; y <= 140; y += 1) {
    const f = (140 - y) / 56;
    const spread = 16.0 + Math.sin(f * Math.PI * 0.92) * 14.5;
    const notch = Math.max(0, 12 - Math.abs(spread * 0.0));
    const backArc = 14.2 + Math.sin(f * Math.PI * 0.72) * 5.2;

    for (let x = -Math.ceil(spread); x <= Math.ceil(spread); x += 1) {
      // Deep forked whale-fluke cutout at lower center
      const centerCut = Math.max(0, 13 - Math.abs(x) * 0.95);
      if (y < 84 + centerCut && notch > 0) continue;

      const u = x / Math.max(1, spread);
      const dorsalKeel = Math.abs(x) <= 2 ? -2.2 * Math.sin(f * Math.PI) : 0;
      const pzOuter = Math.min(-14, Math.round(-backArc + u * u * 4.5 + dorsalKeel));
      const isKeel = Math.abs(x) <= 1 && (y % 5 < 3);
      const isPhotophore = (Math.abs(Math.abs(x) - 9) <= 1 || Math.abs(Math.abs(x) - 18) <= 1 || Math.abs(Math.abs(x) - 25) <= 1) && (y % 9 === 0 || y % 9 === 1);
      const isRim = y <= 87 + centerCut || Math.abs(u) > 0.91;

      for (let d = 0; d < 2; d += 1) {
        const pz = pzOuter - d;
        let col = d === 0 ? t.belly : t.deep;
        let mat = d === 0 ? 'fabric' : 'scale';
        if (isPhotophore && d === 1) {
          col = (y % 9 === 0) ? t.lureCore : t.lure;
          mat = 'emissive_rune';
        } else if (isKeel && d === 1) {
          col = t.ivory;
          mat = 'ashlar';
        } else if (isRim) {
          col = d === 1 ? t.slateEdge : t.deepHi;
          mat = 'scale';
        } else if (d === 1 && ((Math.abs(x) + y) % 11 === 0)) {
          col = t.midnight;
        }
        stamp(x, y, pz, col, mat, 'chest', 'BACK', true);
      }
    }
  }

  const grouped = new Map();
  for (const v of cells.values()) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  const wearableParts = ['chest', 'shoulder.L', 'shoulder.R']
    .filter((b) => grouped.has(b))
    .map((b) => ({ bone: b, voxels: grouped.get(b) }));

  return {
    dye,
    wearable: {
      id: WHALE_ID,
      name: WHALE_NAME,
      voxelSizeMeters: UNIT_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    },
  };
}

function rasterizeGrid(wearable, lodLevel) {
  const dec = lodLevel >= 1 ? 2 : 1;
  let x0 = Infinity; let y0 = Infinity; let z0 = Infinity;
  let x1 = -Infinity; let y1 = -Infinity; let z1 = -Infinity;
  const flat = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      flat.push(v);
      if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x;
      if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
      if (v.z < z0) z0 = v.z; if (v.z > z1) z1 = v.z;
    }
  }
  const grid = new VoxelCraftGrid(
    Math.max(8, Math.ceil((x1 - x0 + 5) / dec)),
    Math.max(8, Math.ceil((y1 - y0 + 5) / dec)),
    Math.max(8, Math.ceil((z1 - z0 + 5) / dec)),
    { voxelSizeMeters: UNIT_M * dec, materialKeys: MAT_KEYS }
  );
  for (const v of flat) {
    const gx = Math.floor((v.x - x0 + 2) / dec);
    const gy = Math.floor((v.y - y0 + 2) / dec);
    const gz = Math.floor((v.z - z0 + 2) / dec);
    if (grid.inBounds(gx, gy, gz)) grid.set(gx, gy, gz, v.color, MAT_NUM[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { dye, wearable } = sculptLanternWhale(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const grid = rasterizeGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(WHALE_ID, grid, {
    lodLevel,
    id: WHALE_ID,
    entryId: WHALE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'scale',
    clothParts: ASSET_ENTRY.clothParts,
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: dye,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
