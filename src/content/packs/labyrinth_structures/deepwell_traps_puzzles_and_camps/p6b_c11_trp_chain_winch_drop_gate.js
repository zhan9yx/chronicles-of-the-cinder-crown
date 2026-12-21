/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_chain_winch_drop_gate.js
 * Pack: pack_c11_deepwell_traps_puzzles_and_camps (P6B05 Seat 5)
 * Standalone hard-surface micro-voxel trap prop:
 * `c11_trp_chain_winch_drop_gate` (链条绞盘落闸门机关 / Chain-Winch Spiked Drop-Gate Mechanism).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar / stone: grounded stepped basalt threshold plinth, twin heavy jamb pillars, recessed drop-slot & stepped lintel
 *  - forged_metal / iron: serrated spiked portcullis drop-gate grille, vertical guide rails, suspension chains, winch gearbox & spoked cast-iron handwheel
 *  - brass / metal: overhead chain sheaves, meshed spur gear, ratchet locking pawl, central bronze heraldic plaque & collar rivets
 *  - timber: turned oak handwheel crank grip
 *  - emissive_rune: amber warning rune stones flanking the lintel plaque & winch ratchet lock indicator
 *
 * Pure deterministic hard-surface micro-voxel craft at VS = 0.015m with 1-voxel paint() sampling,
 * grounded at y = 0, zero Three.js imports, zero static water voxels, zero top-level sync builds.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_chain_winch_drop_gate';
export const id = entryId;

const VS = 0.015; // 1.5cm micro-voxel -> ~1.44m x 1.62m x 0.66m
const GRID_W = 104;
const GRID_H = 112;
const GRID_D = 64;
const CZ = 32;

const SIZE_M = Object.freeze([1.44, 1.62, 0.66]);

export const spec = Object.freeze({
  id: entryId,
  name: '链条绞盘落闸门机关',
  nameEn: 'Chain-Winch Spiked Drop-Gate Mechanism',
  category: 'prop',
  subCategory: 'deepwell_physical_trap',
  polityId: 'marches_ironthorn',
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
  tags: Object.freeze(['deepwell_trap', 'drop_gate', 'chain_winch', 'ratchet_pawl', 'portcullis']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'deepwell_physical_trap',
  functionalSlotType: 'deepwell_drop_gate',
  socketRole: 'crank_chain_winch',
  actionId: 'release_or_hoist_drop_gate',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_winch_handwheel',
      role: 'crank_chain_winch',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.78, y: 0, z: 0.18 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.64, y: 0.44, z: 0.02 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.90, y: 0, z: 0.24 }) }),
    }),
    Object.freeze({
      id: 'sock_drop_gate_threshold',
      role: 'inspect_drop_slot',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0.32, z: 0.20 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 0.68 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_winch_handwheel","kind":"control","socket":"sock_winch_handwheel","at":[0.64,0.44,0.02],"rotation":[0,0,0,1]}),
    Object.freeze({"id":"port_drop_gate_hazard","kind":"control","socket":"sock_drop_gate_threshold","at":[-0.08,0.68,0],"rotation":[0,0,0,1]}),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'chain_winch_handwheel',
    node: 'chain_winch_handwheel',
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    speedRadPerSec: 1.2,
    pivot: Object.freeze([0.64, 0.44, 0]),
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

function drawChainLine(g, x0, y0, z0, x1, y1, z1, pal, isLod1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    const phase = Math.floor((t * len) / 2.5) % 2;
    setV(g, cx, cy, cz, phase === 0 ? pal.ironMid : pal.ironDark, 'metal');
    if (phase === 0) {
      setV(g, cx, cy, cz + 1, pal.ironSteel, 'metal');
    } else {
      setV(g, cx + 1, cy, cz, pal.ironDark, 'metal');
    }
    if (!isLod1 && i % 5 === 0) {
      setV(g, cx, cy, cz, pal.ironSteel, 'metal');
    }
  }
}

function drawSpurGearX(g, x0, x1, cy, cz, radius, teeth, shader, hubShader) {
  for (let x = x0; x <= x1; x += 1) {
    for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
      for (let dz = -radius - 2; dz <= radius + 2; dz += 1) {
        const r = Math.hypot(dy, dz);
        const angle = Math.atan2(dz, dy);
        const toothBump = Math.cos(angle * teeth) > 0.25 ? 1.7 : 0;
        if (r <= radius + toothBump) {
          const isHub = r <= 2.4;
          const isCutout = r > 3.2 && r < radius - 2.3 && Math.abs(Math.sin(angle * 2)) > 0.35;
          if (!isCutout) {
            setV(g, x, cy + dy, cz + dz, isHub ? hubShader : shader, 'metal');
          }
        }
      }
    }
  }
}

function drawSpurGearZ(g, cx, cy, z0, z1, radius, teeth, shader, hubShader) {
  for (let z = z0; z <= z1; z += 1) {
    for (let dy = -radius - 2; dy <= radius + 2; dy += 1) {
      for (let dx = -radius - 2; dx <= radius + 2; dx += 1) {
        const r = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const toothBump = Math.cos(angle * teeth) > 0.25 ? 1.6 : 0;
        if (r <= radius + toothBump) {
          const isHub = r <= 2.2;
          setV(g, cx + dx, cy + dy, z, isHub ? hubShader : shader, 'metal');
        }
      }
    }
  }
}


function ensureKineticChildren(handle, parts) {
  const root = handle?.object3D;
  if (!root || !Array.isArray(parts) || parts.length === 0) return handle;
  if (!Array.isArray(root.children)) root.children = [];
  const existing = new Set();
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (n.name) existing.add(n.name);
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  };
  walk(root);
  for (const p of parts) {
    if (!p?.node || existing.has(p.node)) continue;
    const piv = Array.isArray(p.pivot) && p.pivot.length === 3 ? p.pivot : [0, 0, 0];
    let child;
    if (typeof root.constructor === 'function' && root.constructor !== Object) {
      child = new root.constructor();
      child.name = p.node;
      child.position.set(piv[0], piv[1], piv[2]);
    } else {
      child = {
        isObject3D: true,
        type: 'Group',
        name: p.node,
        position: { x: piv[0], y: piv[1], z: piv[2] },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        children: [],
      };
    }
    if (typeof root.add === 'function' && child.isObject3D) root.add(child);
    else root.children.push(child);
    existing.add(p.node);
  }
  return handle;
}

export function build(idArg = entryId, ctx = {}) {
  const targetId = typeof idArg === 'string' && idArg.trim() ? idArg : entryId;
  const effectiveCtx = typeof idArg === 'object' && idArg !== null ? idArg : ctx || {};
  const isLod1 = (effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Deepwell basalt gatehouse plinth, jambs & lintel (ashlar / stone)
    basaltDeep: paint('ashlar', 0x262930),
    basaltMid: paint('ashlar', 0x3b404a),
    basaltLight: paint('ashlar', 0x545b68),
    stoneTrim: paint('ashlar', 0x6f7787),

    // Forged-iron portcullis grille, spikes, chains, gearbox & handwheel (forged_metal / iron)
    ironDark: paint('metal', 0x22262d),
    ironMid: paint('metal', 0x3e4552),
    ironSteel: paint('metal', 0x6b7585),
    bladeEdge: paint('metal', 0xc9d4e3),

    // Cast bronze sheaves, plaque, gear & ratchet pawl (brass / metal)
    brassDark: paint('metal', 0x7d5824),
    brassMid: paint('metal', 0xb88635),
    brassBright: paint('metal', 0xe5b755),

    // Turned oak crank grip (timber)
    oakGrip: paint('timber', 0x7a5130),

    // Amber warning rune stones & lock indicator (emissive_rune)
    runeAmber: paint('glaze', 0xf59e2d),
    runeBright: paint('glaze', 0xffe27a),
  };

  // =========================================================================
  // 1. GROUNDED STEPPED BASALT THRESHOLD PLINTH & DROP-GATE RECEIVER SLOT (y = 0..7)
  // =========================================================================
  fillBoxPainted(g, 6, 0, 14, 98, 3, 50, pal.basaltDeep, 'stone');
  fillBoxPainted(g, 8, 4, 16, 96, 6, 48, pal.basaltMid, 'stone');
  fillBoxPainted(g, 10, 7, 18, 94, 7, 46, pal.basaltLight, 'stone');

  // Recessed iron-lined impact slot in the threshold directly under the spiked gate
  g.clearBox(24, 5, CZ - 2, 68, 7, CZ + 2);
  fillBoxPainted(g, 24, 4, CZ - 3, 68, 7, CZ - 3, pal.ironDark, 'metal');
  fillBoxPainted(g, 24, 4, CZ + 3, 68, 7, CZ + 3, pal.ironDark, 'metal');

  // Threshold warning brass studs along front & back kerb
  if (!isLod1) {
    for (let sx = 24; sx <= 68; sx += 8) {
      setV(g, sx, 8, 46, pal.brassMid, 'metal');
      setV(g, sx, 8, 18, pal.brassMid, 'metal');
    }
  }

  // =========================================================================
  // 2. MASSIVE BASALT GATEHOUSE JAMBS, LINTEL, BRONZE PLAQUE & WARNING RUNES (y = 7..108)
  // =========================================================================
  for (const [jx0, jx1] of [
    [11, 23],
    [69, 81],
  ]) {
    // Stepped jamb base collar (y = 7..16)
    fillBoxPainted(g, jx0 - 1, 7, 19, jx1 + 1, 14, 45, pal.basaltMid, 'stone');
    fillBoxPainted(g, jx0 - 2, 15, 18, jx1 + 2, 16, 46, pal.stoneTrim, 'stone');

    // Main chamfered jamb shaft (y = 17..91)
    for (let y = 17; y <= 91; y += 1) {
      const isStrap = y === 28 || y === 48 || y === 68 || y === 86;
      for (let z = 20; z <= 44; z += 1) {
        for (let x = jx0; x <= jx1; x += 1) {
          const onCorner = (x === jx0 || x === jx1) && (z === 20 || z === 44);
          if (onCorner) continue;
          const onSkin = x === jx0 || x === jx1 || z === 20 || z === 44;
          if (isStrap && onSkin) {
            g.set(x, y, z, pal.ironMid(x, y, z), 'metal');
          } else {
            g.set(x, y, z, (y % 12 === 0 ? pal.stoneTrim : pal.basaltMid)(x, y, z), 'stone');
          }
        }
      }
    }
  }

  // Carve inner vertical iron guide-slots on both jamb inner faces (y = 8..92, z = CZ-2..CZ+2)
  g.clearBox(21, 8, CZ - 2, 23, 92, CZ + 2);
  g.clearBox(69, 8, CZ - 2, 71, 92, CZ + 2);
  fillBoxPainted(g, 20, 8, CZ - 3, 21, 92, CZ + 3, pal.ironDark, 'metal');
  fillBoxPainted(g, 71, 8, CZ - 3, 72, 92, CZ + 3, pal.ironDark, 'metal');

  // Heavy stepped basalt lintel crowning the gatehouse (y = 92..106)
  fillBoxPainted(g, 9, 92, 19, 83, 102, 45, pal.basaltMid, 'stone');
  fillBoxPainted(g, 7, 103, 17, 85, 106, 47, pal.stoneTrim, 'stone');
  // Forged-iron lintel clamp brackets
  for (const bx of [15, 32, 60, 77]) {
    fillBoxPainted(g, bx - 1, 91, 18, bx + 1, 104, 46, pal.ironDark, 'metal');
  }

  // Central relief cast-bronze heraldic plaque on front & back of lintel (x = 36..56, y = 94..101)
  for (const pz of [46, 18]) {
    fillBoxPainted(g, 36, 94, pz, 56, 101, pz, pal.brassDark, 'metal');
    fillBoxPainted(g, 37, 95, pz + (pz > CZ ? 1 : -1), 55, 100, pz + (pz > CZ ? 1 : -1), pal.brassMid, 'metal');
    // Relief ironthorn diamond crest on plaque
    fillBoxPainted(g, 44, 96, pz + (pz > CZ ? 1 : -1), 48, 99, pz + (pz > CZ ? 1 : -1), pal.brassBright, 'metal');
  }

  // Twin glowing amber warning rune stones embedded in front lintel flanking the plaque
  for (const rx of [25, 67]) {
    fillBoxPainted(g, rx - 3, 94, 45, rx + 3, 100, 46, pal.ironDark, 'metal');
    fillBoxPainted(g, rx - 2, 95, 46, rx + 2, 99, 46, pal.runeAmber, 'emissive');
    setV(g, rx, 97, 46, pal.runeBright, 'emissive');
  }

  // =========================================================================
  // 3. SUSPENDED FORGED-IRON SPIKED DROP-GATE GRILLE (y = 39..91)
  // =========================================================================
  // Horizontal iron gate crossbars (riding inside the jamb slots x = 22..70)
  for (const hy of [52, 65, 78, 88]) {
    fillBoxPainted(g, 22, hy, CZ - 2, 70, hy + 2, CZ + 2, pal.ironDark, 'metal');
    fillBoxPainted(g, 24, hy + 1, CZ + 2, 68, hy + 1, CZ + 2, pal.ironSteel, 'metal');
  }

  // 7 vertical portcullis iron bars with forged downward steel spikes at bottom edge (y = 39..91)
  const barXs = [27, 33, 39, 46, 53, 59, 65];
  for (let i = 0; i < barXs.length; i += 1) {
    const bx = barXs[i];
    fillBoxPainted(g, bx - 1, 50, CZ - 1, bx + 1, 91, CZ + 1, pal.ironMid, 'metal');
    // Riveted brass intersection bosses
    if (!isLod1) {
      for (const hy of [53, 66, 79, 89]) {
        setV(g, bx, hy, CZ + 2, pal.brassMid, 'metal');
        setV(g, bx, hy, CZ - 2, pal.brassMid, 'metal');
      }
    }
    // Serrated downward tempered-steel spikes (alternating slightly for aggressive silhouette)
    const tipY = i % 2 === 0 ? 39 : 41;
    fillBoxPainted(g, bx - 1, tipY + 4, CZ - 1, bx + 1, 50, CZ + 1, pal.ironSteel, 'metal');
    fillBoxPainted(g, bx, tipY + 1, CZ - 1, bx, tipY + 4, CZ + 1, pal.bladeEdge, 'metal');
    setV(g, bx, tipY, CZ, pal.bladeEdge, 'metal');
  }

  // Overhead twin bronze chain sheaves mounted atop lintel (y = 106..111) + suspension chains
  for (const sx of [33, 59, 84]) {
    fillBoxPainted(g, sx - 3, 106, CZ - 3, sx + 3, 108, CZ + 3, pal.ironDark, 'metal');
    drawSpurGearZ(g, sx, 108, CZ - 1, CZ + 1, 3, 8, pal.brassMid, pal.brassBright);
  }
  // Vertical chains lifting gate from y=90 up through lintel to sheaves, then across to right winch
  drawChainLine(g, 33, 90, CZ, 33, 108, CZ, pal, isLod1);
  drawChainLine(g, 59, 90, CZ, 59, 108, CZ, pal, isLod1);
  drawChainLine(g, 33, 109, CZ, 84, 109, CZ, pal, isLod1);
  drawChainLine(g, 84, 108, CZ, 88, 36, CZ, pal, isLod1);

  // =========================================================================
  // 4. SIDE DUAL-GEAR CHAIN WINCH HOUSING, CAST-IRON HANDWHEEL & RATCHET PAWL (x = 80..101)
  // =========================================================================
  // Heavy bolted cast-iron winch side-frames mounted on right plinth (x = 81..94, y = 7..40)
  fillBoxPainted(g, 81, 7, 21, 95, 11, 43, pal.ironDark, 'metal');
  fillBoxPainted(g, 82, 12, 22, 93, 38, 25, pal.ironMid, 'metal');
  fillBoxPainted(g, 82, 12, 39, 93, 38, 42, pal.ironMid, 'metal');
  // Top arched iron hood braces connecting the winch cheek plates
  fillBoxPainted(g, 82, 37, 22, 93, 40, 26, pal.ironDark, 'metal');
  fillBoxPainted(g, 82, 37, 38, 93, 40, 42, pal.ironDark, 'metal');

  // Horizontal chain winding drum & steel axle inside the housing (y = 22..34, z = 25..39)
  fillBoxPainted(g, 84, 24, 25, 92, 32, 39, pal.ironDark, 'metal');
  for (let z = 26; z <= 38; z += 2) {
    fillBoxPainted(g, 83, 25, z, 93, 31, z, pal.ironSteel, 'metal');
  }
  // Main horizontal winch drive shaft extending out to +X for handwheel
  fillBoxPainted(g, 80, 27, CZ - 1, 99, 29, CZ + 1, pal.ironSteel, 'metal');

  // Dual meshed spur gears on front cheek face (z = 43..45)
  drawSpurGearZ(g, 88, 28, 43, 45, 7, 12, pal.brassMid, pal.ironDark);
  drawSpurGearZ(g, 86, 16, 43, 45, 4, 8, pal.ironSteel, pal.brassBright);

  // Bronze ratchet locking pawl pivoted above the main gear with amber lock-indicator gem
  fillBoxPainted(g, 81, 35, 43, 89, 38, 45, pal.brassBright, 'metal');
  fillBoxPainted(g, 80, 34, 42, 83, 39, 46, pal.ironDark, 'metal');
  setV(g, 81, 36, 46, pal.runeBright, 'emissive');
  setV(g, 82, 36, 46, pal.runeAmber, 'emissive');

  // Spoked cast-iron handwheel on +X side (x = 96..98, cy = 28, cz = CZ, r = 10)
  for (let dy = -10; dy <= 10; dy += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      const r = Math.hypot(dy, dz);
      const onRim = r >= 8.2 && r <= 10.2;
      const onHub = r <= 2.6;
      const onSpoke =
        r < 8.5 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1);
      if (onRim || onHub || onSpoke) {
        const col = onHub ? pal.brassMid : onRim ? pal.ironDark : pal.ironMid;
        setV(g, 96, 28 + dy, CZ + dz, col, 'metal');
        setV(g, 97, 28 + dy, CZ + dz, onRim ? pal.ironSteel : col, 'metal');
      }
    }
  }
  // Turned oak crank handle projecting from handwheel rim
  fillBoxPainted(g, 98, 36, CZ - 1, 102, 38, CZ + 1, pal.oakGrip, 'timber');
  setV(g, 103, 37, CZ, pal.brassBright, 'metal');

  effectiveCtx?.inspectGrid?.(g, 'root');
  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
    roughness: 0.70,
    metalness: 0.42,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return ensureKineticChildren(handle, kineticParts);
}

export const buildVisual = build;
export default build;
