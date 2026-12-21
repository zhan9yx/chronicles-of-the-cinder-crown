/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_weight_balance_scale_bench.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps (P6B05 Seat 5)
 * Standalone hard-surface micro-voxel puzzle prop:
 * `c11_trp_weight_balance_scale_bench` (配重天平机关工作台 / Counterweight Balance Scale Puzzle Bench).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar / stone: grounded chiselled twin-pillar stone bench base, beveled tabletop slab & runic counterweight stone
 *  - forged_metal / iron: central fulcrum column, triple suspension chains per pan, beam reinforcement ribs & rack brackets
 *  - brass / metal: equal-arm bronze balance beam, graduated dial arc, twin suspended bronze pans & calibrated brass weights
 *  - timber: side spare-weight rack timber shelves
 *  - emissive_rune: frost-cyan zero-balance alignment gem on dial & glowing rune veins on counterweight stone
 *
 * Pure deterministic hard-surface micro-voxel craft at VS = 0.014m with 1-voxel paint() sampling,
 * grounded at y = 0, zero Three.js imports, zero static water voxels, zero top-level sync builds.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_weight_balance_scale_bench';
export const id = entryId;

const VS = 0.014; // 1.4cm micro-voxel -> ~1.36m x 1.40m x 0.78m
const GRID_W = 106;
const GRID_H = 104;
const GRID_D = 66;
const CZ = 33;
const SCALE_CX = 48; // Balance pillar centerline (leaving right side for spare-weight rack)

const SIZE_M = Object.freeze([1.36, 1.40, 0.78]);

export const spec = Object.freeze({
  id: entryId,
  name: '配重天平机关工作台',
  nameEn: 'Counterweight Balance Scale Puzzle Bench',
  category: 'prop',
  subCategory: 'deepwell_mechanism_puzzle',
  polityId: 'league_free_cities',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  sizeM: SIZE_M,
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'forged_metal',
    'iron',
    'brass',
    'timber',
    'emissive_rune',
  ]),
  tags: Object.freeze(['deepwell_puzzle', 'balance_scale', 'counterweight', 'brass_weights', 'bench']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'deepwell_mechanism_puzzle',
  functionalSlotType: 'deepwell_balance_scale',
  socketRole: 'place_counterweight',
  actionId: 'calibrate_balance_scale',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_scale_bench_front',
      role: 'place_counterweight',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.68, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
    Object.freeze({
      id: 'sock_spare_weight_rack',
      role: 'pick_brass_weight',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 0.16 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.60, y: 0.42, z: 0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.88, y: 0, z: 0.22 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_left_scale_pan","kind":"surface","socket":"sock_scale_bench_front","at":[-0.42,0.7,0],"rotation":[0,0,0,1],"accepts":["relic","herb","flask","pouch","wax_seal","iron_medal"],"clearanceM":[0.3,0.3,0.3]}),
    Object.freeze({"id":"port_right_scale_pan","kind":"surface","socket":"sock_scale_bench_front","at":[0.36,0.7,0],"rotation":[0,0,0,1],"accepts":["relic","herb","flask","pouch","wax_seal","iron_medal"],"clearanceM":[0.3,0.3,0.3]}),
    Object.freeze({"id":"port_spare_weights","kind":"storage","socket":"sock_spare_weight_rack","at":[0.6,0.42,0],"rotation":[0,0,0,1],"accepts":["prop","supply"],"slots":4}),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'balance_scale_beam',
    node: 'balance_scale_beam',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitudeRad: 0.07,
    speedRadPerSec: 1.1,
    pivot: Object.freeze([-0.07, 1.12, 0]),
  }),
]);

function setV(g, x, y, z, shader, mat = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.set(ix, iy, iz, typeof shader === 'function' ? shader(ix, iy, iz) : shader, mat);
}

function fillBoxPainted(g, x0, y0, z0, x1, y1, z1, shader, mat = 1) {
  const ax0 = Math.max(0, Math.round(Math.min(x0, x1)));
  const ax1 = Math.min(GRID_W - 1, Math.round(Math.max(x0, x1)));
  const ay0 = Math.max(0, Math.round(Math.min(y0, y1)));
  const ay1 = Math.min(GRID_H - 1, Math.round(Math.max(y0, y1)));
  const az0 = Math.max(0, Math.round(Math.min(z0, z1)));
  const az1 = Math.min(GRID_D - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay0; y <= ay1; y += 1) {
    for (let z = az0; z <= az1; z += 1) {
      for (let x = ax0; x <= ax1; x += 1) {
        g.set(x, y, z, typeof shader === 'function' ? shader(x, y, z) : shader, mat);
      }
    }
  }
}

function fillCylinderY(g, cx, cz, y0, y1, radius, shader, mat = 1) {
  const r = Math.ceil(radius);
  const r2 = radius * radius;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= r2) {
          setV(g, cx + dx, y, cz + dz, shader, mat);
        }
      }
    }
  }
}

function drawChainSegment(g, x0, y0, z0, x1, y1, z1, pal) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    const alt = i % 2 === 0;
    setV(g, cx, cy, cz, alt ? pal.ironSteel : pal.ironDark, 'metal');
  }
}

function buildBrassWeight(g, cx, yBase, cz, radius, height, pal) {
  fillCylinderY(g, cx, cz, yBase, yBase + 1, radius + 0.5, pal.brassDark, 'metal');
  fillCylinderY(g, cx, cz, yBase + 2, yBase + height - 2, radius, pal.brassMid, 'metal');
  fillCylinderY(g, cx, cz, yBase + height - 1, yBase + height - 1, radius - 0.5, pal.brassBright, 'metal');
  // Top lifting ring knob
  fillCylinderY(g, cx, cz, yBase + height, yBase + height + 1, Math.max(1, radius * 0.4), pal.brassDark, 'metal');
  fillCylinderY(g, cx, cz, yBase + height + 2, yBase + height + 3, Math.max(1.2, radius * 0.55), pal.brassBright, 'metal');
}

export function build(idArg = entryId, ctx = {}) {
  const targetId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : ctx || {};
  const isLod1 = (effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Chiselled Deepwell stone bench base & tabletop (ashlar / stone)
    stoneDeep: paint('ashlar', 0x2b303a),
    stoneMid: paint('ashlar', 0x454d5c),
    stoneLight: paint('ashlar', 0x626c7d),
    stoneTrim: paint('ashlar', 0x7e899c),

    // Forged-iron fulcrum column, chains & rack straps (forged_metal / iron)
    ironDark: paint('metal', 0x22262e),
    ironMid: paint('metal', 0x3e4552),
    ironSteel: paint('metal', 0x707b8f),
    silverNeedle: paint('metal', 0xcad6e6),

    // Cast bronze beam, pans, graduated dial & calibrated brass weights (brass / metal)
    brassDark: paint('metal', 0x7a5724),
    brassMid: paint('metal', 0xb88738),
    brassBright: paint('metal', 0xe8bc5b),

    // Dark walnut/oak spare-weight rack shelves (timber)
    woodDark: paint('timber', 0x4a3322),
    woodMid: paint('timber', 0x6b4b32),

    // Frost-cyan balance calibration rune gem & counterweight veins (emissive_rune)
    runeDeep: paint('glaze', 0x1ea8c7),
    runeGlow: paint('glaze', 0x7ef2ff),
    runeWhite: paint('glaze', 0xe0ffff),
  };

  // =========================================================================
  // 1. GROUNDED CHISELLED STONE TWIN-PILLAR BENCH BASE & TABLETOP (y = 0..34)
  // =========================================================================
  // Broad stepped floor plinth (grounded at y = 0..4)
  fillBoxPainted(g, 8, 0, 12, 98, 2, 54, pal.stoneDeep, 'stone');
  fillBoxPainted(g, 10, 3, 14, 96, 4, 52, pal.stoneMid, 'stone');

  // Twin chiselled stone pedestal pillars (Left: x=14..30, Right: x=66..82, y=5..28)
  for (const [px0, px1] of [
    [14, 30],
    [66, 82],
  ]) {
    fillBoxPainted(g, px0 - 1, 5, 17, px1 + 1, 8, 49, pal.stoneTrim, 'stone');
    fillBoxPainted(g, px0, 9, 19, px1, 25, 47, pal.stoneMid, 'stone');
    // Recessed fluted vertical panels on pillar front/rear
    g.clearBox(px0 + 4, 11, 47, px1 - 4, 23, 47);
    g.clearBox(px0 + 4, 11, 19, px1 - 4, 23, 19);
    fillBoxPainted(g, px0 + 4, 11, 46, px1 - 4, 23, 46, pal.stoneDeep, 'stone');
    fillBoxPainted(g, px0 + 4, 11, 20, px1 - 4, 23, 20, pal.stoneDeep, 'stone');
    // Upper stone capital molding
    fillBoxPainted(g, px0 - 1, 26, 17, px1 + 1, 28, 49, pal.stoneTrim, 'stone');
  }

  // Low arched stone stretcher & under-bench brace connecting the twin pillars (y = 22..28)
  fillBoxPainted(g, 30, 23, 24, 66, 28, 42, pal.stoneDeep, 'stone');
  for (let dx = -14; dx <= 14; dx += 1) {
    const arcY = 23 + Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)) * 0.28);
    g.clearBox(SCALE_CX + dx, 23, 24, SCALE_CX + dx, arcY, 42);
  }

  // Heavy beveled chiselled stone workbench tabletop slab (x = 9..87, y = 29..34, z = 14..52)
  fillBoxPainted(g, 10, 29, 15, 86, 30, 51, pal.stoneMid, 'stone');
  fillBoxPainted(g, 9, 31, 14, 87, 33, 52, pal.stoneLight, 'stone');
  fillBoxPainted(g, 10, 34, 15, 86, 34, 51, pal.stoneTrim, 'stone');

  // Inlaid brass calibration rule & engraved scale ticks along front bench edge (z = 50..51, y = 34)
  fillBoxPainted(g, 16, 34, 50, 80, 34, 51, pal.brassDark, 'metal');
  for (let tx = 18; tx <= 78; tx += 4) {
    setV(g, tx, 34, 51, tx === SCALE_CX ? pal.runeGlow : pal.brassBright, tx === SCALE_CX ? 'emissive' : 'metal');
  }

  // =========================================================================
  // 2. CENTRAL FULCRUM PILLAR, GRADUATED DIAL ARC & POINTER NEEDLE (y = 35..98)
  // =========================================================================
  // Bolted octagonal bronze rosette baseplate on bench center
  fillCylinderY(g, SCALE_CX, CZ, 35, 37, 8.5, pal.ironDark, 'metal');
  fillCylinderY(g, SCALE_CX, CZ, 38, 40, 6.5, pal.brassMid, 'metal');
  // Central tapered forged-iron & bronze balance column (y = 41..80)
  fillCylinderY(g, SCALE_CX, CZ, 41, 58, 4.2, pal.ironMid, 'metal');
  fillCylinderY(g, SCALE_CX, CZ, 56, 58, 5.0, pal.brassBright, 'metal');
  fillCylinderY(g, SCALE_CX, CZ, 59, 77, 3.2, pal.ironDark, 'metal');
  // Twin bronze fulcrum yoke cheeks cradling the beam pivot (y = 75..84)
  fillBoxPainted(g, SCALE_CX - 3, 75, CZ - 5, SCALE_CX + 3, 83, CZ - 3, pal.brassMid, 'metal');
  fillBoxPainted(g, SCALE_CX - 3, 75, CZ + 3, SCALE_CX + 3, 83, CZ + 5, pal.brassMid, 'metal');
  // Horizontal steel fulcrum pivot pin
  fillBoxPainted(g, SCALE_CX - 1, 79, CZ - 6, SCALE_CX + 1, 80, CZ + 6, pal.silverNeedle, 'metal');

  // Graduated bronze pointer dial arch & vertical index needle crowning the fulcrum (y = 83..99)
  fillBoxPainted(g, SCALE_CX - 2, 83, CZ - 2, SCALE_CX + 2, 86, CZ + 2, pal.ironDark, 'metal');
  for (let deg = -55; deg <= 55; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const ax = Math.round(SCALE_CX + Math.sin(rad) * 11);
    const ay = Math.round(84 + Math.cos(rad) * 11);
    const isTick = deg % 15 === 0;
    fillBoxPainted(g, ax, ay, CZ - 1, ax, ay + 1, CZ + 1, isTick ? pal.brassBright : pal.brassDark, 'metal');
  }
  // Vertical silver-steel balance pointer needle + glowing zero-alignment cyan rune gem at apex
  fillBoxPainted(g, SCALE_CX, 84, CZ, SCALE_CX, 95, CZ, pal.silverNeedle, 'metal');
  fillBoxPainted(g, SCALE_CX - 1, 95, CZ - 1, SCALE_CX + 1, 98, CZ + 1, pal.runeGlow, 'emissive');
  setV(g, SCALE_CX, 99, CZ, pal.runeWhite, 'emissive');

  // =========================================================================
  // 3. EQUAL-ARM FORGED-IRON & BRONZE BALANCE BEAM (x = 16..80, y = 76..83)
  // =========================================================================
  const leftPanX = 19;
  const rightPanX = 77;
  for (let x = leftPanX - 2; x <= rightPanX + 2; x += 1) {
    const dist = Math.abs(x - SCALE_CX);
    const halfH = dist < 8 ? 3 : dist < 20 ? 2 : 1;
    fillBoxPainted(g, x, 79 - halfH, CZ - 2, x, 79 + halfH, CZ + 2, pal.brassMid, 'metal');
    // Forged-iron upper & lower chord ribs
    setV(g, x, 79 + halfH, CZ, pal.ironDark, 'metal');
    setV(g, x, 79 - halfH, CZ, pal.ironDark, 'metal');
    if (!isLod1 && dist % 6 === 0) {
      setV(g, x, 79, CZ + 2, pal.brassBright, 'metal');
      setV(g, x, 79, CZ - 2, pal.brassBright, 'metal');
    }
  }
  // Decorative upturned bronze hook finials & suspension rings at both beam ends
  for (const bx of [leftPanX, rightPanX]) {
    fillBoxPainted(g, bx - 2, 77, CZ - 2, bx + 2, 81, CZ + 2, pal.brassBright, 'metal');
    fillBoxPainted(g, bx - 1, 74, CZ - 1, bx + 1, 76, CZ + 1, pal.ironSteel, 'metal');
  }

  // =========================================================================
  // 4. TWIN CHAIN-SUSPENDED BRONZE SCALE PANS + BRASS WEIGHTS & RUNIC STONE
  // =========================================================================
  const panY = 47;
  const panR = 10.5;
  for (const px of [leftPanX, rightPanX]) {
    // 3 converging forged-iron suspension chains from beam ring (y=75) to pan rim (y=50)
    const anchors = [
      [px, CZ - 9],
      [px - 8, CZ + 5],
      [px + 8, CZ + 5],
    ];
    for (const [ax, az] of anchors) {
      drawChainSegment(g, px, 75, CZ, ax, panY + 3, az, pal);
      setV(g, ax, panY + 3, az, pal.brassBright, 'metal');
    }

    // Heavy dish-rimmed cast-bronze weighing pan (y = 46..50)
    fillCylinderY(g, px, CZ, panY - 1, panY, panR - 2.5, pal.brassDark, 'metal');
    fillCylinderY(g, px, CZ, panY + 1, panY + 1, panR - 0.5, pal.brassMid, 'metal');
    // Raised dish lip ring
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= panR - 1.5 && r <= panR + 0.3) {
          setV(g, px + dx, panY + 2, CZ + dz, pal.brassBright, 'metal');
          setV(g, px + dx, panY + 3, CZ + dz, pal.brassDark, 'metal');
        }
      }
    }
  }

  // Left Pan: 3 graduated calibrated cylindrical brass weights with lifting knobs
  buildBrassWeight(g, leftPanX - 3, panY + 2, CZ - 2, 3.6, 11, pal);
  buildBrassWeight(g, leftPanX + 4, panY + 2, CZ - 1, 2.8, 8, pal);
  buildBrassWeight(g, leftPanX + 1, panY + 2, CZ + 5, 2.2, 6, pal);

  // Right Pan: Faceted dark-basalt runic counterweight stone with glowing cyan rune veins
  for (let y = panY + 2; y <= panY + 15; y += 1) {
    const dy = y - (panY + 8);
    const maxR = Math.max(2.2, 6.4 - Math.abs(dy) * 0.52);
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > maxR * 1.38 || Math.hypot(dx, dz) > maxR) continue;
        const onShell = Math.hypot(dx, dz) >= maxR - 1.1;
        const isRune =
          onShell &&
          ((Math.abs(dy) <= 1 && (Math.abs(dx) <= 2 || Math.abs(dz) <= 2)) ||
            (Math.abs(dx) <= 1 && Math.abs(dy) <= 4));
        if (isRune) {
          setV(g, rightPanX + dx, y, CZ + dz, dy === 0 ? pal.runeGlow : pal.runeDeep, 'emissive');
        } else {
          setV(g, rightPanX + dx, y, CZ + dz, dy > 3 ? pal.stoneLight : pal.stoneDeep, 'stone');
        }
      }
    }
  }

  // =========================================================================
  // 5. SIDE SPARE-WEIGHT RACK ATTACHED TO RIGHT BENCH FLANK (x = 86..101, y = 5..40)
  // =========================================================================
  // Forged-iron vertical rack posts grounded on right plinth extension
  for (const rz of [18, 48]) {
    fillBoxPainted(g, 87, 5, rz - 1, 89, 36, rz + 1, pal.ironDark, 'metal');
    fillBoxPainted(g, 97, 5, rz - 1, 99, 36, rz + 1, pal.ironDark, 'metal');
    // Side iron tie-bars
    fillBoxPainted(g, 87, 14, rz, 99, 15, rz, pal.ironMid, 'metal');
    fillBoxPainted(g, 87, 26, rz, 99, 27, rz, pal.ironMid, 'metal');
  }
  // Two dark-oak shelf decks holding spare calibrated brass & iron weights
  fillBoxPainted(g, 87, 15, 18, 99, 17, 48, pal.woodMid, 'timber');
  fillBoxPainted(g, 87, 27, 18, 99, 29, 48, pal.woodDark, 'timber');
  // Spare brass weights neatly lined up on upper & lower shelves
  buildBrassWeight(g, 93, 30, 24, 3.2, 8, pal);
  buildBrassWeight(g, 93, 30, 34, 2.6, 7, pal);
  buildBrassWeight(g, 93, 30, 43, 2.2, 5, pal);
  buildBrassWeight(g, 93, 18, 26, 3.4, 7, pal);
  buildBrassWeight(g, 93, 18, 39, 3.0, 6, pal);

  effectiveCtx?.inspectGrid?.(g, 'root');
  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
    roughness: 0.68,
    metalness: 0.40,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  const beamG = grid(8, 4, 4, VS);
  beamG.box(0, 1, 1, 7, 2, 2, pal.brassBright, 'metal');
  attachKineticNode(handle, 'balance_scale_beam', beamG, [-0.07, 1.12, 0], effectiveCtx?.lod >= 1 ? 2 : 1, 'metal');
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;

function attachKineticNode(handle, name, subGrid, pos, lodStep = 1, fallbackMat = 'brass') {
  const m = subGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.72,
    heightGroundShade: 0,
    pivotOrigin: 'center',
  });
  const buffers = m.buffers.map((b) => ({
    ...b,
    name: b.materialKey || b.name || fallbackMat,
    materialKey: b.materialKey || fallbackMat,
  }));
  const child = {
    isObject3D: true,
    type: 'Group',
    name,
    position: { x: pos[0], y: pos[1], z: pos[2] },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (handle?.object3D && Array.isArray(handle.object3D.children)) {
    handle.object3D.children.push(child);
  }
  let cv = 0;
  let cd = 0;
  for (const buf of buffers) {
    const p = buf?.positions;
    if (p && p.length > 0) { cv += Math.floor(p.length / 3); cd += 1; }
  }
  if (handle?.stats && Number.isFinite(handle.stats.vertexCount) && Number.isFinite(handle.stats.drawCalls)) {
    handle.stats = { ...handle.stats, vertexCount: handle.stats.vertexCount + cv, drawCalls: handle.stats.drawCalls + cd };
  }
  return handle;
}
