/**
 * @file src/content/packs/premises/regional_markets_and_feasts/mkt_udk_myconid_biolum_apotheke.js
 * Underdark Mycelium Cavern subterranean apothecary kiosk (~3.6m x 2.4m x 3.2m):
 * columnar basalt and cavern humus pad with bioluminescent moss edge, twin sweeping carved
 * basalt arch pillars beneath layered giant shelf-fungus canopy caps with glowing cyan gill
 * undersides, faceted dark obsidian apothecary counter inlaid with cyan rune veins, 6 luminous
 * cyan spore-lantern jars in open brass cages, obsidian mortar and pestle with glowing spore
 * powder, violet amethyst crystal clusters bursting from plinths, tiered rear reagent shelves,
 * miniature brass balance scale, and hanging teardrop spore-pod lanterns.
 *
 * Zero Three.js imports, zero matte_voxel, zero static fluids, strictly 6-connected and
 * grounded at y === 0 (LOD0 and LOD1).
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mkt_udk_myconid_biolum_apotheke';
export const VOXEL_SIZE = 0.025;

const DIM_X = 152;
const DIM_Y = 136;
const DIM_Z = 104;
const CX = 76;
const CZ = 52;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'brass',
  'iron',
  'fabric',
  'glaze',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
]);

const r4 = (v) => Number(v.toFixed(4));
const toLocal = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VOXEL_SIZE),
    y: r4(vy * VOXEL_SIZE),
    z: r4((vz - CZ) * VOXEL_SIZE),
  });

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_apotheke_front',
    label: 'Trade Bioluminescent Spore Remedies',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, 100), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 34, 76), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, 106), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_apotheke_vendor',
    label: 'Grind Luminous Spores at Obsidian Mortar',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, 34), yawRad: 0 }),
    contactLocal: Object.freeze({ position: toLocal(CX, 34, 48), yawRad: 0 }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, 30), yawRad: 0 }),
  }),
]);

function hash2(x, z, seed = 137) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(col, ix, iy, iz), mat);
  }
}

function drawCap(g, cx, y, cz, r, col, mat) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, col, mat);
      }
    }
  }
}

function drawBeam(g, p0, p1, r0, r1, col, mat) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.6));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];
    if (prev && r < 1.3) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, col, mat);
      }
    }
    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], col, mat);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.12) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, col, mat);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

function drawSolidVine(g, p0, p1, col, mat) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(2, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 2));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const y = Math.round(p0[1] + dy * t);
    const z = Math.round(p0[2] + dz * t);
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== x || py !== y || pz !== z) {
        if (px !== x) px += Math.sign(x - px);
        else if (py !== y) py += Math.sign(y - py);
        else if (pz !== z) pz += Math.sign(z - pz);
        setSafe(g, px, py, pz, col, mat);
        setSafe(g, px + 1, py, pz, col, mat);
      }
    }
    setSafe(g, x, y, z, col, mat);
    setSafe(g, x + 1, y, z, col, mat);
    prev = [x, y, z];
  }
}

function makePalettes() {
  return {
    // Columnar cavern basalt & dark obsidian counter
    basaltXZ: paint('ashlar', 0x353744, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.09 }),
    basaltXY: paint('ashlar', 0x30323f, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.09 }),
    basaltDark: paint('ashlar', 0x22232d, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    basaltRim: paint('ashlar', 0x4d5166, { plane: 'xy', courseH: 3, blockW: 8, mortar: false, variance: 0.06 }),
    obsidian: paint('glaze', 0x1c1928, { variance: 0.07 }),
    obsidianEdge: paint('glaze', 0x36304d, { variance: 0.06 }),
    // Cavern humus & fungal bark/cap tones
    soil: paint('plaster', 0x262030, { plane: 'xz', variance: 0.10 }),
    stemDark: paint('timber', 0x43354c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    shelfDark: paint('timber', 0x54405c, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 }),
    capPlum: (x, y, z) => ((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0 ? 0x4a2a5e : 0x38204a,
    capTeal: (x, y, z) => ((Math.floor(x / 3) + Math.floor(z / 3)) & 1) === 0 ? 0x225a6b : 0x194654,
    capEdge: () => 0x62d8e4,
    caveMoss: (x, y, z) => hash2(x, z, 193) > 0.7 ? 0x3ca898 : (hash2(x, z, 197) > 0.4 ? 0x246b66 : 0x1a4b4c),
    // Antique bronze & iron metalwork
    brass: paint('metal', 0xb68a40, { variance: 0.08 }),
    brassBright: paint('metal', 0xd6ac56, { variance: 0.06 }),
    iron: paint('metal', 0x2d2e38, { variance: 0.07 }),
    // Bioluminescent cyan spores & amethyst crystal clusters
    glowCyan: () => 0x38e2f0,
    glowMint: () => 0x64f0c4,
    glowCore: () => 0xb4fff4,
    crystalViolet: () => 0x863ed4,
    crystalBright: () => 0xc488f2,
    crystalDeep: () => 0x532294,
    glazeAmethyst: paint('glaze', 0x6c369c, { variance: 0.08 }),
    glazeJade: paint('glaze', 0x2e8578, { variance: 0.08 }),
    glassPale: () => 0xa0dce4,
    // Mushroom-leather ledger parchment
    parchment: paint('plaster', 0xd2c8bc, { plane: 'xz', variance: 0.05 }),
    clothIndigo: paint('silk', 0x3a2854, { variance: 0.07 }),
  };
}

function drawSporeLanternJar(g, cx, yBase, cz, r, h, P, hue = 'cyan') {
  const glowA = hue === 'mint' ? 0x32d6b0 : (hue === 'violet' ? 0x9b52e8 : 0x20cde6);
  const glowB = hue === 'mint' ? 0x96ffe0 : (hue === 'violet' ? 0xe0b4ff : 0x9ef8ff);
  // Brass jar base collar seated squarely on shelf/counter
  drawCap(g, cx, yBase, cz, r + 0.4, P.brass, 'brass');
  drawCap(g, cx, yBase + 1, cz, r + 0.2, P.iron, 'iron');
  // Bright luminous spore-mass core exposed between slender cage straps!
  for (let dy = 2; dy <= h - 2; dy += 1) {
    const t = (dy - 2) / Math.max(1, h - 4);
    const col = lerpColorHex(glowA, glowB, Math.sin(t * Math.PI));
    const rr = dy === h - 2 ? r * 0.72 : r * 0.85;
    drawCap(g, cx, yBase + dy, cz, rr, col, 'emissive_rune');
  }
  // 4 thin brass vertical cage ribs framing the glowing jar
  for (const [ox, oz] of [[Math.round(r), 0], [-Math.round(r), 0], [0, Math.round(r)], [0, -Math.round(r)]]) {
    for (let dy = 1; dy <= h - 1; dy += 1) {
      setSafe(g, cx + ox, yBase + dy, cz + oz, P.brass, 'brass');
    }
  }
  // Neck & corked brass screw-lid + carry ring
  drawCap(g, cx, yBase + h - 1, cz, Math.max(1.2, r * 0.65), P.iron, 'iron');
  drawCap(g, cx, yBase + h, cz, Math.max(1.5, r * 0.75), P.brassBright, 'brass');
  setSafe(g, cx, yBase + h + 1, cz, P.brass, 'brass');
}

function drawCrystalCluster(g, bx, by, bz, spires, P) {
  // Grounded stone crystal matrix bed
  drawCap(g, bx, by, bz, 5.2, P.basaltDark, 'stone');
  drawCap(g, bx, by + 1, bz, 4.0, P.crystalDeep, 'emissive_rune');
  for (const [dx, dz, h, r0, leanX, leanZ] of spires) {
    const sx = bx + dx;
    const sz = bz + dz;
    const steps = Math.max(4, Math.ceil(h * 1.4));
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(sx + leanX * t);
      const py = Math.round(by + 1 + h * t);
      const pz = Math.round(sz + leanZ * t);
      const rr = Math.max(0.55, r0 * (1 - Math.pow(t, 1.35)));
      const col = t > 0.72 ? P.crystalBright : (t > 0.35 ? P.crystalViolet : P.crystalDeep);
      if (prev) {
        let [cx, cy, cz] = prev;
        while (cx !== px || cy !== py || cz !== pz) {
          if (cx !== px) cx += Math.sign(px - cx);
          else if (cy !== py) cy += Math.sign(py - cy);
          else if (cz !== pz) cz += Math.sign(pz - cz);
          setSafe(g, cx, cy, cz, col, 'emissive_rune');
        }
      }
      const ir = Math.ceil(rr + 0.3);
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oz) <= rr + 0.1) {
            setSafe(g, px + ox, py, pz + oz, col, 'emissive_rune');
          }
        }
      }
      prev = [px, py, pz];
    }
  }
}

function drawShelfFungusCap(g, cx, cy, cz, rx, rz, thick, P, variant = 'plum', gillDirZ = 0) {
  const capCol = variant === 'teal' ? P.capTeal : P.capPlum;
  for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      const nx = dx / rx;
      const nz = dz / rz;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      // Gently domed ribbed cap sloping gracefully outward toward glowing rim
      const domeY = Math.round(Math.sqrt(Math.max(0, 1 - d * d)) * thick);
      const isEdge = d > 0.86;
      const isSpot = !isEdge && hash2((cx + dx) >> 1, (cz + dz) >> 1, 241) > 0.86;
      const ring = Math.round(d * 6) % 2 === 0;
      const topCol = isEdge ? P.capEdge : (isSpot ? P.glowMint : (ring ? capCol : P.shelfDark));
      const topMat = isEdge || isSpot ? 'emissive_rune' : 'foliage';
      // Solid overlapping shell layer (zero daylight holes!)
      for (let y = cy; y <= cy + domeY; y += 1) {
        if (y === cy) {
          // Radiating glowing cyan gill spokes underneath the shelf fungus!
          const ang = Math.atan2(dz - gillDirZ, dx);
          const isGill = Math.abs(Math.sin(ang * 14)) > 0.48;
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            isGill ? (d < 0.45 ? P.glowCore : P.glowCyan) : P.stemDark,
            isGill ? 'emissive_rune' : 'foliage'
          );
        } else if (y === cy + domeY) {
          setSafe(g, cx + dx, y, cz + dz, topCol, topMat);
        } else {
          setSafe(g, cx + dx, y, cz + dz, capCol, 'foliage');
        }
      }
    }
  }
}

function drawSporePodLantern(g, cx, yTop, cz, P) {
  const yBot = yTop - 10;
  // Cap calyx hugging vine anchor
  drawCap(g, cx, yTop + 1, cz, 2.0, P.stemDark, 'foliage');
  drawCap(g, cx, yTop, cz, 3.0, P.capTeal, 'foliage');
  // Luminous teardrop spore sac hanging below calyx
  for (let y = yBot + 1; y <= yTop - 1; y += 1) {
    const t = (y - yBot) / (yTop - yBot);
    const r = Math.max(1.1, Math.sin(t * Math.PI) * 3.1 + (t < 0.5 ? 0.4 : 0));
    const col = t > 0.3 && t < 0.7 ? P.glowCore : P.glowCyan;
    drawCap(g, cx, y, cz, r, col, 'emissive_rune');
    // Organic ribbed sepal bands wrapping lantern sides
    if (t > 0.25 && t < 0.85) {
      for (const [ox, oz] of [[Math.round(r), 0], [-Math.round(r), 0], [0, Math.round(r)], [0, -Math.round(r)]]) {
        setSafe(g, cx + ox, y, cz + oz, P.stemDark, 'foliage');
      }
    }
  }
  drawCap(g, cx, yBot, cz, 1.3, P.glowMint, 'emissive_rune');
  setSafe(g, cx, yBot - 1, cz, P.stemDark, 'foliage');
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });
  const P = makePalettes();

  // 1. Organic carved basalt and cavern humus pad (y = 0..2 solid for LOD1 grounding!)
  const rx = 68;
  const rz = 46;
  for (let z = 4; z < DIM_Z - 4; z += 1) {
    for (let x = 4; x < DIM_X - 4; x += 1) {
      const nx = (x - CX) / rx;
      const nz = (z - CZ) / rz;
      const wob = Math.sin(x * 0.12 + z * 0.08) * 0.045;
      const d = Math.hypot(nx, nz) + wob;
      if (d > 1.0) continue;
      const isEdge = d > 0.84;
      const isMoss = isEdge && hash2(x >> 1, z >> 1, 149) > 0.42;
      for (let y = 0; y <= 2; y += 1) {
        if (y === 2 && isMoss) {
          g.set(x, y, z, P.caveMoss, 'foliage');
        } else if (isEdge) {
          g.set(x, y, z, P.soil, 'soil');
        } else {
          g.set(x, y, z, P.basaltXZ, 'ashlar');
        }
      }
    }
  }

  // 2. Twin sweeping carved basalt arch columns curving inward into a cathedral canopy rib!
  const leftBaseX = 24;
  const rightBaseX = 127;
  const archBackZ = 22;
  const archSpanY = 104;
  for (const side of [-1, 1]) {
    const bx = side < 0 ? leftBaseX : rightBaseX;
    // Heavy buttressed columnar basalt base piers
    g.box(bx - 7, 3, archBackZ - 6, bx + 7, 14, archBackZ + 8, P.basaltDark, 'stone');
    g.box(bx - 6, 15, archBackZ - 5, bx + 6, 20, archBackZ + 7, P.basaltRim, 'ashlar');
    // Glowing vertical rune vein carved along inner pier face
    for (let y = 8; y <= 46; y += 1) {
      if (y % 6 !== 0) {
        setSafe(g, bx - side * 6, y, archBackZ + 4, P.glowCyan, 'emissive_rune');
      }
    }
    // Sweeping parabolic basalt arch rising up & inward to meet at crown (CX, 104, 22)
    const steps = 42;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const ax = Math.round(lerp(bx, CX, Math.pow(t, 1.35)));
      const ay = Math.round(18 + Math.sin(t * Math.PI * 0.5) * (archSpanY - 18));
      const az = Math.round(archBackZ + Math.sin(t * Math.PI * 0.6) * 8);
      const rad = lerp(5.4, 3.8, t);
      const ir = Math.ceil(rad);
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= rad) {
              setSafe(g, ax + ox, ay + oy, az + oz, (i % 5 === 0) ? P.basaltRim : P.basaltXY, 'stone');
            }
          }
        }
      }
    }
    // Forward-cantilevered curved fungal stalk rib extending smoothly toward canopy overhang
    const ribSteps = 22;
    for (let i = 0; i <= ribSteps; i += 1) {
      const t = i / ribSteps;
      const rxP = Math.round(lerp(bx, CX + side * 26, Math.pow(t, 1.8)));
      const ryP = Math.round(52 + Math.sin(t * Math.PI * 0.52) * 46);
      const rzP = Math.round(archBackZ + 2 + Math.sin(t * Math.PI * 0.85) * 34);
      const rr = lerp(3.8, 2.5, t);
      const ir = Math.ceil(rr);
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= rr) {
              setSafe(g, rxP + ox, ryP + oy, rzP + oz, P.stemDark, 'timber');
            }
          }
        }
      }
    }
  }
  // Keystone brass arch medallion anchoring crown ribs together
  drawCap(g, CX, archSpanY, archBackZ + 6, 5.5, P.basaltDark, 'stone');
  drawCap(g, CX, archSpanY + 1, archBackZ + 6, 3.6, P.brass, 'brass');
  drawCap(g, CX, archSpanY + 2, archBackZ + 6, 2.0, P.glowCyan, 'emissive_rune');

  // 3. Layered Giant Glowing Shelf-Fungus Canopy Caps (peaking y = 127 -> ~3.20m!)
  // Rear lower sweeping plum shelf cap bridging left-right basalt ribs
  drawShelfFungusCap(g, CX, 94, 46, 56, 33, 14, P, 'plum', -10);
  // Left-front overlapping teal bioluminescent tier cap
  drawShelfFungusCap(g, CX - 26, 102, 54, 34, 24, 11, P, 'teal', -4);
  // Right-front overlapping teal bioluminescent tier cap
  drawShelfFungusCap(g, CX + 28, 104, 52, 32, 22, 10, P, 'teal', -4);
  // Crowning central royal-plum umbrella cap reaching y = 127 (3.20m!)
  drawShelfFungusCap(g, CX, 111, 44, 30, 22, 16, P, 'plum', 0);
  // Thick fungal stem core uniting central crown firmly down into basalt arch keystone!
  drawBeam(g, [CX, 98, archBackZ + 8], [CX, 116, 44], 4.8, 4.0, P.stemDark, 'timber');
  drawBeam(g, [CX - 22, 96, 46], [CX - 26, 105, 52], 3.2, 3.0, P.stemDark, 'timber');
  drawBeam(g, [CX + 22, 96, 46], [CX + 28, 107, 50], 3.2, 3.0, P.stemDark, 'timber');

  // Small accent bracket mushrooms stair-stepping down outer left & right arch pillars
  drawShelfFungusCap(g, leftBaseX - 8, 52, archBackZ + 2, 11, 8, 5, P, 'teal', 4);
  drawShelfFungusCap(g, leftBaseX - 7, 36, archBackZ + 4, 8, 6, 4, P, 'plum', 4);
  drawShelfFungusCap(g, rightBaseX + 8, 58, archBackZ + 2, 12, 9, 5, P, 'plum', 4);
  drawShelfFungusCap(g, rightBaseX + 7, 41, archBackZ + 4, 9, 6, 4, P, 'teal', 4);

  // 4. Tiered Rear Carved Basalt Apothecary Shelving & Relief-Carved Back Wall (z = 16..28)
  g.box(leftBaseX + 6, 3, 16, rightBaseX - 6, 80, 22, P.basaltXY, 'stone');
  // Rear exterior architectural relief: stepped basalt plinth, vertical pilasters, glowing rune fissures & shelf mushrooms!
  g.box(leftBaseX + 4, 3, 14, rightBaseX - 4, 14, 16, P.basaltDark, 'stone');
  g.box(leftBaseX + 4, 15, 15, rightBaseX - 4, 16, 16, P.basaltRim, 'ashlar');
  g.box(leftBaseX + 4, 75, 14, rightBaseX - 4, 79, 16, P.basaltRim, 'ashlar');
  for (const px of [38, 63, 88, 113]) {
    g.box(px - 2, 14, 14, px + 2, 76, 16, P.basaltDark, 'stone');
    g.box(px - 1, 20, 13, px + 1, 70, 13, P.basaltRim, 'ashlar');
  }
  // Recessed glowing cyan mycelium fissure veins tracing symmetrically across rear wall panels
  for (const rx of [50, 75, 100]) {
    g.box(rx - 1, 26, 15, rx, 62, 15, P.glowCyan, 'emissive_rune');
    g.box(rx - 4, 44, 15, rx + 3, 45, 15, P.glowCyan, 'emissive_rune');
  }
  drawShelfFungusCap(g, 50, 62, 12, 10, 6, 4, P, 'teal', -2);
  drawShelfFungusCap(g, 102, 54, 12, 11, 6, 4, P, 'plum', -2);
  drawShelfFungusCap(g, 76, 30, 12, 9, 5, 4, P, 'teal', -2);
  g.box(leftBaseX + 8, 3, 21, rightBaseX - 8, 28, 27, P.basaltDark, 'stone');
  // Recessed shelving bays with glowing cyan trim ledges
  for (const shelfY of [32, 50, 68]) {
    g.box(34, shelfY, 21, 117, shelfY + 2, 30, P.basaltRim, 'ashlar');
    g.box(34, shelfY, 30, 117, shelfY, 30, P.brass, 'brass');
  }
  // Vertical basalt dividers anchoring shelves solidly floor-to-arch
  for (const dx of [34, 62, 89, 117]) {
    g.box(dx - 1, 28, 22, dx + 1, 78, 29, P.basaltDark, 'stone');
  }
  // Stock rear shelves with luminous spore jars & glazed reagent bottles
  drawSporeLanternJar(g, 43, 35, 26, 2.7, 9, P, 'cyan');
  drawSporeLanternJar(g, 53, 35, 26, 2.4, 8, P, 'mint');
  drawSporeLanternJar(g, 71, 35, 26, 3.0, 11, P, 'violet');
  drawSporeLanternJar(g, 81, 35, 26, 2.2, 7, P, 'cyan');
  drawSporeLanternJar(g, 98, 35, 26, 2.7, 10, P, 'mint');
  drawSporeLanternJar(g, 109, 35, 26, 2.5, 9, P, 'cyan');

  // Upper shelf: amethyst/jade glazed elixir flasks + coiled glowing tendrils
  for (const [fx, col, fh] of [
    [41, P.glazeAmethyst, 10],
    [49, P.glazeJade, 8],
    [57, P.glassPale, 11],
    [70, P.glazeJade, 9],
    [79, P.glazeAmethyst, 12],
    [97, P.glassPale, 9],
    [107, P.glazeAmethyst, 11],
  ]) {
    const mat = col === P.glassPale ? 'glass' : 'glaze';
    for (let dy = 0; dy <= fh; dy += 1) {
      const rr = dy < fh * 0.58 ? 2.4 : (dy < fh - 1 ? 1.1 : 1.5);
      drawCap(g, fx, 53 + dy, 26, rr, col, mat);
    }
    setSafe(g, fx, 53 + fh + 1, 26, P.brass, 'brass');
  }
  // Top shelf: radiant cyan spore specimens & stacked dark herbal tomes
  drawSporeLanternJar(g, 48, 71, 26, 2.8, 9, P, 'cyan');
  drawSporeLanternJar(g, 75, 71, 26, 3.0, 10, P, 'mint');
  drawSporeLanternJar(g, 102, 71, 26, 2.6, 8, P, 'violet');

  // 5. Faceted Dark Obsidian Apothecary Counter inlaid with Glowing Cyan Rune Veins!
  const cX0 = 30;
  const cX1 = 121;
  const cZ0 = 49;
  const cZ1 = 72;
  g.box(cX0, 3, cZ0, cX1, 32, cZ1, P.obsidian, 'glaze');
  g.box(cX0 - 1, 3, cZ0 - 1, cX1 + 1, 6, cZ1 + 1, P.basaltDark, 'stone');
  // Thick polished beveled obsidian counter slab with bronze edge corner caps
  g.box(cX0 - 2, 33, cZ0 - 2, cX1 + 2, 35, cZ1 + 2, P.obsidianEdge, 'glaze');
  g.box(cX0 - 2, 32, cZ1 + 2, cX1 + 2, 33, cZ1 + 2, P.brass, 'brass');
  // Glowing cyan rune lancet inlays along front obsidian counter face (2-vox thick for LOD1 symmetry!)
  for (const [rx0, rx1] of [[36, 58], [64, 87], [93, 115]]) {
    g.box(rx0, 9, cZ1, rx1, 28, cZ1, (x, y) => {
      if (x === rx0 || x === rx1 || y === 9 || y === 28) return P.brass(x, y, cZ1);
      return P.basaltDark(x, y, cZ1);
    }, 'stone');
    const mid = Math.round((rx0 + rx1) * 0.5);
    g.box(mid - 1, 13, cZ1, mid, 24, cZ1, P.glowCyan, 'emissive_rune');
    g.box(mid - 5, 18, cZ1, mid + 4, 19, cZ1, P.glowCyan, 'emissive_rune');
    g.box(mid - 2, 17, cZ1, mid + 1, 20, cZ1, P.glowCore, 'emissive_rune');
  }

  // 6. Hero Countertop Displays: Spore-Lantern Jars, Obsidian Mortar & Pestle, Ledger & Mini Scale
  // 3 prominent counter glowing cyan/mint/violet spore-lantern jars (left-center)
  drawSporeLanternJar(g, 39, 36, 61, 3.2, 12, P, 'cyan');
  drawSporeLanternJar(g, 50, 36, 65, 2.7, 9, P, 'mint');
  drawSporeLanternJar(g, 60, 36, 59, 2.9, 10, P, 'violet');

  // Small brass apothecary balance scale (center-front)
  const msX = 76;
  const msZ = 60;
  drawCap(g, msX, 36, msZ, 3.2, P.brass, 'brass');
  g.box(msX, 37, msZ, msX, 50, msZ, P.brassBright, 'brass');
  g.box(msX - 6, 49, msZ, msX + 6, 50, msZ, P.brassBright, 'brass');
  for (const s of [-1, 1]) {
    drawSolidVine(g, [msX + s * 6, 49, msZ], [msX + s * 6, 41, msZ], P.brass, 'brass');
    drawCap(g, msX + s * 6, 40, msZ, 2.2, P.brassBright, 'brass');
  }
  setSafe(g, msX - 6, 41, msZ, P.glowMint, 'emissive_rune');
  setSafe(g, msX + 6, 41, msZ, P.crystalBright, 'emissive_rune');

  // Open indigo-bound apothecary ledger scroll on counter
  g.box(85, 36, 61, 95, 37, 68, P.clothIndigo, 'fabric');
  g.box(86, 37, 62, 94, 38, 67, P.parchment, 'fabric');
  g.box(88, 38, 64, 92, 38, 64, P.glowCyan, 'emissive_rune');

  // Hero fluted dark obsidian mortar & pestle with glowing lavender spore powder (right counter)
  const mX = 107;
  const mZ = 61;
  for (let dy = 0; dy <= 6; dy += 1) {
    const r = dy < 2 ? 3.2 : 4.5 + dy * 0.25;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.1) {
          if (dy >= 4 && d < r - 1.4) {
            setSafe(g, mX + dx, 36 + dy, mZ + dz, P.crystalBright, 'emissive_rune');
          } else {
            setSafe(g, mX + dx, 36 + dy, mZ + dz, dy === 6 ? P.obsidianEdge : P.obsidian, 'glaze');
          }
        }
      }
    }
  }
  drawBeam(g, [mX, 40, mZ], [mX + 4, 48, mZ - 2], 1.1, 0.85, P.obsidianEdge, 'glaze');

  // 7. Dramatic Violet Amethyst Crystal Clusters bursting from left & right basalt plinths!
  drawCrystalCluster(g, 19, 3, 62, [
    [0, 0, 28, 2.8, -4, 3],
    [3, -2, 19, 2.1, 4, -2],
    [-2, 3, 16, 2.0, -5, 4],
    [2, 3, 12, 1.7, 2, 5],
  ], P);
  drawCrystalCluster(g, 132, 3, 60, [
    [0, 0, 31, 3.0, 4, 2],
    [-3, 2, 21, 2.2, -3, 4],
    [3, -3, 17, 1.9, 5, -3],
    [-1, -3, 14, 1.6, -2, -4],
  ], P);
  // Small glowing cyan crystal cluster on front floor right of counter
  drawCrystalCluster(g, 118, 3, 82, [
    [0, 0, 14, 2.0, 2, 3],
    [-3, 1, 9, 1.5, -3, 2],
  ], {
    ...P,
    crystalDeep: () => 0x168ea8,
    crystalViolet: () => 0x2fd8ec,
    crystalBright: () => 0xa0fff6,
  });

  // 8. Hanging Bioluminescent Spore-Pod Lanterns under the shelf-fungus canopy!
  drawSolidVine(g, [44, 96, 56], [44, 78, 56], P.stemDark, 'foliage');
  drawSporePodLantern(g, 44, 77, 56, P);
  drawSolidVine(g, [108, 98, 54], [108, 80, 54], P.stemDark, 'foliage');
  drawSporePodLantern(g, 108, 79, 54, P);

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  return { grid: g, pruneStats };
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const { grid: g, pruneStats } = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    interactionSockets,
    rawPruned: pruneStats.pruned,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
