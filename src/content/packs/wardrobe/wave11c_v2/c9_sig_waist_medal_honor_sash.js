/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_waist_medal_honor_sash.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Medal Honor Sash.
 * Pleated royal crimson silk ceremonial sash with double beaded gold brocade borders,
 * central ruby-inlaid brass crest clasp, twin braided gold cord swags, and five
 * separate hanging silk ribbons bearing star and circular honor medallions.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HONOR_ID = 'c9_sig_waist_medal_honor_sash';
const CELL_M = 0.01;
const SASH_MATS = Object.freeze(['silk', 'brass', 'glaze']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HONOR_ID,
  entryId: HONOR_ID,
  label: 'Medal Honor Sash',
  labelZh: '勋章荣誉礼仪腰带',
  hostSlot: 'lower_outfit',
  slot: 'waist_ornament',
  mountSlot: 'skirt',
  mountSlots: Object.freeze(['skirt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: CELL_M,
  materialId: 'silk',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze(['pelvis']),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mulHex(hex, f) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

function weaveShade(hex, x, y, z) {
  const k = (((x >> 1) * 19 + (y >> 1) * 53 + (z >> 1) * 89) & 7) / 7;
  return mulHex(hex, 0.91 + k * 0.16);
}

function ribbonBone(x, y) {
  if (y >= 91) return ['pelvis', 'PELVIS'];
  return x <= -1 ? ['thigh.L', 'THIGH_L'] : ['thigh.R', 'THIGH_R'];
}

export function build(options = {}) {
  const params = options && typeof options === 'object' ? options : {};
  const dp = params?.dyePalette && typeof params.dyePalette === 'object' ? params.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0x821d2b);
  const wine = mulHex(crimson, 0.62);
  const gold = normalizeHexNumber(dp.metal, 0xdba942);
  const goldLight = 0xf5cf6e;
  const ruby = normalizeHexNumber(dp.accent, 0xe8384d);
  const pal = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(ruby),
    metal: hexNumberToString(gold),
  };

  const cloud = new Map();
  const put = (x, y, z, color, material, forceBone = null, forceRegion = null) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const [b, reg] = forceBone ? [forceBone, forceRegion] : ribbonBone(ix, iy);
    cloud.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: b, region: reg });
  };

  const cx = -0.5;
  const cz = -1.0;

  // 1. Pleated royal crimson silk cummerbund/sash (y=88..101) with double gold brocade rims
  for (let y = 88; y <= 101; y += 1) {
    const rim = y <= 89 || y >= 100;
    const fold = y === 92 || y === 95 || y === 98;
    const [b, reg] = ['pelvis', 'PELVIS'];
    for (let x = -21; x <= 20; x += 1) {
      for (let z = -14; z <= 12; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 19.4) ** 2 + (dz / 12.4) ** 2 < 1.0) continue;
        const rxOut = rim ? 21.4 : 21.0;
        const rzOut = rim ? 14.2 : 13.8;
        if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
        const ang = Math.atan2(dz, dx);
        if (rim) {
          const bead = ((Math.round(ang * 16) + y) & 1) === 0;
          put(x, y, z, weaveShade(bead ? goldLight : gold, x, y, z), 'brass', b, reg);
        } else {
          put(x, y, z, weaveShade(fold ? wine : crimson, x, y, z), 'silk', b, reg);
        }
      }
    }
  }

  // 2. Central front brass honor crest clasp with faceted ruby glaze cabochon (y=90..99)
  for (let y = 90; y <= 99; y += 1) {
    const [b, reg] = ['pelvis', 'PELVIS'];
    for (let x = -5; x <= 4; x += 1) {
      const r = Math.hypot((x - cx) * 0.95, (y - 94.5) * 0.95);
      if (r > 4.6) continue;
      const isGem = r <= 2.0;
      const isOuter = r >= 3.2;
      put(x, y, 12, weaveShade(isGem ? ruby : gold, x, y, 12), isGem ? 'glaze' : 'brass', b, reg);
      if (r <= 3.8) {
        put(x, y, 13, weaveShade(isGem ? ruby : (isOuter ? goldLight : gold), x, y, 13), isGem ? 'glaze' : 'brass', b, reg);
      }
      if (r <= 1.5) {
        put(x, y, 14, weaveShade(ruby, x, y, 14), 'glaze', b, reg);
      }
    }
  }

  // 3. Twin braided gold cord swags looping from central clasp to hips
  for (const sgn of [-1, 1]) {
    for (let step = 0; step <= 20; step += 1) {
      const t = step / 20;
      const ang = Math.PI * 0.5 - sgn * (0.20 + t * 0.72);
      const sx = cx + Math.cos(ang) * 20.1;
      const sz = cz + Math.sin(ang) * 12.9;
      const sy = 94.5 - Math.sin(t * Math.PI) * 3.8;
      put(sx, sy, sz, step % 2 === 0 ? goldLight : gold, 'brass', 'pelvis', 'PELVIS');
      put(sx, sy - 1, sz, gold, 'brass', 'pelvis', 'PELVIS');
    }
  }

  // 4. Five separate hanging crimson silk ribbons with beveled star & circular honor medallions
  const specs = [
    { xOff: -12, drop: 13, star: false, rad: 2.5 },
    { xOff: -6, drop: 15, star: true, rad: 2.9 },
    { xOff: -0.5, drop: 18, star: true, rad: 3.3 },
    { xOff: 5, drop: 15, star: true, rad: 2.9 },
    { xOff: 11, drop: 13, star: false, rad: 2.5 },
  ];

  for (const sp of specs) {
    const dx = sp.xOff - cx;
    const zBase = Math.max(10, Math.round(cz + 13.2 * Math.sqrt(Math.max(0.25, 1 - (dx / 21.0) ** 2))));
    // Clasp bar anchored cleanly on lower sash rim
    for (let ux = -1; ux <= 1; ux += 1) {
      put(sp.xOff + ux, 89, zBase, goldLight, 'brass', (sp.xOff + ux) < 0 ? 'thigh.L' : 'thigh.R', (sp.xOff + ux) < 0 ? 'THIGH_L' : 'THIGH_R');
      put(sp.xOff + ux, 88, zBase, gold, 'brass', (sp.xOff + ux) < 0 ? 'thigh.L' : 'thigh.R', (sp.xOff + ux) < 0 ? 'THIGH_L' : 'THIGH_R');
    }
    const medalCy = 88 - sp.drop + sp.rad;
    const ribBot = Math.round(medalCy + sp.rad - 0.5);
    for (let y = ribBot; y <= 87; y += 1) {
      for (let ux = -1; ux <= 1; ux += 1) {
        const edge = Math.abs(ux) === 1;
        put(sp.xOff + ux, y, zBase, weaveShade(edge ? gold : crimson, sp.xOff + ux, y, zBase), edge ? 'brass' : 'silk');
        if (zBase >= 11) {
          put(sp.xOff + ux, y, zBase - 1, weaveShade(wine, sp.xOff + ux, y, zBase - 1), 'silk');
        }
      }
    }
    // Suspension ring
    put(sp.xOff, ribBot - 1, zBase + 1, goldLight, 'brass');
    // Medallion disc / 8-point star
    const rc = Math.ceil(sp.rad);
    for (let dy = -rc; dy <= rc; dy += 1) {
      for (let ux = -rc; ux <= rc; ux += 1) {
        const r = Math.hypot(ux, dy);
        const inside = sp.star
          ? r <= sp.rad * (0.76 + 0.24 * Math.cos(Math.atan2(dy, ux) * 4))
          : r <= sp.rad;
        if (!inside) continue;
        const mx = Math.round(sp.xOff + ux);
        const my = Math.round(medalCy + dy);
        const isRuby = r <= sp.rad * 0.45;
        put(mx, my, zBase, weaveShade(gold, mx, my, zBase), 'brass');
        put(mx, my, zBase + 1, weaveShade(isRuby ? ruby : (r <= sp.rad * 0.72 ? goldLight : gold), mx, my, zBase + 1), isRuby ? 'glaze' : 'brass');
        if (isRuby) {
          put(mx, my, zBase + 2, ruby, 'glaze');
        }
      }
    }
  }

  const voxels = [...cloud.values()];
  const groups = new Map();
  const dedup = new Map();
  for (const v of cloud.values()) {
    let { x, y, z, bone, region } = v;
    if (bone === 'pelvis' && y <= 92) {
      bone = x < 0 ? 'thigh.L' : 'thigh.R';
      region = x < 0 ? 'THIGH_L' : 'THIGH_R';
      if (y === 92 && z > 0 && z < 10) z += 1;
    }
    const key = `${x},${y},${z}`;
    if (!dedup.has(key)) dedup.set(key, { ...v, x, y, z, bone, region });
  }
  for (const v of dedup.values()) {
    if (!groups.has(v.bone)) groups.set(v.bone, []);
    groups.get(v.bone).push(v);
  }
  const wearable = {
    id: HONOR_ID,
    name: HONOR_ID,
    voxelSizeMeters: CELL_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'skirt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...groups.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
  if (params.mode === 'wearable') return wearable;

  const lodLevel = params.lodLevel ?? params.lod ?? 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const k = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / k)),
    Math.max(1, Math.ceil((maxY - minY + 1) / k)),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / k)),
    { voxelSizeMeters: CELL_M * k, materialKeys: [...SASH_MATS] },
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX) / k),
      Math.floor((v.y - minY) / k),
      Math.floor((v.z - minZ) / k),
      v.color,
      SASH_MATS.indexOf(v.material) + 1,
    );
  }
  const handle = buildCraftAssetHandle(HONOR_ID, grid, {
    lodLevel,
    id: HONOR_ID,
    entryId: HONOR_ID,
    slot: 'waist_ornament',
    hostSlot: 'lower_outfit',
    mountSlots: ['skirt'],
    layer: 3,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? SASH_MATS.length },
    wearable,
    grid,
    materialKeys: SASH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
