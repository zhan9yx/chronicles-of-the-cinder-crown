/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_storm_azurewyvern.js
 * Phase 5 Wave P5A21 - c8_end_part_storm_azurewyvern (苍穹风暴龙苍蓝电翼逆鳞素材 / Storm Azurewyvern Part)
 *
 * Pure hard-surface micro-voxel endgame subspecies monster specimen (VS = 0.008m, groundOffsetY === 0):
 * - Grounded storm-slate & brushed silver-steel specimen cradle plinth (metallic_forged) with carved
 *   under-archways (g.clear()) and a riveted horizontal silver-steel specimen hoop band.
 * - Multi-layered imbricated fan of 5 cerulean-azure wyvern reverse-scales edged in forged silver-steel
 *   rims (metallic_forged), with carved lightning channels (g.clear()) inlaid with glowing silver-blue
 *   storm lightning runes (emissive_rune) and a central storm-crystal heart (translucent_crystal).
 * - Twin elbow-bent lightning-wing bone spurs sweeping outward and upward with secondary carpal barbs,
 *   carved discharge notches (g.clear()), and crackling electric-blue crystal arc nodes.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_end_part_storm_azurewyvern';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.616, 0.496, 0.248]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'breakable_part',
      'endgame_trophy',
      'relic',
      'storm_azurewyvern',
      'reverse_scale',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'endgame_monster_part',
  functionalSlotType: 'trophy_specimen',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_specimen',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    }),
  ]),
});

// Valid engine material channels
const MAT_SOLID = 'scale';
const MAT_METAL = 'forged_metal';
const MAT_RUNE = 'emissive_rune';
const MAT_CRYSTAL = 'glass';

// 22-shade flat integer hex palette (zero 0x000000)
const PAL = Object.freeze({
  // Storm-slate plinth & dragon wing-bone spurs (6)
  slateVoid: 0x181c26,
  slateDark: 0x2a3040,
  boneDark: 0x69707d,
  boneMid: 0x9aa3b0,
  boneIvory: 0xc9d0d9,
  boneTip: 0xe8edf2,

  // Layered azure wyvern reverse-scales (6)
  azureVoid: 0x0d1f47,
  azureDeep: 0x133575,
  azureRoyal: 0x1c54ab,
  azureCerulean: 0x2b7bd6,
  azureSky: 0x4ea3f2,
  azureFrost: 0x82c7ff,

  // Forged silver-steel scale rims & specimen clasp bands (5)
  steelDark: 0x3b4454,
  steelGunmetal: 0x5c687d,
  steelBrushed: 0x8d9bb3,
  steelBright: 0xc2cfe3,
  steelMirror: 0xeaf2fc,

  // Storm-lightning silver-blue runes & discharge crystals (5)
  stormCobalt: 0x1a56c4,
  stormElectric: 0x2e94ff,
  stormCyan: 0x66ccff,
  stormArc: 0xb3ebff,
  stormWhiteCore: 0xedfaff,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function resolveBuildArgs(idOrCtx, maybeCtx) {
  if (typeof idOrCtx === 'string') {
    return { targetId: idOrCtx, ctx: maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {} };
  }
  if (idOrCtx && typeof idOrCtx === 'object') {
    return { targetId: id, ctx: idOrCtx };
  }
  return { targetId: id, ctx: {} };
}

export function build(idOrCtx = {}, maybeCtx) {
  const { targetId, ctx } = resolveBuildArgs(idOrCtx, maybeCtx);
  const lod = Number.isInteger(ctx.lodLevel)
    ? ctx.lodLevel
    : (Number.isInteger(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 88;
  const H = 66;
  const D = 52;
  const cx = 44;
  const cz = 26;

  const g = grid(W, H, D, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  _w7CraftPaint(g, 'scale');

  const setV = (x, y, z, color, mat = MAT_SOLID) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= W || yi < 0 || yi >= H || zi < 0 || zi >= D) return;
    g.set(xi, yi, zi, color, mat);
  };

  const clearV = (x, y, z) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= W || yi < 0 || yi >= H || zi < 0 || zi >= D) return;
    g.clear(xi, yi, zi);
  };

  const stampSegment = (p0, p1, radiusFn, colorFn, matFn) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz);
    const steps = Math.max(2, Math.ceil(len * 2.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = typeof radiusFn === 'function' ? radiusFn(t) : radiusFn;
      const ri = Math.ceil(r + 0.3);
      for (let ox = -ri; ox <= ri; ox++) {
        for (let oy = -ri; oy <= ri; oy++) {
          for (let oz = -ri; oz <= ri; oz++) {
            const x = Math.round(px + ox);
            const y = Math.round(py + oy);
            const z = Math.round(pz + oz);
            const d = Math.hypot(x - px, y - py, z - pz);
            if (d <= r) {
              const col = typeof colorFn === 'function' ? colorFn(x, y, z, t, d) : colorFn;
              const mat = typeof matFn === 'function' ? matFn(x, y, z, t, d) : matFn;
              setV(x, y, z, col, mat);
            }
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. STORM-SLATE & BRUSHED SILVER-STEEL SPECIMEN CRADLE (y = 0..14)
  // =========================================================================
  for (let y = 0; y <= 4; y++) {
    const rx = y === 0 ? 25.5 : (y === 4 ? 22.5 : 24.0);
    const rz = y === 0 ? 15.5 : (y === 4 ? 13.0 : 14.2);
    for (let x = cx - 27; x <= cx + 27; x++) {
      for (let z = cz - 17; z <= cz + 17; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const chamfer = (dx / rx) * 0.72 + (dz / rz) * 0.72;
        if (dx > rx || dz > rz || chamfer > 1.06) continue;

        const onEdge = dx >= rx - 1.4 || dz >= rz - 1.4 || chamfer >= 0.99;
        const h = hash3(x, y, z);
        if (onEdge) {
          const col = y === 4 ? PAL.steelBright : (y === 0 ? PAL.steelDark : PAL.steelBrushed);
          setV(x, y, z, col, MAT_METAL);
        } else {
          const col = y === 0 ? PAL.slateVoid : (h > 0.5 ? PAL.slateDark : PAL.azureVoid);
          setV(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve twin recessed under-archways along front & back of plinth (g.clear())
  for (let y = 0; y <= 1; y++) {
    for (const xOff of [-9, 9]) {
      for (let ox = -4; ox <= 4; ox++) {
        if (y === 1 && Math.abs(ox) >= 3) continue;
        for (let z = cz - 16; z <= cz + 16; z++) {
          if (Math.abs(z - cz) >= 9) {
            clearV(cx + xOff + ox, y, z);
          }
        }
      }
    }
  }

  // Four riveted silver-steel corner clasps + central heavy root pedestal (y = 4..14)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      stampSegment(
        [cx + sx * 20.5, 0, cz + sz * 11.5],
        [cx + sx * 18.5, 5.2, cz + sz * 9.8],
        1.65,
        (_x, y) => (y >= 4 ? PAL.steelMirror : PAL.steelBrushed),
        MAT_METAL
      );
    }
    // Flanking silver-steel cradle stanchions supporting the outer scales & wing spurs
    stampSegment(
      [cx + sx * 13.5, 4, cz - 1],
      [cx + sx * 16.0, 17.5, cz - 2],
      2.1,
      (_x, y) => (y >= 15 ? PAL.steelBright : PAL.steelGunmetal),
      MAT_METAL
    );
  }
  // Central root stanchion
  stampSegment(
    [cx, 4, cz + 1],
    [cx, 13.5, cz + 1],
    4.2,
    PAL.steelDark,
    MAT_METAL
  );

  // =========================================================================
  // 2. MULTI-LAYERED IMBRICATED AZURE WYVERN REVERSE-SCALES (5 SCALES)
  // =========================================================================
  // Helper to sculpt a curved, ridged kite-shaped dragon reverse-scale with silver-steel rim & lightning veins
  const buildReverseScale = ({
    baseX,
    baseY,
    baseZ,
    height,
    maxHalfW,
    tiltXRad,
    tiltZRad,
    thickness,
    isSovereign,
  }) => {
    const cosA = Math.cos(tiltZRad);
    const sinA = Math.sin(tiltZRad);
    const cosB = Math.cos(tiltXRad);
    const sinB = Math.sin(tiltXRad);

    for (let u = 0; u <= height; u += 0.5) {
      const t = u / height; // 0 (root) -> 1 (lance tip)
      // Kite/leaf dragon-scale silhouette: widens quickly to t=0.35 then tapers to sharp lance point
      const widthEnv = t < 0.35
        ? 0.48 + 0.52 * Math.sin((t / 0.35) * Math.PI * 0.5)
        : Math.pow(Math.max(0, 1 - (t - 0.35) / 0.65), 0.78);
      const halfW = maxHalfW * widthEnv;
      // Subtle forward dish curve along height
      const localCurveZ = Math.sin(t * Math.PI) * (isSovereign ? 3.2 : 2.0);

      for (let s = -halfW; s <= halfW; s += 0.55) {
        const wFrac = halfW > 0.2 ? Math.abs(s) / halfW : 0; // 0 at median keel -> 1 at silver-steel rim
        // Raised dorsal median keel + bevel slope toward edges
        const keelBoost = Math.pow(1 - wFrac, 1.8) * (isSovereign ? 2.4 : 1.4);
        const halfThick = (thickness * (1 - t * 0.55) * (1 - wFrac * 0.45)) + keelBoost * 0.4;

        // Stepped lamellar chevron ribs along scale face
        const ribWave = Math.floor((t * 10 - wFrac * 1.4));
        const isRim = wFrac >= 0.84 || t >= 0.91;

        // Forked storm-lightning pattern on front face
        const boltOffset1 = Math.sin(t * 14.0) * 1.8;
        const boltBranch = Math.abs(Math.abs(s) - (t - 0.28) * maxHalfW * 1.15) < 0.85 && t > 0.28 && t < 0.78;
        const onMainBolt = Math.abs(s - boltOffset1) < (isSovereign ? 0.95 : 0.72) && t > 0.14 && t < 0.86;
        const isLightning = isSovereign ? (onMainBolt || boltBranch) : (Math.abs(s - boltOffset1 * 0.6) < 0.75 && t > 0.2 && t < 0.82);

        for (let k = -halfThick; k <= halfThick; k += 0.65) {
          const lz = localCurveZ + k + (k > 0 ? keelBoost * 0.4 : 0);
          // Rotate by tiltZ (fan outward in XY) then tiltX (lean slightly back in YZ)
          const rx1 = s * cosA - u * sinA;
          const ry1 = s * sinA + u * cosA;
          const ry2 = ry1 * cosB - lz * sinB;
          const rz2 = ry1 * sinB + lz * cosB;

          const wx = Math.round(baseX + rx1);
          const wy = Math.round(baseY + ry2);
          const wz = Math.round(baseZ + rz2);
          const h = hash3(wx, wy, wz);

          const isFrontFace = k >= halfThick - 0.85;
          if (isRim) {
            const col = t > 0.82
              ? PAL.steelMirror
              : (isFrontFace ? PAL.steelBright : PAL.steelBrushed);
            setV(wx, wy, wz, col, MAT_METAL);
          } else if (isFrontFace && isLightning) {
            const lCol = (t > 0.35 && t < 0.65 && Math.abs(s) < 3)
              ? PAL.stormWhiteCore
              : (t > 0.6 ? PAL.stormArc : PAL.stormCyan);
            setV(wx, wy, wz, lCol, MAT_RUNE);
          } else if (k < -halfThick + 0.9) {
            // Underside dark storm-sapphire scale backing
            setV(wx, wy, wz, h > 0.5 ? PAL.azureVoid : PAL.azureDeep, MAT_SOLID);
          } else {
            // Layered cerulean-azure scale face with subtle chevron banding
            let col = PAL.azureRoyal;
            if (wFrac < 0.16 && isFrontFace) col = PAL.azureFrost;
            else if (t > 0.68) col = ribWave % 2 === 0 ? PAL.azureSky : PAL.azureCerulean;
            else if (t > 0.32) col = ribWave % 2 === 0 ? PAL.azureCerulean : PAL.azureRoyal;
            else col = ribWave % 2 === 0 ? PAL.azureRoyal : PAL.azureDeep;
            if (h < 0.18 && !isFrontFace) col = PAL.azureDeep;
            setV(wx, wy, wz, col, MAT_SOLID);
          }
        }
      }
    }
  };

  // Back flanking mid-tier reverse-scales (left & right, fanned outward)
  buildReverseScale({
    baseX: cx - 10,
    baseY: 11,
    baseZ: cz - 3.5,
    height: 39,
    maxHalfW: 9.5,
    tiltXRad: -0.16,
    tiltZRad: 0.34,
    thickness: 2.3,
    isSovereign: false,
  });
  buildReverseScale({
    baseX: cx + 10,
    baseY: 11,
    baseZ: cz - 3.5,
    height: 39,
    maxHalfW: 9.5,
    tiltXRad: -0.16,
    tiltZRad: -0.34,
    thickness: 2.3,
    isSovereign: false,
  });

  // Central Sovereign Great Reverse-Scale (tallest, proudest, front-center)
  buildReverseScale({
    baseX: cx,
    baseY: 10,
    baseZ: cz + 1.5,
    height: 51,
    maxHalfW: 13.0,
    tiltXRad: -0.14,
    tiltZRad: 0,
    thickness: 3.1,
    isSovereign: true,
  });

  // Lower paired root guard scales overlapping the base of the great scale
  for (const side of [-1, 1]) {
    buildReverseScale({
      baseX: cx + side * 7.5,
      baseY: 8,
      baseZ: cz + 4.5,
      height: 17,
      maxHalfW: 5.5,
      tiltXRad: -0.08,
      tiltZRad: -side * 0.22,
      thickness: 1.8,
      isSovereign: false,
    });
  }

  // Carve & inlay the glowing storm-crystal heart socket on the sovereign scale front (y = 28..37)
  for (let y = 28; y <= 37; y++) {
    const ny = (y - 32.5) / 4.8;
    const maxDx = 3.2 * (1 - Math.abs(ny));
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) <= maxDx) {
        clearV(cx + dx, y, cz + 6);
        clearV(cx + dx, y, cz + 5);
        const isCore = Math.abs(dx) <= 1 && Math.abs(ny) < 0.55;
        setV(cx + dx, y, cz + 4, isCore ? PAL.stormWhiteCore : PAL.stormElectric, MAT_RUNE);
        setV(cx + dx, y, cz + 5, isCore ? PAL.stormCyan : PAL.stormCobalt, isCore ? MAT_RUNE : MAT_CRYSTAL);
      }
    }
  }

  // Horizontal riveted silver-steel specimen clasp hoop band strapping the scale cluster (y = 14..18)
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const rx = Math.cos(ang) * 14.8;
    const rz = Math.sin(ang) * 7.8;
    const isRivet = a % 6 === 0;
    for (let y = 14; y <= 17; y++) {
      const col = (isRivet && (y === 15 || y === 16))
        ? PAL.stormCyan
        : (y === 14 || y === 17 ? PAL.steelBright : PAL.steelGunmetal);
      const mat = (isRivet && (y === 15 || y === 16)) ? MAT_RUNE : MAT_METAL;
      setV(cx + rx, y, cz + rz, col, mat);
    }
  }

  // =========================================================================
  // 3. TWIN ELBOW-BENT LIGHTNING-WING BONE SPURS & CRACKLING ARC SHARDS
  // =========================================================================
  for (const side of [-1, 1]) {
    // Proximal wing-bone strut: from cradle stanchion outward to sharp elbow joint
    const rootPt = [cx + side * 14.5, 16.5, cz - 2.5];
    const elbowPt = [cx + side * 29.5, 31.5, cz - 4.5];
    const upperTipPt = [cx + side * 38.0, 56.5, cz - 1.0];
    const rearBarbPt = [cx + side * 36.5, 27.5, cz - 9.5];

    // Segment 1: Root to Elbow
    stampSegment(
      rootPt,
      elbowPt,
      (t) => 3.1 - t * 0.45,
      (x, y, z, t) => {
        const h = hash3(x, y, z);
        if (t > 0.78) return PAL.steelBrushed;
        return h > 0.45 ? PAL.boneIvory : PAL.boneMid;
      },
      (_x, _y, _z, t) => (t > 0.78 ? MAT_METAL : MAT_SOLID)
    );

    // Segment 2: Elbow angling fiercely upward to lightning-conductor wing-spur blade tip
    stampSegment(
      elbowPt,
      upperTipPt,
      (t) => 2.85 * (1 - t * 0.76),
      (x, y, z, t) => {
        const h = hash3(x, y, z);
        if (t > 0.72) return PAL.steelMirror;
        if (t > 0.42) return PAL.steelBright;
        return h > 0.45 ? PAL.boneTip : PAL.boneIvory;
      },
      (_x, _y, _z, t) => (t > 0.42 ? MAT_METAL : MAT_SOLID)
    );

    // Segment 3: Backward-jutting carpal elbow spur barb
    stampSegment(
      elbowPt,
      rearBarbPt,
      (t) => 2.2 * (1 - t * 0.75),
      (_x, _y, _z, t) => (t > 0.65 ? PAL.steelBright : PAL.boneDark),
      (_x, _y, _z, t) => (t > 0.65 ? MAT_METAL : MAT_SOLID)
    );

    // Carve lightning-discharge flute notch at elbow bone socket with g.clear()
    for (let oy = -1; oy <= 1; oy++) {
      clearV(elbowPt[0] - side * 1, elbowPt[1] + oy, elbowPt[2] + 2);
    }

    // Armored silver-steel elbow collar band
    stampSegment(
      [elbowPt[0] - side * 1.5, elbowPt[1] - 2.0, elbowPt[2]],
      [elbowPt[0] + side * 1.5, elbowPt[1] + 2.0, elbowPt[2]],
      3.15,
      (_x, _y, _z, t) => (Math.abs(t - 0.5) < 0.25 ? PAL.stormCyan : PAL.steelBrushed),
      (_x, _y, _z, t) => (Math.abs(t - 0.5) < 0.25 ? MAT_RUNE : MAT_METAL)
    );

    // Crackling electric-blue storm crystal arc shards jutting inward from the wing spur toward the scales
    for (let k = 0; k < 3; k++) {
      const f = 0.28 + k * 0.26;
      const sx = elbowPt[0] + (upperTipPt[0] - elbowPt[0]) * f;
      const sy = elbowPt[1] + (upperTipPt[1] - elbowPt[1]) * f;
      const sz = elbowPt[2] + (upperTipPt[2] - elbowPt[2]) * f;
      stampSegment(
        [sx, sy, sz],
        [sx - side * (5.2 - k * 0.8), sy + 2.6, sz + 2.2],
        (u) => (1.45 - k * 0.15) * (1 - u * 0.68),
        (_x, _y, _z, u) => (u > 0.62 ? PAL.stormWhiteCore : (u > 0.28 ? PAL.stormCyan : PAL.stormElectric)),
        (_x, _y, _z, u) => (u > 0.25 ? MAT_RUNE : MAT_CRYSTAL)
      );
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
});

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
