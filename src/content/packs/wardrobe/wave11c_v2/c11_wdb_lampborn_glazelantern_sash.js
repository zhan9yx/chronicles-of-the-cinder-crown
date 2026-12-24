/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_glazelantern_sash.js
 * Wave-27F Hero Wearable v3 Belt (waist_ornament, L3): Lampborn Glazelantern Sash.
 * Asymmetrical slate-blue silk sash with brass trim, welded glowing amber glaze lantern
 * on the left hip clearing the forearm channel, and a thigh-bound front-right silk tassel.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';

const LANTERN_SASH_ID = 'c11_wdb_lampborn_glazelantern_sash';
const VOX_M = 0.01;
const CLEAR_M = 0.036;
const LANTERN_MATS = Object.freeze(['silk', 'brass', 'glaze', 'emissive_rune']);
const PROTECT_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: LANTERN_SASH_ID,
  entryId: LANTERN_SASH_ID,
  label: 'Lampborn Glazelantern Sash',
  labelZh: '灯裔琉璃灯笼腰绶',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: PROTECT_REGIONS,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_glazelantern_sash.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function parseHexOrDefault(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return (val >>> 0) & 0xffffff;
  if (typeof val === 'string') {
    const parsed = parseInt(val.replace(/^#/, ''), 16);
    if (Number.isFinite(parsed)) return (parsed >>> 0) & 0xffffff;
  }
  return fallback;
}

function tintHex(c, mul) {
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * mul)));
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * mul)));
  const b = Math.min(255, Math.max(0, Math.round((c & 255) * mul)));
  return (r << 16) | (g << 8) | b;
}

function hexCss(c) {
  return '#' + c.toString(16).padStart(6, '0');
}

function synthesizeLampbornVoxels(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const slate = parseHexOrDefault(dp.primary, 0x364a66);
  const brass = parseHexOrDefault(dp.metal, 0xd4a23d);
  const amber = parseHexOrDefault(dp.accent, 0xf2ad3a);

  const dyePalette = {
    primary: hexCss(slate),
    secondary: hexCss(brass),
    accent: hexCss(amber),
    metal: hexCss(brass),
  };

  const cSlateDark = tintHex(slate, 0.58);
  const cSlateMid = tintHex(slate, 0.84);
  const cSlateMain = slate;
  const cSlateLight = tintHex(slate, 1.32);
  const cTealWeave = 0x2f6070;
  const cIndigoFold = 0x253249;
  const cBrassDark = tintHex(brass, 0.62);
  const cBrassMain = brass;
  const cBrassBright = 0xf4d47c;
  const cGlazeDeep = 0xb86414;
  const cGlazeAmber = amber;
  const cGlazeWarm = 0xffcf6e;
  const cFlameCore = 0xfff0a6;
  const cFlameEdge = 0xffb833;
  const cTasselCream = 0xdcc79c;

  const store = new Map();
  const put = (x, y, z, color, material, bone = 'pelvis', region = 'PELVIS') => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0) return;
    if (bone === 'pelvis' && yi <= 92 && zi >= 4 && Math.abs(xi) >= 4 && Math.abs(xi) <= 18) return;
    store.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color, material, bone, region });
  };

  const stripeShade = (x, y, z, a, b, c) => {
    const k = Math.abs(Math.floor(x / 3) + Math.floor(y / 2) * 2 + Math.floor(z / 3)) % 3;
    return k === 0 ? a : (k === 1 ? b : c);
  };

  // Continuous draped silk sash around pelvis (y=90..98) with subtle asymmetrical dip on left hip
  const cx = -0.5;
  const cz = -1.0;
  for (let y = 89; y <= 98; y += 1) {
    for (let z = -15; z <= 13; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outerD = (Math.abs(dx) / 19.6) ** 2.6 + (Math.abs(dz) / 12.2) ** 2.6;
        const innerD = (Math.abs(dx) / 18.2) ** 2.6 + (Math.abs(dz) / 10.9) ** 2.6;
        if (outerD > 1.0 || innerD < 1.0) continue;
        const angDeg = Math.round(((Math.atan2(dz, dx) * 180) / Math.PI + 360) % 360);
        const dip = dx < 0 ? Math.round(Math.min(1, (-dx) / 18) * 1) : 0;
        const yLo = 90 - dip;
        if (y < yLo) continue;
        const isRim = y === yLo || y === 98;
        const isDiagWeave = (angDeg + y * 9) % 28 < 5;
        if (isRim) {
          put(x, y, z, stripeShade(x, y, z, cBrassDark, cBrassMain, cBrassBright), 'brass');
        } else if (isDiagWeave) {
          put(x, y, z, y % 2 === 0 ? cTealWeave : cIndigoFold, 'silk');
        } else {
          put(x, y, z, stripeShade(x, y, z, cSlateDark, cSlateMain, cSlateLight), 'silk');
        }
      }
    }
  }

  // Front off-center brass clasp ring (x=3..8, y=91..97, z=10..12)
  for (let y = 91; y <= 97; y += 1) {
    for (let x = 2; x <= 9; x += 1) {
      const dx = x - 5.5;
      const dy = y - 94;
      const d = Math.hypot(dx, dy);
      if (d <= 3.6 && d >= 1.6) {
        put(x, y, 11, stripeShade(x, y, 11, cBrassDark, cBrassMain, cBrassBright), 'brass');
        put(x, y, 12, d <= 2.4 ? cGlazeAmber : cBrassBright, d <= 2.4 ? 'glaze' : 'brass');
      } else if (d < 1.6) {
        put(x, y, 11, cGlazeWarm, 'glaze');
        put(x, y, 12, cFlameEdge, 'emissive_rune');
      }
    }
  }

  // Welded brass suspension hook and miniature glazed lantern on left hip (x=-22..-18, y=80..95)
  // Stays strictly inside forearm.L (x=-33..-24) and outside thigh.L (x=-17..-1)
  for (let x = -21; x <= -18; x += 1) {
    put(x, 93, -1, cBrassBright, 'brass');
    put(x, 94, -1, cBrassMain, 'brass');
    put(x, 93, 0, cBrassDark, 'brass');
  }
  for (let y = 90; y <= 93; y += 1) {
    put(-20, y, -1, cBrassMain, 'brass');
  }

  // Lantern body (center x=-20, z=-1, y=81..90)
  for (let y = 81; y <= 90; y += 1) {
    const isCap = y === 89 || y === 90 || y === 81 || y === 82;
    const isFinial = y === 90 || y === 81;
    const radius = isFinial ? 1.5 : (isCap ? 2.2 : 2.5);
    for (let ox = -2; ox <= 2; ox += 1) {
      for (let oz = -2; oz <= 2; oz += 1) {
        const dist = Math.hypot(ox, oz);
        if (dist > radius) continue;
        const px = -20 + ox;
        const pz = -1 + oz;
        if (isCap) {
          put(px, y, pz, stripeShade(px, y, pz, cBrassDark, cBrassMain, cBrassBright), 'brass');
        } else {
          const isStrut = Math.abs(ox) === 2 && Math.abs(oz) === 0 || Math.abs(oz) === 2 && Math.abs(ox) === 0;
          if (isStrut && (y === 85 || y === 86)) {
            put(px, y, pz, cBrassDark, 'brass');
          } else if (Math.abs(ox) <= 1 && Math.abs(oz) <= 1 && (y >= 84 && y <= 87)) {
            put(px, y, pz, y === 85 || y === 86 ? cFlameCore : cFlameEdge, 'emissive_rune');
          } else {
            put(px, y, pz, y <= 84 ? cGlazeDeep : (y >= 87 ? cGlazeWarm : cGlazeAmber), 'glaze');
          }
        }
      }
    }
  }
  // Tiny tassel beneath lantern
  put(-20, 80, -1, cBrassDark, 'brass');
  put(-20, 79, -1, cTasselCream, 'silk');
  put(-20, 78, -1, cSlateLight, 'silk');

  // Front-right hanging silk sash ribbon + tassel bound to thigh.R (y=75..90, z=10..11)
  for (let x = 4; x <= 7; x += 1) {
    put(x, 90, 11, cSlateMid, 'silk', 'pelvis', 'PELVIS');
    put(x, 90, 10, cSlateDark, 'silk', 'pelvis', 'PELVIS');
  }
  for (let y = 75; y <= 89; y += 1) {
    const sway = (89 - y) * 0.14;
    const cxTail = 5.5 + sway;
    const zTail = 14;
    const w = y <= 77 ? 1 : 2;
    for (let ox = -w; ox <= w; ox += 1) {
      const ix = Math.round(cxTail + ox);
      const isEdge = Math.abs(ox) === w;
      if (y <= 77) {
        put(ix, y, zTail, y === 77 ? cBrassMain : (ox === 0 ? cTasselCream : cBrassBright), y === 77 ? 'brass' : 'silk', 'pelvis', 'PELVIS');
      } else {
        put(ix, y, zTail, isEdge ? cBrassMain : stripeShade(ix, y, zTail, cSlateDark, cSlateMain, cTealWeave), isEdge ? 'brass' : 'silk', 'pelvis', 'PELVIS');
      }
      put(ix, y, zTail - 1, isEdge ? cBrassDark : cIndigoFold, isEdge ? 'brass' : 'silk', 'pelvis', 'PELVIS');
    }
  }

  return { voxels: Array.from(store.values()), dyePalette };
}

function bucketByBone(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    let arr = byBone.get(v.bone);
    if (!arr) {
      arr = [];
      byBone.set(v.bone, arr);
    }
    arr.push(v);
  }
  return Array.from(byBone.entries()).map(([bone, list]) => ({ bone, voxels: list }));
}

function createGridAndHandle(voxels, lodLevel) {
  const xs = voxels.map((v) => v.x);
  const ys = voxels.map((v) => v.y);
  const zs = voxels.map((v) => v.z);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const z0 = Math.min(...zs);
  const x1 = Math.max(...xs);
  const y1 = Math.max(...ys);
  const z1 = Math.max(...zs);

  const stride = lodLevel >= 1 ? 2 : 1;
  const matId = new Map(LANTERN_MATS.map((k, i) => [k, i + 1]));
  const grid = new VoxelCraftGrid(
    Math.ceil((x1 - x0 + 1) / stride) + 2,
    Math.ceil((y1 - y0 + 1) / stride) + 2,
    Math.ceil((z1 - z0 + 1) / stride) + 2,
    { voxelSizeMeters: VOX_M * stride, materialKeys: LANTERN_MATS },
  );

  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - x0) / stride) + 1,
      Math.floor((v.y - y0) / stride) + 1,
      Math.floor((v.z - z0) / stride) + 1,
      v.color,
      matId.get(v.material) || 1,
    );
  }

  const handle = buildCraftAssetHandle(LANTERN_SASH_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: LANTERN_SASH_ID,
    entryId: LANTERN_SASH_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT13',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return { grid, handle };
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, dyePalette } = synthesizeLampbornVoxels(opts);
  const wearable = {
    id: LANTERN_SASH_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX_M,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: bucketByBone(voxels),
  };

  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(opts.lodLevel) ? opts.lodLevel : (opts.lod === 1 ? 1 : 0);
  const { grid, handle } = createGridAndHandle(voxels, lodLevel);
  return {
    ...handle,
    stats: { ...(handle.stats || {}), drawBatches: handle.stats?.drawCalls ?? LANTERN_MATS.length },
    wearable,
    grid,
    materialKeys: LANTERN_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
