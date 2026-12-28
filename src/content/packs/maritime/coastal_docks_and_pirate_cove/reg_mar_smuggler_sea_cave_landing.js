/**
 * @file src/content/packs/maritime/coastal_docks_and_pirate_cove/reg_mar_smuggler_sea_cave_landing.js
 * Sheltered cove smuggling deck (~6.2m x 4.8m x 3.6m tall) at 0.04m micro-voxel pitch,
 * nestled against a jagged dark coastal sea-rock wall. Features weathered plank jetty,
 * camouflaged canvas tarp canopy over contraband chests and iron-hooped casks,
 * tripod brass signal-lantern, and heavy iron boat-mooring ring with coiled rope.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic materials.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_mar_smuggler_sea_cave_landing';
export const VOXEL_SIZE = 0.04;

const DIM_X = 164;
const DIM_Y = 98;
const DIM_Z = 128;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte_voxel)
const MATS = [
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'fabric',
  'thatch',
  'foliage',
  'sand',
  'glaze',
  'emissive_rune',
];

function hash2(x, z, seed = 19) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 19) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = smooth(x - xi);
  const zf = smooth(z - zi);
  const a = hash2(xi, zi, seed);
  const b = hash2(xi + 1, zi, seed);
  const c = hash2(xi, zi + 1, seed);
  const d = hash2(xi + 1, zi + 1, seed);
  return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf;
}

function fbm2(x, z, seed = 19) {
  return (
    noise2(x, z, seed) * 0.55 +
    noise2(x * 2.09 + 4.1, z * 2.09 - 3.7, seed + 17) * 0.30 +
    noise2(x * 4.21 - 2.3, z * 4.21 + 5.3, seed + 43) * 0.15
  );
}

function drawCapsule(g, x0, y0, z0, x1, y1, z1, r0, r1, colorFn, matKey) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.0));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.5);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.15) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (g.inBounds(px, py, pz)) {
              g.set(px, py, pz, colorFn(px, py, pz, t), matKey);
            }
          }
        }
      }
    }
  }
}

function drawBarrel(g, cx, cz, y0, rBase, h, pWood, pIron, horizontal = false) {
  if (!horizontal) {
    for (let y = y0; y <= y0 + h - 1; y += 1) {
      const t = (y - y0) / Math.max(1, h - 1);
      const r = rBase + Math.sin(t * Math.PI) * 0.9;
      const isHoop = y === y0 + 2 || y === y0 + h - 3 || y === y0 + Math.floor(h * 0.5);
      for (let oz = -Math.ceil(r + 1); oz <= Math.ceil(r + 1); oz += 1) {
        for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox += 1) {
          const d = Math.hypot(ox, oz);
          if (d <= r + 0.1) {
            const px = Math.round(cx + ox);
            const pz = Math.round(cz + oz);
            if (isHoop && d >= r - 0.85) g.set(px, y, pz, pIron(px, y, pz), 'iron');
            else g.set(px, y, pz, pWood(px, y, pz), 'timber');
          }
        }
      }
    }
    g.set(cx + 1, y0 + h - 1, cz, 0x993026, 'fabric'); // wax bung
  } else {
    g.box(cx - 5, y0, cz - 4, cx - 3, y0 + 2, cz + 4, pWood, 'timber');
    g.box(cx + 3, y0, cz - 4, cx + 5, y0 + 2, cz + 4, pWood, 'timber');
    const cy = y0 + Math.ceil(rBase + 1);
    for (let x = cx - Math.floor(h * 0.5); x <= cx + Math.floor(h * 0.5); x += 1) {
      const t = (x - (cx - h * 0.5)) / Math.max(1, h);
      const r = rBase + Math.sin(t * Math.PI) * 0.8;
      const isHoop = Math.abs(t - 0.16) < 0.08 || Math.abs(t - 0.84) < 0.08;
      for (let oz = -Math.ceil(r + 1); oz <= Math.ceil(r + 1); oz += 1) {
        for (let oy = -Math.ceil(r + 1); oy <= Math.ceil(r + 1); oy += 1) {
          const d = Math.hypot(oy, oz);
          if (d <= r + 0.1) {
            g.set(x, cy + oy, cz + oz, isHoop && d >= r - 0.85 ? pIron(x, cy + oy, cz + oz) : pWood(x, cy + oy, cz + oz), isHoop && d >= r - 0.85 ? 'iron' : 'timber');
          }
        }
      }
    }
  }
}

function drawContrabandChest(g, x0, y0, z0, wX, hBox, dZ, pWood, pIron, pBrass, ajar = false) {
  const x1 = x0 + wX - 1;
  const z1 = z0 + dZ - 1;
  const yMid = y0 + hBox - 1;
  // Lower oak box
  g.box(x0, y0, z0, x1, yMid, z1, pWood, 'timber');
  // Forged iron corner straps & base trim
  for (const bx of [x0, x0 + Math.round(wX * 0.5), x1]) {
    g.box(bx, y0, z0, bx, yMid, z1, pIron, 'iron');
  }
  g.box(x0, y0, z0, x1, y0 + 1, z1, pIron, 'iron');
  g.box(x0, yMid, z0, x1, yMid, z1, pIron, 'iron');

  if (!ajar) {
    // Closed arched domed lid
    const halfD = dZ * 0.5;
    const cz = z0 + halfD - 0.5;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) / Math.max(1, halfD);
      const lift = Math.round(Math.sqrt(Math.max(0, 1 - dz * dz)) * 4.2);
      for (let x = x0; x <= x1; x += 1) {
        const isStrap = x === x0 || x === x1 || x === x0 + Math.round(wX * 0.5);
        g.box(x, yMid + 1, z, x, yMid + 1 + lift, z, isStrap ? pIron : pWood, isStrap ? 'iron' : 'timber');
      }
    }
    // Front brass lock plate
    const lx = Math.round((x0 + x1) * 0.5);
    g.box(lx - 1, yMid - 2, z1 + 1, lx + 1, yMid + 1, z1 + 1, pBrass, 'brass');
  } else {
    // Open interior cavity revealing stacked brass treasure & red silk bolt!
    g.clearBox(x0 + 2, y0 + 3, z0 + 2, x1 - 2, yMid, z1 - 2);
    g.box(x0 + 2, y0 + 3, z0 + 2, x1 - 2, y0 + 6, z1 - 2, pBrass, 'brass');
    // Stacked glinting brass goblets/ingots
    g.box(x0 + 4, y0 + 7, z0 + 4, x0 + 9, y0 + 8, z0 + 8, (x, y, z) => shadeColorHex(pBrass(x, y, z), 1.15), 'brass');
    g.box(x1 - 9, y0 + 7, z0 + 3, x1 - 3, y0 + 9, z1 - 3, 0x8f2c27, 'fabric'); // crimson silk contraband roll
    // Hinged lid tilted open toward -Z
    for (let s = 0; s <= dZ; s += 1) {
      const ly = Math.round(yMid + 1 + s * 0.85);
      const lz = Math.round(z0 - s * 0.55);
      const isArch = s > 2 && s < dZ - 2;
      g.box(x0, ly, lz - (isArch ? 1 : 0), x1, ly, lz, pWood, 'timber');
      g.box(x0, ly, lz - 1, x0, ly, lz, pIron, 'iron');
      g.box(x1, ly, lz - 1, x1, ly, lz, pIron, 'iron');
    }
    g.box(Math.round((x0 + x1) * 0.5) - 1, yMid - 2, z1 + 1, Math.round((x0 + x1) * 0.5) + 1, yMid, z1 + 1, pBrass, 'brass');
  }
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object') ? idOrCtx : (maybeCtx || {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: MATS,
  });

  const rockDryPal = [0x343a41, 0x414851, 0x4f5761];
  const rockTopPal = [0x4c545b, 0x586168];
  const rockWetPal = [0x22272e, 0x2f363f];
  // Discrete stratified coastal basalt rock sampler (crisp greedy-meshable geology, zero continuous RGB noise!)
  const rockTone = (x, y, z, wetT = 0, isTop = false) => {
    const bx = x >> 2;
    const by = y >> 2;
    const bz = z >> 2;
    if (wetT > 0.35) {
      return wetT > 0.7 ? rockWetPal[0] : rockWetPal[1];
    }
    const strata = Math.sin(by * 0.85 + Math.floor(fbm2(bx * 0.22, bz * 0.22, 131) * 3) * 1.1);
    if (isTop) {
      return strata > 0.05 ? rockTopPal[1] : rockTopPal[0];
    }
    if (strata > 0.48) return rockDryPal[2];
    if (strata < -0.45) return rockDryPal[0];
    return rockDryPal[1];
  };
  const pPlank = paint('timber', 0x765e46, { plane: 'xz', grainAxis: 'z', plankW: 4, plankLen: 26, variance: 0.14 });
  const pPlankAlt = paint('timber', 0x614c37, { plane: 'xz', grainAxis: 'z', plankW: 4, plankLen: 22, variance: 0.12 });
  const pBeam = paint('timber', 0x4b3828, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.11 });
  const pWet = paint('timber', 0x27231e, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.10 });
  const pEnd = paint('endgrain', 0x8d7252, { variance: 0.10 });
  const pIron = paint('metal', 0x3f454d, { variance: 0.11 });
  const pBrass = paint('metal', 0xcfa13e, { variance: 0.11 });
  const pRope = paint('thatch', 0xb89f6f, { variance: 0.12 });
  const pMoss = paint('fur', 0x3b5b34, { variance: 0.14 });
  const pAmphora = paint('glaze', 0x5c3e2e, { variance: 0.10 });

  // Camouflage tarp color sampler (coarse cause-driven mottled organic blotches, crisp greedy meshing!)
  const camoTarp = (x, y, z) => {
    const bx = x >> 2;
    const bz = z >> 2;
    const n1 = fbm2(bx * 0.32, bz * 0.32, 911);
    const n2 = fbm2(bx * 0.52 + 5, bz * 0.52 - 3, 947);
    if (n1 < 0.38) return 0x3b4833; // sea-kelp olive
    if (n1 > 0.64) return 0x565a52; // wet slate-moss grey
    if (n2 > 0.60) return 0x6c5e46; // weathered tan canvas
    return 0x48503f; // muted driftwood drab
  };

  // 1. Sculpted 360-degree organic jagged basalt sea-rock cliff (ZERO flat slabs or brick edges!)
  // Exact ~6.2m x 4.8m x 3.6m envelope -> X: 5..159 (155 vox), Z: 4..123 (120 vox), Y: 0..89 (90 vox)
  for (let z = 4; z <= 104; z += 1) {
    for (let x = 5; x <= 159; x += 1) {
      // Sculpted organic crescent cliff spine wrapping back (-Z) and curving along west (-X) & low east outcrop
      const nEdge = fbm2(x * 0.055, z * 0.055, 211);
      const nPeak = fbm2(x * 0.042 + 11, z * 0.042 - 7, 307);
      const nDetail = fbm2(x * 0.10, z * 0.10, 419);

      // Back cliff ridge distance (crest runs around z=26, sloping organically down toward BOTH z=4 rear AND z=44+ front!)
      const crestZ = 25 + Math.sin(x * 0.045) * 4.5 + (nEdge - 0.5) * 6;
      const distRear = (z - 4) / Math.max(1, crestZ - 4); // 0 at rear edge -> 1 at crest
      const distFrontBack = 1 - (z - crestZ) / Math.max(1, (44 + (nEdge - 0.5) * 10) - crestZ);
      const backMask = Math.min(distRear * 1.15, distFrontBack);

      // Organic tapering on far east (x=159) and far west (x=5)
      const endFadeX = Math.min((x - 5) / 18, (159 - x) / 18, 1.0);
      const hBack = backMask > 0 ? Math.pow(Math.min(1, backMask), 0.72) * Math.pow(Math.max(0, endFadeX), 0.65) * (66 + nPeak * 32) : 0;

      // West rock spur hugging jetty left side (crest around x=26, tapering naturally to x=5 outer & x=46 inner & z=98 south!)
      const westCrestX = 24 + Math.cos(z * 0.05) * 4.0 + (nEdge - 0.5) * 5;
      const distWestOut = (x - 5) / Math.max(1, westCrestX - 5);
      const distWestIn = 1 - (x - westCrestX) / Math.max(1, (45 + (nEdge - 0.5) * 6) - westCrestX);
      const endFadeZ = Math.min((z - 4) / 12, (98 - z) / 28, 1.0);
      const hWest = (distWestOut > 0 && distWestIn > 0 && endFadeZ > 0)
        ? Math.pow(Math.min(1, Math.min(distWestOut * 1.1, distWestIn)), 0.72) * Math.pow(endFadeZ, 0.75) * (58 + nPeak * 28)
        : 0;

      // Low east sea-buttress rock shoulder framing right side organically
      const eDist = Math.hypot((x - 144) / 16, (z - 46) / 24);
      const hEast = eDist < 1.0 ? Math.pow(1 - eDist, 0.85) * (34 + nPeak * 22) : 0;

      const rawH = Math.max(hBack, hWest, hEast);
      if (rawH < 3) continue;

      // Angular stepped coastal basalt crags (quantized 2-vox steps keep crisp basalt facets without sawtooth noise!)
      const colH = Math.min(89, Math.max(2, Math.round((rawH + (nDetail - 0.5) * 6.0) / 2) * 2));
      for (let y = 0; y <= colH; y += 1) {
        const wetT = y <= 14 ? Math.max(0, Math.min(1, (14 - y) / 11)) : 0;
        const isTop = y === colH;
        // Sea-moss & coastal lichen patches clinging organically on sunlit rock shelves above tide line
        if (isTop && y > 18 && fbm2((x >> 2) * 0.44, (z >> 2) * 0.44, 523) > 0.54) {
          g.set(x, y, z, ((x >> 2) + (z >> 2)) & 1 ? 0x3b5b34 : 0x486e3e, 'foliage');
        } else {
          g.set(x, y, z, rockTone(x, y, z, wetT, isTop), 'stone');
        }
      }
    }
  }
  // Overhanging jagged sea-cave brow arching cleanly over rear tarp (tapered ends!)
  for (let x = 34; x <= 126; x += 1) {
    const endT = Math.min((x - 34) / 14, (126 - x) / 14, 1.0);
    const reach = Math.round((12 + fbm2(x * 0.09, 3.1, 509) * 14) * endT);
    for (let z = 28; z <= 28 + reach; z += 1) {
      const zt = (z - 28) / Math.max(1, reach);
      const yBot = Math.round(70 + zt * 10 - (fbm2(x * 0.11, z * 0.11, 521) - 0.5) * 6);
      const yTop = Math.min(89, Math.round(88 - zt * 7 - (1 - endT) * 6));
      for (let y = yBot; y <= yTop; y += 1) {
        const isTop = y === yTop;
        if (isTop && fbm2((x >> 2) * 0.44, (z >> 2) * 0.44, 557) > 0.55) {
          g.set(x, y, z, ((x >> 2) + (z >> 2)) & 1 ? 0x3b5b34 : 0x486e3e, 'foliage');
        } else {
          g.set(x, y, z, rockTone(x, y, z, 0, isTop), 'stone');
        }
      }
    }
  }
  // Dry scree boulders & jagged rear rock teeth around perimeter (y = 0..14)
  const boulders = [
    [148, 86, 8, 5, 7], [142, 68, 9, 7, 8], [32, 102, 10, 6, 8], [16, 108, 7, 4, 6],
    [14, 18, 9, 10, 8], [148, 20, 10, 11, 9], [78, 8, 12, 10, 7], [114, 9, 10, 9, 7],
  ];
  for (const [bx, bz, rx, ry, rz] of boulders) {
    g.ellipsoid(bx, Math.round(ry * 0.45), bz, rx, ry, rz, (x, y, z) => rockTone(x, y, z, y < 10 ? (10 - y) / 10 : 0, y > ry * 0.9), 'stone');
  }
  // Subtle natural barnacle crusts near wet rock waterline base
  for (let z = 10; z <= 96; z += 2) {
    for (let x = 8; x <= 156; x += 2) {
      if (g.isSolid(x, 7, z) && !g.isSolid(x, 7, z + 1) && hash2(x, z, 613) > 0.68) {
        g.set(x, 7, z + 1, 0xbab3a3, 'sand');
        if (hash2(x, z, 619) > 0.65) g.set(x, 8, z + 1, 0xa8a192, 'sand');
      }
    }
  }

  // 2. Weathered Plank Jetty extending seaward (+Z to z = 123 = 4.80m total!)
  const JX0 = 46;
  const JX1 = 148;
  const JZ0 = 44;
  const JZ1 = 123;
  const DECK_Y = 14; // top surface at y = 15..16 (0.64m above dry cove bed)

  // Crooked oak sea-pilings supporting jetty + barnacle/kelp collars
  const pileCoords = [
    [52, 52], [92, 52], [134, 52],
    [52, 86], [94, 86], [136, 86],
    [52, 118], [98, 118], [142, 118],
  ];
  for (let i = 0; i < pileCoords.length; i += 1) {
    const [px, pz] = pileCoords[i];
    const isProudFender = pz === 118 && (px === 52 || px === 142);
    const pTop = isProudFender ? 29 : DECK_Y - 1;
    for (let y = 0; y <= pTop; y += 1) {
      const r = 3.2 + (y < 2 ? 0.6 : 0);
      g.ellipsoid(px, y, pz, r, 0.5, r, (xx, yy, zz) => (yy === pTop ? pEnd(xx, yy, zz) : yy < 9 ? pWet(xx, yy, zz) : pBeam(xx, yy, zz)), y === pTop ? 'endgrain' : 'timber');
    }
    if (isProudFender) {
      g.box(px - 3, 24, pz - 3, px + 3, 25, pz + 3, pIron, 'iron');
    }
    // Barnacles & kelp clinging low on pilings
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + i;
      for (let y = 1; y <= 8; y += 1) {
        g.set(Math.round(px + Math.cos(a) * 3.7), y, Math.round(pz + Math.sin(a) * 3.7), pMoss(px, y, pz), 'foliage');
      }
      if (hash2(k, i, 701) > 0.3) g.set(Math.round(px + Math.cos(a + 0.4) * 3.6), 6, Math.round(pz + Math.sin(a + 0.4) * 3.6), 0xdad3c3, 'sand');
    }
  }
  // Sub-deck stringers & diagonal braces
  for (const jz of [52, 86, 118]) {
    g.box(JX0, DECK_Y - 3, jz - 2, JX1, DECK_Y - 1, jz + 2, pBeam, 'timber');
  }
  drawCapsule(g, 52, 5, 118, 98, DECK_Y - 2, 118, 1.25, 1.25, pBeam, 'timber');
  drawCapsule(g, 98, 5, 118, 142, DECK_Y - 2, 118, 1.25, 1.25, pBeam, 'timber');

  // Weathered plank decking with 1-vox natural seams and cupped plank relief
  for (let x = JX0; x <= JX1; x += 5) {
    const x1 = Math.min(JX1, x + 3);
    const pBoard = hash2(x, 29, 733) > 0.45 ? pPlank : pPlankAlt;
    const zStart = x > 128 ? 50 : JZ0;
    const lift = hash2(x, 47, 739) > 0.84 ? 1 : 0;
    g.box(x, DECK_Y, zStart, x1, DECK_Y + 1, JZ1, pBoard, 'timber');
    if (lift) g.box(x, DECK_Y + 2, zStart + 4, x1, DECK_Y + 2, JZ1 - 6, shadeColorHex(pBoard(x, DECK_Y, zStart), 1.06), 'timber');
    g.box(x1 + 1, DECK_Y - 1, zStart + 2, x1 + 1, DECK_Y - 1, JZ1 - 2, pWet, 'timber');
  }
  // Outer jetty edge curb rail
  g.box(JX0, DECK_Y + 2, JZ1 - 2, JX1, DECK_Y + 3, JZ1, pBeam, 'timber');
  g.box(JX1 - 2, DECK_Y + 2, 52, JX1, DECK_Y + 3, JZ1, pBeam, 'timber');

  // 3. Heavy Iron Boat-Mooring Ring anchored into west rock spur beside plank jetty!
  const mrX = 47;
  const mrY = 25;
  const mrZ = 82;
  // Solid rugged rock backing spur protruding beside jetty west edge
  for (let y = 0; y <= 34; y += 1) {
    for (let z = mrZ - 10; z <= mrZ + 10; z += 1) {
      const dz = Math.abs(z - mrZ);
      const maxX = Math.round(mrX - Math.max(0, dz - 5) * 0.7 - (y > 26 ? (y - 26) * 0.5 : 0));
      for (let x = 36; x <= maxX; x += 1) {
        g.set(x, y, z, rockTone(x, y, z, y < 12 ? (12 - y) / 12 : 0, y === 34), 'stone');
      }
    }
  }
  // Thick bolted iron anchor plate (10x10)
  g.box(mrX, mrY - 5, mrZ - 5, mrX + 2, mrY + 5, mrZ + 5, pIron, 'iron');
  for (const [dy, dz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    g.set(mrX + 3, mrY + dy, mrZ + dz, shadeColorHex(pIron(mrX, mrY, mrZ), 1.3), 'iron');
  }
  // Iron eye-staple & oversized chunky hanging iron torus ring
  g.box(mrX + 2, mrY - 1, mrZ - 2, mrX + 5, mrY + 1, mrZ + 2, pIron, 'iron');
  for (let s = 0; s < 28; s += 1) {
    const a = (s / 28) * Math.PI * 2;
    const ry = mrY - 4.2 + Math.sin(a) * 4.5;
    const rz = mrZ + Math.cos(a) * 4.5;
    g.ellipsoid(mrX + 4.5, ry, rz, 1.05, 1.05, 1.05, pIron, 'iron');
  }
  // Braided hemp mooring rope looping out of iron ring onto a deck coil
  strand(g, [
    [mrX + 5, mrY - 7, mrZ + 2],
    [55, 17, mrZ + 5],
    [60, 17, mrZ + 12],
    [64, 17, mrZ + 16],
  ], pRope, 0.85, 'thatch');
  for (let i = 0; i <= 110; i += 1) {
    const t = i / 110;
    const a = t * 2.9 * Math.PI * 2;
    const r = 2.0 + t * 4.6;
    g.ellipsoid(66 + Math.cos(a) * r, DECK_Y + 2.6, 102 + Math.sin(a) * r, 0.85, 0.72, 0.85, pRope, 'thatch');
  }

  // 4. Camouflaged Canvas Tarp Canopy draped over contraband crates & casks!
  const TP_X0 = 54;
  const TP_X1 = 122;
  const TP_Z0 = 40;
  const TP_Z1 = 84;
  // Two crooked front driftwood tarp poles anchored into jetty planks
  drawCapsule(g, TP_X0 + 2, DECK_Y + 1, TP_Z1 - 2, TP_X0 + 1, 47, TP_Z1 - 1, 1.45, 1.25, pBeam, 'timber');
  drawCapsule(g, TP_X1 - 2, DECK_Y + 1, TP_Z1 - 2, TP_X1 - 1, 45, TP_Z1 - 1, 1.45, 1.25, pBeam, 'timber');
  // Front ridge pole & diagonal rock wall iron piton ties
  drawCapsule(g, TP_X0, 46, TP_Z1 - 1, TP_X1, 44, TP_Z1 - 1, 1.1, 1.1, pBeam, 'timber');
  g.box(TP_X0 + 4, 62, TP_Z0 - 2, TP_X0 + 7, 65, TP_Z0 + 2, pIron, 'iron');
  g.box(TP_X1 - 7, 60, TP_Z0 - 2, TP_X1 - 4, 63, TP_Z0 + 2, pIron, 'iron');

  for (let zi = 0; zi <= TP_Z1 - TP_Z0; zi += 1) {
    const v = zi / (TP_Z1 - TP_Z0);
    for (let xi = 0; xi <= TP_X1 - TP_X0; xi += 1) {
      const u = xi / (TP_X1 - TP_X0);
      // Slight frayed corners
      if ((zi > TP_Z1 - TP_Z0 - 3) && (xi + zi) % 8 === 0) continue;
      const sag = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 3.8;
      const fold = Math.sin(u * Math.PI * 3.0 + v * 1.4) * 0.8;
      const wy = Math.round(63 - v * 18.0 - sag + fold - u * 2.0);
      const wx = TP_X0 + xi;
      const wz = TP_Z0 + zi;
      const col = camoTarp(wx, wy, wz);
      g.set(wx, wy, wz, col, 'fabric');
      g.set(wx, wy - 1, wz, 0x353c30, 'fabric');
    }
  }
  // Guy ropes angling from front tarp corners down to iron deck cleats (6-connected strand)
  strand(g, [[TP_X0 + 1, 46, TP_Z1 - 1], [TP_X0 - 3, DECK_Y + 2, TP_Z1 + 10]], pRope, 0.72, 'thatch');
  g.box(TP_X0 - 4, DECK_Y + 2, TP_Z1 + 9, TP_X0 - 2, DECK_Y + 3, TP_Z1 + 11, pIron, 'iron');
  strand(g, [[TP_X1 - 1, 44, TP_Z1 - 1], [TP_X1 + 4, DECK_Y + 2, TP_Z1 + 9]], pRope, 0.72, 'thatch');
  g.box(TP_X1 + 3, DECK_Y + 2, TP_Z1 + 8, TP_X1 + 5, DECK_Y + 3, TP_Z1 + 10, pIron, 'iron');

  // 5. Contraband Chests, Iron-Hooped Casks & Glazed Oil Amphora sheltered beneath tarp!
  const dY = DECK_Y + 2; // 16
  // Chest 1 (closed iron-banded treasure chest)
  drawContrabandChest(g, 60, dY, 56, 22, 10, 14, pPlankAlt, pIron, pBrass, false);
  // Chest 2 (ajar lid glinting with brass treasure & red silk!)
  drawContrabandChest(g, 86, dY, 52, 20, 9, 13, pPlank, pIron, pBrass, true);
  // Iron-hooped casks cluster
  drawBarrel(g, 112, 58, dY, 4.4, 13, pPlank, pIron, false);
  drawBarrel(g, 114, 70, dY, 4.2, 12, pPlankAlt, pIron, false);
  drawBarrel(g, 74, 76, dY, 4.0, 11, pPlank, pIron, true);
  // Dark ceramic glazed oil amphora jar
  for (let y = dY; y <= dY + 11; y += 1) {
    const t = (y - dY) / 11;
    const r = t < 0.72 ? 2.1 + Math.sin(t / 0.72 * Math.PI) * 2.0 : 1.4 + (t - 0.72) * 1.5;
    g.ellipsoid(102, y, 74, r, 0.5, r, pAmphora, 'glaze');
  }
  // Tied contraband burlap sack
  g.ellipsoid(90, dY + 4, 76, 4.4, 4.2, 3.6, 0x998768, 'fabric');
  g.box(89, dY + 8, 75, 91, dY + 9, 77, pRope, 'thatch');

  // 6. Hero Tripod Brass Signal-Lantern standing clear near front-right jetty corner!
  const lX = 128;
  const lZ = 100;
  const lY = 47;
  // Three splayed weathered oak-and-iron tripod legs grounded firmly into deck planks
  const feet = [[lX - 10, lZ + 8], [lX + 10, lZ + 7], [lX, lZ - 11]];
  for (const [fx, fz] of feet) {
    drawCapsule(g, fx, dY, fz, lX, lY - 3, lZ, 1.2, 1.0, pBeam, 'timber');
    g.box(fx - 1, dY, fz - 1, fx + 1, dY + 2, fz + 1, pIron, 'iron');
  }
  // Iron spreader bracing triangle ring halfway up legs (6-connected strand)
  for (let i = 0; i < 3; i += 1) {
    const [ax, az] = feet[i];
    const [bx, bz] = feet[(i + 1) % 3];
    strand(g, [[(ax + lX) * 0.5, 31, (az + lZ) * 0.5], [(bx + lX) * 0.5, 31, (bz + lZ) * 0.5]], pIron, 0.72, 'iron');
  }
  // Gimbaled heavy brass hub & lantern drum
  g.box(lX - 3, lY - 4, lZ - 3, lX + 3, lY - 1, lZ + 3, pBrass, 'brass');
  // Brass cradle arms framing lantern cylinder
  g.box(lX - 5, lY - 1, lZ - 1, lX - 4, lY + 9, lZ + 1, pBrass, 'brass');
  g.box(lX + 4, lY - 1, lZ - 1, lX + 5, lY + 9, lZ + 1, pBrass, 'brass');
  // Brass drum housing + directional hooded lens bezel facing seaward (+Z)
  g.ellipsoid(lX, lY + 4, lZ, 4.2, 5.0, 4.2, pBrass, 'brass');
  g.clearBox(lX - 2, lY + 1, lZ + 1, lX + 2, lY + 7, lZ + 6);
  // Warm amber emissive signal core + seaward lens rim
  g.box(lX - 2, lY + 1, lZ + 1, lX + 2, lY + 7, lZ + 2, 0xffd05c, 'emissive_rune');
  g.box(lX - 1, lY + 2, lZ + 3, lX + 1, lY + 6, lZ + 3, 0xfff2b2, 'emissive_rune');
  // Directional brass sun-hood cowl overhanging lens (+Z)
  g.box(lX - 3, lY + 8, lZ + 2, lX + 3, lY + 9, lZ + 7, pBrass, 'brass');
  g.box(lX - 3, lY + 1, lZ + 3, lX - 3, lY + 8, lZ + 6, pBrass, 'brass');
  g.box(lX + 3, lY + 1, lZ + 3, lX + 3, lY + 8, lZ + 6, pBrass, 'brass');
  // Louvered brass chimney cap
  g.box(lX - 3, lY + 9, lZ - 3, lX + 3, lY + 11, lZ + 3, pBrass, 'brass');
  g.box(lX - 2, lY + 12, lZ - 2, lX + 2, lY + 13, lZ + 2, pIron, 'iron');
  g.set(lX, lY + 14, lZ, pBrass(lX, lY + 14, lZ), 'brass');

  // Bonus weathered wooden rowboat oar leaning against west rock wall
  drawCapsule(g, 52, dY, 96, 42, 56, 86, 0.9, 0.85, pEnd, 'timber');
  g.box(48, dY, 93, 55, dY + 11, 98, pPlank, 'timber'); // broad paddle blade clipped near floor

  const prunedInfo = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.12,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: prunedInfo.pruned,
  });
  return handle;
}

export const buildVisual = build;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'open_contraband_chest',
    role: 'loot',
    portId: 'chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.65, z: 0.65 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.65, z: 0.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0.65, z: 0.9 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'signal_sea_lantern',
    role: 'operate',
    portId: 'lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0.65, z: 1.0 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.65, z: 1.25 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 0.65, z: 0.9 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'chest', kind: 'storage', socket: 'open_contraband_chest', at: Object.freeze([-0.25, 0.65, 0.2]), accepts: Object.freeze(['loot', 'trade_good', 'contraband']), slots: 8 }),
    Object.freeze({ id: 'lantern', kind: 'control', socket: 'signal_sea_lantern', at: Object.freeze([1.85, 0.65, 1.25]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const entry = Object.freeze({
  id: entryId,
  name: '走私者海蚀洞隐蔽栈台',
  nameEn: 'Smuggler Sea Cave Landing',
  category: 'complex',
  voxelSizeMeters: VOXEL_SIZE,
  buildVisual: build,
  build,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
});

export const entries = Object.freeze([entry]);
export default build;
