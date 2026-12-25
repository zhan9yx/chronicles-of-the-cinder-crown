/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_tiefling_crimson_festshawl.js
 * Wave-27E Hero Wearable v3 Cape: Tiefling Crimson Festshawl.
 * Asymmetric festival brocade shoulder shawl with diagonal sweeping back panel,
 * brass crescent brooch clasp, plum lining, and knotted diamond-fringed hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FEST_ID = 'c11_wdb_tiefling_crimson_festshawl';
const UNIT = 0.01;
const MIN_GAP = 0.03;
const SHAWL_MATS = Object.freeze(['silk', 'fabric', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: FEST_ID,
  entryId: FEST_ID,
  label: 'Tiefling Crimson Festshawl',
  labelZh: 'Tiefling Crimson Festshawl',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: MIN_GAP,
  clearanceM: MIN_GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_open', 'front_drape', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rgbScale(c, s) {
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * s)));
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * s)));
  const b = Math.min(255, Math.max(0, Math.round((c & 255) * s)));
  return (r << 16) | (g << 8) | b;
}

function generateFestshawl(dye) {
  const d = dye && typeof dye === 'object' ? dye : {};
  const crimson = normalizeHexNumber(d.primary, 0xa11c30);
  const plum = normalizeHexNumber(d.secondary, 0x471426);
  const brass = normalizeHexNumber(d.metal, 0xd9ab3e);

  const silkRamp = [
    rgbScale(crimson, 0.72),
    rgbScale(crimson, 0.88),
    crimson,
    rgbScale(crimson, 1.15),
    rgbScale(crimson, 1.3),
  ];
  const plumRamp = [
    rgbScale(plum, 0.76),
    plum,
    rgbScale(plum, 1.24),
  ];
  const brassRamp = [
    rgbScale(brass, 0.72),
    brass,
    rgbScale(brass, 1.2),
    0xf2d272,
  ];

  const palette = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(plum),
    metal: hexNumberToString(brass),
  };

  const buckets = new Map();
  const stamp = (x, y, z, color, material, drape) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    const obj = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region: 'BACK',
    };
    if (drape && iz <= -14) obj.cloth = true;
    buckets.set(`${ix},${iy},${iz}`, obj);
  };

  // Asymmetric high-wrapped plum & crimson neck collar ring (y = 146..153)
  let theta = 0;
  while (theta < 360) {
    const rad = (theta * Math.PI) / 180;
    const cs = Math.cos(rad);
    const sn = Math.sin(rad);
    const topY = 151 + Math.round(cs * 1.5);
    for (let y = 146; y <= topY; y += 1) {
      if (sn > 0.72 && y > 148 && Math.abs(cs) < 0.3) continue;
      for (let rStep = 0; rStep <= 2; rStep += 1) {
        const px = cs * (10.0 + rStep * 1.3 + (151 - y) * 0.65);
        const pz = -1.5 + sn * (7.2 + rStep * 1.1 + (151 - y) * 0.35);
        if (y <= 148 && pz >= -10 && pz <= 6 && Math.abs(px) <= 18) continue;
        const edgeGold = (y === topY || y === 146) && rStep === 2;
        const mat = edgeGold ? 'brass' : (y >= 148 ? 'fabric' : 'silk');
        const col = edgeGold
          ? brassRamp[(Math.floor(theta / 10)) % 3]
          : (mat === 'fabric' ? plumRamp[(y + rStep) % 3] : silkRamp[1 + ((Math.floor(theta / 18) + y) % 3)]);
        stamp(px, y, pz, col, mat, false);
      }
    }
    theta += 3;
  }

  // Diagonal chest sash strictly forward of chest (z = 10..11, y = 135..147)
  for (let x = -17; x <= 16; x += 1) {
    const yLo = 136 + Math.round((x + 17) * 0.14);
    const yHi = Math.min(147, yLo + 6);
    for (let y = yLo; y <= yHi; y += 1) {
      const zFront = Math.abs(x) <= 12 ? 10 + (Math.abs(x) <= 6 ? 1 : 0) : 9;
      const onDiamond = ((x + y) % 7 === 0) || ((x - y) % 7 === 0);
      stamp(x, y, zFront, onDiamond ? brassRamp[2] : silkRamp[2 + (Math.abs(x) % 2)], onDiamond ? 'brass' : 'silk', false);
    }
  }
  // Connect sash to collar across shoulders (rigid bridge strictly above shoulder/upperArm, y = 146..147)
  for (let x = -19; x <= 18; x += 1) {
    const absX = Math.abs(x);
    if (absX < 12 || absX > 19) continue;
    for (let z = -15; z <= 10; z += 1) {
      const yy = 146;
      stamp(x, yy, z, silkRamp[2 + (Math.abs(z) % 2)], 'silk', false);
      stamp(x, yy + 1, z, silkRamp[1 + (Math.abs(z) % 2)], 'silk', false);
    }
  }
  // Connect rear edge of shoulder bridge down into the top of the brocade drape (y = 140..146, z = -15..-13)
  for (let x = -20; x <= 19; x += 1) {
    for (let y = 140; y <= 146; y += 1) {
      stamp(x, y, -14, silkRamp[2], 'silk', false);
      stamp(x, y, -15, silkRamp[1], 'silk', false);
    }
  }
  // Connect front sash edges up to the shoulder bridge (x = -16..-10, 10..15)
  for (const fx of [-15, -14, -13, -12, -11, -10, 10, 11, 12, 13, 14, 15]) {
    for (let y = 141; y <= 146; y += 1) {
      stamp(fx, y, 10, silkRamp[2], 'silk', false);
    }
  }
  // Ornate brass crescent brooch firmly seated against the chest sash (x = -11..-4, y = 136..143, z = 11..12)
  for (let bx = -11; bx <= -4; bx += 1) {
    for (let by = 136; by <= 143; by += 1) {
      const dOuter = Math.hypot(bx + 7.5, by - 139.5);
      const dInner = Math.hypot(bx + 6.2, by - 139.5);
      if (dOuter <= 3.6 && dInner >= 1.9) {
        stamp(bx, by, 10, brassRamp[1], 'brass', false);
        stamp(bx, by, 11, brassRamp[3], 'brass', false);
        stamp(bx, by, 12, brassRamp[2], 'brass', false);
      }
    }
  }

  // Asymmetric sweeping brocade back panel (cloth: true, strictly z <= -14)
  for (let y = 54; y <= 140; y += 1) {
    const progress = (140 - y) / 86;
    const xMin = -21 - Math.round(Math.sin(progress * Math.PI * 0.85) * 6.5);
    const xMax = 21 - Math.round(Math.max(0, progress - 0.15) * 18.0);
    if (xMax < xMin) continue;

    for (let x = xMin; x <= xMax; x += 1) {
      const fracX = (x - xMin) / Math.max(1, xMax - xMin);
      const hemY = 54 + Math.round(Math.pow(fracX, 1.15) * 42) + Math.round(Math.sin(fracX * Math.PI * 5) * 2.0);
      if (y < hemY) continue;

      const waveZ = Math.sin(x * 0.28 + progress * 3.0) * (1.2 + progress * 1.4);
      const zBack = Math.min(-14, Math.round(-15.0 - progress * 3.8 + waveZ * 0.5));
      const isFringe = y <= hemY + 3 && ((x % 2 === 0) || y === hemY + 3);
      const isBorder = y <= hemY + 6 || x <= xMin + 2 || x >= xMax - 2;
      const isBrocade = !isBorder && ((Math.abs(x * 2 + y) % 13 === 0) || (Math.abs(x * 2 - y) % 13 === 0));

      for (let dz = 0; dz < 2; dz += 1) {
        const pz = zBack - dz;
        if (pz > -14) continue;
        let mat = 'silk';
        let col = silkRamp[Math.min(4, Math.max(0, 2 + Math.round(waveZ * 0.7)))];
        if (isFringe) {
          mat = 'brass';
          col = brassRamp[y <= hemY + 1 ? 3 : 1];
        } else if (isBrocade && dz === 1) {
          mat = 'brass';
          col = brassRamp[2];
        } else if (isBorder) {
          mat = 'fabric';
          col = plumRamp[(dz + Math.abs(x)) % 3];
        }
        stamp(x, y, pz, col, mat, y <= 137);
      }
    }
  }

  // Prune floating / disconnected 6-connected voxels
  {
    const visited = new Set();
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    let best = null;
    for (const startKey of buckets.keys()) {
      if (visited.has(startKey)) continue;
      const comp = [];
      const q = [startKey];
      visited.add(startKey);
      while (q.length) {
        const k = q.pop();
        comp.push(k);
        const v = buckets.get(k);
        for (const [dx, dy, dz] of dirs) {
          const nk = `${v.x + dx},${v.y + dy},${v.z + dz}`;
          if (buckets.has(nk) && !visited.has(nk)) {
            visited.add(nk);
            q.push(nk);
          }
        }
      }
      if (!best || comp.length > best.length) best = comp;
    }
    if (best) {
      const keep = new Set(best);
      for (const k of [...buckets.keys()]) {
        if (!keep.has(k)) buckets.delete(k);
      }
    }
  }

  return { voxels: [...buckets.values()], palette };
}

function buildLodGrid(voxels, matKeys, lod) {
  const subset = lod >= 1
    ? voxels.filter((v) => ((v.x + v.y + v.z) & 1) === 0 || v.material === 'brass')
    : voxels;
  const src = subset.length > 0 ? subset : voxels;

  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < src.length; i += 1) {
    const p = src[i];
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.z < z0) z0 = p.z;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
    if (p.z > z1) z1 = p.z;
  }

  const g = new VoxelCraftGrid(x1 - x0 + 5, y1 - y0 + 5, z1 - z0 + 5, {
    voxelSizeMeters: UNIT,
    materialKeys: matKeys,
  });
  const lut = new Map(matKeys.map((k, idx) => [k, idx + 1]));
  for (let i = 0; i < src.length; i += 1) {
    const p = src[i];
    g.set(p.x - x0 + 2, p.y - y0 + 2, p.z - z0 + 2, p.color, lut.get(p.material) || 1);
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, palette } = generateFestshawl(opts.dyePalette);

  const wearable = {
    id: FEST_ID,
    name: FEST_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = buildLodGrid(voxels, SHAWL_MATS, lodLevel);
  const handle = buildCraftAssetHandle(FEST_ID, grid, {
    lodLevel,
    id: FEST_ID,
    entryId: FEST_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'cape',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: MIN_GAP,
    clearanceM: MIN_GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? SHAWL_MATS.length },
    wearable,
    grid,
    materialKeys: SHAWL_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
