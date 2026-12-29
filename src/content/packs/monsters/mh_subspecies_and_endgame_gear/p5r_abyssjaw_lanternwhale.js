/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_abyssjaw_lanternwhale.js
 * Phase 5 Wave P5A18 - c8_end_part_abyssjaw_lanternwhale (渊颚灯笼鲸巨颚荧光骨灯素材 / Abyssjaw Lanternwhale Part)
 *
 * Pure hard-surface micro-voxel endgame subspecies monster specimen (VS = 0.008m, groundOffsetY === 0):
 * - Grounded forged-iron & aged-bronze trophy cradle (forged_metal) with carved under-arch reliefs (g.clear()).
 * - Sweeping curved giant abyssal whale mandible & overarching upper jawbone arch layered with overlapping
 *   deep-indigo abyssal scale plates, bioluminescent seam accents, and 24 curved serrated ivory whale fangs.
 * - Suspended inside the carved jaw arch (g.clear()): a faceted ghostly-blue abyssal lantern crystal core
 *   (glass + emissive_rune) caged in riveted forged-iron & bronze meridian clasps.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_end_part_abyssjaw_lanternwhale';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.648, 0.496, 0.296]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'breakable_part',
      'endgame_trophy',
      'relic',
      'abyssjaw_lanternwhale',
      'bioluminescent_lantern',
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.24, z: 0.26 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
    }),
  ]),
});

// Valid engine material channels
const MAT_SOLID = 'plaster';
const MAT_METAL = 'forged_metal';
const MAT_RUNE = 'emissive_rune';
const MAT_SCALE = 'scale';
const MAT_CRYSTAL = 'glass';

// 23-shade flat integer hex palette (zero 0x000000)
const PAL = Object.freeze({
  // Aged abyssal whalebone & serrated fangs (6)
  boneShadow: 0x4b4744,
  boneDark: 0x736c64,
  boneMid: 0xa39a8c,
  boneIvory: 0xc9c0ae,
  boneLight: 0xe3dccb,
  fangPearl: 0xf4f0e4,

  // Deep-indigo abyssal scale plates (5)
  indigoVoid: 0x13172b,
  indigoDark: 0x1c2445,
  indigoMid: 0x293563,
  indigoSlate: 0x3b4d85,
  indigoRim: 0x546ba3,

  // Forged iron & aged bronze lantern cradle (6)
  ironVoid: 0x22262e,
  ironDark: 0x363c47,
  ironLight: 0x576070,
  bronzeDark: 0x6b4c24,
  bronzeMid: 0x997036,
  bronzeBright: 0xcfa157,

  // Ghostly-blue abyssal whale-lantern crystal & bioluminescence (6)
  abyssDeep: 0x12386e,
  abyssCobalt: 0x1b63b8,
  abyssGlow: 0x2996e8,
  abyssCyan: 0x4cd0ff,
  abyssAqua: 0x96ebff,
  abyssCore: 0xe2faff,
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

  const W = 92;
  const H = 64;
  const D = 60;
  const cx = 46;
  const cz = 30;

  const g = _w7CraftPaint(grid(W, H, D, VS));
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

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
  // 1. FORGED-IRON & AGED-BRONZE SPECIMEN CRADLE BASE (y = 0..12)
  // =========================================================================
  for (let y = 0; y <= 5; y++) {
    const rx = y === 0 ? 31.5 : (y === 5 ? 27.5 : 29.5);
    const rz = y === 0 ? 18.5 : (y === 5 ? 15.5 : 17.0);
    for (let x = cx - 33; x <= cx + 33; x++) {
      for (let z = cz - 20; z <= cz + 20; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        // Chamfered elongated octagonal baseplate
        const chamfer = (dx / rx) * 0.72 + (dz / rz) * 0.72;
        if (dx > rx || dz > rz || chamfer > 1.06) continue;

        const onEdge = dx >= rx - 1.5 || dz >= rz - 1.5 || chamfer >= 0.99;
        let col = PAL.ironDark;
        if (y === 0) col = PAL.ironVoid;
        else if (y === 5 && onEdge) col = PAL.bronzeBright;
        else if (onEdge) col = PAL.bronzeDark;
        else if (y === 5) col = (hash3(x, y, z) > 0.5 ? PAL.ironDark : PAL.ironVoid);
        setV(x, y, z, col, MAT_METAL);
      }
    }
  }

  // Carve twin recessed under-arch reliefs along front & back of baseplate (g.clear())
  for (let y = 0; y <= 2; y++) {
    for (const xOff of [-13, 13]) {
      for (let ox = -5; ox <= 5; ox++) {
        if (y === 2 && Math.abs(ox) >= 4) continue;
        for (let z = cz - 19; z <= cz + 19; z++) {
          if (Math.abs(z - cz) >= 11) {
            clearV(cx + xOff + ox, y, z);
          }
        }
      }
    }
  }

  // Four riveted bronze corner clasp feet + twin curved jaw-cradle stanchions (y = 4..16)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      stampSegment(
        [cx + sx * 25.5, 0, cz + sz * 13.5],
        [cx + sx * 23.0, 6.2, cz + sz * 11.5],
        1.8,
        (_x, y) => (y >= 5 ? PAL.bronzeBright : PAL.bronzeMid),
        MAT_METAL
      );
    }
    // Sweeping forged-iron stanchion arm holding the lower whale jaw condyle
    stampSegment(
      [cx + sx * 20, 4, cz - 2],
      [cx + sx * 29, 17, cz - 7],
      (t) => 2.5 - t * 0.5,
      (_x, _y, _z, t) => (t > 0.72 ? PAL.bronzeMid : PAL.ironDark),
      MAT_METAL
    );
    // Bronze strap collar at stanchion tip
    stampSegment(
      [cx + sx * 28.5, 16, cz - 7.5],
      [cx + sx * 30.5, 20, cz - 8.0],
      2.6,
      PAL.bronzeBright,
      MAT_METAL
    );
  }

  // Central bronze lantern mooring pedestal rising from cradle center (y = 5..19)
  for (let y = 5; y <= 17; y++) {
    const rMax = y <= 8 ? 5.2 - (y - 5) * 0.5 : (y >= 15 ? 4.2 : 2.4);
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const r = Math.hypot(dx, dz);
        if (r <= rMax) {
          const col = y >= 15
            ? (r > 3.0 ? PAL.bronzeBright : PAL.bronzeMid)
            : (r > rMax - 1.1 ? PAL.bronzeDark : PAL.ironDark);
          setV(cx + dx, y, cz + dz, col, MAT_METAL);
        }
      }
    }
  }

  // =========================================================================
  // 2. SWEEPING GIANT ABYSSAL WHALE MANDIBLE & OVERARCHING MAXILLA JAWBONE
  // =========================================================================
  const evalLowerJaw = (side, t) => {
    // t = 0 at chin symphysis (front-bottom) -> t = 1 at flared articular condyle (outer-back-mid)
    const x = cx + side * (Math.pow(t, 0.82) * 35.5);
    const y = 8.5 + Math.pow(t, 1.45) * 20.5;
    const z = cz + 14.5 - Math.pow(t, 1.15) * 25.0;
    const r = 4.4 - t * 0.6 + Math.sin(t * Math.PI) * 1.1;
    return [x, y, z, r];
  };

  const evalUpperArch = (side, t) => {
    // t = 0 at articular hinge (x=±35.5, y=29, z=-10.5) -> t = 1 at crown prow (x=0, y=54, z=+4)
    const x = cx + side * ((1 - t) * 35.5 * Math.pow(1 - t * 0.15, 0.5));
    const y = 28.5 + Math.sin(t * Math.PI * 0.5) * 26.5;
    const z = cz - 10.5 + Math.pow(t, 0.9) * 15.5;
    const r = 4.6 - t * 0.55 + Math.sin(t * Math.PI) * 0.85;
    return [x, y, z, r];
  };

  // Sculpt Lower Mandible Rami (both sides) with bone marrow gradient & outer deep-indigo scale armor
  for (const side of [-1, 1]) {
    const segs = 28;
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const p0 = evalLowerJaw(side, t0);
      const p1 = evalLowerJaw(side, t1);
      stampSegment(
        p0,
        p1,
        (u) => p0[3] + (p1[3] - p0[3]) * u,
        (x, y, z, u, d) => {
          const t = t0 + (t1 - t0) * u;
          const rHere = p0[3] + (p1[3] - p0[3]) * u;
          const py = p0[1] + (p1[1] - p0[1]) * u;
          const pz = p0[2] + (p1[2] - p0[2]) * u;
          const px = p0[0] + (p1[0] - p0[0]) * u;
          // Outer/lower flank covered in overlapping deep-indigo abyssal scale plates
          const isOuterFlank = (x - px) * side > 0.6 || (y - py) < -0.9 || (z - pz) > 1.2;
          const scaleBand = Math.floor(t * 14);
          const onSeam = Math.abs(t * 14 - Math.round(t * 14)) < 0.11;
          const h = hash3(x, y, z);
          if (isOuterFlank && d > rHere * 0.58) {
            if (onSeam && (y - py) > -0.6 && (y - py) < 1.2) return PAL.abyssGlow;
            if (scaleBand % 2 === 0) return h > 0.55 ? PAL.indigoSlate : PAL.indigoDark;
            return h > 0.55 ? PAL.indigoMid : PAL.indigoVoid;
          }
          // Inner sculpted whalebone ridge
          if (y > py + 1.0) return h > 0.45 ? PAL.boneLight : PAL.boneIvory;
          if (d < rHere * 0.5) return PAL.boneShadow;
          return h > 0.5 ? PAL.boneMid : PAL.boneDark;
        },
        (x, y, z, u, d) => {
          const t = t0 + (t1 - t0) * u;
          const rHere = p0[3] + (p1[3] - p0[3]) * u;
          const py = p0[1] + (p1[1] - p0[1]) * u;
          const px = p0[0] + (p1[0] - p0[0]) * u;
          const pz = p0[2] + (p1[2] - p0[2]) * u;
          const isOuterFlank = (x - px) * side > 0.6 || (y - py) < -0.9 || (z - pz) > 1.2;
          const onSeam = Math.abs(t * 14 - Math.round(t * 14)) < 0.11;
          if (isOuterFlank && d > rHere * 0.58) {
            if (onSeam && (y - py) > -0.6 && (y - py) < 1.2) return MAT_RUNE;
            return MAT_SCALE;
          }
          return MAT_SOLID;
        }
      );
    }

    // Sculpt Overarching Upper Jawbone Arch with layered indigo dorsal scale plates
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const p0 = evalUpperArch(side, t0);
      const p1 = evalUpperArch(side, t1);
      stampSegment(
        p0,
        p1,
        (u) => p0[3] + (p1[3] - p0[3]) * u,
        (x, y, z, u, d) => {
          const t = t0 + (t1 - t0) * u;
          const rHere = p0[3] + (p1[3] - p0[3]) * u;
          const py = p0[1] + (p1[1] - p0[1]) * u;
          const px = p0[0] + (p1[0] - p0[0]) * u;
          const isDorsalPlate = (y - py) > 0.5 || (x - px) * side > 0.8;
          const scaleBand = Math.floor(t * 12);
          const onSeam = Math.abs(t * 12 - Math.round(t * 12)) < 0.12;
          const h = hash3(x, y, z);
          if (isDorsalPlate && d > rHere * 0.54) {
            if (onSeam && (y - py) > 0.4 && (y - py) < 2.2) return PAL.abyssCyan;
            if ((y - py) > rHere * 0.72) return PAL.indigoRim;
            return scaleBand % 2 === 0
              ? (h > 0.5 ? PAL.indigoMid : PAL.indigoDark)
              : (h > 0.5 ? PAL.indigoSlate : PAL.indigoVoid);
          }
          if (y < py - 0.8) return h > 0.45 ? PAL.boneLight : PAL.boneIvory;
          return h > 0.5 ? PAL.boneMid : PAL.boneDark;
        },
        (x, y, z, u, d) => {
          const t = t0 + (t1 - t0) * u;
          const rHere = p0[3] + (p1[3] - p0[3]) * u;
          const py = p0[1] + (p1[1] - p0[1]) * u;
          const px = p0[0] + (p1[0] - p0[0]) * u;
          const isDorsalPlate = (y - py) > 0.5 || (x - px) * side > 0.8;
          const onSeam = Math.abs(t * 12 - Math.round(t * 12)) < 0.12;
          if (isDorsalPlate && d > rHere * 0.54) {
            if (onSeam && (y - py) > 0.4 && (y - py) < 2.2) return MAT_RUNE;
            return MAT_SCALE;
          }
          return MAT_SOLID;
        }
      );
    }

    // Flared deep-indigo abyssal fin-scale crest plates jutting from outer jaw hinge
    for (let k = 0; k < 3; k++) {
      const tBase = 0.14 + k * 0.24;
      const bPt = evalUpperArch(side, tBase);
      stampSegment(
        [bPt[0], bPt[1] + 1.5, bPt[2]],
        [bPt[0] + side * (5.5 - k * 0.8), bPt[1] + 6.5 - k * 0.6, bPt[2] - 2.5],
        (u) => (2.4 - k * 0.25) * (1 - u * 0.72),
        (_x, _y, _z, u) => (u > 0.72 ? PAL.indigoRim : (u > 0.35 ? PAL.indigoMid : PAL.indigoDark)),
        MAT_SCALE
      );
    }

    // Forged-bronze hinge clamp reinforcing left & right jaw joints
    const jPt = evalUpperArch(side, 0.04);
    stampSegment(
      [jPt[0] - side * 1.5, jPt[1] - 4.5, jPt[2] + 1.5],
      [jPt[0] + side * 2.5, jPt[1] + 4.0, jPt[2] - 1.5],
      2.3,
      (_x, _y, _z, u) => (u > 0.65 ? PAL.bronzeBright : PAL.bronzeMid),
      MAT_METAL
    );
  }

  // Chin symphysis forged-bronze binding clasp anchoring front jaw tip to baseplate (y = 5..12)
  stampSegment(
    [cx, 5, cz + 14.5],
    [cx, 11.5, cz + 14.5],
    3.2,
    (_x, y) => (y >= 10 ? PAL.bronzeBright : (y <= 6 ? PAL.ironDark : PAL.bronzeMid)),
    MAT_METAL
  );

  // Hooked dorsal bone-prow crest atop the upper jaw arch crown (y = 54..61)
  stampSegment(
    [cx, 54, cz + 4.5],
    [cx, 60.5, cz + 8.5],
    (u) => 3.2 * (1 - u * 0.72),
    (_x, _y, _z, u) => (u > 0.65 ? PAL.indigoRim : (u > 0.3 ? PAL.indigoMid : PAL.indigoDark)),
    MAT_SCALE
  );

  // =========================================================================
  // 3. SERRATED CURVED WHALE FANGS ALONG LOWER & UPPER JAW MARGINS
  // =========================================================================
  for (const side of [-1, 1]) {
    // 7 lower serrated whale fangs per side (14 total) curving upward & slightly inward
    for (let i = 0; i < 7; i++) {
      const t = 0.12 + i * 0.115;
      const base = evalLowerJaw(side, t);
      const fangLen = 5.4 + Math.sin(t * Math.PI) * 3.2;
      const tipX = base[0] - side * (2.2 + i * 0.25);
      const tipY = base[1] + fangLen;
      const tipZ = base[2] - 1.6;
      stampSegment(
        [base[0] - side * 0.5, base[1] + 1.5, base[2]],
        [tipX, tipY, tipZ],
        (u) => (1.85 - i * 0.06) * (1 - u * 0.76),
        (_x, _y, _z, u) => (u > 0.72 ? PAL.fangPearl : (u > 0.3 ? PAL.boneLight : PAL.boneDark)),
        MAT_SOLID
      );
    }

    // 5 upper overhanging whale fangs per side (10 total) angling downward toward the lantern
    for (let i = 0; i < 5; i++) {
      const t = 0.22 + i * 0.145;
      const base = evalUpperArch(side, t);
      const fangLen = 5.0 + (i === 2 ? 2.4 : 0.8);
      const tipX = base[0] - side * 1.8;
      const tipY = base[1] - fangLen;
      const tipZ = base[2] + 1.2;
      stampSegment(
        [base[0] - side * 0.4, base[1] - 1.4, base[2]],
        [tipX, tipY, tipZ],
        (u) => 1.75 * (1 - u * 0.78),
        (_x, _y, _z, u) => (u > 0.7 ? PAL.fangPearl : (u > 0.3 ? PAL.boneIvory : PAL.boneShadow)),
        MAT_SOLID
      );
    }
  }

  // =========================================================================
  // 4. SUSPENDED BIOLUMINESCENT ABYSSAL WHALE-LANTERN CRYSTAL CORE (y = 17..53)
  // =========================================================================
  // Upper forged-iron & bronze lantern suspension bail from jaw crown down to lantern cap (y = 41..53)
  stampSegment(
    [cx, 53.5, cz + 3.8],
    [cx, 44.0, cz + 0.5],
    1.7,
    (_x, y) => (y % 3 === 0 ? PAL.bronzeBright : PAL.ironDark),
    MAT_METAL
  );
  // Carve hollow suspension chain eye link with g.clear()
  for (let y = 47; y <= 50; y++) {
    clearV(cx, y, cz + 2);
  }
  // Surround link eye with forged-bronze loop rim
  for (const dx of [-2, 2]) {
    stampSegment(
      [cx + dx, 46, cz + 1.5],
      [cx + dx, 51, cz + 2.8],
      0.9,
      PAL.bronzeMid,
      MAT_METAL
    );
  }

  // Upper & lower forged-bronze lantern dome caps (y = 40..44 and y = 17..21)
  const lanternCenterY = 30.5;
  const lanternCZ = cz + 0.5;
  for (let y = 17; y <= 44; y++) {
    const isTopCap = y >= 40;
    const isBotCap = y <= 21;
    if (!isTopCap && !isBotCap) continue;
    const distFromEnd = isTopCap ? (44 - y) : (y - 17);
    const rCap = 2.6 + distFromEnd * 1.15;
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        const r = Math.hypot(dx, dz);
        if (r <= rCap) {
          const isRim = r >= rCap - 1.2;
          const col = isRim
            ? (distFromEnd === 4 ? PAL.bronzeBright : PAL.bronzeMid)
            : PAL.ironDark;
          setV(cx + dx, y, lanternCZ + dz, col, MAT_METAL);
        }
      }
    }
  }

  // Faceted teardrop/octahedral bioluminescent abyssal whale-lantern crystal core (y = 21..40)
  for (let y = 21; y <= 40; y++) {
    const normY = (y - lanternCenterY) / 9.8; // -1..+1
    const profile = Math.sqrt(Math.max(0, 1 - normY * normY));
    // Slight teardrop fullness below equator
    const radius = (7.4 + (normY < 0 ? 0.7 : -0.3)) * Math.pow(profile, 0.78);
    for (let dx = -9; dx <= 9; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        const octD = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        const r = Math.hypot(dx, dz);
        const blended = r * 0.55 + octD * 0.45;
        if (blended > radius) continue;

        const innerCore = blended <= radius * 0.52;
        const midCore = blended <= radius * 0.78;
        const verticalVein = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && Math.abs(normY) < 0.72;

        if (innerCore) {
          const col = Math.abs(normY) < 0.35 ? PAL.abyssCore : PAL.abyssAqua;
          setV(cx + dx, y, lanternCZ + dz, col, MAT_RUNE);
        } else if (verticalVein && midCore) {
          setV(cx + dx, y, lanternCZ + dz, PAL.abyssCyan, MAT_RUNE);
        } else {
          const col = blended > radius - 1.15
            ? (normY > 0.25 ? PAL.abyssCobalt : PAL.abyssDeep)
            : PAL.abyssGlow;
          setV(cx + dx, y, lanternCZ + dz, col, MAT_CRYSTAL);
        }
      }
    }
  }

  // 4 forged-iron & bronze curved meridian lantern cage ribs + equatorial riveted band
  for (let k = 0; k < 4; k++) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    let prev = [cx + ca * 5.2, 20.5, lanternCZ + sa * 5.2];
    for (let s = 1; s <= 10; s++) {
      const u = s / 10;
      const y = 20.5 + u * 20.0;
      const archR = 5.2 + Math.sin(u * Math.PI) * 3.6;
      const cur = [cx + ca * archR, y, lanternCZ + sa * archR];
      stampSegment(
        prev,
        cur,
        0.95,
        (_x, _y, _z, segU) => (Math.abs(u - 0.5) < 0.14 ? PAL.bronzeBright : (segU > 0.5 ? PAL.ironLight : PAL.ironDark)),
        MAT_METAL
      );
      prev = cur;
    }
  }

  // Equatorial riveted bronze lantern belt (y = 30..31) with 4 glowing bioluminescent clasp studs
  for (let a = 0; a < 36; a++) {
    const ang = (a / 36) * Math.PI * 2;
    const rx = Math.cos(ang) * 8.7;
    const rz = Math.sin(ang) * 8.7;
    const isClasp = a % 9 === 0;
    setV(cx + rx, 30, lanternCZ + rz, isClasp ? PAL.bronzeBright : PAL.bronzeDark, MAT_METAL);
    setV(cx + rx, 31, lanternCZ + rz, isClasp ? PAL.abyssAqua : PAL.bronzeMid, isClasp ? MAT_RUNE : MAT_METAL);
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

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
