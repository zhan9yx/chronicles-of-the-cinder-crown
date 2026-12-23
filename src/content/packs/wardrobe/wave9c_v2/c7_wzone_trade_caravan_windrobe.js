/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_wzone_trade_caravan_windrobe.js
 * Wave-27D Hero Wearable v3 Cape (G-OPT13, L4): Caravan Windrobe.
 * Tall hooded desert windrobe with dust-guard cowl, wrap-around scarf yoke,
 * woven terracotta/indigo kilim bands, twin brass scarf brooches, and arched wind-hem.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const WIND_ID = 'c7_wzone_trade_caravan_windrobe';
const CELL = 0.01;
const W_MATS = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WIND_ID,
  entryId: WIND_ID,
  label: 'Caravan Windrobe',
  labelZh: '商队防风斗篷袍',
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
  voxelSizeMeters: CELL,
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
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveDesertPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const dune = normalizeHexNumber(s.primary, 0xb89a6f);
  const rust = normalizeHexNumber(s.secondary, 0x8b3a2b);
  const indigo = normalizeHexNumber(s.accent, 0x26415c);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  return {
    primary: hexNumberToString(dune),
    secondary: hexNumberToString(rust),
    accent: hexNumberToString(indigo),
    metal: hexNumberToString(brass),
    tones: {
      sandLight: 0xcbb086,
      sandBase: dune,
      sandWarm: 0xa1835a,
      sandDark: 0x826946,
      rustBase: rust,
      rustBright: 0xa84836,
      rustDeep: 0x6b2a1f,
      indigoBase: indigo,
      indigoLight: 0x35587a,
      indigoDeep: 0x1a2e42,
      brassBright: 0xe6bb63,
      brassBase: brass,
      brassDark: 0x99732c,
    },
  };
}

function generateWindrobeVoxels(tones) {
  const store = new Map();
  const stamp = (x, y, z, color, material, region, isCloth) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (isCloth && iz > -14) return;
    const item = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region };
    if (isCloth) item.cloth = true;
    store.set(`${ix},${iy},${iz}`, item);
  };

  const duneShade = (x, y) => {
    const v = Math.abs(Math.floor(x / 4) * 11 + Math.floor(y / 3) * 19) % 4;
    return [tones.sandLight, tones.sandBase, tones.sandWarm, tones.sandDark][v];
  };

  const kilimBand = (y, x) => {
    const pat = (Math.abs(x) + y) % 4;
    if (y === 68 || y === 69 || y === 139) {
      return { col: pat < 2 ? tones.rustBright : tones.rustBase, mat: 'silk' };
    }
    if (y === 64 || y === 65 || y === 137) {
      return { col: pat < 2 ? tones.indigoLight : tones.indigoBase, mat: 'silk' };
    }
    if (y === 66 || y === 67) {
      return { col: pat === 0 ? tones.brassBright : tones.indigoDeep, mat: pat === 0 ? 'brass' : 'silk' };
    }
    return null;
  };

  // Sculpted tall desert dust-guard cowl hood behind head (y=147..170, z <= -14)
  for (let y = 147; y <= 170; y += 1) {
    const u = (y - 147) / 23;
    const hw = Math.round(12 * Math.sqrt(Math.max(0.1, 1 - (u * 0.90) ** 2)));
    const zPeak = -14 - Math.round(Math.sin(u * Math.PI) * 5.5);
    for (let x = -hw; x <= hw; x += 1) {
      const arch = Math.round((x / Math.max(1, hw)) ** 2 * 2);
      const zCell = Math.min(-14, zPeak + arch);
      const edge = Math.abs(x) >= hw - 1 || y >= 168;
      const band = y === 151 || y === 152;
      const col = edge ? tones.rustBase : (band ? tones.indigoBase : duneShade(x, y));
      const mat = (edge || band) ? 'silk' : 'fabric';
      stamp(x, y, zCell, col, mat, 'BACK', false);
      if (zCell - 1 >= -21) stamp(x, y, zCell - 1, edge ? tones.rustDeep : tones.sandWarm, mat, 'BACK', false);
    }
  }

  // Wrap-around shoulder scarf yoke bridging rear to front (y=150..151)
  for (const dir of [-1, 1]) {
    for (let z = -14; z <= 11; z += 1) {
      const u = (z + 14) / 25;
      const maxX = Math.round(15 - u * 4);
      for (let ax = 7; ax <= maxX; ax += 1) {
        const stripe = z >= 8 || z <= -11;
        const rim = ax === maxX;
        const col = rim ? tones.rustBase : (stripe ? tones.indigoBase : duneShade(ax, z));
        const mat = (rim || stripe) ? 'silk' : 'fabric';
        stamp(dir * ax, 150, z, col, mat, 'CHEST', false);
        if (!rim && z <= 8) {
          stamp(dir * ax, 151, z, col, mat, 'CHEST', false);
        }
      }
    }
  }

  // Front scarf collar & twin brass brooches (y=137..150, z=11..12)
  for (let y = 137; y <= 150; y += 1) {
    const half = y >= 145 ? 12 : 9;
    for (let x = -half; x <= half; x += 1) {
      if (y >= 146 && Math.abs(x) <= 5) continue;
      if (y <= 139 && Math.abs(x) <= 2) continue;
      const isBand = y === 141 || y === 142;
      const col = isBand ? (Math.abs(x) % 2 === 0 ? tones.rustBright : tones.indigoLight) : duneShade(x, y);
      stamp(x, y, 11, col, isBand ? 'silk' : 'fabric', 'CHEST', false);
    }
  }
  for (const s of [-1, 1]) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const center = dx === 0 && dy === 0;
        stamp(s * 6 + dx, 144 + dy, 12, center ? tones.brassBright : tones.brassDark, 'brass', 'CHEST', false);
      }
    }
  }

  // Rear flowing wind-billow robe (y=56..146, arched swallowtail hem, z <= -14)
  for (let y = 56; y <= 146; y += 1) {
    const f = (146 - y) / 90;
    const hw = Math.round(14 + f * 10.5);
    const windCurve = Math.round(Math.sin(f * Math.PI * 0.85) * 3.5);
    const strideBack = y < 94 ? Math.round((94 - y) * 0.24) : 0;
    const zIn = -14 - Math.round(f * 2.0) - strideBack;
    const zOut = zIn - 1 - windCurve;

    for (let x = -hw; x <= hw; x += 1) {
      // Swallowtail arched hem notch at center bottom
      const notchH = Math.round(Math.max(0, 1 - Math.abs(x) / 10) * 10);
      if (y < 56 + notchH) continue;

      const isCloth = y <= 142;
      const isBottomBorder = y <= 59 + notchH;
      const isSideBorder = Math.abs(x) >= hw - 1;
      const band = kilimBand(y, x);

      const waveOff = Math.round(Math.sin((x / 6.5) + f * 1.4) * 1.1);
      const zFace = Math.min(zIn, zOut - Math.max(0, waveOff));

      for (let z = zIn; z >= zFace; z -= 1) {
        let col = duneShade(x, y);
        let mat = 'fabric';
        if (isBottomBorder) {
          col = (y === 56 + notchH) ? tones.indigoDeep : tones.rustBase;
          mat = 'silk';
        } else if (isSideBorder) {
          col = (y % 6 < 3) ? tones.rustBase : tones.indigoBase;
          mat = 'silk';
        } else if (band && z === zFace) {
          col = band.col;
          mat = band.mat;
        } else if (z > zFace) {
          col = tones.sandDark;
        }
        stamp(x, y, z, col, mat, 'BACK', isCloth);
      }
    }
  }

  return [...store.values()];
}

function packIntoGrid(voxels) {
  let bx0 = Infinity; let by0 = Infinity; let bz0 = Infinity;
  let bx1 = -Infinity; let by1 = -Infinity; let bz1 = -Infinity;
  for (const v of voxels) {
    if (v.x < bx0) bx0 = v.x;
    if (v.y < by0) by0 = v.y;
    if (v.z < bz0) bz0 = v.z;
    if (v.x > bx1) bx1 = v.x;
    if (v.y > by1) by1 = v.y;
    if (v.z > bz1) bz1 = v.z;
  }
  const grid = new VoxelCraftGrid(
    Math.max(4, bx1 - bx0 + 3),
    Math.max(4, by1 - by0 + 3),
    Math.max(4, bz1 - bz0 + 3),
    { voxelSizeMeters: CELL, materialKeys: W_MATS },
  );
  for (const v of voxels) {
    const id = W_MATS.indexOf(v.material) + 1;
    grid.set(v.x - bx0 + 1, v.y - by0 + 1, v.z - bz0 + 1, v.color, id > 0 ? id : 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveDesertPalette(o);
  const vox = generateWindrobeVoxels(pal.tones);
  const wearable = {
    id: WIND_ID,
    name: WIND_ID,
    voxelSizeMeters: CELL,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.03 },
    wearableParts: [{ bone: 'chest', voxels: vox }],
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = packIntoGrid(vox);
  const handle = buildCraftAssetHandle(WIND_ID, grid, {
    lodLevel,
    id: WIND_ID,
    entryId: WIND_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? W_MATS.length },
    wearable,
    grid,
    materialKeys: W_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
