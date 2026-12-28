/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_apex_gear_redsand_frilldrake.js
 * Wave-27A Hero V3 Cape Backpiece (cape, L4 + clothPanel): Redsand Frilldrake Mantle.
 * Rigid scale-and-brass shoulder yoke (y>=132), iconic scalloped sun-fan neck crest radiating
 * behind the head with timber strut ribs, and forked swallowtail terracotta heat-baffle drape
 * (cloth: true, chest/BACK, strictly z<=-14).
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

const FRILL_ID = 'c7_apex_gear_redsand_frilldrake';
const FRILL_TITLE = 'Redsand Frilldrake Mantle';
const CELL_M = 0.01;
const MAT_PALETTE = Object.freeze(['scale', 'fabric', 'timber', 'brass']);
const MAT_ID = Object.freeze({ scale: 1, fabric: 2, timber: 3, brass: 4 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: FRILL_ID,
  entryId: FRILL_ID,
  label: FRILL_TITLE,
  labelZh: '扇龙隔热氅',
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
  voxelSizeMeters: CELL_M,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'timber']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([
    Object.freeze({
      id: 'redsand_frilldrake_tail',
      socketId: 'cape.root',
      anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
      pinnedEdge: 'top',
      minClearanceM: 0.025,
      materialId: 'fabric',
    }),
  ]),
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickDesertTones(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const terra = normalizeHexNumber(dp.primary, 0xb84a27);
  const sand = normalizeHexNumber(dp.secondary, 0xdda75c);
  const flare = normalizeHexNumber(dp.accent, 0xe87b22);
  const rib = normalizeHexNumber(dp.timber ?? dp.leather, 0x5c2b1a);
  const brass = normalizeHexNumber(dp.metal, 0xc99642);
  return {
    dye: {
      primary: hexNumberToString(terra),
      secondary: hexNumberToString(sand),
      accent: hexNumberToString(flare),
      metal: hexNumberToString(brass),
      timber: hexNumberToString(rib),
    },
    pal: {
      terra,
      terraLight: scaleLinearHex(terra, 1.22),
      terraDark: scaleLinearHex(terra, 0.66),
      terraDeep: scaleLinearHex(terra, 0.48),
      sand,
      sandLight: scaleLinearHex(sand, 1.15),
      sandDark: scaleLinearHex(sand, 0.78),
      flare,
      flareHot: scaleLinearHex(flare, 1.25),
      rib,
      ribLight: scaleLinearHex(rib, 1.28),
      brass,
      brassHi: scaleLinearHex(brass, 1.22),
      brassDark: scaleLinearHex(brass, 0.72),
    },
  };
}

function buildFrillMantle(opts = {}) {
  const { dye, pal } = pickDesertTones(opts);
  const voxels = new Map();

  const record = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (voxels.has(key)) return;
    const entry = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (cloth) entry.cloth = true;
    voxels.set(key, entry);
  };

  // Myconid-safe nape cradle ceiling (y <= 139 at center, rising smoothly laterally clear of fungal_cap)
  const frillMaxY = (ax) => {
    if (ax <= 5.5) return 139;
    if (ax <= 8.5) return 140;
    if (ax <= 11.5) return 141;
    if (ax <= 13.5) return 143;
    if (ax <= 15.5) return 145;
    if (ax <= 17.5) return 147;
    if (ax <= 19.5) return 149;
    return 151;
  };

  // 1. Compact armored rear yoke (chest/BACK, x[-13,12], y=138..142, z=-16..-14) with central nape cradle
  for (let x = -13; x <= 12; x += 1) {
    const ax = Math.abs(x + 0.5);
    const yTop = Math.min(142, frillMaxY(ax));
    for (let y = 138; y <= yTop; y += 1) {
      record(x, y, -14, y === yTop ? pal.brass : pal.terraDark, y === yTop ? 'brass' : 'scale', 'chest', 'BACK', false);
      record(x, y, -15, y === yTop - 1 ? pal.flare : pal.rib, y === yTop - 1 ? 'scale' : 'timber', 'chest', 'BACK', false);
      if (Math.abs(x) <= 3 && y >= 138 && y <= 139) {
        record(x, y, -16, pal.brassHi, 'brass', 'chest', 'BACK', false);
      }
    }
  }

  // 2. Paired bi-lobed Frilldrake sun-fan crests flanking the nape (y=138..151, z=-23..-16)
  // Deep central V-cradle keeps |x|<=6 strictly <= 139 while lateral scalloped fans sweep up to y=151 behind shoulders
  for (const sgn of [-1, 1]) {
    const hubX = sgn * 8.5;
    const hubY = 138.0;
    const fanR = 15.2;
    const fanArcSteps = 64;
    for (let i = 0; i <= fanArcSteps; i += 1) {
      const frac = i / fanArcSteps;
      const ang = -0.02 * Math.PI + frac * 0.46 * Math.PI;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const ribHere = (i % 13 <= 1);
      const scallop = 0.86 + Math.abs(Math.sin(frac * Math.PI * 5)) * 0.14;
      const rMax = fanR * scallop;
      for (let r = 2.0; r <= rMax; r += 0.75) {
        const px = hubX + sgn * ca * r * 0.96;
        const py = hubY + sa * r * 0.96;
        const ax = Math.abs(px);
        if (ax > 22.5 || py < 138 || py > frillMaxY(ax)) continue;
        const pz = Math.max(-22, -16.0 - (r - 2.0) * 0.44 + (ribHere ? 0.5 : 0));
        const outerBand = r > rMax - 2.5;
        const midBand = r > rMax - 5.4;
        let col = pal.terra;
        let mat = 'scale';
        if (ribHere) {
          col = r > rMax - 3 ? pal.ribLight : pal.rib;
          mat = 'timber';
        } else if (outerBand) {
          col = frac > 0.25 && frac < 0.8 ? pal.flareHot : pal.flare;
          mat = 'scale';
        } else if (midBand) {
          col = (Math.round(r) % 2 === 0) ? pal.sandLight : pal.sand;
          mat = 'fabric';
        } else if (r < 6.0) {
          col = pal.terraDeep;
        }
        record(px, py, pz, col, mat, 'chest', 'BACK', false);
        record(px, py, Math.max(-23, pz - 1), pal.terraDark, 'scale', 'chest', 'BACK', false);
      }
    }
  }

  // Sculpted low central spine crest linking both lateral sun-fans across the nape cradle (y=138..139)
  for (let x = -9; x <= 8; x += 1) {
    const ax = Math.abs(x + 0.5);
    const yHi = Math.min(139, frillMaxY(ax));
    for (let y = 138; y <= yHi; y += 1) {
      const isBoss = ax <= 3;
      const isTrim = y === yHi;
      for (let z = -18; z <= -16; z += 1) {
        if (z === -18 && ax > 5) continue;
        const col = isBoss ? pal.brassHi : (isTrim ? pal.flare : (z === -16 ? pal.rib : pal.terraDark));
        const mat = isBoss ? 'brass' : (isTrim ? 'scale' : (z === -16 ? 'timber' : 'scale'));
        record(x, y, z, col, mat, 'chest', 'BACK', false);
      }
    }
  }

  // Solid bridge connecting yoke directly into the rear cloth drape top row at z=-16..-14, y=138..139
  for (let x = -13; x <= 12; x += 1) {
    for (let y = 138; y <= 139; y += 1) {
      for (let z = -16; z <= -14; z += 1) {
        record(x, y, z, y === 139 ? pal.brass : pal.rib, y === 139 ? 'brass' : 'timber', 'chest', 'BACK', false);
      }
    }
  }

  // 3. Rear forked swallowtail heat-baffle drape (cloth: true, chest / BACK, strictly y <= 139, z <= -15)
  for (let y = 84; y <= 139; y += 1) {
    const f = (139 - y) / 55;
    const halfW = 13.0 + Math.sin(f * Math.PI * 0.85) * 9.5;
    const zBase = -15.5 - f * 4.5;
    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      // Deep forked swallowtail cutout at bottom center
      if (y < 100 && Math.abs(x) < (100 - y) * 0.82) continue;
      const nx = x / Math.max(1, halfW);
      const baffle = (y % 6 < 3) ? -0.8 : 0.0;
      const pzFront = Math.max(-22, Math.min(-15, Math.round(zBase - (1 - nx * nx) * 1.6 + baffle)));
      const isSpine = Math.abs(x) <= 1;
      const isBaffleRib = (y % 6 === 0);
      const isEdge = Math.abs(Math.abs(x) - halfW) <= 1.8 || (y < 101 && Math.abs(Math.abs(x) - (100 - y) * 0.82) <= 1.8);
      const isGoldStripe = (y === 128 || y === 112 || y === 96);

      for (let d = 0; d < 2; d += 1) {
        const pz = pzFront - d;
        let col = baffle < 0 ? pal.terra : pal.terraDark;
        let mat = 'fabric';
        if (isSpine || isBaffleRib) {
          col = isSpine ? pal.ribLight : pal.rib;
          mat = 'timber';
        } else if (isEdge) {
          col = d === 0 ? pal.sandLight : pal.sandDark;
          mat = 'fabric';
        } else if (isGoldStripe) {
          col = pal.brassDark;
          mat = 'brass';
        } else if (d === 0 && (Math.abs(x) + y) % 5 === 0) {
          col = pal.terraLight;
          mat = 'scale';
        }
        record(x, y, pz, col, mat, 'chest', 'BACK', true);
      }
    }
  }

  const byBone = new Map();
  for (const v of voxels.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = ['chest', 'shoulder.L', 'shoulder.R']
    .filter((b) => byBone.has(b))
    .map((b) => ({ bone: b, voxels: byBone.get(b) }));

  return {
    dye,
    wearable: {
      id: FRILL_ID,
      name: FRILL_TITLE,
      voxelSizeMeters: CELL_M,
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

function buildGridFromWearable(wearable, lodLevel) {
  const s = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity; let minY = Infinity; let minZ = Infinity;
  let maxX = -Infinity; let maxY = -Infinity; let maxZ = -Infinity;
  const list = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      list.push(v);
      if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
      if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
    }
  }
  const g = new VoxelCraftGrid(
    Math.max(8, Math.ceil((maxX - minX + 5) / s)),
    Math.max(8, Math.ceil((maxY - minY + 5) / s)),
    Math.max(8, Math.ceil((maxZ - minZ + 5) / s)),
    { voxelSizeMeters: CELL_M * s, materialKeys: MAT_PALETTE }
  );
  for (const v of list) {
    const gx = Math.floor((v.x - minX + 2) / s);
    const gy = Math.floor((v.y - minY + 2) / s);
    const gz = Math.floor((v.z - minZ + 2) / s);
    if (g.inBounds(gx, gy, gz)) g.set(gx, gy, gz, v.color, MAT_ID[v.material] || 1);
  }
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dye, wearable } = buildFrillMantle(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildGridFromWearable(wearable, lodLevel);
  const handle = buildCraftAssetHandle(FRILL_ID, grid, {
    lodLevel,
    id: FRILL_ID,
    entryId: FRILL_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    materialId: 'scale',
    clothParts: ASSET_ENTRY.clothParts,
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: dye,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
