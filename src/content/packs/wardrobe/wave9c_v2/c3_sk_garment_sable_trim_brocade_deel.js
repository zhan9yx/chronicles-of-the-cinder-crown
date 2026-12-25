/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_sk_garment_sable_trim_brocade_deel.js
 * Wave-27D Hero Wearable v3 Upper Outfit (outer_top, L2): Sable-Trim Brocade Deel.
 * Authentic diagonal right-over-left overlapping brocade silk lapel with brass frog buttons,
 * plush sculpted sable fur collar, cuffs, and hem border, crimson waist sash, split riding skirts.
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

const DEEL_ID = 'c3_sk_garment_sable_trim_brocade_deel';
const VM = 0.01;
const DEEL_LAYER = 2;
const DEEL_MATS = Object.freeze(['silk', 'fur', 'brass', 'fabric']);
const DEEL_MAT_NUM = Object.freeze({ silk: 1, fur: 2, brass: 3, fabric: 4 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DEEL_ID,
  entryId: DEEL_ID,
  label: 'Sable-Trim Brocade Deel',
  labelZh: '貂皮滚边织锦长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: DEEL_LAYER,
  layerToken: 'L2',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VM,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/neutral_steppe_nomad_khanate/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function steppePalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const jade = normalizeHexNumber(s.primary, 0x195663);
  const crimson = normalizeHexNumber(s.secondary, 0xb23e28);
  const sable = normalizeHexNumber(s.accent, 0x3f291c);
  const gilt = normalizeHexNumber(s.metal, 0xdfa942);
  return {
    primary: hexNumberToString(jade),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(sable),
    metal: hexNumberToString(gilt),
    p: {
      jadeHi: scaleLinearHex(jade, 1.24),
      jadeMid: jade,
      jadeLo: scaleLinearHex(jade, 0.68),
      jadeDeep: scaleLinearHex(jade, 0.52),
      crimsonHi: scaleLinearHex(crimson, 1.18),
      crimsonMid: crimson,
      crimsonLo: scaleLinearHex(crimson, 0.68),
      sableHi: scaleLinearHex(sable, 1.28),
      sableMid: sable,
      sableLo: scaleLinearHex(sable, 0.65),
      giltHi: scaleLinearHex(gilt, 1.18),
      giltMid: gilt,
      giltLo: scaleLinearHex(gilt, 0.72),
    },
  };
}

function steppeRegion(bone, z) {
  if (bone === 'pelvis') return 'PELVIS';
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'chest') return z < -1 ? 'BACK' : 'CHEST';
  if (bone === 'shoulder.L' || bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'shoulder.R' || bone === 'upperArm.R') return 'UPPER_ARM_R';
  if (bone === 'forearm.L') return 'FOREARM_L';
  if (bone === 'forearm.R') return 'FOREARM_R';
  return 'CHEST';
}

function weaveTone(x, y, z, a, b, mod = 3) {
  const v = Math.floor((x + 128) / mod) * 3 + Math.floor((y + 128) / mod) * 5 + Math.floor((z + 128) / mod);
  return (v & 1) === 0 ? a : b;
}

function deelNorm(dx, dz, rx, rz, p = 2.9) {
  return Math.pow(Math.abs(dx) / rx, p) + Math.pow(Math.abs(dz) / rz, p);
}

function generateDeelWearable(options) {
  const pal = steppePalette(options);
  const p = pal.p;
  const store = new Map();
  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: steppeRegion(bone, iz) });
  };

  // Floor-skimming split riding deel robe (y = 58..148)
  for (let y = 58; y <= 148; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    let rx = 20.0;
    let rzF = 12.6;
    let rzB = 13.8;
    if (y < 86) {
      const u = (86 - y) / 28;
      rx = 20.4 + u * 4.4;
      rzF = 12.8 + u * 6.4;
      rzB = 15.0 + u * 9.0;
    } else if (y <= 98) {
      const u = (y - 86) / 12;
      rx = 20.2 - u * 1.4;
      rzF = 12.2 - u * 0.6;
      rzB = 13.4 - u * 0.6;
    } else if (y <= 115) {
      const u = (y - 98) / 17;
      rx = 18.8 + u * 1.8;
      rzF = 11.4 + u * 1.4;
      rzB = 12.8 + u * 1.2;
    } else if (y <= 140) {
      const u = (y - 115) / 25;
      const swell = Math.sin(u * Math.PI * 0.85) * 1.3;
      rx = 20.8 + swell;
      rzF = 12.8 + swell * 0.7;
      rzB = 13.8 + swell * 0.5;
    } else if (y <= 145) {
      const u = (y - 140) / 5;
      rx = 21.4 - u * 2.2;
      rzF = 12.6 - u * 1.2;
      rzB = 13.8 - u * 1.2;
    } else {
      rx = 13.2;
      rzF = 9.6;
      rzB = 12.4;
    }

    const wall = y > 145 ? 2.2 : 1.5;
    const isSash = y >= 97 && y <= 104;
    const isCollar = y > 144;
    const isFurHem = y <= 62;

    for (let z = -26; z <= 23; z += 1) {
      const dz = z + 0.5;
      const rz = dz >= 0 ? rzF : rzB;
      for (let x = -27; x <= 26; x += 1) {
        const dx = x + 0.5;
        if (deelNorm(dx, dz, rx, rz, 2.9) > 1.0) continue;
        if (deelNorm(dx, dz, Math.max(2, rx - wall), Math.max(2, rz - wall), 2.9) < 1.0) continue;

        if (y <= 82 && Math.abs(dz) <= 4.4) continue;
        if (y >= 120 && y <= 144 && Math.abs(dx) > rx - 4.4 && dz >= -10.5 && dz <= 7.5) continue;
        if (y >= 142 && Math.abs(dx) < 8.4 && dz > -8.0 && dz < 4.5) continue;

        let color = weaveTone(x, y, z, p.jadeMid, p.jadeHi, 6);
        let mat = 'silk';

        const lapelX = 11.0 - (y - 105) * 0.44;
        const onLapel = dz > 4 && y >= 105 && y <= 142 && Math.abs(dx - lapelX) <= 1.8;
        const isMedallion = ((Math.abs(x) % 8 === 0 || Math.abs(x) % 8 === 1) && (y % 9 === 0 || y % 9 === 1));

        if (isCollar) {
          color = weaveTone(x, y, z, p.sableMid, p.sableHi, 2);
          mat = 'fur';
        } else if (isSash) {
          const isBeltClasp = dz > 4 && Math.abs(dx) <= 2.6 && y >= 99 && y <= 102;
          color = isBeltClasp ? weaveTone(x, y, z, p.giltHi, p.giltMid, 2) : weaveTone(x, y, z, p.crimsonMid, p.crimsonHi, 2);
          mat = isBeltClasp ? 'brass' : 'fabric';
        } else if (onLapel) {
          const isFrog = (y % 7 === 0);
          color = isFrog ? p.giltHi : weaveTone(x, y, z, p.sableMid, p.sableLo, 2);
          mat = isFrog ? 'brass' : 'fur';
          if (isFrog) put(x, y, z + 1, p.giltHi, 'brass', bone);
        } else if (isFurHem) {
          color = weaveTone(x, y, z, p.sableMid, p.sableHi, 2);
          mat = 'fur';
        } else if (isMedallion) {
          color = y % 18 < 9 ? p.giltLo : p.jadeLo;
          mat = y % 18 < 9 ? 'brass' : 'silk';
        } else if (y <= 66) {
          color = p.jadeDeep;
        }
        put(x, y, z, color, mat, bone);
      }
    }
  }

  // Flowing nomad sleeves ending in plush flared sable fur cuffs (y=98..145)
  for (const side of [-1, 1]) {
    const shBone = side < 0 ? 'shoulder.L' : 'shoulder.R';
    const uaBone = side < 0 ? 'upperArm.L' : 'upperArm.R';
    const faBone = side < 0 ? 'forearm.L' : 'forearm.R';

    // Rounded organic shoulder transition sloping from collar/chest down to sleeve top
    const xBase = side < 0 ? -19 : 18;
    for (let k = 0; k <= 8; k += 1) {
      const f = k / 8;
      const x = xBase + side * k;
      const yTop = Math.round(146 - f * f * 5);
      const yBot = yTop - 2;
      const zHalf = 9.2 - f * 1.4;
      const zMid = -1.6;
      for (let z = -11; z <= 8; z += 1) {
        const dz = z - zMid;
        if (Math.abs(dz) > zHalf) continue;
        const drop = Math.round(Math.pow(Math.abs(dz) / Math.max(1, zHalf), 2.4) * 2);
        for (let y = yBot - drop; y <= yTop - drop; y += 1) {
          put(x, y, z, weaveTone(x, y, z, p.jadeHi, p.jadeMid, 5), 'silk', shBone);
        }
      }
    }

    // Sleeve shell (y=98..144)
    for (let y = 98; y <= 144; y += 1) {
      const isFore = y < 112;
      const cxL = isFore ? -27.0 - (112 - y) * 0.22 : -21.5 - (140 - y) * 0.19;
      const cxS = side < 0 ? cxL : -1.0 - cxL;
      const czS = isFore ? -1.5 + (112 - y) * 0.30 : -1.8;
      const isCuff = y <= 105;
      const rxS = isCuff ? 8.2 : 7.8;
      const rzS = isCuff ? 9.6 : 9.2;
      const bone = isFore ? faBone : uaBone;

      for (let x = Math.floor(cxS - rxS - 1); x <= Math.ceil(cxS + rxS + 1); x += 1) {
        if (y >= 118 && (side < 0 ? x > -20 : x < 19)) continue;
        for (let z = Math.floor(czS - rzS - 1); z <= Math.ceil(czS + rzS + 1); z += 1) {
          const dx = x - cxS;
          const dz = z - czS;
          if (deelNorm(dx, dz, rxS, rzS, 2.8) > 1.0) continue;
          if (deelNorm(dx, dz, rxS - 1.5, rzS - 1.5, 2.8) < 1.0) continue;
          let col = weaveTone(x, y, z, p.jadeMid, p.jadeLo, 5);
          let mat = 'silk';
          if (isCuff) {
            col = y === 105 ? p.giltMid : weaveTone(x, y, z, p.sableMid, p.sableHi, 4);
            mat = y === 105 ? 'brass' : 'fur';
          }
          put(x, y, z, col, mat, bone);
        }
      }
    }
  }

  // Prune floating / disconnected 6-connected voxels
  {
    const visited = new Set();
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    let best = null;
    for (const startKey of store.keys()) {
      if (visited.has(startKey)) continue;
      const comp = [];
      const q = [startKey];
      visited.add(startKey);
      while (q.length) {
        const k = q.pop();
        comp.push(k);
        const v = store.get(k);
        for (const [dx, dy, dz] of dirs) {
          const nk = `${v.x + dx},${v.y + dy},${v.z + dz}`;
          if (store.has(nk) && !visited.has(nk)) {
            visited.add(nk);
            q.push(nk);
          }
        }
      }
      if (!best || comp.length > best.length) best = comp;
    }
    if (best) {
      const keep = new Set(best);
      for (const k of [...store.keys()]) {
        if (!keep.has(k)) store.delete(k);
      }
    }
  }

  const byBone = new Map();
  for (const v of store.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: DEEL_ID,
    name: DEEL_ID,
    voxelSizeMeters: VM,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: DEEL_LAYER,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...store.values()] };
}

function buildDeelGrid(voxels, lodLevel) {
  let xMin = Infinity, yMin = Infinity, zMin = Infinity;
  let xMax = -Infinity, yMax = -Infinity, zMax = -Infinity;
  for (const v of voxels) {
    if (v.x < xMin) xMin = v.x;
    if (v.y < yMin) yMin = v.y;
    if (v.z < zMin) zMin = v.z;
    if (v.x > xMax) xMax = v.x;
    if (v.y > yMax) yMax = v.y;
    if (v.z > zMax) zMax = v.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const vol = new VoxelCraftGrid(
    Math.ceil((xMax - xMin + 1) / div) + 2,
    Math.ceil((yMax - yMin + 1) / div) + 2,
    Math.ceil((zMax - zMin + 1) / div) + 2,
    { voxelSizeMeters: VM * div, materialKeys: DEEL_MATS }
  );
  for (const v of voxels) {
    vol.set(
      Math.floor((v.x - xMin) / div) + 1,
      Math.floor((v.y - yMin) / div) + 1,
      Math.floor((v.z - zMin) / div) + 1,
      v.color,
      DEEL_MAT_NUM[v.material] || 1
    );
  }
  vol.pruneFloatingVoxels({ policy: 'largest_component' });
  return vol;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = generateDeelWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const grid = buildDeelGrid(voxels, lod);
  const handle = buildCraftAssetHandle(DEEL_ID, grid, {
    lodLevel: lod,
    id: DEEL_ID,
    entryId: DEEL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: DEEL_LAYER,
    shellOffsetMeters: 0.024,
    clearanceM: 0.024,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VM },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: Math.min(4, Math.max(1, handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? DEEL_MATS.length)),
    },
    wearable,
    grid,
    materialKeys: DEEL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VM },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VM },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
