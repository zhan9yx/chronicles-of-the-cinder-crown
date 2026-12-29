/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_iron_spike_chevaux.js
 * Pack: pack_c8_warfront_and_calamity_setpieces
 * Standalone hard-surface micro-voxel warfront prop:
 * `c8_war_iron_spike_chevaux` (铁刺拒马阵 / Iron Spike Barricade Array).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded bluestone anchor boulders and civilian bypass threshold slabs
 *  - fabric: woven burlap anti-slip sandbags stacked along the barricade base
 *  - timber: heavy oak hexagonal spine beam, X-crossed spike shafts, bypass gatepost and drop-bar
 *  - forged_metal: riveted iron spine collars, forged spearhead spike tips, hinge brackets and post caps
 *  - brass: bolted collar rivets, civilian bypass slide-latch handle and lantern hood frame
 *  - emissive_glow: warm amber hooded patrol lantern mounted on the bypass gatepost
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_iron_spike_chevaux';

const VS = 0.024; // 2.4cm micro-voxel -> ~3.02m W x 1.49m H x 1.68m D
const GRID_W = 128;
const GRID_H = 64;
const GRID_D = 72;
const CZ = 36;

export const spec = Object.freeze({
  id: entryId,
  name: '铁刺拒马阵',
  nameEn: 'Iron Spike Barricade Array',
  lore: '包铁硬木交叉铆成六棱拒马横栏，底部压着防滑沙袋与石块，旁侧留有供挑担百姓通行的活门栓。',
  category: 'prop',
  subCategory: 'warfront_barricade',
  eventTrack: 'realm_war',
  civilianAidActionTag: 'check_civilian_bypass_latch',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'fabric',
    'timber',
    'forged_metal',
    'brass',
    'emissive_rune',
  ]),
  tags: Object.freeze(['c8', 'warfront', 'realm_war', 'barricade', 'civilian_bypass']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'warfront_barricade',
  functionalSlotType: 'warfront_barricade_gate',
  socketRole: 'check_civilian_bypass_latch',
  actionId: 'check_civilian_bypass_latch',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chevaux_bypass_latch',
      role: 'check_civilian_bypass_latch',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0.86, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.96, y: 0, z: 0.92 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'check_civilian_bypass_latch',
      kind: 'control',
      socket: 'sock_chevaux_bypass_latch',
      at: Object.freeze([0.96, 0.86, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'chevaux_line_clue',
      kind: 'clue',
      socket: 'sock_chevaux_bypass_latch',
      at: Object.freeze([-0.24, 0.72, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function drawSandbag(g, cx, y0, cz, rx, ry, rz, shade) {
  for (let y = y0; y <= y0 + ry * 2; y++) {
    const ny = (y - (y0 + ry)) / (ry + 0.35);
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / (rx + 0.35);
      for (let z = cz - rz; z <= cz + rz; z++) {
        const nz = (z - cz) / (rz + 0.35);
        const bulge = nx * nx * 0.88 + ny * ny * 1.08 + nz * nz * 0.95;
        if (bulge <= 1.0) {
          g.set(x, y, z, shade(x, y, z), 'fabric');
        }
      }
    }
  }
}

function drawSpikedTimber(g, x0, y0, z0, x1, y1, z1, radius, woodShade, ironShade, tipShade, brassShade) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const fx = x0 + (x1 - x0) * t;
    const fy = y0 + (y1 - y0) * t;
    const fz = z0 + (z1 - z0) * t;
    const isTip = t >= 0.78;
    const isCollar = t >= 0.71 && t < 0.78;
    const r = isTip ? Math.max(0.7, radius * (1.0 - (t - 0.78) / 0.24)) : radius;
    const rCeil = Math.ceil(r);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          if (dx * dx + dy * dy + dz * dz <= r * r + 0.25) {
            const vx = Math.round(fx + dx);
            const vy = Math.round(fy + dy);
            const vz = Math.round(fz + dz);
            if (isTip) {
              g.set(vx, vy, vz, tipShade(vx, vy, vz), 'forged_metal');
            } else if (isCollar) {
              const isRivet = (dx === rCeil || dx === -rCeil) && dy === 0;
              g.set(vx, vy, vz, isRivet ? brassShade(vx, vy, vz) : ironShade(vx, vy, vz), isRivet ? 'brass' : 'forged_metal');
            } else {
              g.set(vx, vy, vz, woodShade(vx, vy, vz), 'timber');
            }
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const stoneDark = paint('ashlar', 0x4b4742);
  const stoneMid = paint('ashlar', 0x67625a);
  const stoneLight = paint('ashlar', 0x7e786e);
  const bagLight = paint('silk', 0xb39c74);
  const bagMid = paint('silk', 0x9e8760);
  const oakDark = paint('timber', 0x4b2f1b);
  const oakMain = paint('timber', 0x6a4327);
  const oakLight = paint('timber', 0x825534);
  const ironDark = paint('metal', 0x2f3740);
  const ironMid = paint('metal', 0x434e5b);
  const ironTip = paint('metal', 0x657485);
  const brassGold = paint('metal', 0xd4a03e);
  const ropeShade = paint('thatch', 0x8c7351);

  // =========================================================================
  // 1. GROUNDED ANCHOR FOOTING, SANDBAGS & BLUESTONE BOULDERS (y = 0..16)
  // =========================================================================
  // Packed earth & stone bedding under the barricade
  g.box(6, 0, CZ - 16, 94, 2, CZ + 16, stoneDark, 'ashlar');
  g.box(8, 2, CZ - 14, 92, 3, CZ + 14, stoneMid, 'ashlar');

  // Row of stacked anti-slip burlap sandbags along front & rear of the spine
  const bagCoords = [
    [16, 2, CZ + 9, 9, 4, 5, bagLight],
    [34, 2, CZ + 10, 9, 4, 5, bagMid],
    [52, 2, CZ + 9, 9, 4, 5, bagLight],
    [70, 2, CZ + 10, 9, 4, 5, bagMid],
    [24, 9, CZ + 8, 8, 3, 4, bagMid],
    [43, 9, CZ + 8, 8, 3, 4, bagLight],
    [62, 9, CZ + 8, 8, 3, 4, bagMid],
    [20, 2, CZ - 9, 9, 4, 5, bagMid],
    [40, 2, CZ - 10, 9, 4, 5, bagLight],
    [60, 2, CZ - 9, 9, 4, 5, bagMid],
    [78, 2, CZ - 9, 8, 4, 5, bagLight],
    [30, 9, CZ - 8, 8, 3, 4, bagLight],
    [50, 9, CZ - 8, 8, 3, 4, bagMid],
  ];
  for (const [bx, by, bz, rx, ry, rz, sh] of bagCoords) {
    drawSandbag(g, bx, by, bz, rx, ry, rz, sh);
  }

  // Heavy anchor bluestone boulders wedged at barricade ends
  const boulders = [
    [10, 4, CZ - 3, 5, 4, 5],
    [14, 5, CZ + 14, 4, 3, 4],
    [84, 5, CZ + 11, 5, 4, 5],
    [82, 4, CZ - 12, 4, 3, 4],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    for (let y = 1; y <= by + ry; y++) {
      for (let x = bx - rx; x <= bx + rx; x++) {
        for (let z = bz - rz; z <= bz + rz; z++) {
          const d = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 + ((z - bz) / rz) ** 2;
          if (d <= 1.05) {
            g.set(x, y, z, (y > by + 1 ? stoneLight : stoneMid)(x, y, z), 'ashlar');
          }
        }
      }
    }
  }

  // =========================================================================
  // 2. HEXAGONAL IRON-BANDED OAK SPINE BEAM (x = 8..92, y = 21..33)
  // =========================================================================
  const spineY = 27;
  for (let x = 8; x <= 92; x++) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dz = -6; dz <= 6; dz++) {
        // Chamfered hexagonal cross-section
        if (Math.abs(dy) + Math.abs(dz) <= 9) {
          const isBand = (x >= 10 && x <= 13) || (x >= 28 && x <= 31) ||
            (x >= 48 && x <= 51) || (x >= 68 && x <= 71) || (x >= 87 && x <= 90);
          const isOuter = Math.abs(dy) >= 5 || Math.abs(dz) >= 5 || (Math.abs(dy) + Math.abs(dz) >= 8);
          if (isBand && isOuter) {
            const isRivet = (x === 11 || x === 29 || x === 49 || x === 69 || x === 88) && (Math.abs(dy) === 6 || Math.abs(dz) === 6);
            g.set(x, spineY + dy, CZ + dz, (isRivet ? brassGold : ironDark)(x, spineY + dy, CZ + dz), isRivet ? 'brass' : 'forged_metal');
          } else {
            const sh = Math.abs(dy) >= 5 ? oakDark : oakMain;
            g.set(x, spineY + dy, CZ + dz, sh(x, spineY + dy, CZ + dz), 'timber');
          }
        }
      }
    }
  }
  // Iron end-cap plates on the hexagonal spine
  g.box(7, spineY - 5, CZ - 5, 8, spineY + 5, CZ + 5, ironMid, 'forged_metal');
  g.box(92, spineY - 5, CZ - 5, 93, spineY + 5, CZ + 5, ironMid, 'forged_metal');
  g.box(6, spineY - 2, CZ - 2, 7, spineY + 2, CZ + 2, brassGold, 'brass');

  // =========================================================================
  // 3. FIVE X-CROSSED IRON-TIPPED CHEVAUX-DE-FRISE SPIKE PAIRS
  // =========================================================================
  const spikeXs = [18, 35, 50, 65, 81];
  for (let i = 0; i < spikeXs.length; i++) {
    const sx = spikeXs[i];
    const leanX = i % 2 === 0 ? 1 : -1;
    // Front-leaning spike (grounded at rear y = 1, piercing up-front to y = 57)
    drawSpikedTimber(g, sx - leanX * 2, 1, CZ - 22, sx + leanX * 2, 57, CZ + 24, 2.35, oakMain, ironDark, ironTip, brassGold);
    // Rear-leaning spike (grounded at front y = 1, piercing up-rear to y = 57)
    drawSpikedTimber(g, sx + leanX * 2, 1, CZ + 22, sx - leanX * 2, 57, CZ - 24, 2.35, oakDark, ironDark, ironTip, brassGold);

    // Forged iron gusset brackets clamping the X-intersection to the spine
    g.box(sx - 3, spineY - 7, CZ - 7, sx + 3, spineY + 7, CZ + 7, ironDark, 'forged_metal');
    g.box(sx - 1, spineY - 7, CZ - 8, sx + 1, spineY - 5, CZ + 8, brassGold, 'brass');
    g.box(sx - 1, spineY + 5, CZ - 8, sx + 1, spineY + 7, CZ + 8, brassGold, 'brass');
  }

  // Heavy rope lashings binding sandbags to lower spike legs
  strand(g, [[18, 13, CZ + 14], [26, 10, CZ + 14], [35, 11, CZ + 14]], ropeShade, 1, 'fabric');
  strand(g, [[35, 11, CZ + 14], [43, 10, CZ + 14], [50, 13, CZ + 14]], ropeShade, 1, 'fabric');
  strand(g, [[50, 13, CZ + 14], [58, 10, CZ + 14], [65, 11, CZ + 14]], ropeShade, 1, 'fabric');

  // =========================================================================
  // 4. CIVILIAN BYPASS THRESHOLD, GATEPOST, LIVE LATCH BAR & LANTERN (x = 94..124)
  // =========================================================================
  // Bluestone paved pedestrian threshold
  g.box(94, 0, CZ - 15, 124, 2, CZ + 15, stoneMid, 'ashlar');
  for (let sx = 96; sx <= 120; sx += 8) {
    g.box(sx, 2, CZ - 13, sx + 6, 3, CZ - 1, stoneLight, 'ashlar');
    g.box(sx + 1, 2, CZ + 1, sx + 7, 3, CZ + 13, stoneLight, 'ashlar');
  }

  // Left hinge post (x = 94..99) connected to barricade spine
  g.box(93, 0, CZ - 4, 99, 5, CZ + 4, stoneDark, 'ashlar');
  g.box(94, 5, CZ - 3, 98, 46, CZ + 3, oakDark, 'timber');
  g.box(93, 45, CZ - 4, 99, 48, CZ + 4, ironMid, 'forged_metal');

  // Right latch post (x = 117..122) taller to carry hooded patrol lantern
  g.box(116, 0, CZ - 4, 123, 5, CZ + 4, stoneDark, 'ashlar');
  g.box(117, 5, CZ - 3, 122, 54, CZ + 3, oakMain, 'timber');
  g.box(116, 53, CZ - 4, 123, 56, CZ + 4, ironMid, 'forged_metal');
  for (let i = 0; i < 2; i++) {
    strand(g, [[117 + i, 16 + i, CZ + 3 + i], [123 - i, 16 + i, CZ + 3 + i], [123 - i, 18 - i, CZ + 3 + i], [117 + i, 18 - i, CZ + 3 + i], [117 + i, 16 + i, CZ + 3 + i]], ironDark, 0, 'forged_metal');
  }

  // Swinging oak bypass gate bar with iron strap hinges and brass slide-latch
  g.box(98, 30, CZ - 2, 117, 35, CZ + 2, oakLight, 'timber');
  g.box(98, 17, CZ - 1, 117, 21, CZ + 1, oakMain, 'timber');
  // Diagonal brace on gate leaf
  drawSpikedTimber(g, 99, 19, CZ, 115, 32, CZ, 1.35, oakDark, ironDark, ironDark, brassGold);
  // Iron hinge straps on left post
  g.box(96, 31, CZ - 3, 103, 34, CZ + 3, ironDark, 'forged_metal');
  g.box(96, 18, CZ - 3, 103, 20, CZ + 3, ironDark, 'forged_metal');
  // Brass civilian bypass slide-latch on right post
  g.box(113, 30, CZ - 3, 121, 35, CZ + 4, brassGold, 'brass');
  g.box(115, 32, CZ + 4, 118, 37, CZ + 6, brassGold, 'brass');

  // Hanging amber patrol lantern on top of right gatepost (x = 119, y = 44..60, z = CZ + 8)
  g.box(119, 55, CZ, 121, 58, CZ + 10, ironDark, 'forged_metal');
  g.box(119, 52, CZ + 8, 121, 56, CZ + 10, ironMid, 'forged_metal');
  // Lantern hood & base
  g.box(117, 50, CZ + 6, 123, 52, CZ + 12, ironDark, 'forged_metal');
  g.box(117, 41, CZ + 6, 123, 43, CZ + 12, ironDark, 'forged_metal');
  // Brass lantern corner bars
  for (const [lx, lz] of [[117, CZ + 6], [123, CZ + 6], [117, CZ + 12], [123, CZ + 12]]) {
    g.box(lx, 43, lz, lx, 50, lz, brassGold, 'brass');
  }
  // Warm amber emissive lantern core
  g.box(118, 43, CZ + 7, 122, 50, CZ + 11, 0xffa834, 'emissive_rune');
  g.box(119, 45, CZ + 8, 121, 48, CZ + 10, 0xffe699, 'emissive_rune');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;
