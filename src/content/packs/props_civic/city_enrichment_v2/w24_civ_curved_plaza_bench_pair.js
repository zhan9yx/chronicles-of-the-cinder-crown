/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_civ_curved_plaza_bench_pair.js
 * Chronicles of the Cinder Crown — Wave-25C2 (Pod SB-7)
 * Civic Plaza Curved Bench Pair (paired facing curved plaza arc benches).
 *
 * VS = 0.020m. True continuous circular plaza arc curvature with individual
 * contoured warm timber slats (with crisp air gaps), sculpted dark cast-iron
 * end frames and center supports with scrolled feet, and beveled brass armrest caps.
 *
 * Zero `three` imports, zero top-level build(), zero non_canonical_mat, 1-based matId.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'mc_civ_curved_plaza_bench_pair';

const VS = 0.020;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'iron',
  'brass',
]);

const PAL = Object.freeze({
  timberDark: 0x6f4324,
  timberMid: 0x945b32,
  timberWarm: 0xb07241,
  timberHighlight: 0xc58852,
  ironDeep: 0x1d2126,
  ironMid: 0x2a3037,
  ironRim: 0x3b434d,
  brassDark: 0x8f6b2d,
  brassMid: 0xc09443,
  brassBright: 0xe0b965,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['props_civic', 'bench', 'curved', 'plaza', 'cast_iron', 'timber', 'brass']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'ground',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.1, 0.96, 2.9]),
      }),
    ]),
  }),
});

function hash2(a, b) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return (r << 16) | (g << 8) | bl;
}

function timberColor(theta, slatIdx, yOff) {
  const grain = Math.sin(theta * 22 + slatIdx * 1.9) * 0.5 + 0.5;
  const plankShift = (hash2(slatIdx, 13) - 0.5) * 0.28;
  const edgeShade = yOff > 0 ? 0.14 : -0.10;
  const t = grain * 0.45 + 0.42 + plankShift + edgeShade;
  if (t < 0.45) return mixHex(PAL.timberDark, PAL.timberMid, t / 0.45);
  if (t < 0.78) return mixHex(PAL.timberMid, PAL.timberWarm, (t - 0.45) / 0.33);
  return mixHex(PAL.timberWarm, PAL.timberHighlight, (t - 0.78) / 0.22);
}

function ironColor(y, isHighlight) {
  if (isHighlight) return PAL.ironRim;
  const t = Math.max(0, Math.min(1, y / 46));
  return mixHex(PAL.ironDeep, PAL.ironMid, t * 0.7 + 0.15);
}

function brassColor(top, edge) {
  if (top && !edge) return PAL.brassBright;
  if (edge) return PAL.brassDark;
  return PAL.brassMid;
}

function stampVoxel(g, x, y, z, color, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, matKey);
}

/**
 * Stamps a small rectangular cross-section aligned tangentially along a circular arc
 * at polar coordinates (radius r, height y, angle theta).
 */
function stampArcBar(g, cx, cz, r, y, theta, halfR, halfY, colorFn, matKey) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  for (let dr = -halfR; dr <= halfR; dr += 0.65) {
    const rr = r + dr;
    const wx = cx + rr * cos;
    const wz = cz + rr * sin;
    for (let dy = -halfY; dy <= halfY; dy += 0.65) {
      const wy = y + dy;
      const col = typeof colorFn === 'function' ? colorFn(theta, dy) : colorFn;
      stampVoxel(g, wx, wy, wz, col, matKey);
    }
  }
}

/**
 * Draws a thick radial profile stroke in (r, y) plane at a fixed angle theta.
 */
function drawFrameCurve(g, cx, cz, theta, points, halfThickT, halfThickRY, colorFn, matKey) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const tanX = -sin;
  const tanZ = cos;
  for (let i = 1; i < points.length; i += 1) {
    const [r0, y0] = points[i - 1];
    const [r1, y1] = points[i];
    const dist = Math.hypot(r1 - r0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist * 2.2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const r = r0 + (r1 - r0) * t;
      const y = y0 + (y1 - y0) * t;
      const baseX = cx + r * cos;
      const baseZ = cz + r * sin;
      for (let dt = -halfThickT; dt <= halfThickT; dt += 0.65) {
        const px = baseX + tanX * dt;
        const pz = baseZ + tanZ * dt;
        for (let dr = -halfThickRY; dr <= halfThickRY; dr += 0.65) {
          for (let dy = -halfThickRY; dy <= halfThickRY; dy += 0.65) {
            if (dr * dr + dy * dy > halfThickRY * halfThickRY + 0.35) continue;
            const x = px + cos * dr;
            const z = pz + sin * dr;
            const col = typeof colorFn === 'function' ? colorFn(y + dy, dy > 0.4) : colorFn;
            stampVoxel(g, x, y + dy, z, col, matKey);
          }
        }
      }
    }
  }
}

// Seat and backrest ergonomic profiles in local polar coordinates (radius from plaza center, height y in voxels).
// Facing inward toward plaza center (cx, cz).
const SEAT_SLATS = [
  { r: 39.2, y: 20.6, slope: 0.42 }, // rolled front waterfall slat
  { r: 43.0, y: 21.8, slope: 0.14 },
  { r: 46.9, y: 22.0, slope: 0.00 },
  { r: 50.8, y: 21.6, slope: -0.08 },
  { r: 54.7, y: 21.1, slope: -0.08 },
  { r: 58.6, y: 20.9, slope: 0.00 },
  { r: 62.5, y: 21.3, slope: 0.10 },
];

const BACK_SLATS = [
  { r: 65.4, y: 25.0, tilt: 0.24 },
  { r: 66.8, y: 29.0, tilt: 0.22 },
  { r: 68.1, y: 33.0, tilt: 0.20 },
  { r: 69.3, y: 37.0, tilt: 0.18 },
  { r: 70.4, y: 41.0, tilt: 0.16 },
  { r: 71.5, y: 45.2, tilt: 0.12, crest: true },
];

function stampTiltedSeatSlat(g, cx, cz, theta, slat, idx) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const halfW = 1.42; // ~3 voxels wide -> clear 1-voxel gap between 3.9-voxel centers
  const halfH = 0.85;
  for (let dw = -halfW; dw <= halfW; dw += 0.65) {
    const rr = slat.r + dw;
    const wx = cx + rr * cos;
    const wz = cz + rr * sin;
    for (let dh = -halfH; dh <= halfH; dh += 0.65) {
      const wy = slat.y + dw * slat.slope + dh;
      const col = timberColor(theta, idx, dh);
      stampVoxel(g, wx, wy, wz, col, 'timber');
    }
  }
}

function stampTiltedBackSlat(g, cx, cz, theta, slat, idx) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const halfH = slat.crest ? 1.85 : 1.42; // ~3-4 voxels tall -> crisp 1-voxel gap between 4.0-voxel centers
  const halfThick = 0.85;
  for (let dh = -halfH; dh <= halfH; dh += 0.65) {
    const rr = slat.r + dh * slat.tilt;
    const wy = slat.y + dh;
    for (let dt = -halfThick; dt <= halfThick; dt += 0.65) {
      const rActual = rr + dt;
      const wx = cx + rActual * cos;
      const wz = cz + rActual * sin;
      const col = timberColor(theta, 10 + idx, dt < 0 ? 1 : -1);
      stampVoxel(g, wx, wy, wz, col, 'timber');
    }
  }
}

/**
 * Stamps a brass carriage bolt head protruding slightly on the front/top face of a slat.
 */
function stampBoltHead(g, cx, cz, theta, r, y) {
  const wx = cx + r * Math.cos(theta);
  const wz = cz + r * Math.sin(theta);
  stampVoxel(g, wx, y, wz, PAL.brassBright, 'brass');
}

/**
 * Builds one sculpted dark cast-iron frame support (with scrolled front & rear feet,
 * curved arched stretcher, seat cradle, backrest spine, and optional armrest + brass cap).
 */
function buildCastIronFrame(g, cx, cz, theta, isEndFrame) {
  const tHalf = isEndFrame ? 1.15 : 0.90;

  // Front leg sweeping down to scrolled ground foot at y = 1 (bottom voxels hit y = 0)
  drawFrameCurve(g, cx, cz, theta, [
    [39.8, 19.8],
    [40.6, 15.0],
    [41.0, 9.5],
    [40.2, 4.5],
    [38.4, 1.5],
    [36.6, 1.0],
    [35.8, 2.2],
    [36.8, 3.2], // scrolled inward toe curl
  ], tHalf, 1.05, ironColor, 'iron');

  // Front flat foot pad anchored firmly on y = 0
  stampArcBar(g, cx, cz, 38.6, 0.5, theta, 3.2, 0.5, () => PAL.ironDeep, 'iron');

  // Rear leg curving smoothly downward and outward to scrolled rear foot at y = 0
  drawFrameCurve(g, cx, cz, theta, [
    [63.2, 20.0],
    [65.4, 14.5],
    [67.2, 8.8],
    [68.4, 4.0],
    [69.8, 1.4],
    [71.6, 1.0],
    [72.4, 2.2],
    [71.4, 3.2],
  ], tHalf, 1.05, ironColor, 'iron');

  // Rear foot pad anchored firmly on y = 0
  stampArcBar(g, cx, cz, 69.8, 0.5, theta, 3.0, 0.5, () => PAL.ironDeep, 'iron');

  // Lower arched cast-iron stretcher connecting front & rear legs
  drawFrameCurve(g, cx, cz, theta, [
    [40.8, 9.2],
    [45.5, 11.4],
    [51.5, 12.6],
    [57.5, 12.0],
    [63.0, 9.8],
    [66.8, 7.6],
  ], tHalf * 0.85, 0.85, ironColor, 'iron');

  // Ornamental C-scroll curl beneath the front seat arch
  drawFrameCurve(g, cx, cz, theta, [
    [41.4, 16.5],
    [43.8, 14.0],
    [46.8, 13.0],
    [49.0, 14.5],
    [48.2, 16.4],
    [46.4, 16.0],
  ], tHalf * 0.7, 0.65, ironColor, 'iron');

  // Ornamental C-scroll curl beneath the rear seat arch
  drawFrameCurve(g, cx, cz, theta, [
    [63.4, 17.5],
    [61.0, 14.5],
    [57.8, 13.2],
    [55.6, 14.8],
    [56.4, 16.6],
    [58.2, 16.2],
  ], tHalf * 0.7, 0.65, ironColor, 'iron');

  // Seat cradle directly beneath all seat slats
  drawFrameCurve(g, cx, cz, theta, [
    [38.8, 19.3],
    [43.0, 20.4],
    [47.0, 20.6],
    [51.0, 20.2],
    [55.0, 19.7],
    [59.0, 19.5],
    [63.4, 20.0],
  ], tHalf, 0.95, ironColor, 'iron');

  // Rising ergonomic backrest spine supporting every back slat from behind
  drawFrameCurve(g, cx, cz, theta, [
    [63.4, 20.0],
    [66.4, 24.5],
    [68.0, 29.0],
    [69.4, 33.2],
    [70.6, 37.2],
    [71.8, 41.2],
    [72.8, 45.6],
  ], tHalf, 0.98, ironColor, 'iron');

  // Decorative cast-iron upper back finial scroll
  drawFrameCurve(g, cx, cz, theta, [
    [72.8, 45.6],
    [74.0, 46.8],
    [73.2, 48.0],
    [71.6, 47.2],
  ], tHalf * 0.8, 0.7, ironColor, 'iron');

  // Brass bolt heads anchoring timber slats to this frame
  for (const s of SEAT_SLATS) {
    stampBoltHead(g, cx, cz, theta, s.r, s.y + 1.05);
  }
  for (const b of BACK_SLATS) {
    stampBoltHead(g, cx, cz, theta, b.r - 1.05, b.y);
  }

  // Sculpted curved armrest loop + beveled brass armrest cap on end frames
  if (isEndFrame) {
    // Swept iron armrest arch
    drawFrameCurve(g, cx, cz, theta, [
      [39.8, 19.8],
      [39.6, 25.0],
      [40.4, 29.8],
      [43.2, 31.8],
      [49.5, 32.0],
      [57.5, 31.7],
      [64.0, 31.2],
      [67.2, 31.0],
    ], tHalf * 0.95, 0.90, ironColor, 'iron');

    // Decorative scroll under front armrest corner
    drawFrameCurve(g, cx, cz, theta, [
      [40.4, 29.2],
      [42.8, 27.2],
      [44.6, 28.4],
      [43.4, 29.8],
    ], tHalf * 0.7, 0.60, ironColor, 'iron');

    // Beveled brass armrest cap mounted seamlessly along top of the iron arm rail
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const tanX = -sin;
    const tanZ = cos;
    const capSteps = 44;
    for (let i = 0; i <= capSteps; i += 1) {
      const u = i / capSteps;
      const r = 40.2 + u * 25.4;
      const arcDip = Math.sin(u * Math.PI) * 0.55;
      const yBase = 32.3 + arcDip - (u > 0.85 ? (u - 0.85) * 3.0 : 0) - (u < 0.12 ? (0.12 - u) * 5.0 : 0);
      for (let dt = -1.75; dt <= 1.75; dt += 0.55) {
        const edge = Math.abs(dt) > 1.25;
        for (let dy = 0; dy <= (edge ? 0.65 : 1.35); dy += 0.55) {
          const px = cx + r * cos + tanX * dt;
          const pz = cz + r * sin + tanZ * dt;
          const col = brassColor(dy > 0.7, edge || u < 0.06 || u > 0.94);
          stampVoxel(g, px, yBase + dy, pz, col, 'brass');
        }
      }
    }
    // Rounded brass front knuckle boss
    for (let dr = -1.3; dr <= 1.3; dr += 0.65) {
      for (let dy = -0.9; dy <= 0.9; dy += 0.65) {
        for (let dt = -1.5; dt <= 1.5; dt += 0.65) {
          if (dr * dr + dy * dy + dt * dt > 2.8) continue;
          const px = cx + (40.2 + dr) * cos + tanX * dt;
          const pz = cz + (40.2 + dr) * sin + tanZ * dt;
          stampVoxel(g, px, 31.8 + dy, pz, brassColor(dy > 0.3, Math.abs(dt) > 1.0), 'brass');
        }
      }
    }
  }
}

function buildCurvedBenchSegment(g, cx, cz, thetaStartDeg, thetaEndDeg) {
  const t0 = (thetaStartDeg * Math.PI) / 180;
  const t1 = (thetaEndDeg * Math.PI) / 180;
  const span = t1 - t0;

  // Dense angular sampling for smooth continuous arc curvature without holes
  const arcSteps = Math.max(90, Math.ceil(Math.abs(span) * 74 * 2.1));
  for (let i = 0; i <= arcSteps; i += 1) {
    const theta = t0 + (i / arcSteps) * span;
    for (let s = 0; s < SEAT_SLATS.length; s += 1) {
      stampTiltedSeatSlat(g, cx, cz, theta, SEAT_SLATS[s], s);
    }
    for (let b = 0; b < BACK_SLATS.length; b += 1) {
      stampTiltedBackSlat(g, cx, cz, theta, BACK_SLATS[b], b);
    }
  }

  // Longitudinal forged-iron under-seat tie bars tying all 4 frames together
  for (let i = 0; i <= arcSteps; i += 1) {
    const theta = t0 + (i / arcSteps) * span;
    stampArcBar(g, cx, cz, 45.8, 11.4, theta, 0.7, 0.7, () => PAL.ironMid, 'iron');
    stampArcBar(g, cx, cz, 59.5, 11.2, theta, 0.7, 0.7, () => PAL.ironMid, 'iron');
  }

  // 4 cast-iron frames: 2 end frames with brass armrests + 2 intermediate center supports
  const pad = 0.045;
  const frameAngles = [
    t0 + pad,
    t0 + span * 0.34,
    t0 + span * 0.66,
    t1 - pad,
  ];
  for (let fi = 0; fi < frameAngles.length; fi += 1) {
    buildCastIronFrame(g, cx, cz, frameAngles[fi], fi === 0 || fi === frameAngles.length - 1);
  }
}

export function build(ctx = {}) {
  const dimX = 160;
  const dimY = 54;
  const dimZ = 160;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 80;
  const cz = 80;

  // Paired facing curved plaza benches along one smooth circular plaza arc:
  // North bench curves facing +Z; South bench curves facing -Z.
  buildCurvedBenchSegment(g, cx, cz, -142, -38);
  buildCurvedBenchSegment(g, cx, cz, 38, 142);

  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;

export const entry = Object.freeze({
  id: entryId,
  name: 'Curved Plaza Bench Pair',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec,
});

export const entries = Object.freeze([entry]);

export default build;
