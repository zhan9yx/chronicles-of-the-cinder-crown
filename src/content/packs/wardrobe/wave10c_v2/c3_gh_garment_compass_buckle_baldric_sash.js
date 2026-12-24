/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_gh_garment_compass_buckle_baldric_sash.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Compass-Buckle Baldric Sash.
 * Naval waist belt with silk maritime piping, circular brass compass-rose buckle,
 * forged-metal D-ring mounts, diagonal spine-bound baldric sash, and compact hip chart-tube.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CBB_ID = 'c3_gh_garment_compass_buckle_baldric_sash';
const VS = 0.01;
const OFF = 0.042;
const MATS = Object.freeze(['fabric', 'silk', 'brass', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CBB_ID,
  entryId: CBB_ID,
  label: 'Compass-Buckle Baldric Sash',
  labelZh: '罗盘扣斜挎武装带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/kingdom_greyharbor_south/greyharborEntries.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function nauticalColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x1e3954);
  const teal = normalizeHexNumber(s.accent, 0x2c6f7a);
  const brass = normalizeHexNumber(s.metal, 0xe0b64e);
  const pewter = normalizeHexNumber(s.secondary, 0x7e8a96);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(pewter),
    accent: hexNumberToString(teal),
    metal: hexNumberToString(brass),
    t: {
      navyDk: scaleLinearHex(navy, 0.56),
      navyMid: scaleLinearHex(navy, 0.80),
      navyBase: navy,
      navyHi: scaleLinearHex(navy, 1.28),
      tealDk: scaleLinearHex(teal, 0.62),
      tealBase: teal,
      tealHi: scaleLinearHex(teal, 1.32),
      brassDk: scaleLinearHex(brass, 0.64),
      brassBase: brass,
      brassHi: scaleLinearHex(brass, 1.22),
      pewterDk: scaleLinearHex(pewter, 0.60),
      pewterBase: pewter,
      pewterHi: scaleLinearHex(pewter, 1.25),
    },
  };
}

function sculptMaritimeBaldric(t) {
  const map = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (bone === 'pelvis' && iy <= 95 && iz >= 6 && Math.abs(ix) >= 6 && Math.abs(ix) <= 17) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // 1) Naval waist belt (y=93..102)
  for (let y = 93; y <= 102; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const lowFlare = y <= 94 ? 0.9 : 0.0;
    const taper = y >= 100 ? -0.4 : 0.0;
    const rxOut = 19.6 + taper + lowFlare;
    const rzOut = 12.0 + taper * 0.4 + lowFlare;
    const rxIn = rxOut - 2.0;
    const rzIn = rzOut - 2.0;

    for (let z = -14; z <= 13; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const dOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const dIn = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (dOut > 1.0 || dIn < 1.0) continue;

        const topBottomTrim = y === 93 || y === 102;
        const midStripe = y === 97 || y === 98;
        if (topBottomTrim) {
          put(x, y, z, (x + z) % 3 === 0 ? t.brassHi : t.brassBase, 'brass', bone, region);
        } else if (midStripe) {
          put(x, y, z, dz > 0 ? t.tealHi : t.tealDk, 'silk', bone, region);
        } else {
          const hi = dz > 0 ? t.navyHi : t.navyBase;
          put(x, y, z, (Math.floor((x + 30) / 3) & 1) === 0 ? t.navyMid : hi, 'fabric', bone, region);
        }
      }
    }
  }

  // 1b) Closed diagonal baldric sash: rises from left belt (-X) across chest & back to right shoulder (+X), arching over top shoulder to close seamlessly
  for (let y = 101; y <= 144; y += 1) {
    const bone = 'spine';
    const region = 'ABDOMEN';
    const prog = (y - 101) / 43;
    const chestBulge = Math.sin(prog * Math.PI * 0.85) * 1.4;
    const rxOut = 19.6 + chestBulge;
    const rzOut = 12.1 + chestBulge * 0.85;
    const rxIn = rxOut - 2.1;
    const rzIn = rzOut - 2.1;
    const targetDx = -9.5 + prog * 21.0;

    for (let z = -15; z <= 14; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const dOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const dIn = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (dOut > 1.0 || dIn < 1.0) continue;

        if (Math.abs(dx - targetDx) > 3.2) continue;

        const edge = Math.abs(Math.abs(dx - targetDx) - 2.6) <= 0.7;
        if (edge) {
          put(x, y, z, y % 2 === 0 ? t.brassHi : t.brassBase, 'brass', bone, region);
        } else {
          const stripe = Math.abs(dx - targetDx) <= 0.9;
          put(x, y, z, stripe ? t.tealHi : t.tealBase, 'silk', bone, region);
        }
        // Brass strap keeper slide & chest badge on front baldric
        if (dz > 5 && y >= 121 && y <= 125 && Math.abs(dx - targetDx) <= 2.3) {
          put(x, y, z + 1, t.brassHi, 'brass', bone, region);
        }
      }
    }
  }

  // Right shoulder arch closing front and back diagonal baldric straps continuously (y=143..146)
  for (let z = -11; z <= 9; z += 1) {
    const fz = (z + 1.0) / 10.0;
    const archY = Math.round(145.6 - fz * fz * 1.8);
    for (let dx = -3.0; dx <= 3.0; dx += 1) {
      const x = Math.round(11.0 + dx);
      const isEdge = Math.abs(dx) >= 2.2;
      const isStripe = Math.abs(dx) <= 0.8;
      const col = isEdge ? t.brassHi : (isStripe ? t.tealHi : t.tealBase);
      const mat = isEdge ? 'brass' : 'silk';
      put(x, archY, z, col, mat, 'spine', 'ABDOMEN');
      put(x, archY - 1, z, col, mat, 'spine', 'ABDOMEN');
    }
  }

  // 2) Bold circular brass compass-rose buckle at front center (z=11..13)
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 5.5) continue;
      const x = dx;
      const y = 97 + dy;
      const bone = y >= 99 ? 'spine' : 'pelvis';
      const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';

      const bezel = dist >= 4.0;
      const cardinal = (dx === 0 && Math.abs(dy) <= 4) || (dy === 0 && Math.abs(dx) <= 4);
      const needle = Math.abs(dx - dy) <= 0.6 && dist <= 3.6;

      put(x, y, 11, t.navyDk, 'fabric', bone, region);
      if (bezel) {
        const lug = (dx === 0 && Math.abs(dy) >= 4.5) || (dy === 0 && Math.abs(dx) >= 4.5);
        put(x, y, 12, lug ? t.pewterHi : (dy > 0 ? t.brassHi : t.brassBase), lug ? 'forged_metal' : 'brass', bone, region);
      } else if (needle) {
        put(x, y, 12, dx >= 0 ? t.brassHi : t.pewterBase, dx >= 0 ? 'brass' : 'forged_metal', bone, region);
      } else if (cardinal) {
        put(x, y, 12, t.tealHi, 'silk', bone, region);
      } else {
        put(x, y, 12, t.navyDk, 'fabric', bone, region);
      }
      if (dist <= 1.1) {
        put(x, y, 13, t.brassHi, 'brass', bone, region);
      }
    }
  }

  // 3) Forged-metal side D-ring mounts on both hips
  for (const sx of [-19, 18]) {
    const outX = sx < 0 ? sx - 1 : sx + 1;
    for (let y = 94; y <= 101; y += 1) {
      const bone = y >= 99 ? 'spine' : 'pelvis';
      const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
      for (let z = -2; z <= 1; z += 1) {
        const ring = y === 94 || y === 101 || z === -2 || z === 1;
        put(sx, y, z, t.pewterDk, 'forged_metal', bone, region);
        if (ring) {
          put(outX, y, z, y >= 99 ? t.pewterHi : t.pewterBase, 'forged_metal', bone, region);
        }
      }
    }
  }

  // 4) Compact right-rear brass-capped maritime chart tube / spyglass case
  for (let y = 83; y <= 98; y += 1) {
    const bone = 'pelvis';
    const region = 'PELVIS';
    const cap = y <= 85 || y >= 96;
    const tx = 19;
    const tz = -5;
    for (let dx = 0; dx <= 3; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dx === 3 && Math.abs(dz) === 2) continue;
        const col = cap ? (y >= 96 ? t.brassHi : t.brassBase) : (dz > 0 ? t.navyHi : t.navyBase);
        const mat = cap ? 'brass' : 'fabric';
        put(tx + dx, y, tz + dz, col, mat, bone, region);
      }
    }
    // Strap joining tube directly to waist belt
    if (y >= 93 && y <= 96) {
      for (let z = -3; z <= 0; z += 1) {
        put(18, y, z, t.brassDk, 'brass', bone, region);
        put(19, y, z, t.navyMid, 'fabric', bone, region);
      }
    }
  }

  return [...map.values()];
}

function makeWearablePayload(pal) {
  const all = sculptMaritimeBaldric(pal.t);
  const perBone = new Map();
  for (const v of all) {
    const list = perBone.get(v.bone);
    if (list) list.push(v);
    else perBone.set(v.bone, [v]);
  }
  return {
    id: CBB_ID,
    name: CBB_ID,
    voxelSizeMeters: VS,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...perBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function meshGridFromWearable(wearable, lodLevel) {
  const verts = wearable.wearableParts.flatMap((p) => p.voxels);
  const minB = [Infinity, Infinity, Infinity];
  const maxB = [-Infinity, -Infinity, -Infinity];
  for (const v of verts) {
    minB[0] = Math.min(minB[0], v.x);
    minB[1] = Math.min(minB[1], v.y);
    minB[2] = Math.min(minB[2], v.z);
    maxB[0] = Math.max(maxB[0], v.x);
    maxB[1] = Math.max(maxB[1], v.y);
    maxB[2] = Math.max(maxB[2], v.z);
  }
  const grid = new VoxelCraftGrid(
    maxB[0] - minB[0] + 3,
    maxB[1] - minB[1] + 3,
    maxB[2] - minB[2] + 3,
    { voxelSizeMeters: VS, materialKeys: MATS }
  );
  const matSlot = new Map(MATS.map((m, i) => [m, i + 1]));
  for (const v of verts) {
    if (lodLevel >= 1 && ((v.x + v.y + 3 * v.z) & 1) === 1) continue;
    grid.set(v.x - minB[0] + 1, v.y - minB[1] + 1, v.z - minB[2] + 1, v.color, matSlot.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = nauticalColors(o);
  const wearable = makeWearablePayload(pal);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = meshGridFromWearable(wearable, lodLevel);
  const handle = buildCraftAssetHandle(CBB_ID, grid, {
    lodLevel,
    id: CBB_ID,
    entryId: CBB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  const drawBatches = Math.max(1, Math.min(4, new Set(wearable.wearableParts.flatMap((p) => p.voxels.map((v) => v.material))).size));
  const stats = { ...(handle.stats || {}), drawBatches };
  if (handle.object3D) handle.object3D.stats = stats;
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
