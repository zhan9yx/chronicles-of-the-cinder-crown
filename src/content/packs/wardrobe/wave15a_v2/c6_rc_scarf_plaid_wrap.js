/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_scarf_plaid_wrap.js
 * Hero Wearable v3 (outer_top, L3): Plaid Wrap Scarf & Ribbed Knit Pullover Vest.
 * Tailored anatomically to `body_cage_8head_v1` superellipse contours (torsoPow = 2.40)
 * for zero-push multi-race fit: ribbed cream cable-knit sleeveless vest topped by a
 * snug coiled Scottish-style multi-tone tartan plaid neck wrap, circular brass clan
 * brooch, and conformally draped fringed front & rear plaid scarf tails.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PLAID_ID = 'c6_rc_scarf_plaid_wrap';
const VOX_M = 0.01;
const SHELL_GAP = 0.036;
const PLAID_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PLAID_ID,
  entryId: PLAID_ID,
  label: 'Plaid Wrap Scarf',
  labelZh: '格纹围巾披挂上装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: SHELL_GAP,
  clearanceM: SHELL_GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody torso/neck profile (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [99, 0, -0.5, 15.4, 9.0, 8.7],
  [104, 0, -0.6, 14.1, 8.6, 7.8],
  [110, 0, -1.0, 14.7, 9.4, 8.1],
  [117, 0, -1.3, 16.5, 10.4, 8.5],
  [126, 0, -1.4, 18.7, 12.1, 9.5],
  [134, 0, -1.5, 19.2, 12.0, 10.0],
  [140, 0, -1.2, 18.6, 10.7, 9.1],
  [144, 0, -1.3, 16.05, 8.8, 7.9],
  [147, 0, -1.5, 10.3, 6.9, 6.0],
  [150, 0, -1.8, 6.05, 4.8, 5.0],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  let idx = 0;
  while (idx < rings.length - 2 && cy > rings[idx + 1][0]) idx += 1;
  const a = rings[idx];
  const b = rings[idx + 1];
  const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
  return [
    cy,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
    a[4] + (b[4] - a[4]) * t,
    a[5] + (b[5] - a[5]) * t,
  ];
}

function highlandPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x912628);
  const pine = normalizeHexNumber(s.secondary, 0x264e38);
  const cream = normalizeHexNumber(s.accent, 0xdcd0b6);
  const brass = normalizeHexNumber(s.metal, 0xcba044);

  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(pine),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(brass),
    crimsonScale: [scaleLinearHex(crimson, 1.22), crimson, scaleLinearHex(crimson, 0.74)],
    pineScale: [scaleLinearHex(pine, 1.25), pine, scaleLinearHex(pine, 0.70)],
    creamScale: [scaleLinearHex(cream, 1.09), cream, scaleLinearHex(cream, 0.84), scaleLinearHex(cream, 0.70)],
    brassScale: [scaleLinearHex(brass, 1.24), brass, scaleLinearHex(brass, 0.74)],
  };
}

function yarnShade(hex, x, y, z, phase = 0) {
  const rib = (x & 1) === 0 ? 1.02 : 0.96;
  const stitch = ((y * 2 + z) & 3) === 0 ? 0.96 : 1.02;
  const fold = 1 + 0.05 * Math.sin(x * 0.55 + y * 0.25 + phase);
  const block = ((((Math.floor(x / 2) * 92837111) ^ (Math.floor(y / 2) * 689287499) ^ (Math.floor(z / 2) * 283923481)) >>> 0) % 5 - 2) * 0.015;
  return scaleLinearHex(hex, rib * stitch * fold + block) & 0xffffff;
}

function tartanWeave(x, y, z, pal, shift = 0) {
  const u = (((x + shift) % 8) + 8) % 8;
  const v = (((y + Math.floor(shift * 0.5)) % 8) + 8) % 8;
  const tone = Math.abs((Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) % 3);
  if (u === 0 || v === 0) {
    return { color: yarnShade(pal.brassScale[tone === 0 ? 0 : 1], x, y, z, 0.2), material: 'silk' };
  }
  if (u < 3 && v < 3) {
    return { color: yarnShade(pal.pineScale[tone], x, y, z, 0.1), material: 'fabric' };
  }
  if (u === 4 || v === 4) {
    return { color: yarnShade(pal.creamScale[tone], x, y, z, 0.4), material: 'silk' };
  }
  if ((u < 3 && v >= 5) || (v < 3 && u >= 5)) {
    return { color: yarnShade(pal.pineScale[Math.min(2, tone + 1)], x, y, z, 0.3), material: 'fabric' };
  }
  return { color: yarnShade(pal.crimsonScale[tone], x, y, z, 0), material: 'fabric' };
}

function vestEnvelopeAt(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isHem = y <= 106;
  let clearX = 1.08;
  let clearF = 1.25;
  let clearB = 1.35;
  let wall = 1.05;

  if (isHem) {
    clearX = 1.5;
    clearF = 1.35;
    clearB = 1.45;
    wall = 1.15;
  } else if (y <= 115) {
    clearX = 1.5;
    clearF = 1.35;
    clearB = 1.45;
    wall = 1.05;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.35;
    clearB = 1.42;
  } else if (y <= 140) {
    clearX = 0.98;
    clearF = 1.06;
    clearB = 1.22;
  } else {
    clearX = 0.98;
    clearF = 1.02;
    clearB = 1.1;
    wall = 1.0;
  }

  const spineW = Math.max(0, 1 - (ax / 18.5) ** 2);
  const chestW = Math.max(0, 1 - (ax / 15.5) ** 2);
  const bellyBoostF = y <= 115
    ? (y <= 107 ? 3.45 : 2.45) * spineW
    : (y <= 126 ? 2.1 * chestW : 0.25 * chestW);
  const backBoostB = y <= 115
    ? (y <= 105 ? 3.1 : 2.45) * spineW
    : (y <= 138 ? 1.85 * chestW : 0.65 * chestW);

  const inRx = bodyRx + clearX;
  const inFront = bodyFront + clearF + bellyBoostF;
  const inBack = bodyBack + clearB + backBoostB;
  return {
    cz,
    bodyRx,
    bodyFront,
    bodyBack,
    inRx,
    inFront,
    inBack,
    outRx: inRx + wall,
    outFront: inFront + wall,
    outBack: inBack + wall,
  };
}

function sculptPlaidWrap(pal) {
  const map = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const torsoPow = 2.4;

  // 1. Tailored ribbed cream cable-knit pullover vest (y = 102..145)
  for (let y = 102; y <= 145; y += 1) {
    const env0 = vestEnvelopeAt(y, 0);
    const bone = y <= 115 ? 'spine' : 'chest';
    const isHem = y <= 106;
    const zLo = Math.floor(env0.cz - env0.outBack - 2);
    const zHi = Math.ceil(env0.cz + env0.outFront + 2);
    const xLo = Math.floor(-env0.outRx - 1);
    const xHi = Math.ceil(env0.outRx + 1);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - env0.cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const env = vestEnvelopeAt(y, ax);
        const rOutZ = dz >= 0 ? env.outFront : env.outBack;
        const rInZ = dz >= 0 ? env.inFront : env.inBack;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        const qO = (ax / env.outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / env.inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Clean neck opening at upper collar
        if (y >= 144 && ax < 6.4 && dz > -5.5) continue;
        // Scalloped sleeveless armholes & lower waist arm-channel clearance across all 16 races
        if (y >= 116 && y <= 145) {
          const armArch = Math.max(0, 1 - Math.abs(y - 131) / 15);
          const zLoArm = -6.0 - armArch * 0.8;
          const zHiArm = 5.6 + armArch * 1.5;
          const maxSideX = y <= 122 ? 15.6 : (y >= 142 ? 13.4 : env.bodyRx - 2.4);
          if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
        }
        if (y >= 102 && y <= 115 && ax > 14.2 && dz > -8.5 && dz < 4.8) continue;

        const isRib = Math.abs(x) % 3 === 0;
        const isCable = (Math.abs(x - 5) <= 1 || Math.abs(x + 5) <= 1) && ((Math.floor(y / 3) + x) & 1) === 0;
        const isArmTrim = y >= 117 && y <= 143 && ax > env.bodyRx - 3.6;
        const shade = isHem
          ? (isRib ? 3 : 2)
          : isArmTrim
            ? 2
            : isCable
              ? 0
              : (isRib ? 2 : (dz < -2 ? 1 : 0));
        const reg = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');
        put(x, y, z, yarnShade(pal.creamScale[shade], x, y, z, isCable ? 0.6 : 0), isHem && y === 102 ? 'silk' : 'fabric', bone, reg);
      }
    }
  }

  // 2. Snug multi-coil Highland tartan scarf wrap hugging shoulders & neck base (y = 140..148, chest)
  // Tapers tightly with HERO_TORSO_RINGS so collar/shoulder air gap stays solidly green (<= 34mm p90),
  // ending just beneath compact halfling/gnome jawlines while keeping a rich layered plaid coil.
  for (let y = 140; y <= 148; y += 1) {
    const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
    const f = (y - 140) / 8;
    const coilRipple = Math.sin(f * Math.PI * 2.2) * 0.3;

    const minHeadRx = y >= 147 ? 7.8 : 0;
    const minHeadF = y >= 147 ? 6.2 : 0;
    const minHeadB = y >= 147 ? 6.8 : 0;

    const inRx = Math.max(minHeadRx, bodyRx + 1.02);
    const inFront = Math.max(minHeadF, bodyFront + 1.02);
    const inBack = Math.max(minHeadB, bodyBack + 1.15);
    const thick = y >= 146 ? 1.35 : 1.45;
    const outRx = Math.min(20.3, inRx + thick + coilRipple);
    const outFront = inFront + thick + coilRipple * 0.6;
    const outBack = inBack + thick + coilRipple * 0.6;

    const zLo = Math.floor(cz - outBack - 2);
    const zHi = Math.ceil(cz + outFront + 2);
    const xLo = Math.floor(-outRx - 2);
    const xHi = Math.ceil(outRx + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const angle = Math.atan2(dz, dx);
        const fold = Math.sin(angle * 3 + f * 4.5) * 0.28;
        const rInX = inRx;
        const rOutX = Math.max(rInX + 1.05, outRx + fold);
        const rInZ = dz >= 0 ? inFront : inBack;
        const rOutZ = Math.max(rInZ + 1.05, (dz >= 0 ? outFront : outBack) + fold * 0.5);

        const qO = (ax / rOutX) ** 2.35 + (Math.abs(dz) / rOutZ) ** 2.35;
        if (qO > 1.0) continue;
        const qI = (ax / rInX) ** 2.35 + (Math.abs(dz) / rInZ) ** 2.35;
        if (qI < 1.0) continue;

        // Clear lateral shoulder/arm top cap on HeroBody & stout/compact NPCs
        if (y <= 145 && ax > 13.6 && dz > -7.2 && dz < 6.4) continue;
        if (y <= 141 && ax > 15.8 && dz > -7.6) continue;
        // Soft open throat notch at top front rim
        if (y === 148 && dz > 4.2 && ax < 3.6) continue;

        const w = tartanWeave(x, y, z, pal, Math.round(angle * 2));
        put(x, y, z, w.color, w.material, 'chest', dz < -1 ? 'BACK' : 'CHEST');
      }
    }
  }

  // Draped rear-shoulder tartan shawl wing corners (y = 137..141, z = -11..-9, x = ±16..20)
  // Seats strictly behind the rear deltoid sweep (zero arm collision) and frames the scarf silhouette.
  for (const sgn of [-1, 1]) {
    for (let y = 137; y <= 141; y += 1) {
      const f = (y - 137) / 4;
      const xOuter = Math.round(18 + f * 2);
      for (let ax = 15; ax <= xOuter; ax += 1) {
        const x = sgn < 0 ? -ax : ax - 1;
        for (let z = -11; z <= -9; z += 1) {
          if (ax === xOuter && z === -11) continue;
          const w = tartanWeave(x, y, z, pal, sgn);
          put(x, y, z, w.color, w.material, 'chest', 'BACK');
        }
      }
    }
  }

  // Helper to evaluate conformal torso outer Z at (x, y) for front (+1) or back (-1)
  const surfaceZ = (x, y, dir) => {
    const ax = Math.abs(x + 0.5);
    const env = vestEnvelopeAt(Math.min(144, Math.max(102, y)), ax);
    const u = Math.min(0.96, ax / env.outRx);
    const span = (dir > 0 ? env.outFront : env.outBack) * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow);
    return env.cz + dir * span;
  };

  // 3. Conformally draped plaid front-left scarf tail (y = 108..143) with circular brass brooch & fringe
  for (let y = 108; y <= 143; y += 1) {
    const sway = Math.sin((143 - y) * 0.14) * 1.1;
    const isFringe = y <= 111;
    const bone = y <= 115 ? 'spine' : 'chest';
    const reg = y <= 115 ? 'ABDOMEN' : 'CHEST';
    for (let dx = -3; dx <= 4; dx += 1) {
      if (isFringe && ((dx + 8) & 1) === 1) continue;
      const px = Math.round(-5.5 + dx - sway * 0.4);
      const zBase = Math.min(13, Math.round(surfaceZ(px, y, 1)));
      const depth = isFringe ? 1 : 2;
      for (let d = 0; d < depth; d += 1) {
        const pz = Math.min(14, zBase + d);
        if (isFringe) {
          put(px, y, pz, yarnShade(pal.brassScale[y === 108 ? 0 : 1], px, y, pz, 0.3), 'silk', bone, reg);
        } else {
          const bDist = Math.hypot(dx - 0.5, y - 138.5);
          if (d === 1 && bDist <= 2.35) {
            const isGem = bDist <= 0.95;
            put(
              px,
              y,
              pz,
              isGem ? pal.crimsonScale[0] : pal.brassScale[bDist >= 1.7 ? 0 : 1],
              isGem ? 'silk' : 'brass',
              'chest',
              'CHEST',
            );
            if (bDist <= 1.2 && pz < 14) {
              put(px, y, pz + 1, isGem ? pal.crimsonScale[0] : pal.brassScale[0], isGem ? 'silk' : 'brass', 'chest', 'CHEST');
            }
          } else {
            const w = tartanWeave(px, y, pz, pal, 0);
            put(px, y, pz, w.color, w.material, bone, reg);
          }
        }
      }
    }
  }

  // 4. Conformally draped plaid back-right scarf tail (y = 114..143) with ochre fringe
  for (let y = 114; y <= 143; y += 1) {
    const sway = Math.sin((143 - y) * 0.13) * 1.0;
    const isFringe = y <= 117;
    const bone = y <= 115 ? 'spine' : 'chest';
    const reg = y <= 115 ? 'ABDOMEN' : 'BACK';
    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && ((dx + 8) & 1) === 0) continue;
      const px = Math.round(5.0 + dx + sway * 0.36);
      const zBase = Math.max(-14, Math.round(surfaceZ(px, y, -1)));
      const depth = isFringe ? 1 : 2;
      for (let d = 0; d < depth; d += 1) {
        const pz = Math.max(-15, zBase - d);
        if (isFringe) {
          put(px, y, pz, yarnShade(pal.brassScale[y === 114 ? 1 : 2], px, y, pz, 0.2), 'silk', bone, reg);
        } else {
          const w = tartanWeave(px, y, pz, pal, 3);
          put(px, y, pz, w.color, w.material, bone, reg);
        }
      }
    }
  }

  return [...map.values()];
}

function assembleWearable(pal) {
  const list = sculptPlaidWrap(pal);
  const buckets = new Map();
  for (const v of list) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: PLAID_ID,
    name: 'Plaid Wrap Scarf',
    voxelSizeMeters: VOX_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function buildGridFromList(voxels, scale) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const pad = 2;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 1) / scale) + pad * 2),
    Math.max(4, Math.ceil((maxY - minY + 1) / scale) + pad * 2),
    Math.max(4, Math.ceil((maxZ - minZ + 1) / scale) + pad * 2),
    { voxelSizeMeters: VOX_M * scale, materialKeys: PLAID_MATS },
  );
  const matMap = new Map(PLAID_MATS.map((m, i) => [m, i + 1]));
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX) / scale) + pad,
      Math.floor((v.y - minY) / scale) + pad,
      Math.floor((v.z - minZ) / scale) + pad,
      v.color,
      matMap.get(v.material) || 1,
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = highlandPalette(cfg);
  const wearable = assembleWearable(pal);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const flatVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = buildGridFromList(flatVoxels, lodLevel >= 1 ? 2 : 1);

  const handle = buildCraftAssetHandle(PLAID_ID, grid, {
    lodLevel,
    id: PLAID_ID,
    entryId: PLAID_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: SHELL_GAP,
    clearanceM: SHELL_GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? PLAID_MATS.length },
    wearable,
    grid,
    materialKeys: PLAID_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
