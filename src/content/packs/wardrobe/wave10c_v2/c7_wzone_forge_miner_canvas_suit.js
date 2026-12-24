/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_forge_miner_canvas_suit.js
 * Hero Wearable v3 Lower Outfit (L2, outer_bottom): Forge Miner Canvas Overalls.
 * Heavy charcoal canvas work trousers with riveted timber-brown knee guards,
 * side tool loop, waist utility pouch, rolled cuff hems, and brass brace studs.
 * Zero three imports. Zero U+00B7. Zero emojis. Zero top-level build().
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

const MINER_ID = 'c7_wzone_forge_miner_canvas_suit';
const MINER_LABEL = 'Forge Miner Canvas Overalls';
const CELL_M = 0.01;
const MAT_PAL = Object.freeze(['fabric', 'timber', 'brass', 'iron']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MINER_ID,
  entryId: MINER_ID,
  label: MINER_LABEL,
  labelZh: '锻炉矿工厚帆布背带裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  expectedConnectedComponents: 1,
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  preserveMask: SAFE_ZONES,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeMinerColors(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const canvas = normalizeHexNumber(src.primary, 0x3b3d42);
  const pad = normalizeHexNumber(src.secondary, 0x5c3e26);
  const brass = normalizeHexNumber(src.metal, 0xd4a442);
  const iron = normalizeHexNumber(src.accent, 0x6f747c);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(pad),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(brass),
    c: {
      canvas,
      canvasDk: scaleLinearHex(canvas, 0.72),
      canvasLt: scaleLinearHex(canvas, 1.24),
      soot: scaleLinearHex(canvas, 0.56),
      pad,
      padDk: scaleLinearHex(pad, 0.74),
      padLt: scaleLinearHex(pad, 1.22),
      brass,
      brassDk: scaleLinearHex(brass, 0.75),
      brassLt: scaleLinearHex(brass, 1.15),
      iron,
      ironDk: scaleLinearHex(iron, 0.72),
      ironLt: scaleLinearHex(iron, 1.18),
    },
  };
}

function weaveShade(x, y, z, base, dark, light) {
  const bucket = ((x >> 1) * 17 + (y >> 2) * 31 + (z >> 1) * 11) & 15;
  if (bucket < 4) return dark;
  if (bucket > 12) return light;
  return base;
}

function sculptMinerOveralls(opts) {
  const { c } = makeMinerColors(opts);
  const out = new Map();

  const stamp = (x, y, z, color, material, bone, region) => {
    const px = Math.trunc(Math.round(x));
    const py = Math.trunc(Math.round(y));
    const pz = Math.trunc(Math.round(z));
    if (py < 0) return;
    const b = bone === 'spine' ? 'pelvis' : bone;
    const canonicalRegion = b === 'pelvis' ? 'PELVIS'
      : b === 'thigh.L' ? 'THIGH_L'
      : b === 'thigh.R' ? 'THIGH_R'
      : b === 'shin.L' ? 'SHIN_L'
      : b === 'shin.R' ? 'SHIN_R'
      : region;
    out.set(`${px}:${py}:${pz}`, { x: px, y: py, z: pz, color, material, bone: b, region: canonicalRegion });
  };

  // Heavy rounded-rect utility waist/hip girdle (y=88..98)
  for (let y = 88; y <= 98; y += 1) {
    const isBelt = y >= 94 && y <= 97;
    const lowClear = y <= 92 ? (93 - y) * 0.80 : 0;
    const innerRx = (isBelt ? 19.2 : 18.6) + lowClear * 0.35;
    const innerRz = (isBelt ? 11.8 : 11.2) + lowClear;
    const rx = innerRx + 2.0;
    const rz = innerRz + 2.0;
    for (let z = -17; z <= 17; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const ax = Math.abs(x + 0.5) / rx;
        const az = Math.abs(z + 1.0) / rz;
        const outer = ax ** 2.6 + az ** 2.6;
        const inner = (Math.abs(x + 0.5) / innerRx) ** 2.6 + (Math.abs(z + 1.0) / innerRz) ** 2.6;
        if (outer > 1.0 || inner < 1.0) continue;

        const isBuckle = isBelt && z >= innerRz - 0.5 && Math.abs(x + 0.5) <= 3.2;
        const isRivet = y === 96 && z >= innerRz - 1.5 && (Math.abs(x + 0.5) >= 6.8 && Math.abs(x + 0.5) <= 8.2);
        const isPouch = y >= 89 && y <= 95 && x >= innerRx && z >= -4 && z <= 3;
        const isLoop = y >= 90 && y <= 95 && x <= -innerRx && z >= -2 && z <= 2;

        if (isBuckle || isRivet) {
          stamp(x, y, z, weaveShade(x, y, z, c.brass, c.brassDk, c.brassLt), 'brass', 'pelvis', 'belt_hardware');
        } else if (isPouch) {
          stamp(x + 1, y, z, weaveShade(x, y, z, c.pad, c.padDk, c.padLt), 'timber', 'pelvis', 'tool_pouch');
        } else if (isLoop) {
          stamp(x - 1, y, z, weaveShade(x, y, z, c.iron, c.ironDk, c.ironLt), 'iron', 'pelvis', 'hammer_loop');
        } else if (isBelt) {
          stamp(x, y, z, weaveShade(x, y, z, c.pad, c.padDk, c.padLt), 'timber', 'pelvis', 'miner_belt');
        } else {
          stamp(x, y, z, weaveShade(x, y, z, c.canvas, c.canvasDk, c.canvasLt), 'fabric', 'pelvis', 'hip_canvas');
        }
      }
    }
  }

  // Low-rise miner work apron/bib on spine front (y=99..107) anchored by side flaps
  for (let y = 99; y <= 107; y += 1) {
    const innerRx = 18.0;
    const innerRz = 11.2;
    const rx = innerRx + 2.0;
    const rz = innerRz + 2.0;
    for (let z = -15; z <= 14; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const o = (dx / rx) ** 2 + (dz / rz) ** 2;
        const i = (dx / innerRx) ** 2 + (dz / innerRz) ** 2;
        if (o > 1.0 || i < 1.0) continue;
        if (y >= 103 && dz < -5.5 && Math.abs(dx) < 10.5) continue;
        const isButton = y === 106 && dz > innerRz - 1.5 && Math.abs(Math.abs(dx) - 7.5) <= 1.2;
        const isRulePocket = y >= 100 && y <= 104 && dz > innerRz - 1.5 && dx >= 2 && dx <= 7;
        if (isButton) {
          stamp(x, y, z, c.brassLt, 'brass', 'spine', 'brace_stud');
        } else if (isRulePocket) {
          stamp(x, y, z + 1, weaveShade(x, y, z, c.pad, c.padDk, c.padLt), 'timber', 'spine', 'bib_pocket');
        } else {
          stamp(x, y, z, weaveShade(x, y, z, c.canvas, c.canvasDk, c.canvasLt), 'fabric', 'spine', 'miner_bib');
        }
      }
    }
  }

  // Wide straight-cut miner legs with reinforced kneecaps and double-turned cuffs
  for (const s of [-1, 1]) {
    const thighKey = s < 0 ? 'thigh.L' : 'thigh.R';
    const shinKey = s < 0 ? 'shin.L' : 'shin.R';

    for (let y = 45; y <= 89; y += 1) {
      const k = (89 - y) / 44;
      const cx = s < 0 ? (-9.5 - k * 2.0) : (8.5 + k * 2.0);
      const cz = -1.6 + k * 1.4;
      const innerRx = 9.5 - k * 2.4;
      const innerRz = 11.4 - k * 3.2;
      const rx = innerRx + 2.0;
      const rz = innerRz + 2.0;
      for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
          if (y < 88 && ((s < 0 && x > -1) || (s > 0 && x < 0))) continue;
          if (y <= 86 && Math.abs(x + 0.5) <= 1.2 && z >= 2 && z <= 7) continue;
          if (y >= 86 && Math.abs(x + 0.5) < 17.5 && z >= -11 && z <= 9) {
            if (((x + 0.5) / 18.6) ** 2 + ((z + 1.0) / 11.2) ** 2 < 1.0) continue;
          }
          if (y >= 83 && z >= 5 && z <= 9 && Math.abs(x + 0.5) <= 2.5) continue;
          const ox = Math.abs(x - cx) / rx;
          const oz = Math.abs(z - cz) / rz;
          const ix = Math.abs(x - cx) / innerRx;
          const iz = Math.abs(z - cz) / innerRz;
          if (ox ** 2.4 + oz ** 2.4 > 1.0 || ix ** 2.4 + iz ** 2.4 < 1.0) continue;

          const isKneePatch = y >= 45 && y <= 56 && z - cz > 3.5 && Math.abs(x - cx) <= 4.6;
          const isKneeRivet = (y === 46 || y === 55) && z - cz > 3.5 && (Math.abs(Math.abs(x - cx) - 3.6) <= 0.8);
          const isCargo = s > 0 && y >= 65 && y <= 76 && x - cx > innerRx - 0.5 && Math.abs(z - cz) <= 3.6;

          if (isKneeRivet) {
            stamp(x, y, z + 1, c.brass, 'brass', thighKey, 'knee_rivet');
          } else if (isKneePatch) {
            stamp(x, y, z + 1, weaveShade(x, y, z, c.pad, c.padDk, c.padLt), 'timber', thighKey, 'knee_guard');
          } else if (isCargo) {
            stamp(x + 1, y, z, weaveShade(x, y, z, c.soot, c.canvasDk, c.canvas), 'fabric', thighKey, 'cargo_pocket');
          } else {
            stamp(x, y, z, weaveShade(x, y, z, c.canvas, c.canvasDk, c.canvasLt), 'fabric', thighKey, 'miner_thigh');
          }
        }
      }
    }

    for (let y = 16; y <= 44; y += 1) {
      const k = (44 - y) / 28;
      const cx = s < 0 ? (-12.0 - k * 0.2) : (11.0 + k * 0.2);
      const cz = -1.2 - k * 1.4;
      const innerRx = 6.8 - k * 1.6;
      const innerRz = 8.4 - k * 2.2;
      const isRolledCuff = y <= 21;
      const rx = innerRx + 2.0 + (isRolledCuff ? 0.8 : 0);
      const rz = innerRz + 2.0 + (isRolledCuff ? 0.8 : 0);
      for (let z = Math.floor(cz - rz - 3); z <= Math.ceil(cz + rz + 3); z += 1) {
        for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x += 1) {
          if ((s < 0 && x > -2) || (s > 0 && x < 1)) continue;
          const ox = Math.abs(x - cx) / rx;
          const oz = Math.abs(z - cz) / rz;
          const ix = Math.abs(x - cx) / innerRx;
          const iz = Math.abs(z - cz) / innerRz;
          if (ox ** 2.4 + oz ** 2.4 > 1.0 || ix ** 2.4 + iz ** 2.4 < 1.0) continue;

          const isKneePlate = y >= 40 && z - cz > 3.5 && Math.abs(x - cx) <= 4.4;
          const isIronBand = y === 22 && Math.sign(x - cx) === s && Math.abs(z - cz) <= 2.2;
          if (isIronBand) {
            stamp(x, y, z, weaveShade(x, y, z, c.iron, c.ironDk, c.ironLt), 'iron', shinKey, 'cuff_clasp');
          } else if (isKneePlate) {
            stamp(x, y, z + 1, weaveShade(x, y, z, c.pad, c.padDk, c.padLt), 'timber', shinKey, 'knee_lower');
          } else if (isRolledCuff) {
            stamp(x, y, z, weaveShade(x, y, z, c.soot, c.canvasDk, c.canvasLt), 'fabric', shinKey, 'rolled_cuff');
          } else {
            stamp(x, y, z, weaveShade(x, y, z, c.canvas, c.canvasDk, c.canvasLt), 'fabric', shinKey, 'miner_shin');
          }
        }
      }
    }
  }

  return [...out.values()];
}

function createWearableSpec(opts) {
  const voxels = sculptMinerOveralls(opts);
  const groups = {};
  for (const v of voxels) {
    if (!groups[v.bone]) groups[v.bone] = [];
    groups[v.bone].push(v);
  }
  return {
    id: MINER_ID,
    name: MINER_LABEL,
    voxelSizeMeters: CELL_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: Object.keys(groups).map((bone) => ({ bone, voxels: groups[bone] })),
  };
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = createWearableSpec(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = makeMinerColors(opts);
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);

  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const v of flat) {
    if (v.x < x0) x0 = v.x;
    if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.z > z1) z1 = v.z;
  }

  const grid = new VoxelCraftGrid(
    Math.max(8, x1 - x0 + 5),
    Math.max(8, y1 - y0 + 5),
    Math.max(8, z1 - z0 + 5),
    { voxelSizeMeters: CELL_M, materialKeys: MAT_PAL },
  );

  for (const v of flat) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const mi = MAT_PAL.indexOf(v.material) + 1;
    grid.set(v.x - x0 + 2, v.y - y0 + 2, v.z - z0 + 2, v.color, mi > 0 ? mi : 1);
  }

  const handle = buildCraftAssetHandle(MINER_ID, grid, {
    lodLevel,
    id: MINER_ID,
    entryId: MINER_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    voxelSizeMeters: CELL_M,
    materialKeys: MAT_PAL,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PAL,
    dyePalette: handle.dyePalette,
    garmentMeta: ASSET_ENTRY,
    meta: ASSET_ENTRY,
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default buildVisual;
