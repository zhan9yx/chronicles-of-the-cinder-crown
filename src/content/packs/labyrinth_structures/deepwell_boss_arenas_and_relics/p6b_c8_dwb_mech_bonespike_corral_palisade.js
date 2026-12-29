/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p6b_c8_dwb_mech_bonespike_corral_palisade.js
 * Pack: pack_c8_deepwell_boss_arenas_and_relics (P6B02 Seat 5)
 * Asset: c8_dwb_mech_bonespike_corral_palisade (骨刺围栏圈 / Bonespike Arena Corral Palisade).
 *
 * Semantic Material Map (per docs/architecture_research/semantic_material_table.json):
 *  - ashlar / stone: angled chevron ossuary stone barricade plinth, rear heel-blocks & ground gravel apron
 *  - plaster / matte_voxel (bone/ivory): 9 curved megafauna white rib-spikes, 4 forward tusk-stakes & central horned skull trophy
 *  - timber / endgrain: rough-hewn dark timber backing cross-rails, flanking totem posts & rear kick-struts
 *  - forged_metal / iron: riveted iron socket collars, strap clamps, iron brazier cages & lashing bands
 *  - emissive_rune: glowing ember-orange coals in twin flanking iron skull-brazier pots
 *
 * Pure deterministic hard-surface micro-voxel craft at VS = 0.02m (1/50m) with 1-voxel paint() sampling,
 * grounded solidly at y = 0, zero Three.js imports, zero static water voxels, zero top-level sync builds.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_bonespike_corral_palisade';
export const id = entryId;

const VS = 0.02; // 20mm (1/50m) high-precision micro-voxel grain
const GRID_W = 78; // 1.56m
const GRID_H = 72; // 1.44m
const GRID_D = 62; // 1.24m
const CX = 39;
const CZ = 31;

const SIZE_M = Object.freeze([1.48, 1.38, 1.14]);

export const spec = Object.freeze({
  id: entryId,
  name: '骨刺围栏圈',
  nameEn: 'Bonespike Arena Corral Palisade',
  lore: '八十五层古兽冢大厅以巨兽白肋骨铆入石基围成的折角矮障，引诱狂奔首领撞上尖骨即可造成反伤硬直。',
  category: 'prop',
  subCategory: 'deepwell_arena_mechanism',
  polityId: 'neutral_steppe_nomad_khanate',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  sizeM: SIZE_M,
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'plaster',
    'timber',
    'endgrain',
    'forged_metal',
    'iron',
    'emissive_rune',
  ]),
  tags: Object.freeze(['labyrinth_structures', 'deepwell_arena', 'bonespike_corral', 'charge_impale']),
});

export const kineticParts = Object.freeze([]);

export const propMeta = Object.freeze({
  category: 'prop',
  role: 'boss_arena_mechanism',
  style: 'ossuary_chevron_bonespike_palisade',
  bossArenaMechanismMeta: Object.freeze({
    deepwellFloor: 85,
    arenaTheme: 'megafauna_ossuary_pit',
    triggerAction: 'bait_boss_bull_rush_into_ribs',
    tacticalEffectTag: 'piercing_recoil_and_stagger',
    staggerBreakable: true,
    counterSkillTag: 'CHA_taunt_matador_step',
    cooldownRounds: 99,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bonespike_palisade_front',
      role: 'bait_bull_rush_zone',
      actionId: 'bait_boss_bull_rush_into_ribs',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }), facingDeg: 180 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.44 }), facingDeg: 180 }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.12 }), facingDeg: 0 }),
    }),
    Object.freeze({
      id: 'sock_bonespike_palisade_rear_cover',
      role: 'take_cover_behind_barricade',
      actionId: 'brace_behind_palisade',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.82 }), facingDeg: 0 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.48, z: -0.32 }), facingDeg: 0 }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.98 }), facingDeg: 180 }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_charge_impale_front","kind":"control","socket":"sock_bonespike_palisade_front","at":[0,0.62,0.44]}),
    Object.freeze({"id":"port_rear_cover_anchor","kind":"control","socket":"sock_bonespike_palisade_rear_cover","at":[0,0.48,-0.32]}),
  ]),
});

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Chevron spine Z coordinate as a function of X (apex at CX = 39 -> z = 40, sweeping back to z = 20 at wings).
 */
function chevronCenterZ(x) {
  return 40 - Math.abs(x - CX) * 0.62;
}

function setV(g, x, y, z, shader, mat = 'stone') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  const col = typeof shader === 'function' ? shader(ix, iy, iz) : shader;
  g.set(ix, iy, iz, col, mat);
}

function fillBoxPainted(g, x0, y0, z0, x1, y1, z1, shader, mat = 'stone') {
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

function drawBeam3D(g, x0, y0, z0, x1, y1, z1, rx, ry, rz, shader, mat = 'stone') {
  const steps = Math.max(
    1,
    Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)) * 1.6)
  );
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    fillBoxPainted(g, cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz, shader, mat);
  }
}

/**
 * Sculpts a curved, organically tapered megafauna rib-spike along a quadratic Bezier path.
 */
function drawCurvedRib(g, p0, p1, p2, baseRx, baseRz, pal, isLod1) {
  const dist =
    Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) +
    Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(18, Math.ceil(dist * 2.2));

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    const cx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const cy = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const cz = u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2];

    // Smooth taper from broad root to razor-sharp honed ivory tip
    const taper = Math.pow(1 - t, 0.72);
    const rx = Math.max(0.55, baseRx * taper);
    const rz = Math.max(0.55, baseRz * taper);
    const ry = Math.max(0.55, Math.min(rx, rz));

    const ix0 = Math.max(0, Math.floor(cx - rx));
    const ix1 = Math.min(GRID_W - 1, Math.ceil(cx + rx));
    const iy0 = Math.max(0, Math.floor(cy - ry));
    const iy1 = Math.min(GRID_H - 1, Math.ceil(cy + ry));
    const iz0 = Math.max(0, Math.floor(cz - rz));
    const iz1 = Math.min(GRID_D - 1, Math.ceil(cz + rz));

    for (let y = iy0; y <= iy1; y += 1) {
      for (let z = iz0; z <= iz1; z += 1) {
        for (let x = ix0; x <= ix1; x += 1) {
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const nz = (z - cz) / rz;
          if (nx * nx + ny * ny + nz * nz > 1.05) continue;

          let boneFn;
          if (t < 0.22) boneFn = pal.boneRoot;
          else if (t < 0.72) boneFn = pal.boneMid;
          else boneFn = pal.boneTip;

          // Subtle longitudinal bone ridge highlight
          if (!isLod1 && t > 0.18 && t < 0.85 && nz > 0.45) {
            boneFn = pal.boneTip;
          }
          g.set(x, y, z, boneFn(x, y, z), 'plaster');
        }
      }
    }
  }
}

/**
 * 1. Grounded chevron ossuary stone plinth, scattered bone-dust gravel & rear bracing heel-blocks (y = 0..14).
 */
function buildChevronStonePlinth(g, pal, isLod1) {
  // Grounded stone & bone-dust scatter around chevron base at y = 0
  for (let z = 6; z <= GRID_D - 6; z += 1) {
    for (let x = 4; x <= GRID_W - 5; x += 1) {
      const cz = chevronCenterZ(x);
      const dz = Math.abs(z - cz);
      if (dz <= 13 && x >= 5 && x <= GRID_W - 6) {
        const h = hash2D(x, z, 41);
        if (dz <= 10 || h > (isLod1 ? 0.72 : 0.52)) {
          const fn = h > 0.85 ? pal.boneRoot : h > 0.55 ? pal.stoneMid : pal.stoneDeep;
          g.set(x, 0, z, fn(x, 0, z), 'stone');
        }
      }
    }
  }

  // Main stepped chevron stone barricade plinth (x = 7..71)
  for (let x = 7; x <= 71; x += 1) {
    const cz = chevronCenterZ(x);
    for (let y = 0; y <= 13; y += 1) {
      // Stepped bevel profile: widest at y=0..4, mid at y=5..9, cap at y=10..13
      const halfD = y <= 4 ? 8.5 : y <= 9 ? 6.8 : 5.4;
      const z0 = Math.max(4, Math.floor(cz - halfD));
      const z1 = Math.min(GRID_D - 5, Math.ceil(cz + halfD));
      for (let z = z0; z <= z1; z += 1) {
        const isCourseSeam = y === 4 || y === 9;
        const isEdge = z === z0 || z === z1 || x === 7 || x === 71;
        let fn;
        if (isCourseSeam && isEdge) fn = pal.stoneDeep;
        else if (y >= 10) fn = pal.stoneLight;
        else if (y >= 5) fn = pal.stoneMid;
        else fn = pal.stoneDeep;
        g.set(x, y, z, fn(x, y, z), 'stone');
      }
    }
  }

  // Three rear stone heel-blocks grounded at y = 0..8 to anchor diagonal timber kick-struts
  for (const hx of [20, CX, 58]) {
    const hz = Math.round(chevronCenterZ(hx)) - 13;
    fillBoxPainted(g, hx - 4, 0, hz - 3, hx + 4, 4, hz + 4, pal.stoneDeep, 'stone');
    fillBoxPainted(g, hx - 3, 5, hz - 2, hx + 3, 7, hz + 3, pal.stoneMid, 'stone');
    fillBoxPainted(g, hx - 2, 8, hz - 1, hx + 2, 8, hz + 2, pal.ironDark, 'metal');
  }
}

/**
 * 2. Rough-hewn timber backing rails, diagonal rear kick-struts & twin flanking ember-brazier totem posts.
 */
function buildTimberFrameAndTotems(g, pal, isLod1) {
  // Twin flanking ironbound totem posts (x = 11 and x = 67)
  for (const tx of [11, 67]) {
    const tz = Math.round(chevronCenterZ(tx));
    // Heavy chamfered timber post (y = 12..46)
    for (let y = 12; y <= 46; y += 1) {
      const isBand = y === 15 || y === 26 || y === 37 || y === 44;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
          const onSkin = Math.abs(dx) === 3 || Math.abs(dz) === 3;
          const x = tx + dx;
          const z = tz + dz;
          if (isBand && onSkin) {
            g.set(x, y, z, pal.ironMid(x, y, z), 'metal');
          } else {
            g.set(x, y, z, ((dx + dz) % 2 === 0 ? pal.woodMid : pal.woodDark)(x, y, z), 'timber');
          }
        }
      }
    }
    // Iron brazier dish & cage atop each totem post (y = 47..55)
    fillBoxPainted(g, tx - 4, 47, tz - 4, tx + 4, 48, tz + 4, pal.ironDark, 'metal');
    fillBoxPainted(g, tx - 5, 49, tz - 5, tx + 5, 50, tz + 5, pal.ironMid, 'metal');
    // Glowing ember-orange coal bed inside dish (y = 50..53)
    fillBoxPainted(g, tx - 3, 50, tz - 3, tx + 3, 52, tz + 3, pal.emberGlow, 'emissive_rune');
    fillBoxPainted(g, tx - 2, 53, tz - 2, tx + 2, 53, tz + 2, pal.emberHot, 'emissive_rune');
    // Four corner iron cage prongs rising around coals
    for (const cx of [-4, 4]) {
      for (const cz of [-4, 4]) {
        fillBoxPainted(g, tx + cx, 50, tz + cz, tx + cx, 55, tz + cz, pal.ironDark, 'metal');
      }
    }
  }

  // Two tiers of heavy dark-oak backing cross-rails following the chevron behind the ribs (y = 21..25 & y = 33..37)
  for (const ry of [23, 35]) {
    // Left wing rail: (11, ry, cz(11)-2) -> (CX, ry, cz(CX)-2)
    drawBeam3D(g, 11, ry, chevronCenterZ(11) - 2, CX, ry, chevronCenterZ(CX) - 2, 2, 2, 2, pal.woodMid, 'timber');
    // Right wing rail: (67, ry, cz(67)-2) -> (CX, ry, cz(CX)-2)
    drawBeam3D(g, 67, ry, chevronCenterZ(67) - 2, CX, ry, chevronCenterZ(CX) - 2, 2, 2, 2, pal.woodMid, 'timber');
  }

  // Central vertical timber spine post at apex (x = CX, z = cz(CX)-3, y = 12..44)
  const apexZ = Math.round(chevronCenterZ(CX)) - 3;
  fillBoxPainted(g, CX - 3, 12, apexZ - 2, CX + 3, 44, apexZ + 2, pal.woodDark, 'timber');
  fillBoxPainted(g, CX - 4, 21, apexZ - 3, CX + 4, 25, apexZ + 3, pal.ironDark, 'metal');
  fillBoxPainted(g, CX - 4, 33, apexZ - 3, CX + 4, 37, apexZ + 3, pal.ironDark, 'metal');

  // Three diagonal rear timber kick-struts bracing the rails into the rear stone heel-blocks
  for (const hx of [20, CX, 58]) {
    const hz = Math.round(chevronCenterZ(hx)) - 13;
    const rz = Math.round(chevronCenterZ(hx)) - 2;
    drawBeam3D(g, hx, 8, hz, hx, 34, rz, 2, 2, 2, pal.woodLight, 'timber');
    // Iron collar at strut foot & head
    fillBoxPainted(g, hx - 2, 7, hz - 2, hx + 2, 10, hz + 2, pal.ironMid, 'metal');
    if (!isLod1) {
      setV(g, hx, 35, rz - 2, pal.ironRivet, 'metal');
    }
  }
}

/**
 * 3. Nine sweeping megafauna white rib-spikes, 4 forward low tusk-stakes & central horned skull trophy.
 */
function buildBonespikesAndSkull(g, pal, isLod1) {
  // 9 sweeping white megafauna ribs anchored into the chevron stone plinth and curving upward & forward (+Z)
  const ribOffsets = [-22, -16, -11, -5, 0, 5, 11, 16, 22];
  for (let i = 0; i < ribOffsets.length; i += 1) {
    const dx = ribOffsets[i];
    const rx = CX + dx;
    const baseZ = chevronCenterZ(rx);
    const centrality = 1 - Math.abs(dx) / 26;
    const topY = 54 + centrality * 14; // 55..68 (tallest at chevron apex)
    const forwardReach = 10 + centrality * 7; // curves aggressively toward +Z
    const splayX = dx * 0.14; // slight outward fan

    // Riveted iron socket collar anchoring the rib root into the stone plinth (y = 12..17)
    fillBoxPainted(g, rx - 3, 12, baseZ - 3, rx + 3, 16, baseZ + 3, pal.ironDark, 'metal');
    fillBoxPainted(g, rx - 3, 14, baseZ + 3, rx + 3, 15, baseZ + 4, pal.ironMid, 'metal');

    // Parametric curved rib (p0 = deep inside stone socket, p1 = mid belly arching out, p2 = honed tip)
    const p0 = [rx, 10, baseZ];
    const p1 = [rx + splayX * 0.45, 34 + centrality * 6, baseZ + forwardReach * 0.48];
    const p2 = [rx + splayX, topY, baseZ + forwardReach];
    const baseThick = i === 4 ? 3.2 : 2.5 + centrality * 0.5;
    drawCurvedRib(g, p0, p1, p2, baseThick * 0.85, baseThick, pal, isLod1);

    // Mid-height iron clamp lashing the rib to the upper timber rail
    const midZ = Math.round(baseZ + forwardReach * 0.22);
    fillBoxPainted(g, rx - 2, 22, midZ - 2, rx + 2, 24, midZ + 2, pal.ironMid, 'metal');
    fillBoxPainted(g, rx - 2, 34, midZ - 1, rx + 2, 36, midZ + 3, pal.ironDark, 'metal');
    if (!isLod1) {
      setV(g, rx, 23, midZ + 3, pal.ironRivet, 'metal');
      setV(g, rx, 35, midZ + 4, pal.ironRivet, 'metal');
    }
  }

  // 4 lower forward-jutting anti-charge bone tusk-stakes planted into the front plinth face (y = 6..25)
  for (const tdx of [-19, -8, 8, 19]) {
    const tx = CX + tdx;
    const tz = chevronCenterZ(tx) + 4;
    fillBoxPainted(g, tx - 2, 6, tz - 2, tx + 2, 10, tz + 2, pal.ironDark, 'metal');
    drawCurvedRib(
      g,
      [tx, 7, tz],
      [tx + tdx * 0.08, 15, tz + 6],
      [tx + tdx * 0.16, 23, tz + 13],
      2.0,
      2.1,
      pal,
      isLod1
    );
  }

  // Central weathered megafauna horned skull trophy lashed to the chevron apex (x = CX, y = 21..35, z = 44..52)
  const skullZ = Math.round(chevronCenterZ(CX)) + 5;
  // Cranium & snout
  fillBoxPainted(g, CX - 5, 25, skullZ - 2, CX + 5, 33, skullZ + 3, pal.boneMid, 'plaster');
  fillBoxPainted(g, CX - 4, 26, skullZ + 4, CX + 4, 32, skullZ + 5, pal.boneTip, 'plaster');
  fillBoxPainted(g, CX - 3, 20, skullZ, CX + 3, 25, skullZ + 5, pal.boneTip, 'plaster');
  // Dark recessed eye sockets & nasal cavity
  fillBoxPainted(g, CX - 4, 27, skullZ + 4, CX - 2, 29, skullZ + 5, pal.stoneDeep, 'stone');
  fillBoxPainted(g, CX + 2, 27, skullZ + 4, CX + 4, 29, skullZ + 5, pal.stoneDeep, 'stone');
  fillBoxPainted(g, CX - 1, 22, skullZ + 4, CX + 1, 24, skullZ + 5, pal.stoneDeep, 'stone');
  // Twin curved swept horns arching out from the skull brow
  for (const side of [-1, 1]) {
    drawCurvedRib(
      g,
      [CX + side * 4, 32, skullZ + 1],
      [CX + side * 11, 35, skullZ + 3],
      [CX + side * 14, 42, skullZ + 7],
      1.8,
      1.8,
      pal,
      isLod1
    );
  }
  // Iron brow-strap clamping skull to apex
  fillBoxPainted(g, CX - 5, 30, skullZ + 4, CX + 5, 31, skullZ + 5, pal.ironDark, 'metal');
}

export function build(idArg = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Weathered ossuary stone plinth & dark sockets (ashlar / stone)
    stoneDeep: paint('ashlar', 0x36302a),
    stoneMid: paint('ashlar', 0x4d443b),
    stoneLight: paint('ashlar', 0x665a4e),

    // Rough-hewn steppe dark timber rails & totem posts (timber)
    woodDark: paint('timber', 0x4f3829),
    woodMid: paint('timber', 0x6e4e38),
    woodLight: paint('timber', 0x8c6548),

    // Megafauna bleached white ribs, tusks & skull trophy (plaster / matte bone)
    boneRoot: paint('plaster', 0xb8ad99),
    boneMid: paint('plaster', 0xd6ccb6),
    boneTip: paint('plaster', 0xede5d3),

    // Forged-iron socket collars, clamps, rivets & brazier cages (forged_metal / iron)
    ironDark: paint('metal', 0x2b2e33),
    ironMid: paint('metal', 0x474c54),
    ironRivet: paint('metal', 0x7e8794),

    // Glowing ember-orange brazier coals (emissive_rune)
    emberGlow: paint('glaze', 0xff884d),
    emberHot: paint('glaze', 0xffc478),
  };

  buildChevronStonePlinth(g, pal, isLod1);
  buildTimberFrameAndTotems(g, pal, isLod1);
  buildBonespikesAndSkull(g, pal, isLod1);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(idArg, g, ctx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
    roughness: 0.78,
    metalness: 0.22,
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
