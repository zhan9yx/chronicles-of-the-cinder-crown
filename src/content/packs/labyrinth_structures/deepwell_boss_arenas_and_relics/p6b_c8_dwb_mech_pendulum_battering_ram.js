/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p6b_c8_dwb_mech_pendulum_battering_ram.js
 * Pack: pack_c8_deepwell_boss_arenas_and_relics (P6B02 Seat 5)
 * Asset: c8_dwb_mech_pendulum_battering_ram (钟摆撞击锤 / Pendulum Battering Ram Gantry).
 *
 * Semantic Material Map (per docs/architecture_research/semantic_material_table.json):
 *  - ashlar / stone: stepped Deepwell basalt twin plinths, threshold runner track & anchor blocks
 *  - timber / endgrain: heavy ironbound oak A-frame gantry columns, diagonal struts, crossbeam & ram core
 *  - forged_metal / iron: baseplate brackets, bolted column collars, rivets, V-suspension chains, pivot axle & rear catch-hook
 *  - brass / metal: cast-bronze square-nosed battering ram head, relief striking bosses & finial caps
 *  - emissive_rune: inlaid amber-gold swing-arc calibration strip & bronze cheek rune grooves
 *
 * Pure deterministic hard-surface micro-voxel craft at VS = 0.02m (1/50m) with 1-voxel paint() sampling,
 * grounded solidly at y = 0, zero Three.js imports, zero static water voxels, zero top-level sync builds.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_pendulum_battering_ram';
export const id = entryId;

const VS = 0.02; // 20mm (1/50m) high-precision micro-voxel grain
const GRID_W = 86; // 1.72m
const GRID_H = 96; // 1.92m
const GRID_D = 58; // 1.16m
const CX = 43;
const CZ = 29;

const SIZE_M = Object.freeze([1.68, 1.88, 1.12]);

export const spec = Object.freeze({
  id: entryId,
  name: '钟摆撞击锤',
  nameEn: 'Pendulum Battering Ram Gantry',
  lore: '六十层古刑械厅高悬于双柱横梁下的青铜方头摆锤，射断挂钩铁链即可借沉重摆幅正面撞翻重甲首领。',
  category: 'prop',
  subCategory: 'deepwell_arena_mechanism',
  polityId: 'marches_ironthorn',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  sizeM: SIZE_M,
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'timber',
    'endgrain',
    'forged_metal',
    'iron',
    'brass',
    'metal',
    'emissive_rune',
  ]),
  tags: Object.freeze(['labyrinth_structures', 'deepwell_arena', 'pendulum_ram', 'heavy_knockdown']),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'pendulum_battering_ram_head',
    node: 'pendulum_battering_ram_head',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitudeRad: 0.22,
    speedRadPerSec: 1.45,
    pivot: Object.freeze([0, 1.62, 0]),
  }),
]);

export const propMeta = Object.freeze({
  category: 'prop',
  role: 'boss_arena_mechanism',
  style: 'ironthorn_pendulum_ram_gantry',
  bossArenaMechanismMeta: Object.freeze({
    deepwellFloor: 60,
    arenaTheme: 'iron_gauntlet_wardroom',
    triggerAction: 'release_overhead_catch_hook',
    tacticalEffectTag: 'pendulum_arc_armor_shatter',
    staggerBreakable: true,
    counterSkillTag: 'DEX_timing_tripwire',
    cooldownRounds: 4,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pendulum_ram_release_rear',
      role: 'release_catch_hook',
      actionId: 'release_overhead_catch_hook',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.92 }), facingDeg: 0 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.16, z: -0.42 }), facingDeg: 0 }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.08 }), facingDeg: 180 }),
    }),
    Object.freeze({
      id: 'sock_pendulum_ram_impact_front',
      role: 'inspect_strike_zone',
      actionId: 'aim_pendulum_arc',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }), facingDeg: 180 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.72, z: 0.52 }), facingDeg: 180 }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.12 }), facingDeg: 0 }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_release_catch_hook","kind":"control","socket":"sock_pendulum_ram_release_rear","at":[0,1.16,-0.42]}),
    Object.freeze({"id":"port_ram_strike_arc","kind":"control","socket":"sock_pendulum_ram_impact_front","at":[0,0.72,0.52]}),
  ]),
});

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setV(g, x, y, z, shader, mat = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  const col = typeof shader === 'function' ? shader(ix, iy, iz) : shader;
  g.set(ix, iy, iz, col, mat);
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

function drawBeam3D(g, x0, y0, z0, x1, y1, z1, rx, ry, rz, shader, mat = 1) {
  const steps = Math.max(
    1,
    Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)) * 1.5)
  );
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    fillBoxPainted(g, cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz, shader, mat);
  }
}

function drawChainLinkSegment(g, x0, y0, z0, x1, y1, z1, pal, isLod1) {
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
    const linkPhase = Math.floor((t * len) / 3) % 2;
    const ironShader = linkPhase === 0 ? pal.ironMid : pal.ironDark;
    // Solid continuous link core so zero detached cells ever occur
    setV(g, cx, cy, cz, ironShader, 'metal');
    if (linkPhase === 0) {
      setV(g, cx - 1, cy, cz, pal.ironLight, 'metal');
      setV(g, cx + 1, cy, cz, pal.ironDark, 'metal');
    } else {
      setV(g, cx, cy, cz - 1, pal.ironLight, 'metal');
      setV(g, cx, cy, cz + 1, pal.ironDark, 'metal');
    }
    if (!isLod1 && i % 4 === 0) {
      setV(g, cx, cy, cz, pal.ironRivet, 'metal');
    }
  }
}

/**
 * 1. Grounded stepped basalt twin plinths, iron threshold runner track & inlaid amber calibration strip (y = 0..9).
 */
function buildGroundedBase(g, pal, isLod1) {
  // Scattered dark arena grit/ash grounded at y = 0 around perimeter
  for (let z = 4; z <= GRID_D - 5; z += 1) {
    for (let x = 3; x <= GRID_W - 4; x += 1) {
      const h = hash2D(x, z, 19);
      const nearFoot =
        (x >= 4 && x <= 29 && z >= 6 && z <= 51) ||
        (x >= 56 && x <= 81 && z >= 6 && z <= 51);
      if (nearFoot && h > (isLod1 ? 0.78 : 0.62)) {
        g.set(x, 0, z, (h > 0.86 ? pal.stoneMid : pal.basaltDeep)(x, 0, z), 'stone');
      }
    }
  }

  // Twin stepped basalt plinth foundations (Left: x=6..27, Right: x=58..79)
  for (const side of [-1, 1]) {
    const px0 = side < 0 ? 6 : 58;
    const px1 = side < 0 ? 27 : 79;
    // Tier 1: broad ground slab (y = 0..3)
    fillBoxPainted(g, px0, 0, 8, px1, 3, 49, pal.basaltDeep, 'stone');
    // Tier 2: chamfered mid masonry course (y = 4..6)
    fillBoxPainted(g, px0 + 1, 4, 10, px1 - 1, 6, 47, pal.basaltMid, 'stone');
    // Tier 3: dressed ashlar cap (y = 7..8)
    fillBoxPainted(g, px0 + 2, 7, 12, px1 - 2, 8, 45, pal.stoneMid, 'stone');

    // Carved stone corner bollards & anchor bolts
    for (const bz of [11, 46]) {
      fillBoxPainted(g, px0 + 2, 7, bz - 2, px0 + 6, 10, bz + 2, pal.stoneLight, 'stone');
      fillBoxPainted(g, px1 - 6, 7, bz - 2, px1 - 2, 10, bz + 2, pal.stoneLight, 'stone');
      if (!isLod1) {
        setV(g, px0 + 4, 11, bz, pal.ironRivet, 'metal');
        setV(g, px1 - 4, 11, bz, pal.ironRivet, 'metal');
      }
    }

    // Heavy forged-iron column shoe plate bolted atop each plinth (y = 9..10)
    const colCx = side < 0 ? 17 : 69;
    fillBoxPainted(g, colCx - 6, 9, CZ - 7, colCx + 6, 10, CZ + 7, pal.ironDark, 'metal');
    fillBoxPainted(g, colCx - 5, 11, CZ - 6, colCx + 5, 11, CZ + 6, pal.ironMid, 'metal');
    // Fore & aft strut footing iron shoes
    for (const sz of [15, 43]) {
      fillBoxPainted(g, colCx - 4, 9, sz - 3, colCx + 4, 10, sz + 3, pal.ironDark, 'metal');
    }
  }

  // Central recessed basalt threshold & swing-arc calibration runner slab (y = 0..2)
  fillBoxPainted(g, 26, 0, 18, 59, 1, 40, pal.basaltDeep, 'stone');
  fillBoxPainted(g, 28, 2, 20, 57, 2, 38, pal.basaltMid, 'stone');
  // Forged-iron floor tie-bars locking left and right plinths together
  for (const tz of [20, 38]) {
    fillBoxPainted(g, 26, 2, tz, 59, 3, tz + 1, pal.ironDark, 'metal');
  }
  // Inlaid amber-gold calibration line along the ram swing centerline (z = 21..37)
  for (let z = 22; z <= 36; z += 1) {
    setV(g, CX - 2, 2, z, pal.bronzeMid, 'metal');
    setV(g, CX + 2, 2, z, pal.bronzeMid, 'metal');
    if (z % 2 === 0) {
      setV(g, CX, 2, z, pal.runeGlow, 'emissive');
      setV(g, CX - 1, 2, z, pal.runeMid, 'emissive');
      setV(g, CX + 1, 2, z, pal.runeMid, 'emissive');
    } else {
      setV(g, CX, 2, z, pal.bronzeDark, 'metal');
    }
  }
}

/**
 * 2. Twin ironbound oak A-frame gantry uprights, diagonal struts, knee-braces & overhead crossbeam (y = 10..92).
 */
function buildGantryFrame(g, pal, isLod1) {
  for (const side of [-1, 1]) {
    const colCx = side < 0 ? 17 : 69;

    // Main vertical oak column (y = 11..83, 7x7 cross-section with chamfered corners)
    for (let y = 11; y <= 83; y += 1) {
      const isBand = y === 14 || y === 30 || y === 48 || y === 66 || y === 78 || y === 79;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
          const x = colCx + dx;
          const z = CZ + dz;
          const onSkin = Math.abs(dx) === 3 || Math.abs(dz) === 3;
          if (isBand && onSkin) {
            g.set(x, y, z, pal.ironMid(x, y, z), 'metal');
          } else {
            const timberFn = (dx + dz) % 2 === 0 ? pal.oakMid : pal.oakDark;
            g.set(x, y, z, timberFn(x, y, z), 'timber');
          }
        }
      }
      // Raised iron rivets on bands
      if (!isLod1 && (y === 30 || y === 48 || y === 66)) {
        for (const r of [-2, 2]) {
          setV(g, colCx + r, y, CZ + 4, pal.ironRivet, 'metal');
          setV(g, colCx + r, y, CZ - 4, pal.ironRivet, 'metal');
        }
      }
    }

    // Fore & aft diagonal A-frame timber struts anchored from plinth shoes (z=15, z=43, y=10) to column (y=64)
    drawBeam3D(g, colCx, 10, 15, colCx, 62, CZ - 3, 2, 2, 2, pal.oakDark, 'timber');
    drawBeam3D(g, colCx, 10, 43, colCx, 62, CZ + 3, 2, 2, 2, pal.oakDark, 'timber');
    // Iron gusset collars where struts meet column
    fillBoxPainted(g, colCx - 3, 59, CZ - 6, colCx + 3, 64, CZ + 6, pal.ironDark, 'metal');

    // Inner diagonal knee-braces supporting the overhead crossbeam (y = 64..79)
    const inward = side < 0 ? 1 : -1;
    drawBeam3D(
      g,
      colCx + inward * 3,
      64,
      CZ,
      colCx + inward * 14,
      78,
      CZ,
      2,
      2,
      2,
      pal.oakMid,
      'timber'
    );
    // Iron L-strap over knee-brace junction
    fillBoxPainted(
      g,
      colCx + inward * 11,
      75,
      CZ - 3,
      colCx + inward * 15,
      79,
      CZ + 3,
      pal.ironMid,
      'metal'
    );

    // Decorative bronze finial cap atop column post above crossbeam (y = 88..94)
    fillBoxPainted(g, colCx - 4, 88, CZ - 4, colCx + 4, 89, CZ + 4, pal.ironDark, 'metal');
    fillBoxPainted(g, colCx - 3, 90, CZ - 3, colCx + 3, 91, CZ + 3, pal.bronzeMid, 'metal');
    fillBoxPainted(g, colCx - 2, 92, CZ - 2, colCx + 2, 93, CZ + 2, pal.bronzeBright, 'metal');
    setV(g, colCx, 94, CZ, pal.giltEdge, 'metal');
  }

  // Massive overhead ironbound oak crossbeam (x = 9..77, y = 78..87, z = 25..33)
  for (let y = 78; y <= 87; y += 1) {
    for (let z = CZ - 4; z <= CZ + 4; z += 1) {
      for (let x = 9; x <= 77; x += 1) {
        const onCap = y === 78 || y === 87 || z === CZ - 4 || z === CZ + 4;
        const isEnd = x <= 11 || x >= 75;
        const isStrap =
          Math.abs(x - 17) <= 1 ||
          Math.abs(x - 31) <= 1 ||
          Math.abs(x - 55) <= 1 ||
          Math.abs(x - 69) <= 1;
        if (isEnd) {
          g.set(x, y, z, (onCap ? pal.bronzeDark : pal.oakEndgrain)(x, y, z), onCap ? 'metal' : 'timber');
        } else if (isStrap && onCap) {
          g.set(x, y, z, pal.ironMid(x, y, z), 'metal');
        } else {
          g.set(x, y, z, (y >= 84 ? pal.oakLight : pal.oakMid)(x, y, z), 'timber');
        }
      }
    }
  }

  // Central bronze-and-iron axle housing & twin chain-sheave drums (x = 30..56, y = 80..91)
  fillBoxPainted(g, 30, 88, CZ - 3, 56, 90, CZ + 3, pal.ironDark, 'metal');
  fillBoxPainted(g, CX - 5, 89, CZ - 4, CX + 5, 92, CZ + 4, pal.bronzeMid, 'metal');
  fillBoxPainted(g, CX - 3, 93, CZ - 2, CX + 3, 94, CZ + 2, pal.bronzeBright, 'metal');

  // Heavy forged-iron horizontal pivot axle under the crossbeam (x = 29..57, y = 75..78, z = CZ-2..CZ+2)
  fillBoxPainted(g, 29, 75, CZ - 2, 57, 77, CZ + 2, pal.ironMid, 'metal');
  for (const hx of [34, 52]) {
    // Axle bearing hanger brackets bolted to crossbeam
    fillBoxPainted(g, hx - 2, 74, CZ - 3, hx + 2, 80, CZ + 3, pal.ironDark, 'metal');
    fillBoxPainted(g, hx - 1, 74, CZ - 4, hx + 1, 78, CZ + 4, pal.bronzeMid, 'metal');
  }

  // Rear release catch-hook & trip-lever assembly anchored to Right column & overhead beam (z = 12..25, y = 52..82)
  fillBoxPainted(g, 60, 56, 16, 66, 62, 24, pal.ironDark, 'metal');
  drawBeam3D(g, 63, 58, 17, 68, 58, CZ - 3, 1, 1, 1, pal.ironMid, 'metal');
  // Catch-hook release lever with glowing amber tension pin
  drawBeam3D(g, 62, 58, 16, 56, 48, 12, 1, 1, 1, pal.bronzeMid, 'metal');
  fillBoxPainted(g, 55, 46, 11, 57, 49, 13, pal.runeGlow, 'emissive');
}

/**
 * 3. Suspended ironbound oak ram log, twin V-suspension chains, monumental cast-bronze square ram head & spiked butt-cap.
 */
function buildSuspendedBatteringRam(g, pal, isLod1) {
  const ramY0 = 26;
  const ramY1 = 42;
  const ramCy = 34;

  // Twin V-shaped forged-iron suspension chains connecting overhead axle bearings (x=34,52, y=75, z=29)
  // down to dual heavy iron saddle-collars on the ram log (z=19 and z=37, y=42)
  for (const sx of [34, 52]) {
    drawChainLinkSegment(g, sx, 75, CZ, sx, ramY1 + 1, 19, pal, isLod1);
    drawChainLinkSegment(g, sx, 75, CZ, sx, ramY1 + 1, 37, pal, isLod1);
    // Forged-iron clevis shackles on top of ram collars
    fillBoxPainted(g, sx - 2, ramY1, 18, sx + 2, ramY1 + 3, 20, pal.ironMid, 'metal');
    fillBoxPainted(g, sx - 2, ramY1, 36, sx + 2, ramY1 + 3, 38, pal.ironMid, 'metal');
  }

  // Heavy ironbound oak ram log core (x = 35..51, y = 27..41, z = 12..40)
  for (let z = 12; z <= 40; z += 1) {
    const isCollar = (z >= 18 && z <= 20) || (z >= 28 && z <= 30) || (z >= 36 && z <= 38);
    for (let y = ramY0 + 1; y <= ramY1 - 1; y += 1) {
      for (let x = 35; x <= 51; x += 1) {
        const dx = x - CX;
        const dy = y - ramCy;
        // Octagonal chamfered heavy timber log
        if (Math.abs(dx) + Math.abs(dy) > 12) continue;
        const onSkin =
          Math.abs(dx) >= 7 || Math.abs(dy) >= 6 || Math.abs(dx) + Math.abs(dy) >= 11;
        if (isCollar && onSkin) {
          g.set(x, y, z, (z === 29 ? pal.bronzeMid : pal.ironDark)(x, y, z), 'metal');
        } else {
          const woodFn = (x + y) % 3 === 0 ? pal.oakLight : pal.oakMid;
          g.set(x, y, z, woodFn(x, y, z), 'timber');
        }
      }
    }
    if (!isLod1 && isCollar) {
      for (const rx of [35, 51]) {
        setV(g, rx, ramCy - 3, z, pal.ironRivet, 'metal');
        setV(g, rx, ramCy + 3, z, pal.ironRivet, 'metal');
      }
    }
  }

  // Monumental cast-bronze square-nosed battering ram head at front +Z (z = 40..53, x = 33..53, y = 24..44)
  for (let z = 40; z <= 53; z += 1) {
    // Flared profile: widens from collar (z=40) to heavy square striking face (z=48..52), slight bevel at z=53
    const flare = z <= 43 ? 0 : z <= 52 ? 1 : 0;
    const hx = 9 + flare;
    const hy = 9 + flare;
    for (let y = ramCy - hy; y <= ramCy + hy; y += 1) {
      for (let x = CX - hx; x <= CX + hx; x += 1) {
        const adx = Math.abs(x - CX);
        const ady = Math.abs(y - ramCy);
        // Chamfered square corners
        if (adx === hx && ady === hy) continue;
        if (z === 53 && (adx >= hx - 1 && ady >= hy - 1)) continue;

        const isEdgeTrim = z === 40 || z === 44 || z === 51 || adx >= hx - 1 || ady >= hy - 1;
        const isCheekRune =
          (adx === hx && ady <= 2 && z >= 45 && z <= 49) ||
          (ady === hy && adx <= 2 && z >= 45 && z <= 49);

        if (isCheekRune) {
          g.set(x, y, z, (z === 47 ? pal.runeGlow : pal.runeMid)(x, y, z), 'emissive');
        } else if (isEdgeTrim) {
          g.set(x, y, z, (z >= 51 ? pal.giltEdge : pal.bronzeBright)(x, y, z), 'metal');
        } else {
          g.set(x, y, z, (z % 2 === 0 ? pal.bronzeMid : pal.bronzeDark)(x, y, z), 'metal');
        }
      }
    }
  }

  // 3x3 raised cast-bronze striking bosses on the front ram face (z = 54)
  for (const bx of [-5, 0, 5]) {
    for (const by of [-5, 0, 5]) {
      const isCenter = bx === 0 && by === 0;
      fillBoxPainted(
        g,
        CX + bx - 1,
        ramCy + by - 1,
        54,
        CX + bx + 1,
        ramCy + by + 1,
        isCenter ? 55 : 54,
        isCenter ? pal.giltEdge : pal.bronzeBright,
        'metal'
      );
    }
  }

  // Rear forged-iron counterweight butt-cap & central spike at -Z (z = 6..12)
  fillBoxPainted(g, CX - 8, ramCy - 7, 10, CX + 8, ramCy + 7, 12, pal.ironDark, 'metal');
  fillBoxPainted(g, CX - 6, ramCy - 5, 8, CX + 6, ramCy + 5, 9, pal.ironMid, 'metal');
  fillBoxPainted(g, CX - 3, ramCy - 3, 6, CX + 3, ramCy + 3, 7, pal.bronzeMid, 'metal');
  fillBoxPainted(g, CX - 1, ramCy - 1, 4, CX + 1, ramCy + 1, 5, pal.ironRivet, 'metal');
  // Rear catch-ring loop that engages the release hook
  fillBoxPainted(g, CX - 3, ramCy + 7, 11, CX + 3, ramCy + 10, 13, pal.bronzeBright, 'metal');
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
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Deepwell basalt & dressed ashlar plinth (stone / ashlar)
    basaltDeep: paint('ashlar', 0x2e2b29),
    basaltMid: paint('ashlar', 0x45403d),
    stoneMid: paint('ashlar', 0x5c5551),
    stoneLight: paint('ashlar', 0x736b65),

    // Forged-iron straps, chains, axle & counterweight (forged_metal / iron)
    ironDark: paint('metal', 0x2d3238),
    ironMid: paint('metal', 0x434a54),
    ironLight: paint('metal', 0x5d6673),
    ironRivet: paint('metal', 0x8d97a6),

    // Heavy ironbound oak gantry & ram core (timber / endgrain)
    oakDark: paint('timber', 0x573c26),
    oakMid: paint('timber', 0x755336),
    oakLight: paint('timber', 0x996d45),
    oakEndgrain: paint('endgrain', 0x63452c),

    // Cast bronze battering ram head & gilt bevels (brass / metal)
    bronzeDark: paint('metal', 0x7a5624),
    bronzeMid: paint('metal', 0xb88842),
    bronzeBright: paint('metal', 0xe0a948),
    giltEdge: paint('metal', 0xf7d87c),

    // Inlaid amber-gold impact calibration runes (emissive_rune)
    runeMid: paint('glaze', 0xe69c35),
    runeGlow: paint('glaze', 0xffe07d),
  };

  buildGroundedBase(g, pal, isLod1);
  buildGantryFrame(g, pal, isLod1);
  buildSuspendedBatteringRam(g, pal, isLod1);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(idArg, g, ctx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
    roughness: 0.72,
    metalness: 0.34,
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
