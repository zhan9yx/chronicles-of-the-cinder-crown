/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_fish_tungoil_slicker.js
 * Wave-27D Hero Wearable v3 Cape (G-OPT13, L4): Tung-Oil Fisherman Slicker.
 * Long waxed yellow-ochre storm mantle with peaked sou'wester cowl, curved shoulder
 * rain flap, double-breasted brass hooks, center-back walking vent, and tarred hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SLK_ID = 'c7_wzone_fish_tungoil_slicker';
const VS = 0.01;
const SLK_MATS = Object.freeze(['fabric', 'glaze', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SLK_ID,
  entryId: SLK_ID,
  label: 'Tung-Oil Fisherman Slicker',
  labelZh: '桐油渔民防水雨衣披肩',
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
  voxelSizeMeters: VS,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  occludesBodyRegions: Object.freeze([]),
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.03 }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveSlickerColors(o) {
  const d = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const oil = normalizeHexNumber(d.primary, 0xb88628);
  const tar = normalizeHexNumber(d.secondary, 0x3b352c);
  const toggle = normalizeHexNumber(d.metal, 0xd9a843);
  return {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(tar),
    accent: hexNumberToString(toggle),
    metal: hexNumberToString(toggle),
    swatches: {
      ochreBase: oil,
      ochreBright: 0xca9838,
      ochreDark: 0x9b6e1e,
      ochreDeep: 0x805917,
      wetSheen: 0xdda842,
      wetAmber: 0xd09932,
      tarMain: tar,
      tarDark: 0x28241e,
      tarEdge: 0x4d4539,
      brassHi: 0xebb954,
      brassMid: toggle,
      brassDark: 0xa17929,
    },
  };
}

function sculptSlicker(sw) {
  const voxels = new Map();
  const plot = (x, y, z, color, material, region, cloth) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    if (ry < 128 && rz > -6) return;
    if (cloth && rz > -14) return;
    const rec = { x: rx, y: ry, z: rz, color, material, bone: 'chest', region };
    if (cloth) rec.cloth = true;
    voxels.set(`${rx},${ry},${rz}`, rec);
  };

  const stripeTone = (x, y) => {
    const bucket = (Math.floor(x / 3) * 7 + Math.floor(y / 4) * 5) & 3;
    if (bucket === 0) return sw.ochreBright;
    if (bucket === 1) return sw.ochreBase;
    if (bucket === 2) return sw.ochreDark;
    return sw.ochreDeep;
  };

  // Peaked sou'wester rear neck cowl (y=147..160)
  for (let y = 147; y <= 160; y += 1) {
    const frac = (y - 147) / 13;
    const w = Math.round(13 - frac * 5.5);
    const zPos = -14 - Math.round(Math.sin(frac * Math.PI) * 3.5);
    for (let x = -w; x <= w; x += 1) {
      const brim = y >= 159 || Math.abs(x) === w;
      const wet = (y % 4 === 0) && !brim;
      plot(x, y, zPos, brim ? sw.tarDark : (wet ? sw.wetSheen : sw.ochreBright), wet ? 'glaze' : 'fabric', 'BACK', false);
      plot(x, y, zPos - 1, brim ? sw.tarMain : sw.ochreDark, 'fabric', 'BACK', false);
    }
  }

  // Over-shoulder storm straps (y=150..151) tapering smoothly into front bib
  for (const sgn of [-1, 1]) {
    for (let z = -14; z <= 11; z += 1) {
      const zt = (z + 14) / 25;
      const outerX = Math.round(15 - zt * 4);
      for (let ax = 7; ax <= outerX; ax += 1) {
        const x = sgn * ax;
        const edge = ax === outerX;
        const oilGloss = ax === 10 || ax === 11;
        plot(x, 150, z, edge ? sw.tarDark : (oilGloss ? sw.wetAmber : sw.ochreBase), oilGloss ? 'glaze' : 'fabric', 'CHEST', false);
        if (!edge && z <= 8) {
          plot(x, 151, z, oilGloss ? sw.wetSheen : sw.ochreBright, oilGloss ? 'glaze' : 'fabric', 'CHEST', false);
        }
      }
    }
  }

  // Front fisherman chest storm bib & double-breasted brass hooks (z=11..12, y=135..150)
  for (let y = 135; y <= 150; y += 1) {
    const hw = y >= 145 ? 11 : 10;
    for (let x = -hw; x <= hw; x += 1) {
      if (y >= 146 && Math.abs(x) <= 5) continue;
      if (y <= 136 && Math.abs(x) <= 2) continue;
      const edge = y === 135 || Math.abs(x) >= hw - 1;
      plot(x, y, 11, edge ? sw.tarDark : stripeTone(x, y), 'fabric', 'CHEST', false);
    }
  }
  for (const hy of [139, 144]) {
    for (const side of [-1, 1]) {
      plot(side * 5, hy, 12, sw.brassHi, 'brass', 'CHEST', false);
      plot(side * 4, hy, 12, sw.brassMid, 'brass', 'CHEST', false);
      plot(side * 5, hy - 1, 12, sw.brassDark, 'brass', 'CHEST', false);
    }
    // Cross-chain hook bar
    for (let cx = -3; cx <= 3; cx += 1) {
      plot(cx, hy, 12, Math.abs(cx) % 2 === 0 ? sw.brassMid : sw.tarDark, Math.abs(cx) % 2 === 0 ? 'brass' : 'fabric', 'CHEST', false);
    }
  }

  // Curved shoulder rain flap overhanging main slicker back (y=130..149)
  for (let y = 130; y <= 149; y += 1) {
    const k = (149 - y) / 19;
    const hw = Math.round(15 + k * 7);
    const zBack = -14 - Math.round(k * 3.5);
    for (let x = -hw; x <= hw; x += 1) {
      const curveLift = Math.round((x * x) / (hw * hw) * 2.5);
      if (y < 130 + curveLift && y < 135) continue;
      const flapTrim = y === 130 + curveLift || y === 131 + curveLift;
      const dripLine = !flapTrim && (Math.abs(x) === 4 || Math.abs(x) === 10 || Math.abs(x) === 15);
      for (let z = -14; z >= zBack; z -= 1) {
        const isOut = z === zBack;
        const c = flapTrim ? sw.tarDark : (dripLine && isOut ? sw.wetSheen : (isOut ? stripeTone(x, y) : sw.ochreDeep));
        const m = dripLine && isOut ? 'glaze' : 'fabric';
        plot(x, y, z, c, m, 'BACK', y <= 143);
      }
    }
  }

  // Long slicker rear tail with center-back walking vent (y=52..129, cloth:true, z <= -14)
  for (let y = 52; y <= 129; y += 1) {
    const t = (129 - y) / 77;
    const hw = Math.round(17 + t * 6.5);
    const legClear = y < 95 ? Math.round((95 - y) * 0.24) : 0;
    const zIn = -14 - legClear;
    const zMid = -14 - Math.round(t * 2.2) - legClear;
    for (let x = -hw; x <= hw; x += 1) {
      // Walking vent slit at lower center
      if (y <= 67 && Math.abs(x) <= 1) continue;
      const ventEdge = y <= 69 && Math.abs(x) === 2;
      const tarHem = y <= 57;
      const sideEdge = Math.abs(x) >= hw - 1;
      const seam = !tarHem && (Math.abs(x) === 6 || Math.abs(x) === 13 || x === 0);
      const grommet = y === 55 && (Math.abs(x) === 4 || Math.abs(x) === 10 || Math.abs(x) === hw - 3);
      const pleat = Math.round(Math.cos(x * 0.45) * 0.9);
      const zOut = zMid - 1 - Math.max(0, pleat);

      for (let z = zIn; z >= zOut; z -= 1) {
        const outer = z === zOut;
        let col = stripeTone(x, y);
        let mat = 'fabric';
        if (grommet && outer) {
          col = sw.brassHi;
          mat = 'brass';
        } else if (tarHem) {
          col = y <= 54 ? sw.tarDark : (outer ? sw.tarMain : sw.tarEdge);
        } else if (ventEdge || sideEdge) {
          col = sw.tarMain;
        } else if (seam && outer) {
          col = ((x + y) & 1) === 0 ? sw.wetSheen : sw.wetAmber;
          mat = 'glaze';
        } else if (!outer) {
          col = sw.ochreDeep;
        }
        plot(x, y, z, col, mat, 'BACK', true);
      }
    }
  }

  return Array.from(voxels.values());
}

function makeVoxelGrid(list) {
  let loX = 999; let loY = 999; let loZ = 999;
  let hiX = -999; let hiY = -999; let hiZ = -999;
  for (const p of list) {
    loX = Math.min(loX, p.x); loY = Math.min(loY, p.y); loZ = Math.min(loZ, p.z);
    hiX = Math.max(hiX, p.x); hiY = Math.max(hiY, p.y); hiZ = Math.max(hiZ, p.z);
  }
  const g = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: VS, materialKeys: SLK_MATS },
  );
  for (const p of list) {
    const m = SLK_MATS.indexOf(p.material) + 1;
    g.set(p.x - loX + 1, p.y - loY + 1, p.z - loZ + 1, p.color, m > 0 ? m : 1);
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = resolveSlickerColors(opts);
  const voxelList = sculptSlicker(pal.swatches);
  const wearable = {
    id: SLK_ID,
    name: SLK_ID,
    voxelSizeMeters: VS,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.03 },
    wearableParts: [{ bone: 'chest', voxels: voxelList }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = makeVoxelGrid(voxelList);
  const handle = buildCraftAssetHandle(SLK_ID, grid, {
    lodLevel,
    id: SLK_ID,
    entryId: SLK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? SLK_MATS.length },
    wearable,
    grid,
    materialKeys: SLK_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
