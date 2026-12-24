/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_wzone_alch_splashguard_bib.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L3): Alchemist Splashguard Bib.
 * Heavy waxed-oilskin splashguard apron-bib over linen work-smock with reagent vial rack,
 * brass grommets, forged iron rivets, cross-back harness straps, and rolled short sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BIB_ID = 'c7_wzone_alch_splashguard_bib';
const VS = 0.01;
const CLEAR_M = 0.036;
const BIB_MATS = Object.freeze(['fabric', 'brass', 'glaze', 'forged_metal']);
const SAFE_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BIB_ID,
  entryId: BIB_ID,
  label: 'Alchemist Splashguard Bib',
  labelZh: '炼金防溅围兜工装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveBibPalette(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const oilskin = normalizeHexNumber(d.primary, 0x5c412c);
  const linen = normalizeHexNumber(d.secondary, 0xc9bfa8);
  const vial = normalizeHexNumber(d.accent, 0x3ba87a);
  const brass = normalizeHexNumber(d.metal, 0xc47942);
  const iron = 0x3a3d42;
  return {
    primary: hexNumberToString(oilskin),
    secondary: hexNumberToString(linen),
    accent: hexNumberToString(vial),
    metal: hexNumberToString(brass),
    oilStops: [
      scaleLinearHex(oilskin, 0.66),
      scaleLinearHex(oilskin, 0.84),
      oilskin,
      scaleLinearHex(oilskin, 1.16),
    ],
    linenStops: [
      scaleLinearHex(linen, 0.82),
      scaleLinearHex(linen, 0.92),
      linen,
      scaleLinearHex(linen, 1.06),
    ],
    vialStops: [
      scaleLinearHex(vial, 0.78),
      vial,
      scaleLinearHex(vial, 1.18),
    ],
    brassStops: [
      scaleLinearHex(brass, 0.76),
      brass,
      scaleLinearHex(brass, 1.16),
    ],
    ironStops: [
      iron,
      scaleLinearHex(iron, 1.24),
    ],
  };
}

function blockHash(x, y, z, step) {
  const bx = Math.floor((x + 128) / step);
  const by = Math.floor((y + 128) / step);
  const bz = Math.floor((z + 128) / step);
  let h = (bx * 73856093) ^ (by * 19349663) ^ (bz * 83492791);
  h = ((h >>> 16) ^ h) * 0x45d9f3b;
  h = (h >>> 16) ^ h;
  return Math.abs(h);
}

function pickTone(stops, x, y, z, step = 3) {
  return stops[blockHash(x, y, z, step) % stops.length];
}

// Body outer half-extents (with +1..+2 clearance baked in) using superellipse p=3.0
function bibTorsoBand(y) {
  const pts = [
    [90, 17.5, 10.0, 11.2],
    [94, 18.2, 10.0, 11.2],
    [98, 17.2, 10.2, 10.6],
    [102, 16.2, 9.4, 10.2],
    [106, 15.6, 9.4, 10.2],
    [110, 16.6, 10.2, 10.4],
    [114, 17.6, 10.4, 11.2],
    [118, 18.8, 11.2, 11.4],
    [122, 19.6, 11.6, 12.2],
    [126, 20.6, 12.4, 12.4],
    [130, 20.2, 12.4, 12.4],
    [134, 19.6, 12.2, 12.4],
    [138, 18.6, 11.6, 12.2],
    [142, 17.8, 10.2, 11.4],
    [146, 13.8, 7.6, 9.4],
  ];
  if (y <= pts[0][0]) return { rx: pts[0][1], rzF: pts[0][2], rzB: pts[0][3] };
  if (y >= pts[pts.length - 1][0]) {
    const l = pts[pts.length - 1];
    return { rx: l[1], rzF: l[2], rzB: l[3] };
  }
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const t = (y - a[0]) / (b[0] - a[0]);
      return {
        rx: a[1] + (b[1] - a[1]) * t,
        rzF: a[2] + (b[2] - a[2]) * t,
        rzB: a[3] + (b[3] - a[3]) * t,
      };
    }
  }
  return { rx: 19.0, rzF: 11.5, rzB: 11.5 };
}

function superNorm(dx, dz, rx, rz, p = 2.8) {
  return (Math.abs(dx) / rx) ** p + (Math.abs(dz) / rz) ** p;
}

function regionForBone(bone, z) {
  if (bone === 'pelvis') return 'PELVIS';
  if (bone === 'spine') return 'ABDOMEN';
  if (bone === 'chest') return z >= -1 ? 'CHEST' : 'BACK';
  if (bone === 'shoulder.L' || bone === 'upperArm.L') return 'UPPER_ARM_L';
  if (bone === 'shoulder.R' || bone === 'upperArm.R') return 'UPPER_ARM_R';
  return 'CHEST';
}

function generateSplashguardVoxels(pal) {
  const voxMap = new Map();
  const put = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxMap.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone,
      region: regionForBone(bone, iz),
    });
  };

  // 1. Linen under-smock shell (y=98..145) strictly outside HeroBody torso & clearing arms
  for (let y = 98; y <= 145; y += 1) {
    const b = bibTorsoBand(y);
    const bone = y <= 115 ? 'spine' : 'chest';
    const wall = 2.0;
    for (let z = -17; z <= 17; z += 1) {
      const dz = z + 0.5;
      const rzIn = dz >= 0 ? b.rzF : b.rzB;
      const rzOut = rzIn + wall;
      for (let x = -23; x <= 22; x += 1) {
        const dx = x + 0.5;
        const nIn = superNorm(dx, dz, b.rx, rzIn, 2.8);
        const nOut = superNorm(dx, dz, b.rx + wall, rzOut, 2.8);
        if (nIn < 1.0 || nOut > 1.0) continue;

        // Wide neck cutout clearing neck (x=[-6,5], z=[-7,2])
        if (y >= 143 && Math.hypot(dx / 8.8, (z + 2.5) / 7.2) < 1.0) continue;
        // Open chest V-slit at upper front
        if (y >= 137 && z > 2 && Math.abs(dx) < (y - 136) * 0.65) continue;
        // Keep torso shell away from moving upperArm.L/R & shoulder.L/R
        if (y >= 112 && y <= 145 && Math.abs(dx) >= 16.0 && z >= -10 && z <= 7) continue;

        const isBackCross = z < -5 && y >= 106 && y <= 142 &&
          (Math.abs((y - 124) - dx * 0.92) <= 2.1 || Math.abs((y - 124) + dx * 0.92) <= 2.1);
        const isWaistStrap = y >= 105 && y <= 108;
        const isNeckTrim = y >= 143 && z <= 3;

        if (isWaistStrap) {
          const isBackBuckle = z < -9 && Math.abs(dx) <= 2.5;
          put(x, y, z, pickTone(isBackBuckle ? pal.brassStops : pal.oilStops, x, y, z, 2), isBackBuckle ? 'brass' : 'fabric', bone);
        } else if (isBackCross) {
          const isCrossRivet = Math.abs(dx) <= 1.2 && Math.abs(y - 124) <= 1.2;
          put(x, y, z, pickTone(isCrossRivet ? pal.ironStops : pal.oilStops, x, y, z, 2), isCrossRivet ? 'forged_metal' : 'fabric', bone);
        } else if (isNeckTrim) {
          put(x, y, z, pickTone(pal.oilStops, x, y, z, 2), 'fabric', bone);
        } else {
          put(x, y, z, pickTone(pal.linenStops, x, y, z, 3), 'fabric', bone);
        }
      }
    }
  }

  // 1b. Fitted linen work-smock forearm cuffs (y=96..109)
  for (const sgn of [-1, 1]) {
    const side = sgn < 0 ? 'L' : 'R';
    for (let y = 96; y <= 109; y += 1) {
      const f = (109 - y) / 13;
      const fx = sgn < 0 ? (-27.8 - f * 1.4) : (26.8 + f * 1.4);
      const fz = -0.2 + f * 2.0;
      const rx = 6.4;
      const rz = 7.4;
      for (let dx = -8; dx <= 8; dx += 1) {
        for (let dz = -9; dz <= 9; dz += 1) {
          const o = (dx / rx) ** 2 + (dz / rz) ** 2;
          const i = (dx / (rx - 1.3)) ** 2 + (dz / (rz - 1.3)) ** 2;
          if (o > 1.0 || i < 1.0) continue;
          const px = Math.round(fx + dx);
          const pz = Math.round(fz + dz);
          const trim = y <= 98 || y >= 108;
          voxMap.set(`${px},${y},${pz}`, {
            x: px, y, z: pz,
            color: pickTone(trim ? pal.oilStops : pal.linenStops, px, y, pz, 2) >>> 0,
            material: 'fabric',
            bone: `forearm.${side}`,
            region: `FOREARM_${side}`,
          });
        }
      }
    }
  }

  // 2. Heavy waxed-oilskin front splashguard apron-bib (y=96..139, front +Z, clear of thighs)
  for (let y = 96; y <= 139; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    const b = bibTorsoBand(Math.max(96, y));
    let halfW = 11.8;
    if (y > 128) halfW = 11.2 - (y - 128) * 0.22;
    else if (y < 106) halfW = 11.8 + (106 - y) * 0.14;

    for (let dx = -14; dx <= 14; dx += 1) {
      if (Math.abs(dx) > halfW) continue;
      const x = Math.round(-0.5 + dx);
      const baseZ = Math.ceil(b.rzF + 1.8 - (dx * dx) / 70);

      for (let d = 0; d < 2; d += 1) {
        const z = baseZ + d;
        const isEdge = Math.abs(Math.abs(dx) - halfW) <= 1.1 || y <= 97 || y === 139;
        const isTopGrommet = y === 137 && Math.abs(Math.abs(dx) - 7.5) <= 1.0;
        const isBeltRivet = y === 107 && Math.abs(dx) % 5 === 0;
        const isPocketFlap = y >= 98 && y <= 104 && Math.abs(dx) <= 8.5 && d === 1;
        const isPocketTrim = isPocketFlap && (y === 104 || Math.abs(dx) >= 8);

        if (isTopGrommet || isBeltRivet) {
          put(x, y, z, pickTone(pal.brassStops, x, y, z, 2), 'brass', bone);
        } else if (isPocketTrim) {
          put(x, y, z, pickTone(pal.ironStops, x, y, z, 2), 'forged_metal', bone);
        } else if (isEdge || isPocketFlap) {
          put(x, y, z, pal.oilStops[0], 'fabric', bone);
        } else {
          put(x, y, z, pickTone(pal.oilStops, x, y, z, 3), 'fabric', bone);
        }
      }
    }
    if (y >= 105 && y <= 108) {
      for (const sgn of [-1, 1]) {
        const edgeX = Math.round(-0.5 + sgn * halfW);
        for (let z = 7; z <= 13; z += 1) {
          put(edgeX, y, z, pal.oilStops[1], 'fabric', bone);
        }
      }
    }
  }

  // 3. Reagent vial rack: 3 emerald glazed glass vials in brass bands on chest (y=118..125)
  for (const vxOff of [-5, 0, 5]) {
    const baseZ = Math.ceil(bibTorsoBand(122).rzF + 3.8);
    for (let dy = 0; dy <= 7; dy += 1) {
      const y = 118 + dy;
      const isBand = dy === 0 || dy === 4 || dy === 7;
      const isCork = dy === 7;
      for (let dx = 0; dx <= 1; dx += 1) {
        const x = vxOff + dx;
        put(x, y, baseZ - 1, isBand ? pal.brassStops[0] : pal.oilStops[1], isBand ? 'brass' : 'fabric', 'chest');
        if (isCork) {
          put(x, y, baseZ, pal.oilStops[0], 'fabric', 'chest');
        } else if (isBand) {
          put(x, y, baseZ, pickTone(pal.brassStops, x, y, baseZ, 2), 'brass', 'chest');
        } else {
          put(x, y, baseZ, pickTone(pal.vialStops, x, y, baseZ, 2), 'glaze', 'chest');
        }
      }
    }
  }

  // 4. Short rolled linen sleeves on upperArm.L/R strictly outside arm body envelope
  for (const sgn of [-1, 1]) {
    const armBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    for (let y = 126; y <= 139; y += 1) {
      const t = (139 - y) / 13;
      const cx = sgn < 0 ? (-22.5 - (139 - y) * 0.16) : (21.5 + (139 - y) * 0.16);
      const cz = -1.8;
      const rxIn = 5.6 + (y >= 134 ? 0.5 : 0);
      const rzIn = 8.2 + (y >= 134 ? 0.4 : 0);
      const rxOut = rxIn + (y <= 128 ? 2.1 : 1.7);
      const rzOut = rzIn + (y <= 128 ? 2.1 : 1.7);
      for (let z = -12; z <= 9; z += 1) {
        for (let x = -35; x <= 34; x += 1) {
          // Keep sleeve strictly clear of static chest/upperArm inner flank
          if (sgn < 0 && x > -21) continue;
          if (sgn > 0 && x < 20) continue;
          const dx = x - cx;
          const dz = z - cz;
          if (superNorm(dx, dz, rxIn, rzIn, 2.2) < 1.0) continue;
          if (superNorm(dx, dz, rxOut, rzOut, 2.2) > 1.0) continue;

          const isCuff = y <= 128;
          const col = isCuff ? pickTone(pal.oilStops, x, y, z, 2) : pickTone(pal.linenStops, x, y, z, 3);
          put(x, y, z, col, 'fabric', armBone);
        }
      }
    }
  }

  return Array.from(voxMap.values());
}

function buildWearableObject(pal, voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: BIB_ID,
    name: BIB_ID,
    voxelSizeMeters: VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Array.from(byBone.entries()).map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function populateGridFromVoxels(voxels, lodLevel) {
  const matIdx = new Map();
  BIB_MATS.forEach((m, i) => matIdx.set(m, i + 1));

  const src = lodLevel >= 1
    ? voxels.filter((v) => ((Math.abs(v.x) & 1) === 0) && ((Math.abs(v.y) & 1) === 0))
    : voxels;

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of src) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const g = new VoxelCraftGrid(
    Math.max(4, maxX - minX + 3),
    Math.max(4, maxY - minY + 3),
    Math.max(4, maxZ - minZ + 3),
    { voxelSizeMeters: VS, materialKeys: BIB_MATS },
  );
  for (const v of src) {
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx.get(v.material) || 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const pal = resolveBibPalette(o);
  const voxels = generateSplashguardVoxels(pal);
  const wearable = buildWearableObject(pal, voxels);

  if (o.mode === 'wearable') {
    return wearable;
  }

  const g = populateGridFromVoxels(voxels, lod);
  const handle = buildCraftAssetHandle(BIB_ID, g, {
    lodLevel: lod,
    id: BIB_ID,
    entryId: BIB_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? BIB_MATS.length,
  };

  return {
    ...handle,
    stats,
    wearable,
    grid: g,
    materialKeys: BIB_MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
