/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_ironfeather_eagle_plumecloak.js
 * Wave-27A Iconic Hero V3 Cloak Backpiece (cape, L4): Ironfeather Swoop-Eagle Plume Cloak.
 * Three overlapping shingled tiers of cold-steel eagle primary feathers fanning across the back
 * from a brass eagle-beak collar mantle.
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

const PLUME_ID = 'c11_mhg_ironfeather_eagle_plumecloak';
const GRID_M = 0.01;
const EAGLE_MATS = Object.freeze(['feather', 'forged_metal', 'forged_metal', 'brass', 'fabric']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PLUME_PANEL = Object.freeze({
  pinnedEdge: 'top',
  minClearanceM: 0.025,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PLUME_ID,
  entryId: PLUME_ID,
  label: 'Ironfeather Swoop-Eagle Plume Cloak',
  labelZh: '铁羽雕翎披风',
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
  voxelSizeMeters: GRID_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'strap']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([Object.freeze({
    id: 'ironfeather_plume_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    pinnedEdge: 'top',
    minClearanceM: 0.025,
    materialId: 'feather',
  })]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const TIER_SPECS = Object.freeze([
  Object.freeze({ topY: 141, botY: 120, spanTop: 17, spanBot: 21, zBase: -16, blades: 9 }),
  Object.freeze({ topY: 124, botY: 96, spanTop: 19, spanBot: 22, zBase: -17, blades: 11 }),
  Object.freeze({ topY: 102, botY: 72, spanTop: 20, spanBot: 23, zBase: -18, blades: 11 }),
]);

function resolveEagleColors(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const steel = normalizeHexNumber(src.primary, 0x73818f);
  const slate = normalizeHexNumber(src.secondary, 0x3b444f);
  const brass = normalizeHexNumber(src.metal, 0xd4a448);
  const edge = normalizeHexNumber(src.accent, 0xcad5e0);
  const strap = normalizeHexNumber(src.strap, 0x4a3527);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(slate),
    accent: hexNumberToString(edge),
    metal: hexNumberToString(brass),
    strap: hexNumberToString(strap),
    raw: {
      steel,
      steelDark: scaleLinearHex(steel, 0.72),
      steelMid: 0x5d6b79,
      steelLit: 0x9aa8b6,
      slate,
      slateDark: scaleLinearHex(slate, 0.7),
      slateMid: 0x4b5563,
      brass,
      brassHi: 0xe9c46e,
      brassDeep: 0xa2792d,
      edge,
      edgeBright: 0xe2eaf2,
      strap,
      strapDark: 0x322318,
    },
  };
}

class FeatherLedger {
  constructor() {
    this.map = new Map();
  }

  add(x, y, z, color, material, bone, region, isCloth) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const rec = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (isCloth) rec.cloth = true;
    this.map.set(`${ix},${iy},${iz}`, rec);
  }

  toParts() {
    const byBone = { chest: [], 'shoulder.L': [], 'shoulder.R': [] };
    for (const v of this.map.values()) {
      byBone[v.bone].push(v);
    }
    return Object.entries(byBone)
      .filter(([, arr]) => arr.length > 0)
      .map(([bone, voxels]) => ({ bone, voxels }));
  }
}

function composeEaglePlume(options) {
  const pal = resolveEagleColors(options);
  const c = pal.raw;
  const ledger = new FeatherLedger();

  // Rigid eagle-beak collar mantle across upper shoulders (y=139..145, z=-12..-15)
  for (let s = 0; s <= 40; s += 1) {
    const ang = (s / 40) * Math.PI;
    const x = Math.round(-0.5 + Math.cos(ang) * 18.0);
    const z = Math.round(-12.5 - Math.sin(ang) * 2.5);
    const isBeak = Math.abs(Math.cos(ang)) < 0.2;
    for (let y = 139; y <= 145; y += 1) {
      const bone = x <= -16 ? 'shoulder.L' : (x >= 16 ? 'shoulder.R' : 'chest');
      const region = bone === 'chest' ? 'BACK' : (x < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R');
      const gold = y === 145 || (isBeak && y >= 141 && y <= 143);
      const col = gold ? (isBeak ? c.brassHi : (s % 2 === 0 ? c.brass : c.brassDeep)) : (y % 2 === 0 ? c.strap : c.strapDark);
      ledger.add(x, y, z, col, gold ? 'brass' : 'fabric', bone, region, false);
    }
  }

  // Smooth continuous inner dark-slate feather lining (cloth: true, y=72..141, z=-15..-17)
  // Eliminates scallop-hole gaps and outer-edge Z steps in XPBD cloth bins
  for (let y = 72; y <= 141; y += 1) {
    const t = (141 - y) / 69;
    const span = Math.round(16 + t * 6.5);
    const innerZ = y >= 114 ? -15 : (y >= 90 ? -16 : -17);
    for (let dx = -span; dx <= span; dx += 1) {
      const px = Math.round(-0.5 + dx);
      const isEdge = Math.abs(dx) >= span - 1;
      const isTop = y >= 139;
      const col = isTop
        ? (y === 141 ? c.brassHi : c.brass)
        : (isEdge ? c.slateMid : ((px + y) % 3 === 0 ? c.slate : c.slateDark));
      const mat = isTop ? 'brass' : 'feather';
      ledger.add(px, y, innerZ, col, mat, 'chest', 'BACK', true);
    }
  }

  // Three overlapping shingled 3D eagle-feather relief tiers fanning down outer back (z=-16..-20)
  for (let ti = 0; ti < TIER_SPECS.length; ti += 1) {
    const tier = TIER_SPECS[ti];
    for (let y = tier.botY; y <= tier.topY; y += 1) {
      const f = (tier.topY - y) / Math.max(1, tier.topY - tier.botY);
      const span = tier.spanTop + f * (tier.spanBot - tier.spanTop);
      for (let dx = -Math.ceil(span); dx <= Math.ceil(span); dx += 1) {
        const xn = dx / span;
        const phase = Math.abs(Math.sin(xn * Math.PI * tier.blades * 0.5));
        const cut = phase * 4.5 + (Math.abs(xn) > 0.78 ? (Math.abs(xn) - 0.78) * 9.0 : 0);
        if (y < tier.botY + cut) continue;

        const isShaft = phase < 0.16;
        const z = Math.max(-19, tier.zBase - Math.round(f * 1.4));
        const bladeIdx = Math.floor((xn + 1) * tier.blades * 0.5);
        const alt = bladeIdx % 2 === 0;
        const px = Math.round(-0.5 + dx);

        if (ti === 0 && y >= 139) {
          ledger.add(px, y, z, y === 141 ? c.brassHi : c.brass, 'brass', 'chest', 'BACK', true);
        } else if (isShaft) {
          ledger.add(px, y, z, ti === 0 ? c.edgeBright : c.edge, 'forged_metal', 'chest', 'BACK', true);
          ledger.add(px, y, z - 1, c.steelLit, 'forged_metal', 'chest', 'BACK', true);
        } else {
          const col = alt
            ? (f > 0.65 ? c.steelDark : (f > 0.35 ? c.steelMid : c.steel))
            : (f > 0.65 ? c.slateDark : (f > 0.35 ? c.slateMid : c.slate));
          ledger.add(px, y, z, col, alt ? 'forged_metal' : 'feather', 'chest', 'BACK', true);
        }
      }
    }
  }

  // Ensure shoulder.L/R link cleanly to upper feather tier at z=-15..-12
  for (const sgn of [-1, 1]) {
    const sb = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const sr = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 139; y <= 143; y += 1) {
      for (let z = -15; z <= -12; z += 1) {
        ledger.add(sgn < 0 ? -18 : 17, y, z, y === 143 ? c.brass : c.strap, y === 143 ? 'brass' : 'fabric', sb, sr, false);
      }
    }
  }

  return {
    pal,
    wearable: {
      id: PLUME_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: GRID_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      clothPanel: PLUME_PANEL,
      wearableParts: ledger.toParts(),
    },
  };
}

function rasterizePlumeGrid(wearable, lodLevel) {
  const idxMap = new Map();
  EAGLE_MATS.forEach((k, i) => idxMap.set(k, i + 1));
  const grid = new VoxelCraftGrid(64, 80, 32, { voxelSizeMeters: GRID_M, materialKeys: EAGLE_MATS });
  const decimate = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && ((v.x + v.y) & 1)) continue;
      const gx = v.x + 32;
      const gy = v.y - 70;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 64 && gy >= 0 && gy < 80 && gz >= 0 && gz < 32) {
        const barb = 0.92 + (((Math.abs(v.x * 7 + v.y * 13 + v.z * 5)) % 9) * 0.02);
        const shaded = scaleLinearHex(v.color, barb);
        grid.set(gx, gy, gz, shaded, idxMap.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function buildVisual(opts = {}) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const { pal, wearable } = composeEaglePlume(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = rasterizePlumeGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(PLUME_ID, grid, {
    lodLevel,
    id: PLUME_ID,
    entryId: PLUME_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: ASSET_ENTRY.clothParts,
    materialId: 'feather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: EAGLE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
