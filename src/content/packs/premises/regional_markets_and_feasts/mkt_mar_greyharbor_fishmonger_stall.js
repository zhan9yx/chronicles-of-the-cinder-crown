/**
 * @file src/content/packs/premises/regional_markets_and_feasts/mkt_mar_greyharbor_fishmonger_stall.js
 * Coastal Saltmarsh Harbor salt-weathered maritime fishmonger stall (~3.8m x 2.4m x 3.0m):
 * damp harbor granite cobble quay pad with weathered oak duckboards, iron-banded driftwood
 * piling posts, navy-and-cream striped canvas canopy with rope-tied scalloped valance, slanted
 * oak display tray brimming with sculpted crushed ice and 7 silver-blue sea fish (plus a scarlet
 * crab), hanging brass balance weigh-scale with fish and weights, stacked wicker lobster creels,
 * salted herring barrel, chopping block with cleaver, hanging dried fish line, and warm brass
 * harbor lantern.
 *
 * Zero Three.js imports, zero matte_voxel, zero static water, strictly 6-connected and
 * grounded at y === 0 (LOD0 and LOD1).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mkt_mar_greyharbor_fishmonger_stall';
export const VOXEL_SIZE = 0.025;

const DIM_X = 160;
const DIM_Y = 128;
const DIM_Z = 104;
const CX = 80;
const CZ = 52;

const MAT_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'forged_metal',
  'fabric',
  'silk',
  'ice',
  'scale',
  'thatch',
  'glaze',
  'emissive_rune',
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
    id: 'sock_fishmonger_front',
    label: 'Inspect Fresh Harbor Catch on Ice',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, 100), yawRad: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 32, 78), yawRad: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, 106), yawRad: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_fishmonger_vendor',
    label: 'Weigh Catch and Work Fishmonger Block',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, 32), yawRad: 0 }),
    contactLocal: Object.freeze({ position: toLocal(CX, 32, 46), yawRad: 0 }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, 28), yawRad: 0 }),
  }),
]);

function hash2(x, z, seed = 73) {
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

function drawSolidChain(g, p0, p1, col, mat) {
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
    if (i % 3 === 1) setSafe(g, x, y, z + 1, col, mat);
    prev = [x, y, z];
  }
}

function makePalettes() {
  return {
    // Salt-weathered quay granite & cobbles
    quayXZ: paint('ashlar', 0x5c646b, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.10 }),
    quayCurb: paint('ashlar', 0x474e54, { plane: 'xy', courseH: 3, blockW: 8, variance: 0.09 }),
    saltCrust: paint('ashlar', 0x9aa1a4, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.06 }),
    // Salt-bleached driftwood & tarred oak
    driftXY: paint('timber', 0x6f685f, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.09 }),
    driftZY: paint('timber', 0x645e56, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.09 }),
    driftXZ: paint('timber', 0x7a7368, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.09 }),
    tarOak: paint('timber', 0x45372d, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb29064, { variance: 0.08 }),
    // Iron, steel & maritime brass
    iron: paint('metal', 0x31363d, { variance: 0.08 }),
    steel: paint('metal', 0xb0bac4, { variance: 0.07 }),
    brass: paint('metal', 0xc8963a, { variance: 0.08 }),
    brassBright: paint('metal', 0xe2b85a, { variance: 0.06 }),
    brassDark: paint('metal', 0x8a6424, { variance: 0.08 }),
    // Navy & cream canvas stripes (channels <= 0xf0)
    navy: paint('silk', 0x203c62, { variance: 0.07 }),
    navyDark: paint('silk', 0x162945, { variance: 0.06 }),
    cream: paint('plaster', 0xdfd8c4, { plane: 'xz', variance: 0.06 }),
    creamShade: paint('plaster', 0xc5bca6, { plane: 'xz', variance: 0.06 }),
    redTrim: paint('silk', 0x9c322c, { variance: 0.07 }),
    // Wicker & rope
    wicker: paint('thatch', 0x9c7b48, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 }),
    wickerDark: paint('thatch', 0x70562e, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    rope: paint('thatch', 0xb49663, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    // Translucent-styled crystalline crushed ice chunks
    iceTop: (x, y, z) => {
      const h = hash2(x >> 1, z >> 1, 211);
      return h > 0.65 ? 0xe0f0f4 : (h > 0.30 ? 0xb7dbe8 : 0x8fc3da);
    },
    iceDeep: () => 0x78afc9,
    // Sculpted sea fish colors
    fishBackBlue: () => 0x456b8e,
    fishBackTeal: () => 0x3b7684,
    fishSilver: () => 0xc4d0d8,
    fishSalmon: () => 0xc97458,
    fishFin: () => 0x627a8c,
    fishEye: () => 0x1d2329,
    crabRed: () => 0xb83828,
    crabDark: () => 0x86241a,
    driedFish: () => 0xb9aa8c,
    // Glazed harbor crock
    glazeBlue: paint('glaze', 0x2c607c, { variance: 0.07 }),
    glazeCream: paint('glaze', 0xd6d0be, { variance: 0.05 }),
    // Warm harbor lantern core
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffae3d : 0xffd166,
    warmCore: () => 0xffe49c,
  };
}

function drawFishOnIce(g, cx, yBase, cz, len, yaw, P, variant = 'blue') {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const half = len * 0.5;
  const backCol = variant === 'salmon' ? P.fishBackTeal : (variant === 'teal' ? P.fishBackTeal : P.fishBackBlue);
  const sideCol = variant === 'salmon' ? P.fishSalmon : P.fishSilver;
  const steps = Math.ceil(len * 1.4);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0 = head, 1 = tail
    const localU = -half + t * len;
    const widthProfile = t < 0.72
      ? Math.sin(Math.pow(t / 0.72, 0.78) * Math.PI) * 2.5
      : (t < 0.84 ? 0.85 : 0.85 + (t - 0.84) / 0.16 * 1.9);
    const bodyH = t < 0.78 ? Math.max(1.0, widthProfile * 0.85) : 0.8;
    const bend = Math.sin(t * Math.PI * 1.2) * 0.9;
    const wx = cx + localU * cos - bend * sin;
    const wz = cz + localU * sin + bend * cos;
    const iw = Math.ceil(widthProfile + 0.4);
    for (let v = -iw; v <= iw; v += 1) {
      const fx = wx - v * sin;
      const fz = wz + v * cos;
      if (Math.abs(v) <= widthProfile) {
        const isTop = v < 0;
        const col = t > 0.78 ? P.fishFin : (isTop ? backCol : sideCol);
        setSafe(g, fx, yBase, fz, sideCol, 'scale');
        setSafe(g, fx, yBase + Math.round(bodyH * 0.5), fz, col, 'scale');
        if (Math.abs(v) <= widthProfile * 0.75 && t < 0.74) {
          setSafe(g, fx, yBase + 1 + Math.round(bodyH * 0.65), fz, backCol, 'scale');
        }
      }
    }
    // Dorsal fin spine crest
    if (t > 0.25 && t < 0.62) {
      const fx = wx + 2.2 * sin;
      const fz = wz - 2.2 * cos;
      setSafe(g, fx, yBase + 1, fz, P.fishFin, 'scale');
    }
    // Crisp eye dot near head
    if (i === Math.round(steps * 0.16)) {
      setSafe(g, wx + 0.7 * sin, yBase + 2, wz - 0.7 * cos, P.fishEye, 'scale');
    }
  }
}

function drawCrabOnIce(g, cx, yBase, cz, P) {
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.hypot(dx / 3.1, dz / 2.2) <= 1.0) {
        setSafe(g, cx + dx, yBase, cz + dz, P.crabDark, 'scale');
        setSafe(g, cx + dx, yBase + 1, cz + dz, P.crabRed, 'scale');
      }
    }
  }
  for (const s of [-1, 1]) {
    drawBeam(g, [cx + s * 2, yBase, cz + 1], [cx + s * 4, yBase + 1, cz + 4], 0.65, 0.75, P.crabRed, 'scale');
    for (const l of [-1, 0, 1]) {
      drawBeam(g, [cx + s * 2, yBase, cz + l], [cx + s * 5, yBase, cz + l * 1.4], 0.45, 0.45, P.crabDark, 'scale');
    }
  }
}

function drawLobsterCreel(g, x0, yBase, z0, w, h, d, P, withLobster = false) {
  const x1 = x0 + w;
  const z1 = z0 + d;
  const midZ = (z0 + z1) * 0.5;
  // Wooden slat base resting solidly on floor/lower creel
  g.box(x0, yBase, z0, x1, yBase + 1, z1, P.tarOak, 'timber');
  // Arched D-shaped wicker hoops along X (strictly 6-connected lattice ribs + hoops!)
  for (let x = x0; x <= x1; x += 1) {
    const isHoop = x === x0 || x === x1 || (x - x0) % 5 === 0;
    const isEdge = x === x0 || x === x1;
    let prevY = null;
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - midZ) / (d * 0.5);
      const archY = Math.round(yBase + 1 + Math.sqrt(Math.max(0, 1 - nz * nz)) * h);
      const isRib = (z - z0) % 4 === 0;
      const col = isHoop ? P.wickerDark : P.wicker;
      if (isEdge || isHoop || isRib) {
        const yFrom = prevY !== null ? Math.min(archY, prevY) : archY;
        const yTo = prevY !== null ? Math.max(archY, prevY) : archY;
        for (let yy = yFrom; yy <= yTo; yy += 1) {
          setSafe(g, x, yy, z, col, 'thatch');
        }
        if (isHoop) setSafe(g, x, archY - 1, z, col, 'thatch');
      }
      // Solid slatted end walls with authentic peep-gaps tied cleanly vertically
      if (isEdge) {
        for (let y = yBase + 2; y <= archY; y += 1) {
          if (y % 2 === 0 || (z - z0) % 4 === 0 || Math.abs(z - midZ) > d * 0.34) {
            setSafe(g, x, y, z, (y % 3 === 0) ? P.wickerDark : P.wicker, 'thatch');
          }
        }
      }
      prevY = archY;
    }
  }
  // Longitudinal top ridge battens
  g.box(x0, yBase + h + 1, Math.round(midZ - 1), x1, yBase + h + 1, Math.round(midZ + 1), P.rope, 'thatch');
  if (withLobster) {
    // Bright coral lobster peeking through front opening!
    drawBeam(g, [x0 + 3, yBase + 2, z1 - 3], [x0 + 3, yBase + 3, z1 + 1], 1.2, 0.9, P.crabRed, 'scale');
    drawBeam(g, [x0 + 2, yBase + 2, z1 + 1], [x0 + 1, yBase + 2, z1 + 3], 0.6, 0.6, P.crabDark, 'scale');
    drawBeam(g, [x0 + 4, yBase + 2, z1 + 1], [x0 + 5, yBase + 2, z1 + 3], 0.6, 0.6, P.crabDark, 'scale');
  }
}

function drawBrassWeighScale(g, cx, beamY, cz, P) {
  // Top iron hook mounted cleanly to awning beam above
  g.box(cx - 1, beamY, cz - 1, cx + 1, beamY + 4, cz + 1, P.iron, 'iron');
  drawSolidChain(g, [cx, beamY, cz], [cx, beamY - 14, cz], P.brassDark, 'brass');
  const pivotY = beamY - 15;
  // Horizontal brass balance beam & central fulcrum needle
  g.box(cx - 12, pivotY, cz - 1, cx + 12, pivotY + 1, cz + 1, P.brassBright, 'brass');
  g.box(cx - 1, pivotY + 2, cz - 1, cx + 1, pivotY + 5, cz + 1, P.brass, 'brass');
  g.box(cx - 13, pivotY - 1, cz - 1, cx - 12, pivotY + 2, cz + 1, P.brassDark, 'brass');
  g.box(cx + 12, pivotY - 1, cz - 1, cx + 13, pivotY + 2, cz + 1, P.brassDark, 'brass');
  // Two suspended brass pans with 6-connected dual-thickness chains (survive LOD1!)
  for (const side of [-1, 1]) {
    const panX = cx + side * 12;
    const panY = pivotY - 18;
    // Slight realistic tilt: left pan slightly lower holding a catch fish
    const dy = side < 0 ? -2 : 2;
    const py = panY + dy;
    drawSolidChain(g, [panX, pivotY, cz], [panX - 3, py + 1, cz], P.brass, 'brass');
    drawSolidChain(g, [panX, pivotY, cz], [panX + 3, py + 1, cz], P.brass, 'brass');
    drawCap(g, panX, py, cz, 4.8, P.brassDark, 'brass');
    drawCap(g, panX, py + 1, cz, 4.8, P.brassBright, 'brass');
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const dd = Math.hypot(dx, dz);
        if (dd >= 3.9 && dd <= 4.8) {
          setSafe(g, panX + dx, py + 2, cz + dz, P.brass, 'brass');
        }
      }
    }
    if (side < 0) {
      // Small silver fish resting on left scale pan
      drawBeam(g, [panX - 3, py + 2, cz], [panX + 3, py + 2, cz], 0.9, 0.7, P.fishSilver, 'scale');
      setSafe(g, panX + 4, py + 2, cz - 1, P.fishFin, 'scale');
      setSafe(g, panX + 4, py + 2, cz + 1, P.fishFin, 'scale');
    } else {
      // Two dark forged-iron calibration weights on right scale pan
      g.box(panX - 2, py + 2, cz - 1, panX, py + 4, cz + 1, P.iron, 'iron');
      g.box(panX + 1, py + 2, cz, panX + 2, py + 3, cz + 1, P.iron, 'iron');
    }
  }
}

function drawHarborLantern(g, cx, yTop, cz, P) {
  const yBot = yTop - 11;
  // Heavy weather-hooded brass cap & suspension ring
  drawCap(g, cx, yTop + 3, cz, 1.8, P.iron, 'iron');
  drawCap(g, cx, yTop + 2, cz, 3.0, P.brassDark, 'brass');
  drawCap(g, cx, yTop + 1, cz, 4.0, P.brass, 'brass');
  drawCap(g, cx, yTop, cz, 4.4, P.brassBright, 'brass');
  // Bottom pan & finial
  drawCap(g, cx, yBot, cz, 3.8, P.brassDark, 'brass');
  drawCap(g, cx, yBot - 1, cz, 2.2, P.iron, 'iron');
  setSafe(g, cx, yBot - 2, cz, P.brassBright, 'brass');
  // 4 forged iron guard bars leaving wide clear openings for glowing lantern core
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    for (let y = yBot; y <= yTop; y += 1) {
      setSafe(g, cx + ox, y, cz + oz, P.iron, 'iron');
    }
  }
  // Vivid exposed warm beacon core seated on yBot + 1 .. yTop - 1
  for (let y = yBot + 1; y <= yTop - 1; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= 1.9) {
          const isCore = y >= yBot + 3 && y <= yTop - 3 && Math.hypot(dx, dz) < 1.1;
          setSafe(g, cx + dx, y, cz + dz, isCore ? P.warmCore : P.warmGlow, 'emissive_rune');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });
  const P = makePalettes();

  // 1. Salt-weathered maritime quay granite pad (y = 0..2 solid for LOD1 grounding!)
  const px0 = 6;
  const px1 = 153;
  const pz0 = 6;
  const pz1 = 97;
  const cr = 4;
  for (let z = pz0; z <= pz1; z += 1) {
    for (let x = px0; x <= px1; x += 1) {
      const ix = Math.max(px0 + cr, Math.min(px1 - cr, x));
      const iz = Math.max(pz0 + cr, Math.min(pz1 - cr, z));
      if (Math.hypot(x - ix, z - iz) > cr + 0.25) continue;
      const edge = Math.min(x - px0, px1 - x, z - pz0, pz1 - z);
      const isCurb = edge < 4;
      const isSalt = !isCurb && hash2(x >> 2, z >> 2, 107) > 0.72;
      for (let y = 0; y <= 2; y += 1) {
        g.set(x, y, z, isCurb ? P.quayCurb : (isSalt && y === 2 ? P.saltCrust : P.quayXZ), isCurb ? 'stone' : 'ashlar');
      }
    }
  }
  // Raised weathered timber duckboard walkway planks behind the counter
  for (let z = 20; z <= 45; z += 4) {
    g.box(24, 3, z, 114, 3, z + 2, P.driftXZ, 'timber');
  }

  // 2. Iron-banded driftwood harbor posts seated on heavy granite blocks
  const postLX = 16;
  const postRX = 143;
  const postBZ = 14;
  const postFZ = 80;
  const rearTop = 109;
  const frontTop = 91;

  for (const [px, pz, topY] of [
    [postLX, postBZ, rearTop],
    [postRX, postBZ, rearTop],
    [postLX, postFZ, frontTop],
    [postRX, postFZ, frontTop],
  ]) {
    g.box(px - 4, 3, pz - 4, px + 4, 8, pz + 4, P.quayCurb, 'stone');
    g.box(px - 2, 9, pz - 2, px + 2, topY, pz + 2, P.driftXY, 'timber');
    // Forged iron harbor piling straps
    for (const bandY of [18, 52, topY - 4]) {
      g.box(px - 3, bandY, pz - 3, px + 3, bandY + 1, pz + 3, P.iron, 'iron');
    }
  }
  // Brass cap cleats crowning rear posts (y = 110..115)
  for (const px of [postLX, postRX]) {
    g.box(px - 2, rearTop + 1, postBZ - 2, px + 2, rearTop + 3, postBZ + 2, P.brass, 'brass');
    g.box(px - 1, rearTop + 4, postBZ - 1, px + 1, rearTop + 6, postBZ + 1, P.brassBright, 'brass');
  }

  // 3. Rear weathered wainscoting plank wall & hanging dried fish rack
  g.box(postLX + 3, 3, postBZ - 1, postRX - 3, 36, postBZ + 2, P.tarOak, 'timber');
  g.box(postLX + 3, 37, postBZ - 1, postRX - 3, 40, postBZ + 3, P.driftXZ, 'timber');
  // Rear upper rope-bound crossbar for hanging dried codfish
  g.box(postLX + 2, 74, postBZ + 1, postRX - 2, 76, postBZ + 3, P.tarOak, 'timber');
  for (const [fx, fLen] of [[42, 16], [56, 14], [70, 17], [84, 15], [98, 16]]) {
    drawSolidChain(g, [fx, 74, postBZ + 2], [fx, 68, postBZ + 2], P.rope, 'thatch');
    // Split salted dried cod hanging head-up (pale butterflied belly with dark slate skin edges + forked tail!)
    for (let dy = 0; dy <= fLen; dy += 1) {
      const t = dy / fLen;
      const hw = t < 0.72 ? Math.max(1, Math.round(Math.sin(t / 0.72 * Math.PI) * 2.7)) : (t < 0.86 ? 1 : 2);
      for (let ox = -hw; ox <= hw; ox += 1) {
        const isTailGap = t >= 0.90 && ox === 0;
        if (isTailGap) continue;
        const isEdge = Math.abs(ox) === hw || dy === 0;
        const col = t > 0.80 ? P.fishFin : (isEdge ? P.fishBackBlue : P.driedFish);
        setSafe(g, fx + ox, 68 - dy, postBZ + 2, P.fishBackBlue, 'scale');
        setSafe(g, fx + ox, 68 - dy, postBZ + 3, col, 'scale');
      }
    }
  }
  // Small coiled harbor mooring rope hanging on left rear post (6-connected!)
  const ropePts = [];
  for (let i = 0; i <= 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    ropePts.push([postLX + 3, 56 + Math.sin(a) * 5, postBZ + 5 + Math.cos(a) * 4]);
  }
  for (let i = 0; i < ropePts.length - 1; i += 1) {
    drawBeam(g, ropePts[i], ropePts[i + 1], 0.85, 0.85, P.rope, 'thatch');
  }
  g.box(postLX + 1, 60, postBZ + 2, postLX + 4, 62, postBZ + 6, P.iron, 'iron');

  // 4. Anti-Poke-Through Awning Frame (beams & rafters strictly beneath canopy!)
  const awningZ0 = postBZ - 4;
  const awningZ1 = postFZ + 12;
  const awningY = (z) => {
    const t = Math.max(0, Math.min(1, (z - awningZ0) / (awningZ1 - awningZ0)));
    return Math.round(112 - t * 22);
  };
  g.box(postLX - 2, awningY(postBZ) - 5, postBZ - 2, postRX + 2, awningY(postBZ) - 2, postBZ + 2, P.tarOak, 'timber');
  g.box(postLX - 2, awningY(postFZ) - 6, postFZ - 2, postRX + 2, awningY(postFZ) - 2, postFZ + 2, P.tarOak, 'timber');
  for (const rx of [postLX, 48, 80, 112, postRX]) {
    for (let z = awningZ0 + 2; z <= awningZ1 - 2; z += 1) {
      const ry = awningY(z) - 2;
      g.box(rx - 1, ry - 2, z, rx + 1, ry, z, P.driftXY, 'timber');
    }
  }
  for (const px of [postLX, postRX]) {
    drawBeam(g, [px, 72, postFZ], [px + (px < CX ? 14 : -14), 85, postFZ], 1.3, 1.3, P.tarOak, 'timber');
    drawBeam(g, [px, 72, postBZ], [px, 92, postBZ + 15], 1.2, 1.2, P.tarOak, 'timber');
    drawBeam(g, [px, 72, postFZ], [px, 85, postFZ - 14], 1.2, 1.2, P.tarOak, 'timber');
  }

  // 5. Navy-and-Cream Striped Maritime Canvas Canopy with scalloped valance
  const awningX0 = postLX - 7;
  const awningX1 = postRX + 7;
  for (let z = awningZ0; z <= awningZ1; z += 1) {
    const baseY = awningY(z);
    for (let x = awningX0; x <= awningX1; x += 1) {
      const bayPos = ((x - postLX) % 32 + 32) % 32;
      const inBay = x >= postLX && x <= postRX;
      const sag = inBay ? Math.round(Math.sin((bayPos / 32) * Math.PI) * 1.4) : 0;
      const y = baseY - sag;
      const stripePos = ((x - awningX0) % 16 + 16) % 16;
      const isNavy = stripePos < 8;
      const col = isNavy ? (stripePos === 3 || stripePos === 4 ? P.navyDark : P.navy) : (stripePos === 12 ? P.creamShade : P.cream);
      const mat = isNavy ? 'silk' : 'fabric';
      setSafe(g, x, y, z, col, mat);
      setSafe(g, x, y + 1, z, col, mat);
    }
  }
  // Front scalloped valance with crimson seam hem
  for (let x = awningX0; x <= awningX1; x += 1) {
    const topY = awningY(awningZ1);
    const wave = Math.abs(((x - awningX0) % 16) - 8) / 8;
    const drop = Math.round(5 + (1 - wave) * 4);
    const stripePos = ((x - awningX0) % 16 + 16) % 16;
    const col = stripePos < 8 ? P.navy : P.cream;
    for (let y = topY; y >= topY - drop; y -= 1) {
      setSafe(g, x, y, awningZ1, y === topY - drop ? P.redTrim : col, 'fabric');
    }
    if (stripePos === 8) {
      setSafe(g, x, topY - drop - 1, awningZ1, P.rope, 'thatch');
      setSafe(g, x, topY - drop - 2, awningZ1, P.brassBright, 'brass');
    }
  }
  // Side valances
  for (const sx of [awningX0, awningX1]) {
    for (let z = awningZ0; z <= awningZ1; z += 1) {
      const topY = awningY(z);
      const drop = 4 + Math.round(Math.abs(Math.sin((z - awningZ0) * 0.25)) * 2);
      for (let y = topY; y >= topY - drop; y -= 1) {
        setSafe(g, sx, y, z, y === topY - drop ? P.redTrim : P.navyDark, 'fabric');
      }
    }
  }

  // 6. Slanted Ice-Bed Fish Display Tray (x = 24..110, z = 48..76, sloping forward!)
  const tX0 = 24;
  const tX1 = 110;
  const tZ0 = 48;
  const tZ1 = 76;
  // Solid timber stall legs & lower bracing frame
  for (const lx of [tX0 + 2, 66, tX1 - 2]) {
    g.box(lx - 2, 3, tZ0 + 1, lx + 2, 24, tZ0 + 4, P.tarOak, 'timber');
    g.box(lx - 2, 3, tZ1 - 4, lx + 2, 20, tZ1 - 1, P.tarOak, 'timber');
    g.box(lx - 1, 9, tZ0 + 4, lx + 1, 11, tZ1 - 4, P.driftXY, 'timber');
  }
  g.box(tX0 + 2, 9, tZ0 + 2, tX1 - 2, 11, tZ0 + 4, P.driftXY, 'timber');
  // Slanted oak front apron board with brass placard trim
  g.box(tX0 + 1, 12, tZ1 - 2, tX1 - 1, 27, tZ1 - 1, P.driftXY, 'timber');
  g.box(tX0 + 1, 12, tZ0 + 1, tX1 - 1, 35, tZ0 + 2, P.driftXY, 'timber');
  g.box(tX0, 21, tZ0, tX1, 24, tZ1, P.tarOak, 'timber');
  // Sloped outer frame walls & iron corner brackets
  for (let z = tZ0; z <= tZ1; z += 1) {
    const t = (z - tZ0) / (tZ1 - tZ0);
    const lipY = Math.round(37 - t * 9); // rear 37 -> front 28
    g.box(tX0, lipY - 5, z, tX0 + 2, lipY, z, P.tarOak, 'timber');
    g.box(tX1 - 2, lipY - 5, z, tX1, lipY, z, P.tarOak, 'timber');
    // Solid tray bed underneath ice
    g.box(tX0 + 2, lipY - 6, z, tX1 - 2, lipY - 4, z, P.driftXZ, 'timber');
    // Sculpted faceted crushed crystalline ice bed filling the tray!
    for (let x = tX0 + 3; x <= tX1 - 3; x += 1) {
      const mound = Math.round(hash2(x >> 1, z >> 1, 313) * 2.1);
      g.set(x, lipY - 3, z, P.iceDeep, 'ice');
      g.set(x, lipY - 2, z, P.iceTop, 'ice');
      if (mound >= 1 && x > tX0 + 4 && x < tX1 - 4 && z > tZ0 + 2 && z < tZ1 - 2) {
        g.set(x, lipY - 1, z, P.iceTop, 'ice');
      }
      if (mound >= 2 && z < tZ1 - 4 && z > tZ0 + 4) {
        g.set(x, lipY, z, P.iceTop, 'ice');
      }
    }
  }
  // Iron corner straps & small dry brass drain spout on left rim
  g.box(tX0 - 1, 23, tZ1 - 2, tX0 + 3, 29, tZ1 + 1, P.iron, 'iron');
  g.box(tX1 - 3, 23, tZ1 - 2, tX1 + 1, 29, tZ1 + 1, P.iron, 'iron');
  g.box(tX0 - 3, 25, tZ1 - 6, tX0, 26, tZ1 - 4, P.brass, 'brass');

  // Helper to return surface Y right on top of the tilted ice bed
  const iceSurfaceY = (z) => {
    const t = (z - tZ0) / (tZ1 - tZ0);
    return Math.round(37 - t * 9) - 1;
  };

  // 7. Seven Sculpted Silver-Blue Sea Fish + Scarlet Crab Nestled on Ice Bed!
  drawFishOnIce(g, 38, iceSurfaceY(60), 60, 17, 0.35, P, 'blue');
  drawFishOnIce(g, 52, iceSurfaceY(63), 63, 18, 0.18, P, 'teal');
  drawFishOnIce(g, 67, iceSurfaceY(57), 57, 21, -0.14, P, 'salmon');
  drawFishOnIce(g, 79, iceSurfaceY(65), 65, 16, 0.28, P, 'blue');
  drawFishOnIce(g, 92, iceSurfaceY(59), 59, 17, -0.32, P, 'teal');
  drawFishOnIce(g, 43, iceSurfaceY(70), 70, 14, 0.08, P, 'teal');
  drawFishOnIce(g, 98, iceSurfaceY(68), 68, 15, 0.12, P, 'blue');
  drawCrabOnIce(g, 64, iceSurfaceY(71), 71, P);

  // 8. Endgrain Oak Chopping Block with Steel Cleaver & Coin Bowl (right of ice tray)
  const blkX = 126;
  const blkZ = 60;
  for (let y = 3; y <= 28; y += 1) {
    const r = y < 6 || y > 25 ? 8.0 : 7.4;
    const isHoop = y === 12 || y === 22;
    drawCap(g, blkX, y, blkZ, r, isHoop ? P.iron : P.tarOak, isHoop ? 'iron' : 'timber');
  }
  drawCap(g, blkX, 29, blkZ, 7.9, P.endgrain, 'endgrain');
  // Forged steel fish cleaver lodged cleanly into chopping block
  g.box(blkX - 2, 30, blkZ - 4, blkX - 1, 35, blkZ + 2, P.steel, 'forged_metal');
  g.box(blkX - 2, 35, blkZ - 4, blkX - 1, 36, blkZ + 2, P.iron, 'iron');
  drawBeam(g, [blkX - 1, 34, blkZ + 2], [blkX - 1, 37, blkZ + 7], 0.85, 0.85, P.tarOak, 'timber');
  // Small glazed coin dish resting beside cleaver
  drawCap(g, blkX + 4, 30, blkZ + 3, 2.2, P.glazeBlue, 'glaze');
  drawCap(g, blkX + 4, 31, blkZ + 3, 1.5, P.brassBright, 'brass');

  // 9. Hanging Brass Balance Weigh-Scale (centered clearly inside front-right open bay!)
  const scX = 112;
  const scZ = 75;
  const scBeamY = awningY(postFZ) - 6;
  g.box(scX - 2, scBeamY, postFZ - 1, scX + 2, awningY(postFZ) - 2, scZ + 1, P.iron, 'iron');
  drawBrassWeighScale(g, scX, scBeamY, scZ, P);

  // 10. Stacked Wicker Lobster Creels (right rear & left flank!)
  drawLobsterCreel(g, 118, 3, 24, 22, 11, 16, P, true);
  drawLobsterCreel(g, 120, 14, 25, 19, 10, 14, P, false);
  drawLobsterCreel(g, 10, 3, 26, 18, 10, 15, P, true);
  // Tarred salted-herring barrel on left front beside quay post
  const bX = 16;
  const bZ = 62;
  for (let y = 3; y <= 29; y += 1) {
    const t = (y - 3) / 26;
    const r = 6.2 + Math.sin(t * Math.PI) * 1.1;
    const isHoop = y === 7 || y === 15 || y === 24;
    drawCap(g, bX, y, bZ, r, isHoop ? P.iron : P.driftXY, isHoop ? 'iron' : 'timber');
  }
  drawCap(g, bX, 29, bZ, 6.2, P.endgrain, 'endgrain');
  // Closed glazed blue brine crock seated on top of barrel lid
  drawCap(g, bX, 30, bZ, 3.3, P.glazeBlue, 'glaze');
  for (let y = 31; y <= 38; y += 1) {
    drawCap(g, bX, y, bZ, y < 36 ? 3.8 : 2.8, y === 38 ? P.glazeCream : P.glazeBlue, 'glaze');
  }
  drawCap(g, bX, 39, bZ, 2.0, P.tarOak, 'timber');

  // 11. Warm Brass Harbor Lantern hanging from front-left eave beam
  const lx = 26;
  drawSolidChain(g, [lx, awningY(postFZ) - 2, postFZ], [lx, 73, postFZ], P.iron, 'iron');
  drawHarborLantern(g, lx, 70, postFZ, P);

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
