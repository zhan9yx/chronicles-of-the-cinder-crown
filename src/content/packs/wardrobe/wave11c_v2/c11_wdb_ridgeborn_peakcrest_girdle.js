/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_ridgeborn_peakcrest_girdle.js
 * Wave-27F Hero Wearable v3 Belt (waist_ornament, L3): Ridgeborn Peakcrest Girdle.
 * Reinforced woven alpine fabric girdle banded with riveted iron plates, granite stone studs,
 * a tall chevron peakcrest front buckle, lumbar anchor plate, and twin thigh-bound hip tassets.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';

const GIRDLE_ID = 'c11_wdb_ridgeborn_peakcrest_girdle';
const VOX_SIZE = 0.01;
const OFFSET_M = 0.036;
const RIDGE_MATS = Object.freeze(['fabric', 'iron', 'brass', 'stone']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GIRDLE_ID,
  entryId: GIRDLE_ID,
  label: 'Ridgeborn Peakcrest Girdle',
  labelZh: '岭裔峰徽铁扣宽腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE_ZONES,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wdb_ridgeborn_peakcrest_girdle.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function clampColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return (val >>> 0) & 0xffffff;
  if (typeof val === 'string') {
    const num = parseInt(val.replace(/^#/, ''), 16);
    if (Number.isFinite(num)) return (num >>> 0) & 0xffffff;
  }
  return fallback;
}

function mulRgb(c, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((c & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function toHex(c) {
  return '#' + c.toString(16).padStart(6, '0');
}

function generatePeakcrestGeometry(opts) {
  const pal = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const weaveBase = clampColor(pal.primary, 0x4b3b2f);
  const ironBase = clampColor(pal.metal, 0x5c6674);
  const brassBase = clampColor(pal.accent, 0xc99c42);
  const stoneBase = 0x8b9299;

  const dyePalette = {
    primary: toHex(weaveBase),
    secondary: toHex(ironBase),
    accent: toHex(brassBase),
    metal: toHex(ironBase),
  };

  const fDark = mulRgb(weaveBase, 0.56);
  const fMid = mulRgb(weaveBase, 0.84);
  const fMain = weaveBase;
  const fWarm = mulRgb(weaveBase, 1.24);
  const iDark = mulRgb(ironBase, 0.58);
  const iMain = ironBase;
  const iEdge = mulRgb(ironBase, 1.28);
  const bDark = mulRgb(brassBase, 0.68);
  const bMain = brassBase;
  const bBright = 0xf0cf75;
  const sDark = mulRgb(stoneBase, 0.68);
  const sMain = stoneBase;
  const sLight = 0xbec5cc;

  const voxels = new Map();
  const add = (x, y, z, color, material, bone = 'pelvis', region = 'PELVIS') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxels.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const noise3 = (x, y, z) => (Math.abs(x * 7 + y * 13 + z * 5) % 4);
  const pick3 = (x, y, z, lo, mid, hi) => {
    const n = noise3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
    return n === 0 ? lo : (n === 3 ? hi : mid);
  };

  // Reinforced waist girdle ring (y=95..105) clear of swinging thighs
  const cx = -0.5;
  const cz = -1.0;
  for (let y = 95; y <= 105; y += 1) {
    const b = y >= 99 ? 'spine' : 'pelvis';
    const r = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    for (let z = -15; z <= 13; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outer = (Math.abs(dx) / 19.8) ** 2.6 + (Math.abs(dz) / 12.4) ** 2.6;
        const inner = (Math.abs(dx) / 18.3) ** 2.6 + (Math.abs(dz) / 11.1) ** 2.6;
        if (outer > 1.0 || inner < 1.0) continue;

        const isIronRim = y === 95 || y === 105;
        const isPlateRib = Math.abs(Math.round(dx)) % 7 === 0;
        const isRivet = isPlateRib && (y === 97 || y === 103);
        const isStudBand = y === 100 && Math.abs(Math.round(dx)) % 7 === 3;

        if (isRivet) {
          add(x, y, z, bMain, 'brass', b, r);
        } else if (isStudBand) {
          add(x, y, z, pick3(x, y, z, sDark, sMain, sLight), 'stone', b, r);
        } else if (isIronRim || isPlateRib) {
          add(x, y, z, pick3(x, y, z, iDark, iMain, iEdge), 'iron', b, r);
        } else {
          add(x, y, z, pick3(x, y, z, fDark, fMain, fWarm), 'fabric', b, r);
        }
      }
    }
  }

  // Towering chevron mountain-peak buckle rising cleanly above front belt rim (y=94..111, z=10..12)
  for (let y = 94; y <= 111; y += 1) {
    const b = y >= 99 ? 'spine' : 'pelvis';
    const r = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const hw = y <= 101 ? 7 : Math.max(1, Math.round(7 - (y - 101) * 0.65));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const px = Math.round(cx + dx);
      const isSpineLine = Math.abs(dx) <= 1;
      const isRim = Math.abs(dx) >= hw - 1 || y === 94 || y === 111;
      const isPeakStone = y >= 100 && y <= 106 && Math.abs(dx) <= Math.max(0, 3 - Math.abs(y - 103));

      add(px, y, 10, iDark, 'iron', b, r);
      if (isPeakStone) {
        add(px, y, 11, y >= 104 ? sLight : sMain, 'stone', b, r);
        add(px, y, 12, sLight, 'stone', b, r);
      } else if (isRim) {
        add(px, y, 11, pick3(px, y, 11, bDark, bMain, bBright), 'brass', b, r);
        if (Math.abs(dx) === hw || y === 111) {
          add(px, y, 12, bBright, 'brass', b, r);
        }
      } else if (isSpineLine) {
        add(px, y, 11, bMain, 'brass', b, r);
      } else {
        add(px, y, 11, pick3(px, y, 11, iDark, iMain, iEdge), 'iron', b, r);
      }
    }
  }

  // Lumbar forged-iron anchor plate across lower back (z=-12..-13, y=97..104)
  for (let y = 97; y <= 104; y += 1) {
    const b = y >= 99 ? 'spine' : 'pelvis';
    const r = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    for (let x = -8; x <= 7; x += 1) {
      const isFrame = y === 97 || y === 104 || x === -8 || x === 7;
      const isStoneInlay = Math.abs(x + 0.5) <= 2.5 && y >= 99 && y <= 102;
      add(x, y, -12, isFrame ? iDark : fMid, isFrame ? 'iron' : 'fabric', b, r);
      add(x, y, -13, isStoneInlay ? sMain : (isFrame ? bMain : iMain), isStoneInlay ? 'stone' : (isFrame ? 'brass' : 'iron'), b, r);
    }
  }

  // Twin armored hip tassets flared clear in front of thighs (y=86..95, z=11..12)
  const attachTasset = (side) => {
    const bone = 'pelvis';
    const region = 'PELVIS';
    const xInner = side < 0 ? -15 : 8;
    const xOuter = side < 0 ? -9 : 14;

    for (let x = xInner; x <= xOuter; x += 1) {
      add(x, 95, 10, iDark, 'iron', 'pelvis', 'PELVIS');
      add(x, 95, 11, iDark, 'iron', 'pelvis', 'PELVIS');
      add(x, 95, 12, iDark, 'iron', 'pelvis', 'PELVIS');
      add(x, 96, 11, fMid, 'fabric', 'pelvis', 'PELVIS');
      add(x, 96, 10, fMid, 'fabric', 'pelvis', 'PELVIS');
    }

    for (let y = 90; y <= 94; y += 1) {
      const taper = y <= 91 ? 1 : 0;
      const lo = xInner + taper;
      const hi = xOuter - taper;
      for (let x = lo; x <= hi; x += 1) {
        const isEdge = x === lo || x === hi || y === 90;
        const isChevron = (y === 92 || y === 93) && Math.abs(x - (lo + hi) * 0.5) <= 1.2;
        add(x, y, 12, isEdge ? iDark : fDark, isEdge ? 'iron' : 'fabric', bone, region);
        add(x, y, 13, isChevron ? bMain : (isEdge ? iEdge : pick3(x, y, 13, fMid, fMain, fWarm)), isChevron ? 'brass' : (isEdge ? 'iron' : 'fabric'), bone, region);
      }
    }
  };
  attachTasset(-1);
  attachTasset(1);

  // Prune floating / disconnected 6-connected voxels
  {
    const visited = new Set();
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    let best = null;
    for (const startKey of voxels.keys()) {
      if (visited.has(startKey)) continue;
      const comp = [];
      const q = [startKey];
      visited.add(startKey);
      while (q.length) {
        const k = q.pop();
        comp.push(k);
        const v = voxels.get(k);
        for (const [dx, dy, dz] of dirs) {
          const nk = `${v.x + dx},${v.y + dy},${v.z + dz}`;
          if (voxels.has(nk) && !visited.has(nk)) {
            visited.add(nk);
            q.push(nk);
          }
        }
      }
      if (!best || comp.length > best.length) best = comp;
    }
    if (best) {
      const keep = new Set(best);
      for (const k of [...voxels.keys()]) {
        if (!keep.has(k)) voxels.delete(k);
      }
    }
  }

  return { voxels: Array.from(voxels.values()), dyePalette };
}

function partitionByBone(list) {
  const map = new Map();
  for (const item of list) {
    if (!map.has(item.bone)) map.set(item.bone, []);
    map.get(item.bone).push(item);
  }
  return Array.from(map.entries()).map(([bone, voxels]) => ({ bone, voxels }));
}

function buildLodArtifacts(voxels, lodLevel) {
  let loX = Infinity, hiX = -Infinity, loY = Infinity, hiY = -Infinity, loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }

  const div = lodLevel >= 1 ? 2 : 1;
  const idxMap = new Map(RIDGE_MATS.map((m, i) => [m, i + 1]));
  const grid = new VoxelCraftGrid(
    Math.ceil((hiX - loX + 1) / div) + 2,
    Math.ceil((hiY - loY + 1) / div) + 2,
    Math.ceil((hiZ - loZ + 1) / div) + 2,
    { voxelSizeMeters: VOX_SIZE * div, materialKeys: RIDGE_MATS },
  );

  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - loX) / div) + 1,
      Math.floor((v.y - loY) / div) + 1,
      Math.floor((v.z - loZ) / div) + 1,
      v.color,
      idxMap.get(v.material) || 1,
    );
  }
  grid.pruneFloatingVoxels({ policy: 'largest_component' });

  const handle = buildCraftAssetHandle(GIRDLE_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: GIRDLE_ID,
    entryId: GIRDLE_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  });

  return { grid, handle };
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { voxels, dyePalette } = generatePeakcrestGeometry(o);
  const wearable = {
    id: GIRDLE_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: partitionByBone(voxels),
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(o.lodLevel) ? o.lodLevel : (o.lod === 1 ? 1 : 0);
  const { grid, handle } = buildLodArtifacts(voxels, lodLevel);
  return {
    ...handle,
    stats: { ...(handle.stats || {}), drawBatches: handle.stats?.drawCalls ?? RIDGE_MATS.length },
    wearable,
    grid,
    materialKeys: RIDGE_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
