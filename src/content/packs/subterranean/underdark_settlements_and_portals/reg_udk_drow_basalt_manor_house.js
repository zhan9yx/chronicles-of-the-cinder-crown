/**
 * @file src/content/packs/subterranean/underdark_settlements_and_portals/reg_udk_drow_basalt_manor_house.js
 * Mastercraft Underdark Drow noble manor house (~7.4m x 6.4m x 7.6m tall) at 0.05m voxel pitch.
 * Features faceted dark-basalt prisms, projecting obsidian ribs, narrow lancet stained-violet
 * glowing windows on all four elevations, cantilevered wrought-silver spiderweb balcony tracery,
 * overhanging stepped slate eaves, hanging dark-silk banners, and flanking crystal brazier sconces.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'reg_udk_drow_basalt_manor_house';
export const VOXEL_SIZE = 0.05;

const DIM_X = 156;
const DIM_Y = 160;
const DIM_Z = 136;
const CX = 78;
const CZ = 68;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'forged_metal',
  'iron',
  'glass',
  'emissive_rune',
  'silk',
  'brass',
]);

const r4 = (v) => Number(v.toFixed(4));
const toLocal = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VOXEL_SIZE),
    y: r4(vy * VOXEL_SIZE),
    z: r4((vz - CZ) * VOXEL_SIZE),
  });

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_drow_manor_portal',
    kind: 'door',
    label: 'Enter Drow Basalt Manor House',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 56), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 20, CZ + 36), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 60), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_drow_manor_brazier_west',
    kind: 'light',
    label: 'Inspect West Crystal Brazier Sconce',
    approachLocal: Object.freeze({ position: toLocal(CX - 22, 8, CZ + 50), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX - 22, 24, CZ + 40), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX - 28, 8, CZ + 52), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_drow_manor_balcony_clue',
    kind: 'clue',
    label: 'Examine Spiderweb Silver Balcony Crest',
    approachLocal: Object.freeze({ position: toLocal(CX, 8, CZ + 52), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 74, CZ + 40), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 8, CZ + 56), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'portal_entry',
      kind: 'door',
      socket: 'sock_drow_manor_portal',
      at: Object.freeze([0, 1.0, 1.8]),
    }),
    Object.freeze({
      id: 'brazier_inspect',
      kind: 'light',
      socket: 'sock_drow_manor_brazier_west',
      at: Object.freeze([-1.1, 1.2, 2.0]),
    }),
    Object.freeze({
      id: 'crest_clue',
      kind: 'clue',
      socket: 'sock_drow_manor_balcony_clue',
      at: Object.freeze([0, 3.7, 2.0]),
    }),
  ]),
});

function hash2(x, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function insideChamferBox(x, z, cx, cz, hx, hz, cut) {
  const adx = Math.abs(x - cx);
  const adz = Math.abs(z - cz);
  if (adx > hx || adz > hz) return false;
  return (adx + adz) <= (hx + hz - cut);
}

function drawLancetWindowXY(g, cx, y0, y1, halfW, zOuter, dir, paints) {
  const Z = (d) => zOuter + dir * d;
  const springY = y1 - halfW - 3;

  // Frame surround first (stone obsidian trim)
  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const hw = y <= springY ? halfW : Math.max(0, Math.round(halfW * (1 - (y - springY) / Math.max(1, y1 - springY))));
    g.box(cx - hw - 2, y, Z(-1), cx + hw + 2, y, Z(1), paints.obsidianXY, 'stone');
    if (y === y0 - 2) {
      g.box(cx - hw - 3, y - 1, Z(-1), cx + hw + 3, y, Z(2), paints.obsidianTrim, 'ashlar');
    }
  }
  // Carve recessed pointed aperture through outer wall
  for (let y = y0; y <= y1; y += 1) {
    const hw = y <= springY ? halfW : Math.max(0, Math.round(halfW * (1 - (y - springY) / Math.max(1, y1 - springY))));
    if (hw < 0) continue;
    g.clearBox(cx - hw, y, Z(-4), cx + hw, y, Z(1));
    // Luminous stained-violet core backing seated right on sill
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      const dist = Math.abs(x - cx) / Math.max(1, halfW);
      const vT = (y - y0) / Math.max(1, y1 - y0);
      const glowHex = vT > 0.72
        ? lerpColorHex(UDK_PALETTE.glowMagentaPink, UDK_PALETTE.glowVioletBright, dist * 0.6)
        : lerpColorHex(UDK_PALETTE.glowVioletBright, 0x6f2ec4, dist * 0.75 + (1 - vT) * 0.25);
      g.set(x, y, Z(-4), glowHex, 'emissive_rune');
      // Translucent stained-violet glass pane forward of glow
      const paneHex = (x + y) % 5 === 0 ? 0x9b5be8 : 0x5c2c96;
      g.set(x, y, Z(-2), paneHex, 'glass');
    }
    // Thin vertical silver mullion & pointed diamond lattice
    if (y < y1 - 1) {
      g.set(cx, y, Z(-1), paints.silver, 'forged_metal');
    }
  }
  // Transom bars
  for (const ty of [y0 + Math.round((springY - y0) * 0.42), springY]) {
    if (ty > y0 && ty < y1) {
      g.box(cx - halfW, ty, Z(-1), cx + halfW, ty, Z(-1), paints.silver, 'forged_metal');
    }
  }
  // Pointed obsidian hood molding crowning lancet tip
  for (let i = -halfW - 2; i <= halfW + 2; i += 1) {
    const peak = y1 + 3 - Math.abs(i);
    if (peak >= springY) {
      g.box(cx + i, peak, Z(1), cx + i, peak + 1, Z(2), paints.silver, 'forged_metal');
    }
  }
}

function drawLancetWindowZY(g, xOuter, dir, cz, y0, y1, halfW, paints) {
  const X = (d) => xOuter + dir * d;
  const springY = y1 - halfW - 3;

  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const hw = y <= springY ? halfW : Math.max(0, Math.round(halfW * (1 - (y - springY) / Math.max(1, y1 - springY))));
    g.box(X(-1), y, cz - hw - 2, X(1), y, cz + hw + 2, paints.obsidianZY, 'stone');
    if (y === y0 - 2) {
      g.box(X(-1), y - 1, cz - hw - 3, X(2), y, cz + hw + 3, paints.obsidianTrim, 'ashlar');
    }
  }
  for (let y = y0; y <= y1; y += 1) {
    const hw = y <= springY ? halfW : Math.max(0, Math.round(halfW * (1 - (y - springY) / Math.max(1, y1 - springY))));
    g.clearBox(X(-4), y, cz - hw, X(1), y, cz + hw);
    for (let z = cz - hw; z <= cz + hw; z += 1) {
      const dist = Math.abs(z - cz) / Math.max(1, halfW);
      const vT = (y - y0) / Math.max(1, y1 - y0);
      const glowHex = lerpColorHex(UDK_PALETTE.glowVioletBright, UDK_PALETTE.glowMagentaPink, vT * 0.45);
      g.set(X(-4), y, z, shadeColorHex(glowHex, 1.0 - dist * 0.2), 'emissive_rune');
      g.set(X(-2), y, z, (z + y) % 5 === 0 ? 0x9b5be8 : 0x5c2c96, 'glass');
    }
    if (y < y1 - 1) {
      g.set(X(-1), y, cz, paints.silver, 'forged_metal');
    }
  }
  for (const ty of [y0 + Math.round((springY - y0) * 0.45), springY]) {
    if (ty > y0 && ty < y1) {
      g.box(X(-1), ty, cz - halfW, X(-1), ty, cz + halfW, paints.silver, 'forged_metal');
    }
  }
  for (let i = -halfW - 2; i <= halfW + 2; i += 1) {
    const peak = y1 + 3 - Math.abs(i);
    if (peak >= springY) {
      g.box(X(1), peak, cz + i, X(2), peak + 1, cz + i, paints.silver, 'forged_metal');
    }
  }
}

function drawCrystalBrazierSconce(g, bx, byBase, bz, paints) {
  // Grounded flared octagonal obsidian plinth
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = dy <= 1 ? 5 : dy <= 3 ? 4 : 3;
    for (let oz = -r; oz <= r; oz += 1) {
      for (let ox = -r; ox <= r; ox += 1) {
        if (Math.abs(ox) + Math.abs(oz) <= r + 1) {
          g.set(bx + ox, byBase + dy, bz + oz, paints.obsidianTrim, 'ashlar');
        }
      }
    }
  }
  // Tapered iron pedestal shaft
  g.box(bx - 1, byBase + 6, bz - 1, bx + 1, byBase + 15, bz + 1, paints.darkIron, 'iron');
  g.box(bx - 2, byBase + 10, bz - 2, bx + 2, byBase + 11, bz + 2, paints.silver, 'forged_metal');
  // Four forged claw cradle prongs holding glowing violet crystal
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    strand(g, [
      [bx + dx, byBase + 15, bz + dz],
      [bx + dx * 3, byBase + 18, bz + dz * 3],
      [bx + dx * 4, byBase + 22, bz + dz * 4],
    ], paints.silver, 0, 'forged_metal');
  }
  // Brass brazier collar ring
  for (let oz = -3; oz <= 3; oz += 1) {
    for (let ox = -3; ox <= 3; ox += 1) {
      const d = Math.hypot(ox, oz);
      if (d >= 2.0 && d <= 3.3) {
        g.set(bx + ox, byBase + 16, bz + oz, paints.bronze, 'brass');
      }
    }
  }
  // Faceted glowing crystal prism core
  for (let dy = 0; dy <= 11; dy += 1) {
    const r = dy < 2 ? 2 : dy < 6 ? 2.6 : Math.max(0.8, 2.6 * (1 - (dy - 5) / 7));
    const col = dy > 8
      ? UDK_PALETTE.glowMagentaPink
      : dy > 4
        ? UDK_PALETTE.glowVioletBright
        : 0x7b33c9;
    for (let oz = -3; oz <= 3; oz += 1) {
      for (let ox = -3; ox <= 3; ox += 1) {
        if (Math.hypot(ox, oz) <= r) {
          g.set(bx + ox, byBase + 16 + dy, bz + oz, col, 'emissive_rune');
        }
      }
    }
  }
  // Subtle translucent crystal facets at base sides
  for (const [dx, dz] of [[2, 2], [-2, 2], [2, -2], [-2, -2]]) {
    g.box(bx + dx, byBase + 17, bz + dz, bx + dx, byBase + 20, bz + dz, 0x9b5be8, 'glass');
  }
}

function drawSpiderwebBalcony(g, cx, yFloor, frontZ, halfW, depth, paints) {
  // Basalt stone deck supported by stepped obsidian corbel brackets
  g.box(cx - halfW, yFloor, frontZ + 1, cx + halfW, yFloor + 2, frontZ + depth, paints.basaltXZ, 'ashlar');
  g.box(cx - halfW - 1, yFloor + 2, frontZ + 1, cx + halfW + 1, yFloor + 2, frontZ + depth + 1, paints.obsidianTrim, 'stone');
  for (const sx of [-halfW + 2, -Math.round(halfW * 0.48), 0, Math.round(halfW * 0.48), halfW - 2]) {
    for (let k = 0; k < 5; k += 1) {
      const proj = Math.max(1, Math.round(depth * (1 - k * 0.2)));
      g.box(cx + sx - 1, yFloor - 1 - k * 2, frontZ + 1, cx + sx + 1, yFloor - k * 2, frontZ + proj, paints.obsidianXY, 'stone');
    }
  }

  // Wrought-silver corner & center stanchion posts
  const railTop = yFloor + 14;
  const railZ = frontZ + depth + 1;
  for (const px of [cx - halfW, cx, cx + halfW]) {
    g.box(px, yFloor + 3, railZ, px, railTop + 1, railZ, paints.silver, 'forged_metal');
    g.set(px, railTop + 2, railZ, UDK_PALETTE.glowVioletBright, 'emissive_rune');
  }
  for (let z = frontZ + 1; z <= railZ; z += 1) {
    g.set(cx - halfW, railTop, z, paints.silver, 'forged_metal');
    g.set(cx + halfW, railTop, z, paints.silver, 'forged_metal');
    g.set(cx - halfW, yFloor + 3, z, paints.silver, 'forged_metal');
    g.set(cx + halfW, yFloor + 3, z, paints.silver, 'forged_metal');
  }
  // Top and bottom horizontal balcony rails
  g.box(cx - halfW, railTop, railZ, cx + halfW, railTop, railZ, paints.silver, 'forged_metal');
  g.box(cx - halfW, yFloor + 3, railZ, cx + halfW, yFloor + 3, railZ, paints.silver, 'forged_metal');

  // Crisp wrought-silver spiderweb tracery across front balustrade (radial spokes + concentric web arcs)
  const webCy = yFloor + 8;
  const webHalfSpan = halfW;
  for (const dxSign of [-1, 1]) {
    // 3 radial web spokes per wing meeting at center bottom-to-top anchor
    strand(g, [[cx, yFloor + 3, railZ], [cx + dxSign * webHalfSpan, railTop, railZ]], paints.silver, 0, 'forged_metal');
    strand(g, [[cx, yFloor + 3, railZ], [cx + dxSign * Math.round(webHalfSpan * 0.52), railTop, railZ]], paints.silver, 0, 'forged_metal');
    strand(g, [[cx, webCy, railZ], [cx + dxSign * webHalfSpan, yFloor + 6, railZ]], paints.silver, 0, 'forged_metal');
    strand(g, [[cx, webCy, railZ], [cx + dxSign * webHalfSpan, railTop - 3, railZ]], paints.silver, 0, 'forged_metal');
    // Concentric sagging spiderweb catenary rings
    for (const rFrac of [0.36, 0.68, 0.94]) {
      const steps = 10;
      const pts = [];
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const wx = cx + dxSign * Math.round(webHalfSpan * rFrac * Math.sin(t * Math.PI * 0.5));
        const wy = yFloor + 3 + Math.round((railTop - yFloor - 3) * rFrac * Math.cos(t * Math.PI * 0.5));
        pts.push([wx, wy, railZ]);
      }
      strand(g, pts, paints.silverBright, 0, 'forged_metal');
    }
  }
  // Side web diagonal braces
  for (const px of [cx - halfW, cx + halfW]) {
    strand(g, [[px, yFloor + 3, frontZ + 1], [px, railTop, railZ]], paints.silver, 0, 'forged_metal');
    strand(g, [[px, railTop, frontZ + 1], [px, yFloor + 3, railZ]], paints.silver, 0, 'forged_metal');
  }
}

function drawObsidianSpirePinnacle(g, px, yBase, pz, height, baseR, paints) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / height;
    const r = Math.max(0.6, baseR * (1 - t * 0.88));
    const ir = Math.ceil(r);
    for (let oz = -ir; oz <= ir; oz += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        // Faceted diamond cross-section for sharp Drow spire look
        if (Math.abs(ox) + Math.abs(oz) <= r * 1.15) {
          const isRib = Math.abs(ox) === 0 || Math.abs(oz) === 0;
          const col = dy === height
            ? UDK_PALETTE.glowVioletBright
            : isRib && dy > height * 0.55
              ? paints.silver(px + ox, yBase + dy, pz + oz)
              : paints.obsidianXY(px + ox, yBase + dy, pz + oz);
          const mat = dy === height
            ? 'emissive_rune'
            : isRib && dy > height * 0.55
              ? 'forged_metal'
              : 'stone';
          g.set(px + ox, yBase + dy, pz + oz, col, mat);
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

  const paints = {
    basaltXY: paint('ashlar', UDK_PALETTE.basaltBase, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.11 }),
    basaltZY: paint('ashlar', UDK_PALETTE.basaltBase, { plane: 'zy', courseH: 6, blockW: 12, variance: 0.11 }),
    basaltXZ: paint('ashlar', UDK_PALETTE.slateWet, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.10 }),
    obsidianXY: paint('ashlar', UDK_PALETTE.basaltDeep, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 }),
    obsidianZY: paint('ashlar', UDK_PALETTE.basaltDeep, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.09 }),
    obsidianTrim: paint('ashlar', 0x3b4057, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    slateRoofXY: paint('tile', 0x262945, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.11 }),
    slateRoofZY: paint('tile', 0x2c3052, { plane: 'zy', courseH: 4, blockW: 8, variance: 0.11 }),
    slateEdge: paint('tile', 0x47486e, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.09 }),
    darkIron: paint('metal', UDK_PALETTE.drowWroughtIron, { variance: 0.08 }),
    silver: paint('metal', 0xadb8c9, { variance: 0.07 }),
    silverBright: paint('metal', 0xd1dae8, { variance: 0.05 }),
    bronze: paint('metal', UDK_PALETTE.agedBronze, { variance: 0.09 }),
    silkDrow: paint('silk', 0x45225c, { variance: 0.09 }),
    silkTrim: paint('silk', 0x9b5be8, { variance: 0.07 }),
  };

  // 1. Stepped chamfered dark-basalt plinth terrace (y = 0..8) -> ~7.4m x 6.4m base
  for (let y = 0; y <= 8; y += 1) {
    const shrink = y <= 2 ? 0 : y <= 5 ? 3 : 5;
    const hx = 72 - shrink;
    const hz = 60 - shrink;
    const cut = 18;
    for (let z = CZ - hz; z <= CZ + hz; z += 1) {
      for (let x = CX - hx; x <= CX + hx; x += 1) {
        if (!insideChamferBox(x, z, CX, CZ, hx, hz, cut)) continue;
        const isEdge = !insideChamferBox(x, z, CX, CZ, hx - 2, hz - 2, cut - 1);
        const isVein = y === 4 && isEdge && hash2(x, z, 91) > 0.86;
        if (isVein) {
          g.set(x, y, z, UDK_PALETTE.glowVioletBright, 'emissive_rune');
        } else {
          const pFn = y >= 7 ? paints.basaltXZ : (Math.abs(x - CX) > Math.abs(z - CZ) ? paints.basaltZY : paints.basaltXY);
          g.set(x, y, z, pFn, y >= 7 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // Front grand entry staircase (+Z) with beveled obsidian cheek walls
  for (let step = 0; step < 4; step += 1) {
    const sy = 1 + step * 2;
    const sz1 = CZ + 56 - step * 3;
    const sz0 = sz1 - 4;
    g.box(CX - 14, 0, sz0, CX + 14, sy, sz1, paints.basaltXZ, 'ashlar');
    // Flanking cheek curb walls
    g.box(CX - 17, 0, sz0, CX - 15, sy + 3, sz1, paints.obsidianTrim, 'stone');
    g.box(CX + 15, 0, sz0, CX + 17, sy + 3, sz1, paints.obsidianTrim, 'stone');
  }

  // 2. Faceted dark-basalt main manor body (y = 9..94), hollow interior with crisp wall thickness
  const hx = 48;
  const hz = 34;
  const cut = 13;
  const wallT = 6;
  const floorY = 9;
  const beltY = 52;
  const plateY = 94;

  for (let y = floorY; y <= plateY; y += 1) {
    // Subtle sharp inward batter on upper storey for towering noble prism proportions
    const upperShift = y >= beltY ? 2 : 0;
    const ohx = hx - upperShift;
    const ohz = hz - upperShift;
    const ocut = cut;
    const isBelt = y >= beltY - 2 && y <= beltY + 1;
    const isCornice = y >= plateY - 3;

    for (let z = CZ - ohz - (isBelt || isCornice ? 2 : 0); z <= CZ + ohz + (isBelt || isCornice ? 2 : 0); z += 1) {
      for (let x = CX - ohx - (isBelt || isCornice ? 2 : 0); x <= CX + ohx + (isBelt || isCornice ? 2 : 0); x += 1) {
        const outer = insideChamferBox(x, z, CX, CZ, ohx + (isBelt || isCornice ? 2 : 0), ohz + (isBelt || isCornice ? 2 : 0), ocut);
        if (!outer) continue;
        const inner = y > floorY + 2 && y < plateY - 1 && insideChamferBox(x, z, CX, CZ, ohx - wallT, ohz - wallT, ocut - 2);
        if (inner) continue;

        if (isBelt || isCornice) {
          g.set(x, y, z, paints.obsidianTrim, 'stone');
        } else {
          // Alternate sharp diagonal facet darkening along chamfered corners
          const adx = Math.abs(x - CX);
          const adz = Math.abs(z - CZ);
          const onChamfer = adx + adz >= ohx + ohz - ocut - 3;
          const fn = onChamfer ? paints.obsidianXY : (adx > ohx - wallT ? paints.basaltZY : paints.basaltXY);
          g.set(x, y, z, fn, 'ashlar');
        }
      }
    }
  }

  // Interior glowing crystal floor hearth line so recessed portal radiates noble ambiance
  g.box(CX - 30, floorY + 1, CZ - 18, CX + 30, floorY + 1, CZ + 18, paints.obsidianXY, 'stone');
  g.box(CX - 6, floorY + 2, CZ - 10, CX + 6, floorY + 2, CZ + 6, UDK_PALETTE.capVioletDark, 'silk');

  // 3. Projecting faceted obsidian corner ribs & flying buttresses culminating in sharp spirelets
  const ribOffsets = [
    [-hx + 5, -hz + 6, -1, -1],
    [hx - 5, -hz + 6, 1, -1],
    [-hx + 5, hz - 6, -1, 1],
    [hx - 5, hz - 6, 1, 1],
    [-20, hz, 0, 1],
    [20, hz, 0, 1],
    [-20, -hz, 0, -1],
    [20, -hz, 0, -1],
  ];
  for (const [rx, rz, sx, sz] of ribOffsets) {
    const px = CX + rx;
    const pz = CZ + rz;
    for (let y = floorY; y <= plateY + 2; y += 1) {
      const flare = y < 28 ? Math.round((28 - y) * 0.22) : 0;
      const ox = px + sx * flare;
      const oz = pz + sz * flare;
      g.box(ox - 2, y, oz - 2, ox + 2, y, oz + 2, paints.obsidianXY, 'stone');
      // Crisp silver vertical spine molding running up each buttress face
      if (y % 2 === 0 || y > 28) {
        g.set(ox + sx * 2, y, oz + sz * 2, paints.silver, 'forged_metal');
      }
    }
    // Corner buttress spire pinnacles rising dramatically above eaves
    if (sx !== 0 && sz !== 0) {
      drawObsidianSpirePinnacle(g, px + sx * 1, plateY + 2, pz + sz * 1, 22, 3.6, paints);
    }
  }

  // 4. Tall pointed noble portal doorway on +Z facade (unobstructed recessed porch + double iron door)
  const frontZ = CZ + hz;
  const doorHalfW = 10;
  const doorSpringY = 36;
  const doorTipY = 48;
  for (let y = floorY; y <= doorTipY + 4; y += 1) {
    const hw = y <= doorSpringY ? doorHalfW : Math.max(0, Math.round(doorHalfW * (1 - (y - doorSpringY) / Math.max(1, doorTipY - doorSpringY))));
    // Projecting pointed basalt arch framing the tall portal
    g.box(CX - hw - 4, y, frontZ - 1, CX + hw + 4, y, frontZ + 4, paints.obsidianXY, 'stone');
    if (y > floorY && y <= doorTipY + 4) {
      g.set(CX - hw - 4, y, frontZ + 4, paints.silver, 'forged_metal');
      g.set(CX + hw + 4, y, frontZ + 4, paints.silver, 'forged_metal');
    }
  }
  // Carve recessed doorway depth (6 vox deep!)
  for (let y = floorY + 1; y <= doorTipY; y += 1) {
    const hw = y <= doorSpringY ? doorHalfW : Math.max(0, Math.round(doorHalfW * (1 - (y - doorSpringY) / Math.max(1, doorTipY - doorSpringY))));
    g.clearBox(CX - hw, y, frontZ - 4, CX + hw, y, frontZ + 4);
    // Double studded dark-iron recessed portal leaves behind porch reveal
    for (let x = CX - hw; x <= CX + hw; x += 1) {
      const isSeam = x === CX;
      const isStud = !isSeam && (Math.abs(x - CX) % 4 === 2) && (y % 6 === 2);
      const isTransomGlow = y >= doorSpringY + 2 && y <= doorTipY - 2 && Math.abs(x - CX) <= hw - 2;
      if (isTransomGlow) {
        g.set(x, y, frontZ - 4, lerpColorHex(UDK_PALETTE.glowVioletBright, UDK_PALETTE.glowCyanBright, 0.25), 'emissive_rune');
        if ((x + y) % 4 === 0) {
          g.set(x, y, frontZ - 3, paints.silver, 'forged_metal');
        }
      } else {
        g.set(x, y, frontZ - 4, isSeam ? paints.silver : isStud ? paints.bronze : paints.darkIron, isSeam ? 'forged_metal' : isStud ? 'brass' : 'iron');
      }
    }
  }
  // Pointed portal keystone crystal crest
  g.box(CX - 2, doorTipY + 1, frontZ + 2, CX + 2, doorTipY + 4, frontZ + 5, UDK_PALETTE.glowVioletBright, 'emissive_rune');
  g.set(CX, doorTipY + 5, frontZ + 4, paints.silverBright, 'forged_metal');
  // Door pull rings
  g.box(CX - 3, 22, frontZ - 3, CX - 2, 24, frontZ - 3, paints.bronze, 'brass');
  g.box(CX + 2, 22, frontZ - 3, CX + 3, 24, frontZ - 3, paints.bronze, 'brass');

  // Flanking crystal brazier sconces on the plinth terrace
  drawCrystalBrazierSconce(g, CX - 24, 9, frontZ + 12, paints);
  drawCrystalBrazierSconce(g, CX + 24, 9, frontZ + 12, paints);

  // 5. Rear (-Z) noble service door + drain spouts so rear elevation has rich architectural life
  const rearZ = CZ - hz;
  for (let y = floorY; y <= 38; y += 1) {
    const hw = y <= 28 ? 7 : Math.max(0, 7 - (y - 28));
    g.box(CX - hw - 3, y, rearZ - 3, CX + hw + 3, y, rearZ + 1, paints.obsidianXY, 'stone');
  }
  for (let y = floorY + 1; y <= 34; y += 1) {
    const hw = y <= 28 ? 6 : Math.max(0, 6 - (y - 28));
    g.clearBox(CX - hw, y, rearZ - 3, CX + hw, y, rearZ + 3);
    g.box(CX - hw, y, rearZ + 2, CX + hw, y, rearZ + 2, paints.darkIron, 'iron');
  }
  // Twin rear wrought-iron downspouts running from eaves to plinth
  for (const sx of [CX - 30, CX + 30]) {
    g.box(sx, 9, rearZ - 2, sx + 1, plateY - 2, rearZ - 1, paints.darkIron, 'iron');
    for (let y = 18; y < plateY - 4; y += 16) {
      g.box(sx - 1, y, rearZ - 2, sx + 2, y + 1, rearZ, paints.silver, 'forged_metal');
    }
  }

  // 6. Narrow lancet stained-violet glowing windows on ALL 4 elevations
  // Front (+Z): 1F flanking portal + 2F tall trio behind/beside spiderweb balcony
  drawLancetWindowXY(g, CX - 32, 18, 44, 4, frontZ, 1, paints);
  drawLancetWindowXY(g, CX + 32, 18, 44, 4, frontZ, 1, paints);
  drawLancetWindowXY(g, CX, 58, 86, 5, frontZ - 2, 1, paints);
  drawLancetWindowXY(g, CX - 31, 60, 84, 4, frontZ - 2, 1, paints);
  drawLancetWindowXY(g, CX + 31, 60, 84, 4, frontZ - 2, 1, paints);

  // Rear (-Z)
  drawLancetWindowXY(g, CX - 29, 18, 44, 4, rearZ, -1, paints);
  drawLancetWindowXY(g, CX + 29, 18, 44, 4, rearZ, -1, paints);
  drawLancetWindowXY(g, CX - 18, 60, 86, 4, rearZ + 2, -1, paints);
  drawLancetWindowXY(g, CX + 18, 60, 86, 4, rearZ + 2, -1, paints);
  drawLancetWindowXY(g, CX, 60, 86, 4, rearZ + 2, -1, paints);

  // Side (+X and -X)
  const eastX = CX + hx;
  const westX = CX - hx;
  for (const [ox, dir] of [[eastX, 1], [westX, -1]]) {
    drawLancetWindowZY(g, ox, dir, CZ - 11, 18, 44, 4, paints);
    drawLancetWindowZY(g, ox, dir, CZ + 11, 18, 44, 4, paints);
    drawLancetWindowZY(g, ox - dir * 2, dir, CZ - 12, 60, 86, 4, paints);
    drawLancetWindowZY(g, ox - dir * 2, dir, CZ + 12, 60, 86, 4, paints);
  }

  // 7. Cantilevered wrought-silver spiderweb balcony (front 2F central bay)
  drawSpiderwebBalcony(g, CX, beltY + 1, frontZ - 2, 18, 12, paints);

  // Flanking dark-silk Drow noble house banners mounted cleanly on silver crossbar brackets
  for (const bx of [CX - 28, CX + 28]) {
    const zBar = frontZ + 2;
    g.box(bx - 5, 56, frontZ - 2, bx + 5, 57, zBar, paints.silver, 'forged_metal');
    g.box(bx - 4, 56, zBar, bx - 4, 57, zBar, paints.bronze, 'brass');
    g.box(bx + 4, 56, zBar, bx + 4, 57, zBar, paints.bronze, 'brass');
    for (let y = 38; y <= 55; y += 1) {
      const swallowCut = y < 42 ? Math.max(0, 42 - y) : 0;
      for (let ox = -4; ox <= 4; ox += 1) {
        if (y < 42 && Math.abs(ox) < swallowCut) continue;
        const border = Math.abs(ox) === 4 || y === 55;
        const motif = (y === 48 && Math.abs(ox) <= 2) || (Math.abs(ox) === 0 && y >= 45 && y <= 51);
        const col = border || motif ? paints.silkTrim : paints.silkDrow;
        g.set(bx + ox, y, zBar, col, 'silk');
      }
    }
  }

  // 8. Overhanging stepped slate eaves & steep concave-sweoped Gothic Drow roof (y = 92..140)
  const roofOverX = 9;
  const roofOverZ = 9;
  const rx0 = CX - hx - roofOverX;
  const rx1 = CX + hx + roofOverX;
  const rz0 = CZ - hz - roofOverZ;
  const rz1 = CZ + hz + roofOverZ;
  const roofRise = 36;

  // Exposed dark-iron rafter tails under front/rear overhangs
  for (let x = CX - hx; x <= CX + hx; x += 8) {
    g.box(x, plateY - 3, rz0 + 2, x + 1, plateY - 2, CZ - hz, paints.darkIron, 'iron');
    g.box(x, plateY - 3, CZ + hz, x + 1, plateY - 2, rz1 - 2, paints.darkIron, 'iron');
  }

  for (let z = rz0; z <= rz1; z += 1) {
    const vz = Math.abs(z - CZ) / (hz + roofOverZ);
    // Concave swooping Drow roof pitch + upturned stepped eaves
    const kick = Math.pow(vz, 3.2) * 7;
    const h = plateY + Math.round(roofRise * Math.pow(Math.max(0, 1 - vz), 1.18) + kick);
    for (let x = rx0; x <= rx1; x += 1) {
      const ux = Math.abs(x - CX) / (hx + roofOverX);
      // Taper roof width slightly near ridge & notch outer stepped eaves
      const gableDrop = ux > 0.86 ? Math.round((ux - 0.86) * 28) : 0;
      const yTop = Math.max(plateY - 2, h - gableDrop);
      const yBot = Math.max(plateY - 3, yTop - 3);
      // Stepped slate course bands every 4 voxels
      const isStep = Math.floor(Math.abs(z - CZ)) % 4 === 0;
      const isEaveRim = vz > 0.91 || ux > 0.95;
      const roofCol = isEaveRim ? paints.slateEdge : (Math.abs(x - CX) > 28 ? paints.slateRoofZY : paints.slateRoofXY);
      g.box(x, yBot, z, x, yTop + (isStep ? 1 : 0), z, roofCol, 'tile');
    }
    // Fill east/west gable triangular masonry pediments cleanly beneath roof shell
    if (z >= CZ - hz + 2 && z <= CZ + hz - 2 && vz < 0.90) {
      for (const gx of [CX - hx + 2, CX + hx - 2]) {
        g.box(gx - 1, plateY, z, gx + 1, h - 2, z, paints.basaltZY, 'ashlar');
      }
    }
  }

  // Ornate wrought-silver ridge spine & flared crescent finials
  const ridgeY = plateY + roofRise + 1;
  g.box(rx0 + 2, ridgeY, CZ - 1, rx1 - 2, ridgeY + 2, CZ + 1, paints.obsidianTrim, 'stone');
  for (let x = rx0 + 8; x <= rx1 - 8; x += 12) {
    g.box(x, ridgeY + 3, CZ, x, ridgeY + 7, CZ, paints.silver, 'forged_metal');
    g.set(x, ridgeY + 8, CZ, UDK_PALETTE.glowVioletBright, 'emissive_rune');
  }

  // Central slender gothic dormer needle spire rising to ~7.6m (y = 152)
  drawObsidianSpirePinnacle(g, CX, ridgeY + 2, CZ, 20, 5.2, paints);
  // Twin pitched gothic roof dormers breaking front slate slope with glowing violet lancets
  for (const dx of [-24, 24]) {
    const dcx = CX + dx;
    const dBaseY = plateY + 12;
    const dFrontZ = CZ + 24;
    const dBackZ = CZ + 6;
    for (let y = dBaseY; y <= dBaseY + 18; y += 1) {
      const hw = y <= dBaseY + 10 ? 7 : Math.max(0, Math.round(7 * (1 - (y - dBaseY - 10) / 8)));
      g.box(dcx - hw, y, dBackZ, dcx + hw, y, dFrontZ, paints.basaltXY, 'ashlar');
      if (y >= dBaseY + 10) {
        g.box(dcx - hw - 1, y, dBackZ - 1, dcx + hw + 1, y, dFrontZ + 2, paints.slateEdge, 'tile');
      }
    }
    // Clear dormer alcove and insert glowing narrow lancet window + silver crossbars
    for (let y = dBaseY + 2; y <= dBaseY + 14; y += 1) {
      const hw = y <= dBaseY + 9 ? 3 : Math.max(0, Math.round(3 * (1 - (y - dBaseY - 9) / 5)));
      g.clearBox(dcx - hw, y, dFrontZ - 2, dcx + hw, y, dFrontZ + 3);
      for (let x = dcx - hw; x <= dcx + hw; x += 1) {
        g.set(x, y, dFrontZ - 2, lerpColorHex(UDK_PALETTE.glowVioletBright, UDK_PALETTE.glowMagentaPink, (y - dBaseY) / 14), 'emissive_rune');
        g.set(x, y, dFrontZ, 0x743bb8, 'glass');
      }
      g.set(dcx, y, dFrontZ + 1, paints.silver, 'forged_metal');
    }
    g.box(dcx, dBaseY + 19, dFrontZ + 1, dcx, dBaseY + 24, dFrontZ + 1, paints.silverBright, 'forged_metal');
    g.set(dcx, dBaseY + 25, dFrontZ + 1, UDK_PALETTE.glowVioletBright, 'emissive_rune');
  }
  // End gable upward-curled Drow horn finials
  for (const gx of [rx0 + 3, rx1 - 3]) {
    const sx = gx < CX ? -1 : 1;
    strand(g, [
      [gx, ridgeY, CZ],
      [gx + sx * 2, ridgeY + 6, CZ],
      [gx - sx * 1, ridgeY + 12, CZ],
    ], paints.silverBright, 1, 'forged_metal');
  }
  // Silver diamond tracery lacing across the main portal iron door leaves
  for (const side of [-1, 1]) {
    const lx = CX + side * 5;
    strand(g, [[lx - 3, floorY + 6, frontZ - 3], [lx + 3, floorY + 18, frontZ - 3]], paints.silver, 0, 'forged_metal');
    strand(g, [[lx + 3, floorY + 6, frontZ - 3], [lx - 3, floorY + 18, frontZ - 3]], paints.silver, 0, 'forged_metal');
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
