/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_waist_morningstar_signet_rapier_sash.js
 * Hero Wearable v3 Waist Ornament (L3, belt): Morningstar Signet Rapier Sash.
 * Tailored anatomically to `body_cage_8head_v1` superellipse contours (torsoPow = 2.40)
 * for zero-push multi-race fit: tilted pleated crimson silk duelist sash with braided
 * brass borders, sculpted 8-point morningstar signet buckle, conformal front-right
 * swallowtail sash ends, right-hip brass tie-ring, and rear-left forged iron & brass
 * rapier scabbard frog carriage.
 * Zero three imports. Zero U+00B7/emoji. Lazy build export.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c2_ward_waist_morningstar_signet_rapier_sash';
const VS = 0.01;
const OFF = 0.042;
const MATS = Object.freeze(['silk', 'brass', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Morningstar Signet Rapier Sash',
  labelZh: '晨星印章佩剑丝带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody pelvis/hip reference profile (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_WAIST_RINGS = Object.freeze([
  [69, 0, 0.2, 15.8, 8.1, 9.0],
  [75, 0, 0.2, 16.0, 8.2, 9.2],
  [84, 0, 0.1, 16.4, 8.5, 9.6],
  [89, 0, 0.0, 15.9, 8.4, 9.7],
  [94, 0, -0.1, 17.1, 8.9, 10.0],
  [99, 0, -0.5, 15.4, 9.0, 8.7],
  [104, 0, -0.6, 14.1, 8.6, 7.8],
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

function resolvePalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x8a1f2e);
  const gold = normalizeHexNumber(s.metal, 0xe2b74a);
  const gunmetal = normalizeHexNumber(s.secondary, 0x3b4048);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(gunmetal),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    ramp: {
      silkDeep: scaleLinearHex(crimson, 0.56),
      silkMid: scaleLinearHex(crimson, 0.80),
      silkBase: crimson,
      silkLit: scaleLinearHex(crimson, 1.24),
      silkPeak: scaleLinearHex(crimson, 1.44),
      brassDk: scaleLinearHex(gold, 0.62),
      brassMid: scaleLinearHex(gold, 0.86),
      brassBase: gold,
      brassLit: scaleLinearHex(gold, 1.20),
      ironDk: scaleLinearHex(gunmetal, 0.60),
      ironBase: gunmetal,
      ironLit: scaleLinearHex(gunmetal, 1.38),
      ironEdge: scaleLinearHex(gunmetal, 1.65),
    },
  };
}

function weaveTone(hex, x, y, z, phase = 0) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.96 : 1.03;
  const weft = (y & 3) === 0 ? 0.96 : 1.02;
  const sheen = 1 + 0.065 * Math.sin(x * 0.42 + y * 0.55 + phase);
  const grain = ((((Math.floor(x / 2) * 92837111) ^ (Math.floor(y / 2) * 689287499) ^ (Math.floor(z / 2) * 283923481)) >>> 0) % 5 - 2) * 0.016;
  return scaleLinearHex(hex, warp * weft * sheen + grain) & 0xffffff;
}

function sashContourAt(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_WAIST_RINGS, y);
  const clearX = y >= 99 ? 1.65 : 1.25;
  const clearF = y >= 99 ? 1.55 : 1.35;
  const clearB = y >= 99 ? 1.55 : 1.40;
  const wall = 1.15;

  const midW = Math.max(0, 1 - (ax / 19.5) ** 2);
  const boostF = (y >= 98 ? 2.95 : y >= 95 ? 2.15 : 1.35) * midW;
  const boostB = (y >= 95 ? 1.95 : 1.35) * midW;

  const inRx = bodyRx + clearX;
  const inFront = bodyFront + clearF + boostF;
  const inBack = bodyBack + clearB + boostB;
  return {
    cz,
    inRx,
    inFront,
    inBack,
    outRx: inRx + wall,
    outFront: inFront + wall,
    outBack: inBack + wall,
  };
}

function synthesizeDuelistSash(pal) {
  const r = pal.ramp;
  const silkTones = [r.silkDeep, r.silkMid, r.silkBase, r.silkLit, r.silkPeak];
  const brassTones = [r.brassDk, r.brassMid, r.brassBase, r.brassLit];
  const ironTones = [r.ironDk, r.ironBase, r.ironLit, r.ironEdge];

  const voxelMap = new Map();
  // Bind the entire waist sash + signet buckle + swallowtail ends + rapier frog seamlessly to `pelvis`
  // so there is zero horizontal bone-origin split gap across the waist or medallion on any race.
  const stamp = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxelMap.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'pelvis',
      region: 'PELVIS',
    });
  };

  const torsoPow = 2.4;

  // 1) Asymmetric tilted pleated crimson silk duelist sash wrapping hip/waist seamlessly on `pelvis` (y = 89..101)
  for (let y = 89; y <= 101; y += 1) {
    const cRef = sashContourAt(y, 0);
    const xLo = Math.floor(-cRef.outRx - 2);
    const xHi = Math.ceil(cRef.outRx + 2);
    const zLo = Math.floor(cRef.cz - cRef.outBack - 2);
    const zHi = Math.ceil(cRef.cz + cRef.outFront + 2);

    for (let z = zLo; z <= zHi; z += 1) {
      const dz = z + 0.5 - cRef.cz;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        const tilt = dx * 0.08;
        const ly = y - tilt;
        if (ly < 90.5 || ly > 100.0) continue;

        const c = sashContourAt(y, ax);
        const rOutZ = dz >= 0 ? c.outFront : c.outBack;
        const rInZ = dz >= 0 ? c.inFront : c.inBack;
        const nzO = Math.abs(dz) / rOutZ;
        if (nzO > 1.0) continue;
        const nzI = Math.abs(dz) / rInZ;
        const qO = (ax / c.outRx) ** torsoPow + nzO ** torsoPow;
        if (qO > 1.0) continue;
        const qI = (ax / c.inRx) ** torsoPow + nzI ** torsoPow;
        if (qI < 1.0) continue;

        // Lateral arm-channel clearance on stout/compact races (hanging elbows/wrists)
        if (ax > 16.4 && dz > -4.5 && dz < 7.5) continue;
        if (y >= 97 && ax > 13.0 && dz > 3.5 && dz < 9.0) continue;
        // Localized rear tail-root clearance arch on pelvis (y <= 96) for tailed races
        if (y <= 96 && ax < 3.0 && dz < -11.2) continue;

        const isTopBorder = ly >= 99.0;
        const isBotBorder = ly <= 91.5;
        if (isTopBorder || isBotBorder) {
          const bIdx = Math.abs(Math.floor((x + z + 40) / 2)) % brassTones.length;
          stamp(x, y, z, weaveTone(brassTones[bIdx], x, y, z, 0.3), 'brass');
        } else {
          const pleat = Math.floor(ly - 91.5) % 3;
          const sheenBand = dz > 2 ? 1 : 0;
          const tIdx = Math.min(4, Math.max(0, pleat + sheenBand));
          stamp(x, y, z, weaveTone(silkTones[tIdx], x, y, z, dz * 0.2), 'silk');
        }
      }
    }
  }

  // Helper to evaluate front outer Z of the sash at (x, y)
  const frontOuterZ = (x, y) => {
    const dx = x + 0.5;
    const ax = Math.abs(dx);
    const c = sashContourAt(y, ax);
    const u = Math.min(0.98, ax / c.outRx);
    const zSpan = c.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow);
    return c.cz + zSpan;
  };

  // 2) Sculpted 8-point morningstar signet buckle inlaid flush on sash front center (y = 91..100, z = 12..14)
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 5.3) continue;
      const x = Math.round(-0.5 + dx);
      const y = 95 + dy;
      const zSurf = Math.max(12, Math.min(13, Math.round(frontOuterZ(x, y))));
      const onAxis = Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1 && dist <= 4.3;
      const starRay = onAxis || onDiag;

      if (dist >= 4.1) {
        stamp(x, y, zSurf, weaveTone(dy >= 0 ? r.brassLit : r.brassBase, x, y, zSurf, 0.2), 'brass');
        stamp(x, y, zSurf + 1, weaveTone(dy >= 0 ? r.brassLit : r.brassMid, x, y, zSurf + 1, 0.3), 'brass');
      } else if (dist <= 1.5) {
        stamp(x, y, zSurf, weaveTone(r.silkPeak, x, y, zSurf, 0.5), 'silk');
        stamp(x, y, zSurf + 1, r.silkPeak, 'silk');
      } else if (starRay) {
        stamp(x, y, zSurf, weaveTone(r.brassLit, x, y, zSurf, 0.4), 'brass');
        if (onAxis && dist >= 1.8 && dist <= 3.6) {
          stamp(x, y, zSurf + 1, r.brassLit, 'brass');
        }
      } else {
        stamp(x, y, zSurf, weaveTone(r.ironDk, x, y, zSurf, 0), 'iron');
      }
    }
  }

  // 3) Twin conformal front-right swallowtail crimson silk sash ends (y = 70..92, pelvis)
  for (let t = 0; t <= 21; t += 1) {
    const y = 91 - t;
    const flare = t > 11 ? 1 : 0;
    const px = 7 + Math.round(t * 0.12);
    for (let dx = -1; dx <= 1 + flare; dx += 1) {
      if (t >= 20 && dx === 0) continue; // crisp swallowtail notch
      const x = px + dx;
      const zFace = Math.max(11, Math.min(12, Math.round(frontOuterZ(x, Math.max(89, y)))));
      const isBorder = dx === -1 || dx === 1 + flare;
      const isBrass = isBorder && (t % 2 === 0);
      const col = isBrass ? r.brassBase : silkTones[(t + Math.abs(dx)) % 4];
      const mat = isBrass ? 'brass' : 'silk';
      stamp(x, y, zFace, weaveTone(col, x, y, zFace, 0.2), mat);
      stamp(x, y, zFace - 1, weaveTone(r.silkDeep, x, y, zFace - 1, 0), 'silk');
    }
    if (t <= 15) {
      const sx = 11 + Math.round(t * 0.12);
      for (let dx = -1; dx <= 1; dx += 1) {
        if (t >= 14 && dx === 0) continue;
        const x = sx + dx;
        const zFace = Math.max(10, Math.min(11, Math.round(frontOuterZ(x, Math.max(89, y)))));
        const col = (dx === 1 && t % 3 === 0) ? r.brassMid : silkTones[Math.min(4, 1 + (t % 3))];
        const mat = (dx === 1 && t % 3 === 0) ? 'brass' : 'silk';
        stamp(x, y, zFace, weaveTone(col, x, y, zFace, 0.5), mat);
        stamp(x, y, zFace - 1, weaveTone(r.silkDeep, x, y, zFace - 1, 0), 'silk');
      }
    }
  }
  // Knotted silk sash anchor joining ends cleanly to front-right belt
  for (let x = 6; x <= 13; x += 1) {
    for (let y = 90; y <= 93; y += 1) {
      const zFace = Math.max(11, Math.min(12, Math.round(frontOuterZ(x, y))));
      stamp(x, y, zFace - 1, weaveTone(r.silkMid, x, y, zFace - 1, 0), 'silk');
      stamp(x, y, zFace, weaveTone(r.silkLit, x, y, zFace, 0.3), 'silk');
    }
  }

  // Right rear-hip brass keeper clasp & silk knot (z = -9..-5)
  for (let y = 92; y <= 96; y += 1) {
    for (let z = -9; z <= -5; z += 1) {
      const isEdge = z === -9 || z === -5 || y === 92 || y === 96;
      stamp(17, y, z, weaveTone(isEdge ? r.brassMid : r.silkMid, 17, y, z, 0.1), isEdge ? 'brass' : 'silk');
      stamp(18, y, z, weaveTone(isEdge ? r.brassLit : r.silkLit, 18, y, z, 0.3), isEdge ? 'brass' : 'silk');
    }
  }
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (dy === 0 && dz === 0) continue;
      stamp(19, 94 + dy, -7 + dz, weaveTone(r.brassLit, 19, 94 + dy, -7 + dz, 0.2), 'brass');
    }
  }

  // 4) Rear-left forged iron & brass rapier frog carriage (-X rear-lateral hip, z = -13..-5, y = 70..95)
  for (let y = 90; y <= 95; y += 1) {
    for (let z = -10; z <= -5; z += 1) {
      const isBrass = z === -10 || z === -5 || y === 95;
      stamp(-17, y, z, weaveTone(r.ironDk, -17, y, z, 0), 'iron');
      stamp(-18, y, z, weaveTone(isBrass ? r.brassMid : r.ironBase, -18, y, z, 0.2), isBrass ? 'brass' : 'iron');
      stamp(-19, y, z, weaveTone(isBrass ? r.brassLit : r.ironLit, -19, y, z, 0.4), isBrass ? 'brass' : 'iron');
    }
  }
  // Ornate lateral brass D-ring rosette on left hip mount
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= 1.1 && dist <= 2.35) {
        stamp(-20, 92 + dy, -7 + dz, weaveTone(r.brassLit, -20, 92 + dy, -7 + dz, 0.3), 'brass');
      }
    }
  }
  // Twin diagonal iron frog carrier straps sweeping down-and-back into the brass-rimmed scabbard cradle
  for (let step = 0; step <= 21; step += 1) {
    const y = 91 - step;
    const zFront = Math.round(-6 - step * 0.11);
    const zBack = Math.max(-12, Math.round(-9 - step * 0.15));
    const xBase = -17;

    for (let dx = -1; dx <= 0; dx += 1) {
      const isRivet = step % 4 === 0;
      stamp(xBase + dx, y, zFront, weaveTone(isRivet ? r.brassBase : ironTones[(step + 1) % 3], xBase + dx, y, zFront, 0), isRivet ? 'brass' : 'iron');
      stamp(xBase + dx, y, zFront - 1, weaveTone(r.ironDk, xBase + dx, y, zFront - 1, 0), 'iron');

      const isRearRivet = step % 5 === 0;
      stamp(xBase + dx, y, zBack, weaveTone(isRearRivet ? r.brassMid : ironTones[step % 3], xBase + dx, y, zBack, 0), isRearRivet ? 'brass' : 'iron');
      stamp(xBase + dx, y, zBack - 1, weaveTone(r.ironDk, xBase + dx, y, zBack - 1, 0), 'iron');
    }

    // Bottom scabbard cradle cup uniting both straps (y = 70..76)
    if (step >= 15 && step <= 21) {
      const zMin = Math.min(zBack, zFront);
      const zMax = Math.max(zBack, zFront);
      for (let z = zMin; z <= zMax; z += 1) {
        const isRing = z === zMin || z === zMax || step === 15 || step === 21;
        stamp(xBase, y, z, weaveTone(isRing ? r.brassLit : r.silkDeep, xBase, y, z, 0.2), isRing ? 'brass' : 'silk');
        stamp(xBase - 1, y, z, weaveTone(isRing ? r.brassBase : r.ironEdge, xBase - 1, y, z, 0.3), isRing ? 'brass' : 'iron');
      }
    }
  }

  return [...voxelMap.values()];
}

function buildWearableObject(pal) {
  const voxels = synthesizeDuelistSash(pal);
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, list]) => ({ bone, voxels: list }));
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VS,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function packToGrid(wearable, lodLevel) {
  const all = wearable.wearableParts.flatMap((p) => p.voxels);
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of all) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const gx = maxX - minX + 3;
  const gy = maxY - minY + 3;
  const gz = maxZ - minZ + 3;
  const grid = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: VS, materialKeys: MATS });
  const matIdx = new Map(MATS.map((m, i) => [m, i + 1]));
  for (const v of all) {
    if (lodLevel >= 1 && ((v.x + v.y + v.z) & 1) === 1) continue;
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolvePalette(o);
  const wearable = buildWearableObject(pal);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packToGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'silk',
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
