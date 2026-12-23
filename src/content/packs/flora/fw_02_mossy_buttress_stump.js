/**
 * @file src/content/packs/flora/fw_02_mossy_buttress_stump.js
 * Skill 15 Mastercraft woodland flora module (FW-02 Seat 1):
 * `c5_flr_mossy_buttress_ancient_stump`
 * (盘根露根青苔老树桩 / Moss-Draped Buttress-Root Ancient Stump).
 *
 * Ancient forest buttress-root tree stump:
 * - Grounded at y = 0 on an organic woodland loam and leaf-litter mound with mossy stones
 *   gripped between 7 deeply fluted spreading buttress roots and arching exposed root knees.
 * - Cracked weathered bark ridges, concentrically ringed heartwood cut top with a jagged
 *   splintered snag and a dry hollowed rainwater nook (zero baked static water voxels).
 * - Draped velvet moss carpets, arching woodland ferns, climbing ivy tendrils, tiered bracket
 *   shelf-fungi, and clusters of delicate cap mushrooms tucked inside shadowed root hollows.
 */

import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_flr_mossy_buttress_ancient_stump';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms V3 standard
const DIM_X = 112; // 4.48m root spread
const DIM_Y = 84; // 3.36m height to splintered crown
const DIM_Z = 112; // 4.48m root spread

const CX = 56;
const CZ = 56;

export const facadePlan = Object.freeze({
  a: 12,
  b: 100,
  c: 12,
  d: 100,
  grade: 0,
  plate: 62,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(60 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '盘根露根青苔老树桩',
  nameZh: '盘根露根青苔老树桩',
  nameEn: 'Moss-Draped Buttress-Root Ancient Stump',
  lore: '千年古木断桩盘踞于林下腐殖土与苔石之间，七道深槽板根向外蜿蜒抓地，裂纹粗皮覆满绒厚青苔与攀缘常春藤，截面显露同心年轮与干涸树洞，根隙簇生林蕨与细伞蘑菇。',
  category: 'flora',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(104 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  totalHeightM: r3(76 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['flora', 'stump', 'buttress_roots', 'moss', 'mushrooms', 'woodland']),
});

const KINETIC_METADATA = Object.freeze({
  foliageSway: Object.freeze({
    kind: 'woodland_understory_breeze',
    amplitudeMeters: 0.018,
    frequencyHz: 0.45,
    windResponsive: true,
    elements: Object.freeze(['woodland_ferns', 'ivy_tendrils']),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addTaperedRoot(g, p0, p1, r0, r1, color) {
  const [x0, y0, z0] = p0;
  const [x1, y1, z1] = p1;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / Math.max(1, steps);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    const r = Math.max(0, Math.round(r0 + (r1 - r0) * t));
    clampBox(g, x - r, y - r, z - r, x + r, y + r, z + r, color);
  }
}

// Arching woodland fern rosette
function addWoodlandFern(g, cx, baseY, cz, radius, height, P) {
  const fronds = 6;
  for (let f = 0; f < fronds; f += 1) {
    const ang = (f * Math.PI * 2) / fronds + ((cx + cz) % 5) * 0.23;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const midX = Math.round(cx + cosA * radius * 0.55);
    const midZ = Math.round(cz + sinA * radius * 0.55);
    const tipX = Math.round(cx + cosA * radius);
    const tipZ = Math.round(cz + sinA * radius);
    strand(
      g,
      [
        [cx, baseY, cz],
        [midX, baseY + height, midZ],
        [tipX, baseY + Math.round(height * 0.52), tipZ],
      ],
      f % 2 === 0 ? P.fernMid : P.fernBright,
      0
    );
  }
}

// Delicate cap mushroom cluster tucked inside shadowed root hollows
function addMushroomCluster(g, cx, baseY, cz, capColor, P) {
  const stems = [
    [0, 0, 7, 3],
    [-4, 2, 5, 2],
    [3, -3, 6, 2],
    [2, 4, 4, 2],
  ];
  for (const [dx, dz, h, capR] of stems) {
    const sx = cx + dx;
    const sz = cz + dz;
    // Pale curved mushroom stipe
    clampBox(g, sx, baseY, sz, sx, baseY + h - 1, sz, P.mushroomStem);
    // Gill underside
    clampBox(g, sx - capR + 1, baseY + h - 1, sz - capR + 1, sx + capR - 1, baseY + h - 1, sz + capR - 1, P.mushroomGill);
    // Domed mushroom cap
    for (let ox = -capR; ox <= capR; ox += 1) {
      for (let oz = -capR; oz <= capR; oz += 1) {
        const d = Math.hypot(ox, oz);
        if (d > capR + 0.2) continue;
        const domeY = d <= capR * 0.55 ? baseY + h + 1 : baseY + h;
        const isSpot = d > 0.8 && (Math.abs(ox) + Math.abs(oz)) % 3 === 0;
        clampBox(g, sx + ox, baseY + h, sz + oz, sx + ox, domeY, sz + oz, isSpot ? P.mushroomSpot : capColor);
      }
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    loamDark: coarsePaint('ashlar', 0x3b2f24, 4),
    loamMid: coarsePaint('ashlar', 0x4f3f30, 4),
    leafLitter: 0x6e4f2e,
    stoneDark: coarsePaint('ashlar', 0x4b5157, 4),
    stoneMid: coarsePaint('ashlar', 0x6c737a, 4),
    barkDeep: 0x2f2319,
    barkDark: coarsePaint('timber', 0x453324, 4),
    barkMid: coarsePaint('timber', 0x5e4735, 4),
    barkPale: 0x7d6854,
    heartwoodRing: 0x6b472a,
    heartwoodWarm: 0x9c6e44,
    sapwoodLight: 0xc29868,
    hollowDark: 0x261b13,
    mossDark: 0x2e4d26,
    mossMid: 0x456e35,
    mossBright: 0x689448,
    mossGold: 0x8aab52,
    fernDark: 0x265225,
    fernMid: 0x3d7534,
    fernBright: 0x5c9947,
    ivyDark: 0x234724,
    ivyLeaf: 0x3a6b33,
    mushroomStem: 0xe3dac6,
    mushroomGill: 0xc9b898,
    mushroomSpot: 0xf2ede2,
    mushroomCapRed: 0xa8422b,
    mushroomCapOchre: 0xc98234,
    shelfFungus: 0xd4b67b,
  };

  // Seven irregular buttress root directions around the trunk
  const rootAngles = [0.15, 1.05, 1.98, 2.82, 3.74, 4.65, 5.52];

  // =========================================================================
  // 1. GROUNDED WOODLAND LOAM MOUND & GRIPPED FOREST STONES (y = 0..10)
  // =========================================================================
  for (let z = 4; z <= 107; z += 1) {
    for (let x = 4; x <= 107; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const maxR = 46 + 4 * Math.sin(ang * 5 + 0.6) + 2 * Math.cos(ang * 3);
      if (dist > maxR) continue;
      const moundH = Math.max(2, Math.round(6 * (1 - dist / maxR) + 2));
      const topCol =
        (x * 3 + z * 5) % 7 === 0
          ? P.leafLitter
          : dist < 38 && (x + z) % 3 === 0
            ? P.mossMid
            : P.loamMid;
      clampBox(g, x, 0, z, x, moundH - 1, z, P.loamDark);
      clampBox(g, x, moundH, z, x, moundH, z, topCol);
    }
  }

  // Mossy woodland stones gripped between the spreading buttress roots
  for (const [sx, sz, rx, ry, rz] of [
    [28, 36, 7, 10, 6],
    [82, 32, 8, 11, 7],
    [80, 82, 7, 9, 8],
    [32, 84, 6, 8, 7],
  ]) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dy = 0; dy <= ry; dy += 1) {
        for (let dz = -rz; dz <= rz; dz += 1) {
          const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (d > 1.0) continue;
          const col = dy >= ry - 2 ? P.mossMid : dy < 4 ? P.stoneDark : P.stoneMid;
          clampBox(g, sx + dx, 2 + dy, sz + dz, sx + dx, 2 + dy, sz + dz, col);
        }
      }
    }
  }

  // =========================================================================
  // 2. MASSIVE FLUTED ANCIENT STUMP, BUTTRESS ROOTS & CONCENTRIC HEARTWOOD TOP
  // =========================================================================
  for (let z = 8; z <= 104; z += 1) {
    for (let x = 8; x <= 104; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      if (dist > 47) continue;
      const ang = Math.atan2(dz, dx); // -PI..PI
      const normAng = ang < 0 ? ang + Math.PI * 2 : ang;

      // Compute proximity to the 7 spreading buttress root fins
      let buttressWeight = 0;
      for (let k = 0; k < rootAngles.length; k += 1) {
        let diff = Math.abs(normAng - rootAngles[k]);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        const w = Math.exp(-(diff * diff) / 0.085);
        if (w > buttressWeight) buttressWeight = w;
      }

      // Slanted natural cut/splintered top profile (higher NW edge with splintered snag to y = 74)
      const nwBias = Math.max(0, (-dx * 0.65 - dz * 0.75) / 26);
      let topY = Math.round(50 + nwBias * 10);
      // Jagged splintered wooden snag shard rising on the NW rim (y = 60..75)
      const isSnagZone = dist >= 14 && dist <= 23 && normAng > 3.45 && normAng < 4.35;
      if (isSnagZone) {
        const snagPeak = Math.exp(-Math.pow(normAng - 3.9, 2) / 0.08);
        topY += Math.round(snagPeak * 15);
      }

      // Sweep upward from y = 2 to topY checking fluted buttress radius at each height
      for (let y = 2; y <= topY; y += 1) {
        const yNorm = y / 56;
        const baseR = 20 + 4 * Math.pow(Math.max(0, 1 - yNorm), 1.5);
        const flareR = 24 * buttressWeight * Math.pow(Math.max(0, 1 - y / 44), 1.65);
        const barkRidge = 1.4 * Math.sin(normAng * 22 + y * 0.09);
        const rAtY = baseR + flareR + barkRidge;

        if (dist > rAtY) continue;

        // Carve dry hollowed rainwater nook inside center-east of the stump top (y = 40..62, NO static water!)
        const nookDist = Math.hypot(x - (CX + 3), z - (CZ + 2));
        if (y >= 40 && nookDist <= 8.5 - (56 - Math.min(56, y)) * 0.22) {
          continue;
        }

        const isOuterBark = dist >= rAtY - 2.3;
        const isTopCut = y >= topY - 1 && !isSnagZone;

        let col;
        if (isTopCut && !isOuterBark) {
          // Concentrically ringed ancient heartwood & sapwood annual growth rings!
          if (nookDist <= 10.5 && y >= 48) {
            col = P.hollowDark;
          } else if (dist > baseR - 5) {
            col = P.sapwoodLight;
          } else {
            const ring = Math.floor(dist) % 3;
            col = ring === 0 ? P.heartwoodRing : ring === 1 ? P.heartwoodWarm : P.sapwoodLight;
          }
        } else if (isOuterBark) {
          // Cracked weathered bark ridges & shady moss patches
          const isFurrow = Math.sin(normAng * 22 + y * 0.09) < -0.4;
          col = isFurrow ? P.barkDeep : (y + Math.round(normAng * 7)) % 5 === 0 ? P.barkPale : P.barkDark;
        } else {
          col = P.barkMid;
        }

        clampBox(g, x, y, z, x, y, z, col);
      }
    }
  }

  // Five arching exposed gnarled root-knees emerging from buttresses and gripping into the earth/stones
  for (let k = 0; k < rootAngles.length; k += 1) {
    const a = rootAngles[k];
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const pStart = [Math.round(CX + cosA * 22), 20, Math.round(CZ + sinA * 22)];
    const pKnee = [Math.round(CX + cosA * 34), 13 + (k % 3) * 2, Math.round(CZ + sinA * 34)];
    const pTip = [Math.round(CX + cosA * 46), 3, Math.round(CZ + sinA * 46)];
    addTaperedRoot(g, pStart, pKnee, 3, 2, P.barkDark);
    addTaperedRoot(g, pKnee, pTip, 2, 1, P.barkMid);
    // Lush velvet moss cap draped along the top spine of each exposed buttress root!
    addTaperedRoot(
      g,
      [pStart[0], pStart[1] + 3, pStart[2]],
      [pKnee[0], pKnee[1] + 2, pKnee[2]],
      2,
      1,
      k % 2 === 0 ? P.mossBright : P.mossMid
    );
  }

  // =========================================================================
  // 3. VELVET MOSS CARPETS, IVY TENDRILS, SHELF-FUNGI, FERNS & CAP MUSHROOMS
  // =========================================================================
  // Natural organic creeping moss patches draping unevenly across the shady north/west bark
  // (breaks up the former straight-edged horizontal collar with bare bark channels and varied drops)
  const mossPatches = [
    { startDeg: 138, endDeg: 178, peakTop: 51, maxDrop: 18, phase: 0.4 },
    { startDeg: 188, endDeg: 226, peakTop: 55, maxDrop: 24, phase: 1.9 },
    { startDeg: 238, endDeg: 278, peakTop: 48, maxDrop: 19, phase: 3.1 },
    { startDeg: 290, endDeg: 322, peakTop: 52, maxDrop: 14, phase: 4.6 },
  ];
  for (const patch of mossPatches) {
    const span = patch.endDeg - patch.startDeg;
    for (let deg = patch.startDeg; deg <= patch.endDeg; deg += 4) {
      const t = (deg - patch.startDeg) / span; // 0..1 across patch
      const env = Math.sin(t * Math.PI); // tapers cleanly to organic edges on both sides
      const rad = (deg * Math.PI) / 180;
      const waveTop = Math.round(3 * Math.sin(deg * 0.21 + patch.phase) + 2 * Math.cos(deg * 0.37));
      const topY = patch.peakTop - Math.round((1 - env) * 7) + waveTop;
      const waveDrop = 0.55 + 0.45 * Math.abs(Math.sin(deg * 0.17 + patch.phase * 1.4));
      const drop = Math.max(2, Math.round(patch.maxDrop * (0.25 + 0.75 * env) * waveDrop));
      const mx = Math.round(CX + Math.cos(rad) * 21);
      const mz = Math.round(CZ + Math.sin(rad) * 21);
      for (let dy = 0; dy < drop; dy += 1) {
        const py = topY - dy;
        const edgeFade = dy >= drop - 2;
        const r = env > 0.55 && !edgeFade ? 1 : 0;
        const col = dy === 0 && env > 0.65
          ? P.mossGold
          : edgeFade || (deg + dy * 3) % 5 === 0
            ? P.mossDark
            : dy < 4
              ? P.mossBright
              : P.mossMid;
        clampBox(g, mx - r, py, mz - r, mx + r, py, mz + r, col);
      }
    }
  }

  // Climbing ivy tendrils creeping up the east & south bark flanks and curling over the cut rim
  for (const [angStart, angEnd] of [[0.2, 0.85], [1.6, 2.35], [4.8, 5.4]]) {
    const pts = [];
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const a = angStart + (angEnd - angStart) * t;
      const y = Math.round(8 + t * 46);
      const r = 22 + Math.round(Math.max(0, 1 - t * 1.4) * 10);
      pts.push([Math.round(CX + Math.cos(a) * r), y, Math.round(CZ + Math.sin(a) * r)]);
    }
    strand(g, pts, P.ivyDark, 0);
    for (let s = 2; s < pts.length; s += 2) {
      const [ix, iy, iz] = pts[s];
      clampBox(g, ix - 1, iy, iz - 1, ix + 1, iy + 1, iz + 1, P.ivyLeaf);
    }
  }

  // Tiered pale-gold bracket shelf-fungi growing on the damp lower bark flank
  for (const [fx, fy, fz, rad] of [
    [35, 24, 58, 4],
    [36, 28, 62, 3],
    [34, 20, 61, 3],
    [76, 30, 50, 4],
    [75, 34, 47, 3],
  ]) {
    clampBox(g, fx - rad, fy, fz - rad, fx + rad, fy + 1, fz + rad, P.shelfFungus);
  }

  // Arching woodland ferns sprouting from mossy root hollows and stump-top crevices
  for (const [fx, fy, fz, rad, h] of [
    [26, 7, 56, 10, 14],
    [40, 8, 24, 9, 13],
    [78, 8, 28, 10, 14],
    [84, 7, 62, 10, 13],
    [62, 7, 86, 9, 12],
    [34, 8, 78, 9, 13],
    [46, 56, 48, 8, 11],
  ]) {
    addWoodlandFern(g, fx, fy, fz, rad, h, P);
  }

  // Delicate cap mushroom clusters tucked snugly inside the shadowed buttress-root hollows
  addMushroomCluster(g, 35, 6, 42, P.mushroomCapRed, P);
  addMushroomCluster(g, 74, 6, 40, P.mushroomCapOchre, P);
  addMushroomCluster(g, 72, 6, 74, P.mushroomCapRed, P);
  addMushroomCluster(g, 42, 6, 76, P.mushroomCapOchre, P);
  addMushroomCluster(g, 56, 7, 28, P.mushroomCapOchre, P);
  addMushroomCluster(g, 60, 51, 62, P.mushroomCapRed, P);

    _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 155 && gr > 90 && b < 95 && y > 10) return 'fungus_cap';
    if (r > 170 && gr > 155 && b > 110 && y > 6) return 'fungus_cap';
    if (gr > r + 6 && gr > b + 4) return y <= 14 ? 'moss_tuft' : 'foliage_leaf';
    if (y <= 6 && b >= gr && gr >= r && b - r <= 35) return 'stone';
    if (y <= 5 && r < 90 && gr < 75) return 'soil_loam';
    return 'bark_rough';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticMetadata: KINETIC_METADATA,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.88,2.92,3.88]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.88,2.92,3.88]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.65,
  amplitudeM: 0.08,
  freqHz: 0.9,
  gustResponse: 0.85,
  phaseSeed: 4,
});


function _w23aAttachAndPrune26(g) {
  const { dimX, dimY, dimZ, _strideY, _strideZ, cells } = g;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const components = [];
  const queue = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    visited[i] = 1;
    let head = 0;
    queue.length = 0;
    queue.push(i);
    let minY = dimY;
    while (head < queue.length) {
      const cur = queue[head++];
      const y = (cur / _strideY) | 0;
      if (y < minY) minY = y;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const yOff = ny * _strideY;
        for (let dz = -1; dz <= 1; dz += 1) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const yzOff = yOff + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = yzOff + nx;
            if (cells[ni] !== 0 && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    components.push({ size: queue.length, minY, cells: queue.slice() });
  }

  if (components.length <= 1) return;
  let mainIdx = 0;
  for (let c = 1; c < components.length; c += 1) {
    if (components[c].size > components[mainIdx].size) mainIdx = c;
  }

  const isMain = new Uint8Array(total);
  for (const idx of components[mainIdx].cells) isMain[idx] = 1;

  for (let c = 0; c < components.length; c += 1) {
    if (c === mainIdx) continue;
    const comp = components[c];
    if (comp.size <= 48) {
      // Remove tiny orphaned floating debris crumbs
      for (const idx of comp.cells) cells[idx] = 0;
    } else {
      // Attach larger detached clusters cleanly downward to the nearest main/solid voxel
      let anchor = comp.cells[0];
      let bestY = dimY;
      for (const idx of comp.cells) {
        const y = (idx / _strideY) | 0;
        if (y < bestY) { bestY = y; anchor = idx; }
      }
      const ay = (anchor / _strideY) | 0;
      const arem = anchor - ay * _strideY;
      const az = (arem / _strideZ) | 0;
      const ax = arem - az * _strideZ;
      const val = cells[anchor];
      let hit = false;
      for (let ny = ay - 1; ny >= 0; ny -= 1) {
        const ni = ny * _strideY + az * _strideZ + ax;
        if (cells[ni] !== 0 && isMain[ni]) {
          for (let fy = ay - 1; fy > ny; fy -= 1) {
            cells[fy * _strideY + az * _strideZ + ax] = val;
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const idx of comp.cells) cells[idx] = 0;
      } else {
        for (const idx of comp.cells) isMain[idx] = 1;
      }
    }
  }
}

function _w23aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
