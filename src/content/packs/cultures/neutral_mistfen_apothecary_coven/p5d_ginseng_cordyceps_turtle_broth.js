/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p5d_ginseng_cordyceps_turtle_broth.js
 * Session 5 Phase 5 (Wave P5F04 / Seat neon04) standalone dish_tableware module:
 * `c3_mf_dish_ginseng_cordyceps_turtle_broth` (`pack_c3_culture_mistfen_apothecary_coven`).
 *
 * Black-Pottery Hundred-Herb Poria Simmered Softshell-Turtle Broth
 * (黑陶药罐百草茯苓清炖甲鱼汤):
 * - Slatted bamboo serving tray strictly grounded at y = 0 (`matte_voxel`),
 *   carrying a coarse dark zisha/black-clay double-eared apothecary stew pot
 *   with a leaning tilted clay lid resting beside it.
 * - Brimming with clear golden-amber tonic broth (`translucent_crystal`),
 *   braised softshell-turtle rim pieces, crimson jujubes, and goji berries
 *   (`glazed_ceramic`), mountain ginseng rootlets, cordyceps stalks, and white
 *   poria cubes (`matte_voxel`) imbued with subtle pale-gold apothecary elixir
 *   shimmer (`emissive_rune`).
 * - Accompanied by a curved celadon porcelain soup spoon on a matching rest
 *   (`glazed_ceramic`) and slender wisps of rising herbal steam (`translucent_crystal`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

export const ASSET_ID = 'c3_mf_dish_ginseng_cordyceps_turtle_broth';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_mistfen_apothecary_coven';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 30;
const GRID_D = 42;
const TRAY_CX = 29;
const TRAY_CZ = 21;
const POT_CX = 21;
const POT_CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黑陶药罐百草茯苓清炖甲鱼汤',
  nameEn: 'Black-Pottery Hundred-Herb Poria Simmered Softshell-Turtle Broth',
  category: 'small_prop',
  subCategory: 'apothecary_tonic_stew',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 2, style: 'apothecary_clay_stew_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'broth',
      'stew',
      'apothecary',
      'ginseng',
      'cordyceps',
      'turtle',
      'poria',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.18, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.18, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              let score = dy === 0 ? (2 - oy) : (oy + 1);
              if (matKey === 'emissive_rune') score += 8;
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Stamps the slatted bamboo serving tray strictly grounded at gy = 0..2
 * with bound dark-bamboo perimeter rails (`matte_voxel`).
 */
function buildBambooTray(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const hx = y === 0 ? 25.8 : 26.8;
    const hz = y === 0 ? 17.2 : 18.2;
    for (let z = 1; z <= GRID_D - 2; z += 1) {
      for (let x = 1; x <= GRID_W - 2; x += 1) {
        const d = roundedRectSDF(x, z, TRAY_CX, TRAY_CZ, hx, hz, 3.6);
        if (d > 0) continue;

        const isRim = d >= -1.8;
        if (y === 2 && !isRim) continue;

        const isSlatGroove = y === 1 && !isRim && (z % 4 === 0);
        const isNodeJoint = y === 1 && !isRim && ((x + (z >> 2) * 7) % 13 === 0);
        let col = pal.bambooMid(x, y, z);
        if (y === 0 || isRim) col = pal.bambooRim(x, y, z);
        else if (isSlatGroove) col = pal.bambooDark(x, y, z);
        else if (isNodeJoint) col = pal.bambooLight(x, y, z);
        else if (hash3D(x, y, z, 19) > 0.72) col = pal.bambooLight(x, y, z);

        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the coarse dark-clay / zisha double-eared apothecary stew pot
 * (`gy = 2..17`) and the tilted clay lid leaning against its right flank.
 */
function buildClayStewPotAndLid(g, pal) {
  // 1. Solid thick stew pot base (gy = 2..5)
  const baseRadii = [
    [2, 9.8],
    [3, 11.4],
    [4, 12.6],
    [5, 13.3],
  ];
  for (const [y, rOut] of baseRadii) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        const col = r >= rOut - 1.3 ? pal.clayDark(x, y, z) : pal.clayMid(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 2. Curved hollow clay walls (gy = 6..17) with stepped lid seat & subtle rune flecks
  const wallProfile = [
    [6, 13.7, 10.6],
    [7, 13.9, 10.9],
    [8, 14.0, 11.0],
    [9, 13.9, 11.0],
    [10, 13.7, 10.8],
    [11, 13.4, 10.6],
    [12, 13.1, 10.5],
    [13, 12.8, 10.4],
    [14, 12.6, 10.3],
    [15, 12.6, 10.4],
    [16, 12.9, 10.7],
    [17, 12.4, 10.6],
  ];

  for (const [y, rOut, rIn] of wallProfile) {
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < rIn || r > rOut) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;

        const ang = Math.atan2(dz, dx);
        const isRuneMark = y === 12 && r >= rOut - 1.0 && Math.abs(Math.sin(ang * 4)) < 0.14;
        if (isRuneMark) {
          g.set(x, y, z, pal.elixirGlow(x, y, z), 'emissive_rune');
          continue;
        }

        const isRim = y >= 16;
        const isInner = r <= rIn + 1.0;
        const n = hash3D(x, y, z, 37);
        let col = pal.clayMid(x, y, z);
        if (isInner) col = pal.clayDark(x, y, z);
        else if (isRim) col = pal.clayLip(x, y, z);
        else if (n > 0.72) col = pal.claySpeck(x, y, z);
        g.set(x, y, z, col, 'matte_voxel');
      }
    }
  }

  // 3. Twin arched rustic clay loop-ear handles on -Z and +Z sides (gy = 11..15)
  for (const side of [-1, 1]) {
    const baseZ = POT_CZ + side * 13;
    for (let y = 11; y <= 15; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let k = 0; k <= 3; k += 1) {
          const isHole = y >= 12 && y <= 13 && Math.abs(dx) <= 1 && k >= 1 && k <= 2;
          if (isHole) continue;
          const x = POT_CX + dx;
          const z = baseZ + side * k;
          if (z < 2 || z >= GRID_D - 2) continue;
          const col = k >= 2 || y === 15 ? pal.clayLip(x, y, z) : pal.clayDark(x, y, z);
          g.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 4. Tilted leaning clay lid resting on the right-back of the bamboo tray (gy = 2..15)
  const lidCenterX = 41.5;
  const lidCenterY = 7.5;
  const lidCenterZ = 14.5;
  const tilt = 0.68; // leaned toward the pot (-X)
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  for (let u = -9; u <= 9; u += 1) {
    for (let v = -9; v <= 9; v += 1) {
      const r = Math.hypot(u, v);
      if (r > 9.4) continue;
      // Gently domed clay lid profile + central lotus-bud knob
      const dome = r <= 2.0 ? 3.2 : Math.max(0, (1 - (r / 9.4) * (r / 9.4)) * 2.2);
      for (let th = 0; th <= Math.ceil(dome); th += 1) {
        const localY = th;
        const wx = Math.round(lidCenterX + u * cosT + localY * sinT);
        const wy = Math.round(lidCenterY - u * sinT + localY * cosT);
        const wz = Math.round(lidCenterZ + v);
        if (wx < 2 || wx >= GRID_W - 2 || wy < 2 || wy >= GRID_H - 2 || wz < 2 || wz >= GRID_D - 2) continue;
        const isKnob = r <= 2.0 && th >= 2;
        const isEdge = r >= 8.2;
        const col = isKnob ? pal.clayLip(wx, wy, wz)
          : (isEdge ? pal.clayDark(wx, wy, wz) : pal.clayMid(wx, wy, wz));
        g.set(wx, wy, wz, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Stamps the simmering golden-amber tonic turtle broth (`translucent_crystal`),
 * braised softshell-turtle rim pieces, ginseng rootlets, cordyceps stalks,
 * white poria cubes, red jujubes, goji berries, and subtle pale-gold elixir glow.
 */
function buildBrothAndHerbs(g, pal) {
  // 1. Clear golden-amber tonic broth (gy = 11..13)
  for (let y = 11; y <= 13; y += 1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 10.4) continue;
        const x = POT_CX + dx;
        const z = POT_CZ + dz;
        if (y === 13) {
          const ripple = Math.sin(r * 0.85 + Math.atan2(dz, dx) * 3);
          const col = ripple > 0.45 ? pal.brothBright(x, y, z) : pal.brothAmber(x, y, z);
          g.set(x, y, z, col, 'translucent_crystal');
        } else {
          g.set(x, y, z, pal.brothDeep(x, y, z), 'translucent_crystal');
        }
      }
    }
  }

  // 2. Braised softshell-turtle skirt/rim pieces (`龟甲裙边`, glazed_ceramic, gy = 13..15)
  const turtlePieces = [
    { cx: POT_CX - 4, cz: POT_CZ - 3, rx: 3.6, rz: 2.4 },
    { cx: POT_CX + 3, cz: POT_CZ + 4, rx: 3.4, rz: 2.3 },
    { cx: POT_CX - 3, cz: POT_CZ + 4, rx: 2.8, rz: 2.0 },
  ];
  for (let i = 0; i < turtlePieces.length; i += 1) {
    const tp = turtlePieces[i];
    for (let dy = 0; dy <= 2; dy += 1) {
      const shrink = dy === 2 ? 0.72 : 1.0;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const ell = Math.hypot(dx / (tp.rx * shrink), dz / (tp.rz * shrink));
          if (ell > 1.0) continue;
          const x = Math.round(tp.cx + dx);
          const y = 13 + dy;
          const z = Math.round(tp.cz + dz);
          const isRimGel = ell >= 0.72;
          const col = isRimGel ? pal.turtleRim(x, y, z)
            : (dy === 2 ? pal.turtleMeatLight(x, y, z) : pal.turtleMeatDark(x, y, z));
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 3. Mountain ginseng root body & branching rootlets (`人参须`) with subtle elixir glow
  const ginsengBody = [
    [POT_CX - 1, 14, POT_CZ - 5],
    [POT_CX + 1, 15, POT_CZ - 2],
    [POT_CX + 2, 15, POT_CZ + 1],
    [POT_CX + 5, 14, POT_CZ + 2],
  ];
  strand(g, ginsengBody, (x, y, z) => pal.ginsengCream(x, y, z), 0, 'matte_voxel');
  strand(
    g,
    ginsengBody.map(([px, py, pz]) => [px, py, pz - 1]),
    (x, y, z) => pal.ginsengWarm(x, y, z),
    0,
    'matte_voxel',
  );
  // Fine branching ginseng rootlets + pale-gold apothecary elixir shimmer tips (`emissive_rune`)
  const rootlets = [
    [[POT_CX + 5, 14, POT_CZ + 2], [POT_CX + 8, 15, POT_CZ + 1]],
    [[POT_CX + 2, 15, POT_CZ + 1], [POT_CX + 4, 16, POT_CZ - 1]],
    [[POT_CX - 1, 14, POT_CZ - 5], [POT_CX - 4, 15, POT_CZ - 6]],
  ];
  for (let r = 0; r < rootlets.length; r += 1) {
    const [p0, p1] = rootlets[r];
    strand(g, [p0, p1], (x, y, z) => pal.ginsengCream(x, y, z), 0, 'matte_voxel');
    g.set(p1[0], p1[1], p1[2], pal.elixirGlow(p1[0], p1[1], p1[2]), 'emissive_rune');
  }

  // 4. Golden-ochre cordyceps stalks (`冬虫夏草`) with subtle elixir shimmer tips
  const cordyceps = [
    [[POT_CX - 6, 14, POT_CZ + 1], [POT_CX - 3, 16, POT_CZ], [POT_CX, 16, POT_CZ - 1]],
    [[POT_CX + 1, 14, POT_CZ - 7], [POT_CX + 4, 15, POT_CZ - 5], [POT_CX + 6, 16, POT_CZ - 3]],
  ];
  for (let c = 0; c < cordyceps.length; c += 1) {
    const pts = cordyceps[c];
    strand(g, pts, (x, y, z) => pal.cordycepsGold(x, y, z), 0, 'matte_voxel');
    const tip = pts[pts.length - 1];
    g.set(tip[0], tip[1], tip[2], pal.elixirBright(tip[0], tip[1], tip[2]), 'emissive_rune');
  }

  // 5. White poria medicinal cubes (`白茯苓块`, matte_voxel)
  const porias = [
    [POT_CX + 5, 14, POT_CZ - 1],
    [POT_CX - 6, 14, POT_CZ - 3],
  ];
  for (const [px, py, pz] of porias) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          g.set(px + dx, py + dy, pz + dz, pal.poriaWhite(px + dx, py + dy, pz + dz), 'matte_voxel');
        }
      }
    }
  }

  // 6. Plump crimson red jujubes (`红枣`) & bright goji berries (`枸杞`, glazed_ceramic)
  const jujubes = [
    [POT_CX - 1, 14, POT_CZ + 6],
    [POT_CX + 6, 14, POT_CZ + 4],
    [POT_CX - 7, 14, POT_CZ + 3],
  ];
  for (const [jx, jy, jz] of jujubes) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 2; dx += 1) {
          if (Math.hypot((dx - 0.5) / 1.6, dz / 1.2) > 1.0) continue;
          const col = dy === 1 ? pal.jujubeBright(jx + dx, jy + dy, jz + dz) : pal.jujubeDeep(jx + dx, jy + dy, jz + dz);
          g.set(jx + dx, jy + dy, jz + dz, col, 'glazed_ceramic');
        }
      }
    }
  }

  const gojis = [
    [POT_CX + 3, 14, POT_CZ - 4],
    [POT_CX - 2, 14, POT_CZ + 2],
    [POT_CX + 7, 14, POT_CZ - 1],
    [POT_CX - 5, 14, POT_CZ - 5],
    [POT_CX + 1, 14, POT_CZ + 8],
  ];
  for (const [gx, gy, gz] of gojis) {
    g.set(gx, gy, gz, pal.gojiRed(gx, gy, gz), 'glazed_ceramic');
    g.set(gx + 1, gy, gz, pal.gojiRed(gx + 1, gy, gz), 'glazed_ceramic');
  }

  // 7. Delicate rising herbal steam wisps (`translucent_crystal`, gy = 18..27)
  const plumes = [
    { x0: POT_CX - 4, z0: POT_CZ - 2, y0: 18, y1: 26, phase: 0.4 },
    { x0: POT_CX + 2, z0: POT_CZ + 1, y0: 18, y1: 27, phase: 2.1 },
    { x0: POT_CX - 1, z0: POT_CZ + 4, y0: 18, y1: 25, phase: 3.9 },
  ];
  for (let p = 0; p < plumes.length; p += 1) {
    const pl = plumes[p];
    const pts = [];
    for (let y = pl.y0; y <= pl.y1; y += 2) {
      const t = (y - pl.y0) / Math.max(1, pl.y1 - pl.y0);
      const sx = Math.round(pl.x0 + Math.sin(t * Math.PI * 1.8 + pl.phase) * 1.6);
      const sz = Math.round(pl.z0 + Math.cos(t * Math.PI * 1.5 + pl.phase) * 1.3);
      pts.push([sx, y, sz]);
    }
    strand(g, pts, (x, y, z) => pal.steamWisp(x, y, z), 0, 'translucent_crystal');
  }
}

/**
 * Stamps the curved celadon porcelain Chinese soup spoon resting on a small
 * celadon spoon-rest on the front-right of the bamboo tray (`glazed_ceramic`).
 */
function buildCeladonSoupSpoon(g, pal) {
  const sx = 43;
  const sz = 29;

  // Small celadon oval spoon-rest grounded on the tray floor (gy = 2)
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.hypot(dx / 3.8, dz / 2.2) > 1.0) continue;
      g.set(sx + dx, 2, sz + dz, pal.celadonDeep(sx + dx, 2, sz + dz), 'glazed_ceramic');
    }
  }

  // Deep oval celadon soup spoon bowl (x = 37..43, z = 27..31, gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const ell = Math.hypot(dx / 3.2, dz / 2.2);
        if (ell > 1.0) continue;
        if (y >= 4 && ell < 0.62) continue;
        const x = 40 + dx;
        const z = sz + dz;
        const col = y === 5 ? pal.celadonLight(x, y, z) : pal.celadonMid(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Curved upswept celadon spoon handle extending toward +X (x = 43..51, gy = 4..7)
  const handlePts = [
    [43, 4, sz],
    [46, 5, sz],
    [49, 6, sz],
    [51, 7, sz],
  ];
  strand(g, handlePts, (x, y, z) => pal.celadonLight(x, y, z), 0, 'glazed_ceramic');
  strand(
    g,
    handlePts.map(([px, py, pz]) => [px, py, pz + 1]),
    (x, y, z) => pal.celadonMid(x, y, z),
    0,
    'glazed_ceramic',
  );
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    bambooDark: paint('timber', 0x7d5d32),
    bambooMid: paint('timber', 0xb89254),
    bambooLight: paint('timber', 0xd6b478),
    bambooRim: paint('timber', 0x5c3e1e),

    clayDark: paint('ashlar', 0x261d1c),
    clayMid: paint('ashlar', 0x3d2c2a),
    clayLip: paint('ashlar', 0x59403b),
    claySpeck: paint('ashlar', 0x4f3a36),

    brothDeep: paint('glaze', 0x995811),
    brothAmber: paint('glaze', 0xcf841d),
    brothBright: paint('glaze', 0xedb442),

    turtleMeatDark: paint('glaze', 0x4f3524),
    turtleMeatLight: paint('glaze', 0x7a563b),
    turtleRim: paint('glaze', 0x8f7a53),

    ginsengCream: paint('plaster', 0xebe0c7),
    ginsengWarm: paint('plaster', 0xd1bd94),
    cordycepsGold: paint('plaster', 0xc97b24),
    poriaWhite: paint('plaster', 0xf2ece1),

    jujubeDeep: paint('glaze', 0x6e1419),
    jujubeBright: paint('glaze', 0xa62128),
    gojiRed: paint('glaze', 0xe03124),

    celadonDeep: paint('glaze', 0x4a7d6d),
    celadonMid: paint('glaze', 0x76ad99),
    celadonLight: paint('glaze', 0xa6d4c2),

    elixirGlow: paint('glaze', 0xffd56b),
    elixirBright: paint('glaze', 0xfff0a8),

    steamWisp: paint('silk', 0xeaf2f7),
  };

  // 1. Slatted bamboo serving tray grounded strictly at gy = 0
  buildBambooTray(g, pal);

  // 2. Coarse black-clay / zisha double-eared stew pot & tilted leaning lid
  buildClayStewPotAndLid(g, pal);

  // 3. Golden-amber broth, turtle rim, ginseng, cordyceps, poria, jujubes, goji & steam
  buildBrothAndHerbs(g, pal);

  // 4. Curved celadon porcelain soup spoon on matching spoon-rest
  buildCeladonSoupSpoon(g, pal);

  // Unified 2x voxel grid downsample for LOD1 preserving all silhouettes
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.159, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.159, y: 0.168, z: 0.108 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '黑陶药罐百草茯苓清炖甲鱼汤',
  nameEn: 'Black-Pottery Hundred-Herb Poria Simmered Softshell-Turtle Broth',
  lore: '选用雾沼粗砂黑陶双耳药罐，以文火慢煨迷宫溪泽软壳甲鱼裙边，佐以老林山参、白茯苓块与枸杞红枣熬足三个时辰，汤色清亮琥珀，最善固本培元与祛除寒湿。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze([
    'culinary',
    'broth',
    'stew',
    'apothecary',
    'ginseng',
    'cordyceps',
    'turtle',
    'small_prop',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
