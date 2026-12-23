/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_cloak_deepcrystal_explorer.js
 * Wave-27A V3 Iconic Hero Garment (L4, cloak_backpiece / cape): Deepcrystal Explorer Cloak.
 * Spelunker's slate-canvas expedition cloak with asymmetric amethyst crystal clusters
 * along the shoulder mantle, brass lantern-compass clasp, rune hem border, and clothPanel.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CRYS_ID = 'c9_sig_cloak_deepcrystal_explorer';
const UNIT = 0.01;
const CLEARANCE = 0.032;
const MAT_PALETTE = Object.freeze(['fabric', 'glaze', 'brass', 'emissive_rune', 'fabric']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PANEL_SPEC = Object.freeze({
  pinnedEdge: 'top',
  minClearanceM: 0.025,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CRYS_ID,
  entryId: CRYS_ID,
  label: 'Deepcrystal Explorer Cloak',
  labelZh: 'Deepcrystal Explorer Cloak',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLEARANCE,
  clearanceM: CLEARANCE,
  optTier: 'V3-HERO',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: PANEL_SPEC,
  sourceRefPath: 'src/content/packs/wardrobe/wave15a_v2/c9_sig_cloak_deepcrystal_explorer.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickCavernTones(options) {
  const src = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const slate = normalizeHexNumber(src.primary, 0x353c4a);
  const lilac = normalizeHexNumber(src.secondary, 0xc898f2);
  const amethyst = normalizeHexNumber(src.accent, 0x9c56d8);
  const brass = normalizeHexNumber(src.metal, 0xc89b42);
  return {
    primary: hexNumberToString(slate),
    secondary: hexNumberToString(lilac),
    accent: hexNumberToString(amethyst),
    metal: hexNumberToString(brass),
    tone: {
      slateHi: scaleLinearHex(slate, 1.35),
      slateMid: slate,
      slateLow: scaleLinearHex(slate, 0.72),
      slateShadow: scaleLinearHex(slate, 0.52),
      ameBright: scaleLinearHex(amethyst, 1.24),
      ameCore: amethyst,
      ameDeep: scaleLinearHex(amethyst, 0.62),
      lilacGlow: lilac,
      lilacPale: scaleLinearHex(lilac, 1.18),
      brassBright: scaleLinearHex(brass, 1.25),
      brassMid: brass,
      brassDark: scaleLinearHex(brass, 0.65),
      packWood: 0x5c3e2b,
      packWoodDark: 0x3b271a,
    },
  };
}

class CavernCanvas {
  constructor() {
    this.map = new Map();
  }

  stamp(x, y, z, color, material, bone, region, isCloth) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const node = { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region };
    if (isCloth) node.cloth = true;
    this.map.set(`${ix},${iy},${iz}`, node);
  }

  exportParts(order) {
    const grouped = new Map();
    for (const v of this.map.values()) {
      let arr = grouped.get(v.bone);
      if (!arr) {
        arr = [];
        grouped.set(v.bone, arr);
      }
      arr.push(v);
    }
    const parts = [];
    for (const bone of order) {
      const voxels = grouped.get(bone);
      if (voxels && voxels.length > 0) parts.push({ bone, voxels });
    }
    return parts;
  }
}

function weaveCavernMantle(canvas, t) {
  // Asymmetric spelunker cape with stalactite-notched hem & expedition straps (y=52..144)
  for (let y = 52; y <= 144; y += 1) {
    const v = (144 - y) / 92;
    const halfSpan = Math.round(17 + v * 7 + Math.sin(v * Math.PI) * 1.5);
    const baseDepth = -15 - Math.floor(v * 4.5);

    for (let x = -halfSpan; x <= halfSpan; x += 1) {
      const u = x / Math.max(1, halfSpan);
      // Stalactite jagged expedition hem
      const asymDip = Math.round(Math.sin(u * Math.PI * 3.5 + 0.6) * 4 + (u < 0 ? 0 : 3));
      const minY = 56 + asymDip;
      if (y < minY) continue;

      const pleat = Math.round(Math.sin(x * 0.45) * 0.6);
      const backZ = Math.min(-15, baseDepth + Math.floor(u * u * 2.2) + pleat);
      const isBeltRow = y >= 106 && y <= 109;
      const isBuckle = isBeltRow && Math.abs(x) <= 3;
      const isSeam = Math.abs(x) === 0 || Math.abs(x) === 10;
      const isHemBand = y <= minY + 2;
      const isRuneBand = y >= minY + 4 && y <= minY + 8 && ((Math.abs(x) + y) % 5 === 0 || (y === minY + 6 && Math.abs(x) % 4 === 0));
      const isOuterPiping = Math.abs(x) >= halfSpan - 1;

      let col = t.slateMid;
      let mat = 'fabric';
      if (isBuckle) {
        col = (Math.abs(x) <= 1 && (y === 107 || y === 108)) ? t.lilacGlow : t.brassBright;
        mat = (Math.abs(x) <= 1 && (y === 107 || y === 108)) ? 'emissive_rune' : 'brass';
        canvas.stamp(x, y, backZ - 1, col, mat, 'chest', 'BACK', true);
      } else if (isBeltRow) {
        col = (y === 106 || y === 109) ? t.brassDark : t.packWood;
        mat = (y === 106 || y === 109) ? 'brass' : 'fabric';
        canvas.stamp(x, y, backZ - 1, col, mat, 'chest', 'BACK', true);
      } else if (isRuneBand) {
        col = (x + y) % 2 === 0 ? t.lilacGlow : t.ameBright;
        mat = 'emissive_rune';
      } else if (isHemBand) {
        col = y === minY ? t.packWoodDark : t.packWood;
        mat = 'fabric';
      } else if (isOuterPiping) {
        col = (y % 5 === 0) ? t.brassMid : t.slateLow;
        mat = (y % 5 === 0) ? 'brass' : 'fabric';
      } else if (isSeam) {
        col = t.slateShadow;
      } else if (((x * 7 + y * 3) & 15) === 0) {
        col = t.slateHi;
      } else if ((x + y * 2) % 4 === 0) {
        col = t.slateLow;
      }

      canvas.stamp(x, y, backZ, col, mat, 'chest', 'BACK', true);
      if (y >= minY + 3 && y <= 142 && Math.abs(x) < halfSpan - 1 && ((x + y) & 1) === 0) {
        canvas.stamp(x, y, backZ + 1, t.slateShadow, 'fabric', 'chest', 'BACK', true);
      }
    }
  }
}

function growCrystalCluster(canvas, t, side, specs) {
  const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
  const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';

  for (const sp of specs) {
    for (let step = 0; step <= sp.h; step += 1) {
      const f = step / Math.max(1, sp.h);
      const rad = Math.max(0.6, sp.r * (1 - f * 0.72));
      const cx = side * (sp.ox + f * sp.leanX);
      const cy = sp.oy + step;
      const cz = sp.oz + f * sp.leanZ;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const isTip = f > 0.72;
          const isCore = dx === 0 && dz === 0 && f > 0.3;
          const col = isTip ? t.lilacPale : (isCore ? t.lilacGlow : (f > 0.4 ? t.ameBright : t.ameDeep));
          const mat = (isTip || isCore) ? 'emissive_rune' : 'glaze';
          canvas.stamp(cx + dx, cy, cz + dz, col, mat, bone, region, false);
        }
      }
    }
  }
}

function stitchExplorerClasp(canvas, t) {
  // Back mantle yoke (y=142..146, strictly z <= -12)
  for (let x = -18; x <= 17; x += 1) {
    const ridgeY = 145 + (Math.abs(x) <= 7 ? 1 : 0);
    for (let y = 142; y <= ridgeY; y += 1) {
      const zEnd = y >= 146 ? -10 : -12;
      for (let z = -16; z <= zEnd; z += 1) {
        const isTrim = y === ridgeY || Math.abs(x) >= 16;
        canvas.stamp(
          x,
          y,
          z,
          isTrim ? t.brassBright : (x % 4 === 0 ? t.packWood : t.slateLow),
          isTrim ? 'brass' : (x % 4 === 0 ? 'fabric' : 'fabric'),
          'chest',
          'BACK',
          false,
        );
      }
    }
  }

  // Shoulder expedition straps curving cleanly over shoulders to front compass clasp
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const region = side < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let z = -16; z <= 11; z += 1) {
      const y = z <= -11 ? 145 : (z <= 5 ? 146 : Math.round(146 - ((z - 5) / 6) * 6));
      const xBase = side < 0 ? -13 : 12;
      for (let w = 0; w < 5; w += 1) {
        const px = xBase + side * w;
        const rim = w === 0 || w === 4;
        const targetBone = (Math.abs(px) >= 16 && z >= -7 && z <= 3 && y >= 145) ? bone : 'chest';
        const targetReg = targetBone === 'chest' ? (z < 0 ? 'BACK' : 'CHEST') : region;
        canvas.stamp(
          px,
          y,
          z,
          rim ? t.brassMid : ((z % 3 === 0) ? t.packWood : t.slateMid),
          rim ? 'brass' : ((z % 3 === 0) ? 'fabric' : 'fabric'),
          targetBone,
          targetReg,
          false,
        );
        if (z <= -12 || z >= 9) {
          canvas.stamp(px, y - 1, z, t.slateShadow, 'fabric', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
        }
      }
    }

    // Small shoulder mount pad sitting cleanly above shoulder.L/R (y=145..146)
    for (let x = 14; x <= 19; x += 1) {
      for (let z = -7; z <= 2; z += 1) {
        const px = side < 0 ? -x - 1 : x;
        const isEdge = x === 19 || z === -7 || z === 2;
        canvas.stamp(
          px,
          145,
          z,
          isEdge ? t.brassDark : t.packWood,
          isEdge ? 'brass' : 'fabric',
          bone,
          region,
          false,
        );
        canvas.stamp(px, 146, z, t.slateLow, 'fabric', bone, region, false);
      }
    }

    // Vertical strap connector down to front compass bridge (z=10..11, y=139..141)
    const connX = side < 0 ? -13 : 12;
    for (let y = 139; y <= 141; y += 1) {
      canvas.stamp(connX, y, 10, t.packWood, 'fabric', 'chest', 'CHEST', false);
      canvas.stamp(connX, y, 11, t.brassMid, 'brass', 'chest', 'CHEST', false);
    }
  }

  // Front compass-lantern medallion bridge (y=137..141, z=10..12)
  for (let x = -13; x <= 12; x += 1) {
    const isDisc = Math.abs(x) <= 3;
    canvas.stamp(x, 139, 10, t.brassDark, 'brass', 'chest', 'CHEST', false);
    canvas.stamp(x, 140, 10, t.packWood, 'fabric', 'chest', 'CHEST', false);
    if (isDisc) {
      for (let y = 136; y <= 142; y += 1) {
        const dist = Math.hypot(x + 0.5, y - 139);
        if (dist > 3.2) continue;
        const isCore = dist <= 1.5;
        canvas.stamp(x, y, 11, isCore ? t.ameBright : t.brassBright, isCore ? 'glaze' : 'brass', 'chest', 'CHEST', false);
        if (isCore) {
          canvas.stamp(x, y, 12, dist < 0.9 ? t.lilacPale : t.lilacGlow, 'emissive_rune', 'chest', 'CHEST', false);
        }
      }
    }
  }

  // Asymmetric crystal clusters sprouting from both shoulder pads
  growCrystalCluster(canvas, t, -1, [
    { ox: 17, oy: 147, oz: -2, h: 9, r: 2.1, leanX: 2.0, leanZ: -1.0 },
    { ox: 19, oy: 147, oz: -5, h: 6, r: 1.6, leanX: 1.8, leanZ: -1.5 },
    { ox: 16, oy: 147, oz: 1, h: 5, r: 1.5, leanX: 1.4, leanZ: 0.6 },
  ]);
  growCrystalCluster(canvas, t, 1, [
    { ox: 16, oy: 147, oz: -3, h: 11, r: 2.2, leanX: 2.4, leanZ: -1.2 },
    { ox: 18, oy: 147, oz: 0, h: 7, r: 1.7, leanX: 1.6, leanZ: 0.8 },
    { ox: 15, oy: 147, oz: -6, h: 6, r: 1.5, leanX: 1.2, leanZ: -1.4 },
  ]);
}

function buildDeepcrystalPayload(options) {
  const pal = pickCavernTones(options);
  const canvas = new CavernCanvas();
  weaveCavernMantle(canvas, pal.tone);
  stitchExplorerClasp(canvas, pal.tone);

  const wearable = {
    id: CRYS_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: canvas.exportParts(['chest', 'shoulder.L', 'shoulder.R']),
    clothPanel: { ...PANEL_SPEC },
  };
  return { wearable, pal };
}

function bakeDisplayGrid(wearable, lodLevel) {
  const ids = Object.fromEntries(MAT_PALETTE.map((k, i) => [k, i + 1]));
  const grid = new VoxelCraftGrid(62, 114, 44, {
    voxelSizeMeters: UNIT,
    materialKeys: MAT_PALETTE,
  });
  const surfaceMap = { fabric: 'silk', glaze: 'glaze', brass: 'metal', emissive_rune: 'glaze', timber: 'fabric' };
  const painters = new Map();
  const shade = (mat, hex, x, y, z) => {
    const surf = surfaceMap[mat] || 'silk';
    const id = `${surf}:${hex}`;
    if (!painters.has(id)) painters.set(id, makeScaledPaint(surf, hex, UNIT, { blendBase: 0.14 }));
    return painters.get(id)(x, y, z);
  };

  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (((v.x + v.y + v.z) & 1) !== 0 || (v.z & 1) !== 0)) continue;
      const gx = v.x + 31;
      const gy = v.y - 48;
      const gz = v.z + 24;
      if (!grid.inBounds(gx, gy, gz)) continue;
      grid.set(gx, gy, gz, shade(v.material, v.color, gx, gy, gz), ids[v.material] || 1);
    }
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = buildDeepcrystalPayload(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(cfg.lodLevel)
    ? cfg.lodLevel
    : (cfg.lod === 1 ? 1 : 0);
  const grid = bakeDisplayGrid(wearable, lodLevel);

  const handle = buildCraftAssetHandle(CRYS_ID, grid, {
    lodLevel,
    id: CRYS_ID,
    entryId: CRYS_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLEARANCE,
    clearanceM: CLEARANCE,
    optTier: 'V3-HERO',
    hasDynamicCloth: true,
    clothPanel: { ...PANEL_SPEC },
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
