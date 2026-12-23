/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_glowsilk_spiderweb_mantilla.js
 * Wave-27A Iconic Hero V3 Cloak Backpiece (cape, L4): Glowsilk Spiderweb Gossamer Mantilla.
 * Luminous cyan-teal woven silk mantilla anchored to dark plum-obsidian arachnid shoulder guards,
 * scalloped gothic web arcs, metallic radial ribs, and emissive dewdrop rune rings.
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

const MANTILLA_ID = 'c11_mhg_glowsilk_spiderweb_mantilla';
const STEP_M = 0.01;
const WEB_MATS = Object.freeze(['silk', 'scale', 'emissive_rune', 'iron', 'scale']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const WEB_PANEL = Object.freeze({
  pinnedEdge: 'top',
  minClearanceM: 0.025,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MANTILLA_ID,
  entryId: MANTILLA_ID,
  label: 'Glowsilk Spiderweb Gossamer Mantilla',
  labelZh: '毒丝蛛网纱帔',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  mountSlot: 'cape',
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'trim']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([Object.freeze({
    id: 'glowsilk_mantilla_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    pinnedEdge: 'top',
    minClearanceM: 0.025,
    materialId: 'silk',
  })]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const evalWebRib = (xn) => Math.abs(Math.sin(xn * Math.PI * 4.0)) < 0.14;
const evalGlowRing = (u) => Math.abs(Math.sin(u * Math.PI * 5.0)) < 0.15;
const evalScallop = (xn) => Math.abs(Math.sin(xn * Math.PI * 4.0)) * 6.0;

function pickWebPalette(input) {
  const src = input?.dyePalette && typeof input.dyePalette === 'object' ? input.dyePalette : {};
  const cyan = normalizeHexNumber(src.primary, 0x35b6ae);
  const carapace = normalizeHexNumber(src.secondary, 0x261a34);
  const glow = normalizeHexNumber(src.accent, 0x9bfaf0);
  const iron = normalizeHexNumber(src.metal, 0x9eb2c2);
  const violet = normalizeHexNumber(src.trim, 0x56396d);
  return {
    primary: hexNumberToString(cyan),
    secondary: hexNumberToString(carapace),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(iron),
    trim: hexNumberToString(violet),
    tints: {
      cyan,
      cyanDeep: scaleLinearHex(cyan, 0.56),
      cyanMid: scaleLinearHex(cyan, 0.82),
      cyanMist: scaleLinearHex(cyan, 1.24),
      carapace,
      carapaceHi: 0x3d2a52,
      carapaceDeep: 0x1a1126,
      glow,
      glowSoft: 0x6cdcd2,
      dew: 0xd0fff9,
      iron,
      ironBright: 0xc2d3e0,
      violet,
      violetHi: 0x6e4b8a,
    },
  };
}

function generateMantillaVoxels(input) {
  const pal = pickWebPalette(input);
  const t = pal.tints;
  const store = new Map();
  const put = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    const entry = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (cloth) entry.cloth = true;
    store.set(key, entry);
  };

  // Rigid rear neck collar arch at y=141..146 connecting both shoulder guards (strictly y >= 132)
  for (let i = 0; i <= 44; i += 1) {
    const theta = (i / 44) * Math.PI;
    const x = Math.round(-0.5 + Math.cos(theta) * 16.5);
    const z = Math.round(-10.5 - Math.sin(theta) * 3.8);
    if (z > -10 && Math.abs(x) < 13) continue;
    for (let y = 141; y <= 146; y += 1) {
      const col = y === 146 ? t.glow : (y === 141 ? t.violetHi : (i % 4 === 0 ? t.carapaceDeep : t.carapace));
      const mat = y === 146 ? 'emissive_rune' : 'scale';
      put(x, y, z, col, mat, 'chest', 'BACK', false);
    }
  }

  // Paired obsidian arachnid shoulder guards anchored strictly outside hero shoulders (y=139..146)
  for (const side of [-1, 1]) {
    const sBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const sReg = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 139; y <= 146; y += 1) {
      const xA = side < 0 ? -21 : 16;
      const xB = side < 0 ? -15 : 20;
      for (let x = xA; x <= xB; x += 1) {
        const z = -10 - (y <= 143 ? 4 : 3);
        const ridge = y === 145 || y === 142;
        put(x, y, z, ridge ? t.violet : (y === 139 ? t.carapaceDeep : t.carapace), 'scale', sBone, sReg, false);
        put(x, y, z + 1, ridge ? t.carapaceHi : t.carapace, 'scale', sBone, sReg, false);
      }
      // Bridge shoulder guard flush back to collar & drape top edge (z=-14)
      const bridgeX = side < 0 ? -16 : 15;
      for (let z = -14; z <= -11; z += 1) {
        put(bridgeX, y, z, y === 146 ? t.glow : t.carapace, y === 146 ? 'emissive_rune' : 'scale', sBone, sReg, false);
      }
    }
  }

  // Gossamer scalloped spiderweb drape (cloth: true, chest/BACK, strictly z <= -14)
  for (let y = 92; y <= 142; y += 1) {
    const u = (142 - y) / 50;
    const halfW = 16.5 + Math.sin(u * Math.PI * 0.85) * 10.5;
    const baseZ = -14.0 - Math.pow(u, 0.85) * 4.5;

    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const xn = dx / halfW;
      const cut = evalScallop(xn);
      if (y < 92 + cut) continue;

      const rib = evalWebRib(xn);
      const ring = evalGlowRing(u);
      const x = Math.round(-0.5 + dx);
      const z = Math.round(baseZ - Math.abs(xn) * 1.4);

      if (y <= 94 + cut && rib) {
        put(x, y, z, t.dew, 'scale', 'chest', 'BACK', true);
        put(x, y, z - 1, t.glow, 'emissive_rune', 'chest', 'BACK', true);
      } else if (rib) {
        put(x, y, z, y % 2 === 0 ? t.ironBright : t.iron, 'iron', 'chest', 'BACK', true);
        put(x, y, z - 1, t.iron, 'iron', 'chest', 'BACK', true);
      } else if (ring) {
        put(x, y, z, Math.abs(dx) % 2 === 0 ? t.glow : t.glowSoft, 'emissive_rune', 'chest', 'BACK', true);
      } else {
        const shade = u > 0.65 ? t.cyanDeep : (u > 0.35 ? t.cyanMid : ((dx + y) % 5 === 0 ? t.cyanMist : t.cyan));
        put(x, y, z, shade, 'silk', 'chest', 'BACK', true);
      }
    }
  }

  // Partition by bone
  const buckets = new Map();
  for (const v of store.values()) {
    let arr = buckets.get(v.bone);
    if (!arr) {
      arr = [];
      buckets.set(v.bone, arr);
    }
    arr.push(v);
  }
  const wearableParts = [];
  for (const bone of ['chest', 'shoulder.L', 'shoulder.R']) {
    const voxels = buckets.get(bone);
    if (voxels && voxels.length > 0) wearableParts.push({ bone, voxels });
  }

  return {
    pal,
    wearable: {
      id: MANTILLA_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: STEP_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      clothPanel: WEB_PANEL,
      wearableParts,
    },
  };
}

function packMantillaGrid(wearable, lodLevel) {
  const matMap = new Map();
  WEB_MATS.forEach((m, i) => matMap.set(m, i + 1));
  const grid = new VoxelCraftGrid(64, 60, 32, { voxelSizeMeters: STEP_M, materialKeys: WEB_MATS });
  const thin = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (thin && ((v.x & 1) || (v.y & 1))) continue;
      const gx = v.x + 32;
      const gy = v.y - 90;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 64 && gy >= 0 && gy < 60 && gz >= 0 && gz < 32) {
        grid.set(gx, gy, gz, v.color, matMap.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function buildVisual(opts = {}) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const { pal, wearable } = generateMantillaVoxels(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = packMantillaGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(MANTILLA_ID, grid, {
    lodLevel,
    id: MANTILLA_ID,
    entryId: MANTILLA_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: ASSET_ENTRY.clothParts,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: WEB_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
