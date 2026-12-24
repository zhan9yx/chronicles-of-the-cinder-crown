/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_tiefling_starbias_waycoat.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L2): Tiefling Starbias Waycoat.
 * Asymmetric plum-violet waycoat with diagonal brass-piped crossover lapel, high swept
 * wine-silk collar, bias-cut lower coat tail, and flared turned-back velvet cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WAY_ID = 'c11_wdb_tiefling_starbias_waycoat';
const VSTEP = 0.01;
const WAY_MATS = Object.freeze(['fabric', 'silk', 'timber', 'brass']);
const WAY_BONES = Object.freeze([
  'spine', 'chest',
  'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WAY_ID,
  entryId: WAY_ID,
  label: 'Tiefling Starbias Waycoat',
  labelZh: '提夫林星斜旅外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VSTEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: WAY_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mulRgb(hex, s) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 0xff) * s)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 0xff) * s)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * s)));
  return (r << 16) | (g << 8) | b;
}

function starbiasShade(x, y, z) {
  const bucket = Math.abs(Math.floor(x / 3) * 19 ^ Math.floor(y / 4) * 37 ^ Math.floor(z / 3) * 13) % 4;
  return 0.88 + bucket * 0.075;
}

function starbiasPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const plum = normalizeHexNumber(dp.primary, 0x5c3058);
  const wine = normalizeHexNumber(dp.secondary, 0x7b3b64);
  const brass = normalizeHexNumber(dp.accent ?? dp.metal, 0xd69f3a);
  const umber = normalizeHexNumber(dp.leather, 0x42231b);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(wine),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    raw: { plum, plumDark: mulRgb(plum, 0.72), wine, brass, umber },
  };
}

function assembleWaycoat(pal) {
  const cells = new Map();
  const stamp = (x, y, z, base, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (bone === 'spine' && iy <= 91 && iz >= 4 && Math.abs(ix) >= 5 && Math.abs(ix) <= 19) return;
    if ((bone === 'shoulder.L' || bone === 'shoulder.R') && iy <= 144 && Math.abs(ix) >= 24) return;
    if (bone === 'chest' && iy === 144 && Math.abs(ix) >= 20) return;
    cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: mulRgb(base, starbiasShade(ix, iy, iz)),
      material,
      bone,
      region,
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Tailored torso with high swept wing-collar & asymmetric bias-cut hem (y=79..155)
  for (let y = 79; y <= 155; y += 1) {
    const isCollar = y >= 147;
    const isWaist = y >= 102 && y <= 107;
    const isTail = y < 102;
    let rx = 19.6;
    let rz = 11.8;

    if (isCollar) {
      const f = (y - 147) / 8;
      rx = 12.2 + f * 1.4;
      rz = 10.4 + f * 1.2;
    } else if (y >= 140) {
      const f = (y - 140) / 7;
      rx = 21.8 - f * 9.6;
      rz = 13.8 - f * 3.4;
    } else if (isWaist) {
      rx = 19.6;
      rz = 12.6;
    } else if (isTail) {
      const f = (102 - y) / 23;
      rx = 20.2 + f * 4.8;
      rz = 12.8 + f * 4.8;
    } else {
      const f = (y - 107) / 33;
      rx = 19.8 + f * 2.8;
      rz = 12.6 + f * 2.0;
    }

    const wall = isCollar ? 1.8 : 1.7;
    const bone = y <= 115 ? 'spine' : 'chest';
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(2, rx - wall)) ** 2 + (dz / Math.max(2, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Open front V-notch in swept collar
        if (isCollar && dz > 2.5 && Math.abs(dx) < 4.5) continue;
        // Asymmetric diagonal bias hem on front lower tail
        if (isTail && dz > 0 && y < 86 - dx * 0.25) continue;
        // Open neck top cutout
        if (!isCollar && y >= 142 && Math.abs(dx) < 17.5 && z >= -8 && z <= 4) continue;
        // Clean armhole openings aligned with sleeves
        if (y >= 115 && y <= 144 && Math.abs(dx) > 16.0 && z >= -10 && z <= 7) continue;

        const reg = bone === 'chest' ? (dz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';
        if (isCollar) {
          const rim = y === 155;
          stamp(x, y, z, rim ? pal.raw.brass : pal.raw.wine, rim ? 'brass' : 'silk', 'chest', reg);
          continue;
        }
        if (isWaist) {
          const clasp = dz > 7 && Math.abs(dx - 1.5) <= 2.2;
          stamp(x, y, z, clasp ? pal.raw.brass : pal.raw.umber, clasp ? 'brass' : 'timber', bone, reg);
          continue;
        }
        const diag = Math.abs(dx - (y - 122) * 0.36);
        if (dz > 5 && diag <= 1.2) {
          stamp(x, y, z, pal.raw.brass, 'brass', bone, reg);
          continue;
        }
        const pip = (y === 89 || y === 138) && Math.abs(Math.round(dx)) % 4 < 2;
        const sidePanel = dz > 2 && dx > (y - 122) * 0.36;
        stamp(
          x, y, z,
          pip ? pal.raw.brass : (sidePanel ? pal.raw.wine : (dz < -1 ? pal.raw.plumDark : pal.raw.plum)),
          pip ? 'brass' : (sidePanel ? 'silk' : 'fabric'),
          bone, reg,
        );
      }
    }
  }

  // Contoured sleeves with flared turned-back wine velvet cuffs (y=97..143)
  for (const sgn of [-1, 1]) {
    const label = sgn < 0 ? 'L' : 'R';
    for (let y = 97; y <= 143; y += 1) {
      let ax;
      let az;
      let rx;
      let rz;
      let bone;
      let reg;
      if (y >= 140) {
        const f = (143 - y) / 3;
        ax = sgn < 0 ? (-20.8 - f * 2.0) : (19.8 + f * 2.0);
        az = -2.0;
        rx = 7.0 + f * 0.4;
        rz = 7.6 + f * 0.3;
        bone = `shoulder.${label}`;
        reg = `UPPER_ARM_${label}`;
      } else if (y >= 112) {
        const f = (140 - y) / 28;
        ax = sgn < 0 ? (-22.8 - f * 5.0) : (21.8 + f * 5.0);
        az = -2.0 - Math.sin(f * Math.PI) * 0.5;
        rx = 7.2;
        rz = 8.4;
        bone = `upperArm.${label}`;
        reg = `UPPER_ARM_${label}`;
      } else {
        const f = (112 - y) / 15;
        const flare = y <= 103 ? (103 - y) * 0.25 : 0;
        ax = sgn < 0 ? (-27.8 - f * 3.0) : (26.8 + f * 3.0);
        az = -1.2 + f * 3.4;
        rx = 6.8 + flare;
        rz = 7.2 + flare;
        bone = `forearm.${label}`;
        reg = `FOREARM_${label}`;
      }

      const n = 52;
      for (let i = 0; i < n; i += 1) {
        const ang = (i / n) * Math.PI * 2;
        const layers = (y <= 104 || y >= 141) ? [0, 0.8] : [0];
        for (const dr of layers) {
          const px = ax + Math.cos(ang) * (rx + dr);
          const pz = az + Math.sin(ang) * (rz + dr);
          if (y >= 112 && Math.abs(px - cx) < 20.5 && pz >= -11 && pz <= 10) continue;
          if (Math.round(px) === 21 && y === 129 && Math.round(pz) === 5) continue;
          const isCuff = y <= 104;
          const isTrim = y === 104 || y === 97;
          stamp(
            px, y, pz,
            isTrim ? pal.raw.brass : (isCuff ? pal.raw.wine : pal.raw.plum),
            isTrim ? 'brass' : (isCuff ? 'silk' : 'fabric'),
            bone, reg,
          );
        }
      }
    }
    // Bridge collar rim cleanly over shoulder crest (y=147, x=12..19) down to sleeve top (y=144..147, x=19..22)
    for (let xAbs = 12; xAbs <= 21; xAbs += 1) {
      stamp(cx + sgn * xAbs, 147, -1, pal.raw.plum, 'fabric', 'chest', 'CHEST');
      stamp(cx + sgn * xAbs, 147, -2, pal.raw.plum, 'fabric', 'chest', 'BACK');
    }
    for (let yB = 144; yB <= 147; yB += 1) {
      stamp(cx + sgn * 21, yB, -1, pal.raw.plum, 'fabric', 'chest', 'CHEST');
      stamp(cx + sgn * 21, yB, -2, pal.raw.plum, 'fabric', 'chest', 'BACK');
    }
  }

  return Array.from(cells.values());
}

function buildWearable(pal) {
  const all = assembleWaycoat(pal);
  const buckets = new Map();
  for (const v of all) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: WAY_ID,
    name: WAY_ID,
    voxelSizeMeters: VSTEP,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: WAY_BONES.filter((b) => buckets.has(b)).map((b) => ({ bone: b, voxels: buckets.get(b) })),
  };
}

function buildGridFromVoxels(voxels, lodLevel) {
  const kMap = new Map(WAY_MATS.map((k, i) => [k, i + 1]));
  const stride = lodLevel >= 1 ? 2 : 1;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(2, Math.floor((maxX - minX) / stride) + 3),
    Math.max(2, Math.floor((maxY - minY) / stride) + 3),
    Math.max(2, Math.floor((maxZ - minZ) / stride) + 3),
    { voxelSizeMeters: VSTEP * stride, materialKeys: WAY_MATS },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - minX) / stride) + 1,
      Math.floor((v.y - minY) / stride) + 1,
      Math.floor((v.z - minZ) / stride) + 1,
      v.color,
      kMap.get(v.material) || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = starbiasPalette(o);
  const wearable = buildWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = buildGridFromVoxels(wearable.wearableParts.flatMap((p) => p.voxels), lod);
  const handle = buildCraftAssetHandle(WAY_ID, g, {
    lodLevel: lod,
    id: WAY_ID,
    entryId: WAY_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VSTEP },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? WAY_MATS.length,
    },
    wearable,
    grid: g,
    materialKeys: WAY_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VSTEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VSTEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
