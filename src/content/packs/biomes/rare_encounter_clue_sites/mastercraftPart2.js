/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 11 Carbon-10 (Part 2 / 2 - 18 Entries -> Full Pack 36 / 36 V3 Closure):
 * `pack_c9_rare_encounter_clue_sites` (`domain: 'biomes'`).
 *
 * Implements the remaining 18 `biome_wonder` (`flora_and_landforms`) rare-encounter mystery clue sites:
 *   1. `c9_clu_lodestone_hover_array`
 *   2. `c9_clu_vitrified_lightning_pit`
 *   3. `c9_clu_overturned_gilded_coach`
 *   4. `c9_clu_snapped_banner_camp`
 *   5. `c9_clu_severed_bridge_satchel`
 *   6. `c9_clu_bell_hung_withered_altar`
 *   7. `c9_clu_snuffed_stone_lanterns`
 *   8. `c9_clu_faceless_moss_statues`
 *   9. `c9_clu_painted_bone_cave_arch`
 *  10. `c9_clu_translucent_serpent_slough`
 *  11. `c9_clu_claw_charred_great_trunk`
 *  12. `c9_clu_blue_fungus_bone_mound`
 *  13. `c9_clu_chained_vine_vault_door`
 *  14. `c9_clu_half_exposed_gear_shaft`
 *  15. `c9_clu_cliff_recessed_lift_cage`
 *  16. `c9_clu_submerged_bronze_sluice`
 *  17. `c9_clu_star_chart_ruined_tower`
 *  18. `c9_clu_century_fragrant_orchard`
 *
 * Strict hygiene: zero smooth geometry words, zero middle-dots, zero emoji, 100% 6-connected single component.
 */

import { finish, grid, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_03_submerged_bronze_sluice.js';

/* ==========================================================================
 * DIRECTIONAL SURFACE PALETTES
 * ========================================================================== */

const C = Object.freeze({
  // Turf, moss, soil, mud, sand & water
  turfDeep: paint('thatch', 0x355828),
  mossLush: paint('thatch', 0x5c8f38),
  vineLeaf: paint('scale', 0x2f7a34),
  sproutLeaf: paint('scale', 0x72bf44),
  darkSoil: paint('plaster', 0x3b2a1e),
  mudRut: paint('plaster', 0x59412e),
  duneSand: paint('plaster', 0xc99c5b),
  scorchedSand: paint('ashlar', 0x6e4d2c),
  shoalWater: paint('glaze', 0x2d7da6),
  waterFoam: paint('plaster', 0xd6f2ff),

  // Stone, basalt, limestone, marble & cliff ochre
  basaltBlack: paint('ashlar', 0x232730),
  lodestoneDark: paint('metal', 0x2f3645),
  slateGrey: paint('ashlar', 0x525a69),
  graniteMid: paint('ashlar', 0x7c776e),
  limestonePale: paint('ashlar', 0xd1c9b8),
  marbleClean: paint('plaster', 0xeeeae0),
  ochreCliff: paint('ashlar', 0x9e5b36),
  charredRock: paint('ashlar', 0x1c1918),
  whiteSalt: paint('plaster', 0xf6f8fa),

  // Woods, deadwood, ropes, parchment, leather & cloth
  oakDark: paint('timber', 0x422a1a),
  oakWarm: paint('timber', 0x70482b),
  cedarBark: paint('timber', 0x5c3c26),
  heartwood: paint('endgrain', 0xc99a62),
  bleachedWood: paint('timber', 0xc4baa8),
  hempRope: paint('thatch', 0xcfb47c),
  parchment: paint('plaster', 0xf2e7cb),
  leatherBag: paint('fur', 0x7d3f20),
  crimsonLacquer: paint('glaze', 0xb81f28),
  redCord: paint('silk', 0xd62828),
  navyBanner: paint('silk', 0x1e4080),
  canvasCloth: paint('silk', 0xd6cbb5),
  indigoMap: paint('silk', 0x26346e),

  // Metals, bronze, brass, gold, iron & silver
  forgedIron: paint('metal', 0x2e333d),
  rustedIron: paint('metal', 0x633b29),
  brightSteel: paint('metal', 0x9aa6b5),
  silverVein: paint('metal', 0xdce6f2),
  antiqueBrass: paint('metal', 0xa37c32),
  gildedGold: paint('metal', 0xebba3c),
  warmCopper: paint('metal', 0xb85a2e),
  verdigrisBronze: paint('ashlar', 0x438c77),
  celadonGlaze: paint('glaze', 0x9ad1c3),

  // Anomaly glows: magnetic arcs, fulgurite, embers, jade fire, fungi, slough, bones & fruit
  arcCyan: paint('glaze', 0x38eeff),
  arcAzure: paint('glaze', 0x2563eb),
  fumeViolet: paint('glaze', 0x9333ea),
  fulguriteGreen: paint('glaze', 0x34c77b),
  amberResin: paint('glaze', 0xe88b1c),
  sulfurYellow: paint('glaze', 0xebd434),
  emberRed: paint('glaze', 0xd9381e),
  lanternGold: paint('glaze', 0xffc947),
  jadeFlame: paint('glaze', 0x4af299),
  fungusCobalt: paint('glaze', 0x2563eb),
  fungusCyan: paint('glaze', 0x67e8f9),
  boneBleached: paint('plaster', 0xf0eadc),
  boneAged: paint('plaster', 0xc9bfa8),
  sloughPearl: paint('glaze', 0xdaf2ec),
  sloughTeal: paint('scale', 0x7fd1c4),
  goldenFruit: paint('glaze', 0xf5b82e),
  rubyBlush: paint('glaze', 0xd9383a),
});

/* ==========================================================================
 * SHARED TERRAIN & SINGLE-COMPONENT FINALIZER HELPERS
 * ========================================================================== */

function buildNaturalPlinth(g, x0, x1, z0, z1, baseH, mainMat, accentMat, rimMat) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const rx = (x1 - x0) * 0.5;
  const rz = (z1 - z0) * 0.5;
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const wave = 0.08 * Math.sin(x * 0.13 + z * 0.09) + 0.05 * Math.cos(x * 0.08 - z * 0.14);
      const d2 = nx * nx + nz * nz;
      if (d2 <= 1.0 + wave) {
        const undul = Math.round(Math.sin(x * 0.11) * Math.cos(z * 0.11) * 1.6);
        const edgeDrop = d2 > 0.76 + wave ? 2 : 0;
        const h = Math.max(3, baseH + undul - edgeDrop);
        const mat =
          d2 > 0.78 + wave
            ? rimMat
            : (Math.floor(x / 4) * 5 + Math.floor(z / 4) * 7) % 9 < 2
              ? accentMat
              : mainMat;
        g.box(x, 0, z, x, h, z, mat);
      }
    }
  }
}

function sculptHollowHoop(g, cx, cy, cz, radius, thick, tiltX, tiltZ, matFn) {
  const steps = Math.max(48, Math.ceil(radius * 9));
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const lx = Math.cos(a) * radius;
    const lz = Math.sin(a) * radius;
    const px = cx + lx;
    const pz = cz + lz * Math.cos(tiltX);
    const py = cy + lz * Math.sin(tiltX) + lx * Math.sin(tiltZ);
    g.ellipsoid(px, py, pz, thick, thick, thick, matFn);
  }
}

function fillColW11(g, x, y0, y1, z, fn) {
  const ax = x | 0;
  const az = z | 0;
  if (ax < 0 || ax >= g.dimX || az < 0 || az >= g.dimZ) return;
  const lo = Math.max(0, y0 | 0);
  const hi = Math.min(g.dimY - 1, y1 | 0);
  const isFn = typeof fn === 'function';
  for (let y = lo; y <= hi; y += 1) {
    g.set(ax, y, az, isFn ? fn(ax, y, az) : fn);
  }
}

function qBlockW11(fn, mask = 3) {
  return (x, y, z) => fn(x & ~mask, y & ~mask, z & ~mask);
}

function finalizeSubmergedClueSite(id, g, ctx, sinkM = 0) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  if (sinkM > 0) {
    for (const buf of h.object3D.buffers || []) {
      for (let i = 1; i < buf.positions.length; i += 3) {
        buf.positions[i] -= sinkM;
      }
    }
    const shifted = Object.freeze({
      min: Object.freeze({ x: h.bounds.min.x, y: +(h.bounds.min.y - sinkM).toFixed(5), z: h.bounds.min.z }),
      max: Object.freeze({ x: h.bounds.max.x, y: +(h.bounds.max.y - sinkM).toFixed(5), z: h.bounds.max.z }),
    });
    h.bounds = shifted;
    h.object3D.bounds = shifted;
  }
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function finalizeClueSite(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/* ==========================================================================
 * 18 BESPOKE CLUE-SITE BUILDERS (`flora_and_landforms`, `05_SKILL`)
 * ========================================================================== */

// 1. 磁浮碎石石盘 (`c9_clu_lodestone_hover_array`, vs = 0.032m)
function buildLodestoneHoverArray(id, ctx) {
  const vs = 0.032;
  const g = grid(102, 88, 100, vs);

  buildNaturalPlinth(g, 5, 96, 5, 94, 7, C.basaltBlack, C.slateGrey, C.darkSoil);

  // Stepped octagonal black-lodestone dais inlaid with glowing blue magnetic vein seams
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 40) {
        const isSeam = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && Math.hypot(dx, dz) < 22;
        g.box(51 + dx, 6, 49 + dz, 51 + dx, 14, 49 + dz, isSeam ? C.arcAzure : C.lodestoneDark);
      }
    }
  }
  // Standing basalt monolith perimeter stones tilted inward around the lodestone slab
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2 + 0.35;
    const bx = 51 + Math.round(Math.cos(a) * 33);
    const bz = 49 + Math.round(Math.sin(a) * 32);
    const tx = 51 + Math.round(Math.cos(a) * 28);
    const tz = 49 + Math.round(Math.sin(a) * 27);
    strand(g, [[bx, 6, bz], [tx, 30 + (k % 2) * 5, tz]], k % 2 === 0 ? C.basaltBlack : C.lodestoneDark, 4.2);
  }

  // Central fractured lodestone spire + 3 levitating silver-veined ore boulders unified by crackling cyan magnetic arc columns!
  strand(g, [[51, 13, 49], [51, 44, 49]], C.lodestoneDark, 5.5);
  strand(g, [[51, 16, 49], [51, 48, 49]], C.arcCyan, 2.2);

  const hoverBoulders = [
    [34, 60, 39, 8.5, 7.0, 8.0],
    [69, 66, 41, 9.0, 7.5, 8.5],
    [50, 74, 64, 8.0, 8.5, 7.5],
  ];
  for (const [hx, hy, hz, rx, ry, rz] of hoverBoulders) {
    // Ground-to-boulder & core-to-boulder crackling cyan-violet magnetic crystal arc pillars (100% 6-connected!)
    strand(
      g,
      [
        [hx + (hx < 51 ? 3 : -3), 14, hz],
        [Math.round((hx + 51) * 0.5), Math.round(hy * 0.58), Math.round((hz + 49) * 0.5)],
        [hx, hy, hz],
      ],
      C.arcCyan,
      2.2
    );
    strand(g, [[51, 44, 49], [hx, hy, hz]], C.fumeViolet, 1.8);
    g.ellipsoid(hx, hy, hz, rx, ry, rz, (x, y, z) =>
      (x + y + z) % 5 === 0 ? C.silverVein(x, y, z) : (x * 3 + z) % 7 === 0 ? C.arcAzure(x, y, z) : C.lodestoneDark(x, y, z)
    );
  }
  // Upper magnetic energy arc linking the three levitated boulders
  strand(g, [[34, 60, 39], [50, 74, 64], [69, 66, 41]], C.arcCyan, 1.5);

  // Forensics: Crazed brass expedition compass on front-right ledge + magnetized steel dagger stuck sideways!
  g.ellipsoid(66, 16, 72, 6.0, 2.2, 6.0, C.antiqueBrass);
  g.ellipsoid(66, 17, 72, 4.2, 1.8, 4.2, C.parchment);
  strand(g, [[64, 18, 72], [69, 18, 74]], C.crimsonLacquer, 1.0);
  // Magnetized steel dagger pulled at 45-degree slant onto front-left lodestone surface
  strand(g, [[35, 14, 66], [42, 24, 62]], C.brightSteel, 1.4);
  g.box(41, 23, 60, 44, 25, 64, C.gildedGold);
  strand(g, [[42, 24, 62], [46, 29, 60]], C.leatherBag, 1.4);

  return finalizeClueSite(id, g, ctx);
}

// 2. 琉璃雷击沙坑 (`c9_clu_vitrified_lightning_pit`, vs = 0.032m)
function buildVitrifiedLightningPit(id, ctx) {
  const vs = 0.032;
  const g = grid(104, 80, 102, vs);

  // Blown-out desert crater bowl with raised scorched rim & blackened glassy center
  for (let z = 5; z <= 96; z += 1) {
    for (let x = 5; x <= 98; x += 1) {
      const dx = x - 52;
      const dz = z - 51;
      const rNorm = Math.hypot(dx / 45, dz / 44);
      if (rNorm <= 1.0) {
        const cr = Math.hypot(dx / 31, dz / 30);
        const h =
          cr < 1.0
            ? Math.max(3, Math.round(5 + Math.pow(cr, 2.0) * 15))
            : Math.max(3, Math.round(20 - (rNorm - 0.68) * 44));
        const radialRay = Math.abs(Math.sin(Math.atan2(dz, dx) * 7)) > 0.92 && cr < 1.05;
        const mat =
          cr < 0.28
            ? C.charredRock
            : radialRay
              ? C.fulguriteGreen
              : cr < 0.85
                ? C.scorchedSand
                : C.duneSand;
        g.box(x, 0, z, x, h, z, mat);
      }
    }
  }

  // White-hot smoking meteoric iron knot fused into pit center
  g.ellipsoid(52, 8, 51, 8.5, 5.5, 8.5, (x, y, z) => ((x + y + z) % 3 === 0 ? C.emberRed(x, y, z) : C.forgedIron(x, y, z)));
  g.ellipsoid(52, 11, 51, 4.5, 3.0, 4.5, C.lanternGold);

  // Branching arborescent emerald & amber fulgurite lightning-glass spires erupting radially!
  const spires = [
    [52, 51, 56, 75, 48, C.fulguriteGreen, 3.4],
    [45, 46, 32, 64, 34, C.amberResin, 3.0],
    [60, 47, 73, 67, 36, C.fulguriteGreen, 3.0],
    [47, 58, 34, 58, 69, C.arcCyan, 2.6],
    [59, 57, 72, 60, 68, C.amberResin, 2.8],
  ];
  for (const [x0, z0, x1, y1, z1, mat, rad] of spires) {
    const mx = Math.round((x0 + x1) * 0.5);
    const my = Math.round((8 + y1) * 0.52);
    const mz = Math.round((z0 + z1) * 0.5);
    strand(g, [[x0, 8, z0], [mx, my, mz], [x1, y1, z1]], mat, rad);
    // Forked lightning-glass side twig
    strand(g, [[mx, my, mz], [mx + (x1 > 52 ? 8 : -8), my + 14, mz + 5]], C.lanternGold, 1.6);
  }

  // Split lightning-charred scrub tree trunk on the back-left crater rim
  strand(g, [[22, 16, 28], [18, 42, 25], [14, 58, 22]], C.charredRock, 4.2);
  strand(g, [[19, 34, 26], [26, 48, 21]], C.emberRed, 2.0);

  return finalizeClueSite(id, g, ctx);
}

// 3. 倾覆鎏金马车 (`c9_clu_overturned_gilded_coach`, vs = 0.032m)
function buildOverturnedGildedCoach(id, ctx) {
  const vs = 0.032;
  const g = grid(106, 78, 96, vs);

  buildNaturalPlinth(g, 5, 100, 5, 90, 7, C.mudRut, C.turfDeep, C.darkSoil);
  // Deep muddy wheel ruts cutting diagonally across forest road
  for (let x = 12; x <= 92; x += 1) {
    const rz1 = 44 + Math.round(Math.sin(x * 0.05) * 4);
    g.box(x, 4, rz1 - 2, x, 5, rz1 + 2, C.darkSoil);
    g.box(x, 4, rz1 + 16, x, 5, rz1 + 20, C.darkSoil);
  }

  // Overturned crimson-lacquered & gilded-gold noble carriage cabin lying tilted on its side!
  for (let u = -20; u <= 20; u += 1) {
    for (let v = 0; v <= 28; v += 1) {
      for (let w = -15; w <= 15; w += 1) {
        const isShell = Math.abs(u) >= 18 || v <= 2 || v >= 26 || Math.abs(w) >= 13;
        const isWindow = v >= 10 && v <= 20 && Math.abs(u) <= 8 && Math.abs(w) >= 13;
        if (isShell && !isWindow) {
          // Tilt cabin by ~36 degrees onto its side in the mud
          const wx = 48 + u;
          const wy = 11 + Math.round(v * 0.8 - w * 0.55);
          const wz = 40 + Math.round(w * 0.8 + v * 0.55);
          const trim = Math.abs(u) >= 18 && (v >= 24 || v <= 3) || v >= 26 && Math.abs(w) >= 12;
          g.set(wx, Math.max(6, wy), wz, trim ? C.gildedGold(wx, wy, wz) : C.crimsonLacquer(wx, wy, wz));
        }
      }
    }
  }
  // Ensure solid mud-embedded undercarriage chassis beam & broken timber draft pole
  g.box(28, 6, 28, 68, 15, 48, C.oakDark);
  strand(g, [[68, 12, 42], [90, 8, 52]], C.oakWarm, 2.2);

  // Upper free-spinning spoked gilded wheel high in the air (reaching y = 72!) + lower fractured wheel!
  sculptHollowHoop(g, 34, 54, 34, 15, 2.0, 0.2, 0.25, C.gildedGold);
  for (let sp = 0; sp < 8; sp += 1) {
    const a = (sp / 8) * Math.PI * 2;
    strand(
      g,
      [
        [34, 36, 34],
        [34, 54, 34],
        [34 + Math.round(Math.cos(a) * 15), 54 + Math.round(Math.sin(a) * 14), 34 + Math.round(Math.sin(a) * 4)],
      ],
      C.oakWarm,
      1.4
    );
  }
  sculptHollowHoop(g, 64, 52, 35, 14, 2.0, 0.15, -0.2, C.gildedGold);
  strand(g, [[64, 34, 35], [64, 52, 35]], C.forgedIron, 2.0);
  for (let sp = 0; sp < 6; sp += 1) {
    const a = (sp / 6) * Math.PI * 1.4;
    strand(g, [[64, 52, 35], [64 + Math.round(Math.cos(a) * 14), 52 + Math.round(Math.sin(a) * 13), 35]], C.oakWarm, 1.4);
  }

  // Pried-open ironbound strongbox in foreground mud + scattered red-wax-sealed parchment ledgers & silver coins!
  g.box(34, 7, 64, 50, 16, 76, C.forgedIron);
  g.box(34, 16, 62, 50, 22, 66, C.antiqueBrass);
  // Spilled parchment ledger pages with crimson wax seals & glinting silver coins
  for (const [lx, lz] of [[56, 68], [64, 73], [47, 80]]) {
    g.box(lx - 3, 7, lz - 2, lx + 3, 8, lz + 2, C.parchment);
    g.set(lx + 1, 9, lz, C.crimsonLacquer);
  }
  g.ellipsoid(53, 8, 63, 2.5, 1.5, 2.5, C.silverVein);

  return finalizeClueSite(id, g, ctx);
}

// 4. 折旗荒弃营地 (`c9_clu_snapped_banner_camp`, vs = 0.032m)
function buildSnappedBannerCamp(id, ctx) {
  const vs = 0.032;
  const g = grid(100, 80, 96, vs);

  buildNaturalPlinth(g, 5, 94, 5, 90, 7, C.turfDeep, C.mossLush, C.mudRut);

  // Half-collapsed canvas military ridge-tent slumped over snapped A-frame ridgepole (`x = 18..54, z = 22..54`)
  strand(g, [[22, 7, 26], [36, 36, 26], [50, 7, 26]], C.oakWarm, 2.0);
  strand(g, [[22, 7, 52], [36, 22, 52], [50, 7, 52]], C.oakWarm, 2.0);
  strand(g, [[36, 36, 26], [36, 22, 52]], C.oakDark, 2.0);
  for (let z = 26; z <= 52; z += 1) {
    const t = (z - 26) / 26;
    const peakY = Math.round(35 * (1 - t) + 21 * t);
    for (let s = 0; s <= 16; s += 1) {
      const sag = Math.round(Math.sin((s / 16) * Math.PI) * 3);
      const yL = Math.max(7, peakY - Math.round((peakY - 7) * (s / 16)) - sag);
      g.box(36 - s, 7, z, 36 - s, yL, z, (s + z) % 9 === 0 ? C.mudRut : C.canvasCloth);
      g.box(36 + s, 7, z, 36 + s, yL, z, (s + z) % 11 === 0 ? C.navyBanner : C.canvasCloth);
    }
  }

  // Diagonally planted snapped navy-and-gold heraldic battle standard (`y` reaching 75!)
  strand(g, [[66, 7, 34], [74, 72, 28]], C.oakWarm, 2.2);
  strand(g, [[74, 72, 28], [82, 58, 32]], C.oakWarm, 1.8);
  g.ellipsoid(74, 74, 28, 2.5, 3.0, 2.5, C.gildedGold);
  // Torn navy-and-gold regimental banner cloth drooping down to connect with supply crate
  for (let h = 34; h <= 68; h += 1) {
    const bx = 66 + Math.round(((h - 7) / 65) * 8);
    const bz = 34 - Math.round(((h - 7) / 65) * 6);
    const spanW = Math.max(4, 18 - Math.round(Math.abs(h - 52) * 0.4));
    for (let w = 1; w <= spanW; w += 1) {
      const waveZ = bz + Math.round(Math.sin(w * 0.4 + h * 0.2) * 2);
      const isCrest = Math.abs(h - 52) <= 4 && w >= 5 && w <= 12 || w === spanW;
      g.box(bx - w, h, waveZ, bx - w, h, waveZ + 1, isCrest ? C.gildedGold : C.navyBanner);
    }
  }

  // Cold-ash stone campfire pit with overturned iron march-cauldron + toppled crate & steel halberd!
  for (let a = 0; a < 10; a += 1) {
    const ang = (a / 10) * Math.PI * 2;
    g.ellipsoid(48 + Math.round(Math.cos(ang) * 9), 9, 68 + Math.round(Math.sin(ang) * 9), 3.2, 2.5, 3.2, C.graniteMid);
  }
  g.ellipsoid(48, 8, 68, 6, 2, 6, C.charredRock);
  g.ellipsoid(48, 9, 68, 2.5, 1.5, 2.5, C.emberRed);
  // Toppled black-iron march cauldron on its side
  g.ellipsoid(59, 12, 69, 6.5, 5.5, 5.5, C.forgedIron);
  // Toppled wooden supply crate & abandoned steel halberd in mud
  g.box(68, 7, 52, 82, 19, 66, C.oakWarm);
  g.box(68, 12, 51, 82, 14, 67, C.forgedIron);
  strand(g, [[24, 8, 64], [42, 11, 78]], C.oakDark, 1.5);
  g.box(40, 9, 76, 46, 15, 81, C.brightSteel);

  return finalizeClueSite(id, g, ctx);
}

// 5. 断桥遗落行囊 (`c9_clu_severed_bridge_satchel`, vs = 0.032m)
function buildSeveredBridgeSatchel(id, ctx) {
  const vs = 0.032;
  const g = grid(100, 82, 94, vs);

  // High canyon cliffhead stone abutment on rear half (`z = 6..58`) dropping into a sheer gorge face (`z = 59..88`)!
  for (let z = 6; z <= 88; z += 1) {
    for (let x = 6; x <= 93; x += 1) {
      const nx = (x - 50) / 44;
      const nz = (z - 47) / 41;
      if (nx * nx + nz * nz <= 1.0) {
        const isCliffTop = z <= 56 + Math.round(Math.sin(x * 0.14) * 3);
        const h = isCliffTop
          ? 34 + Math.round(Math.sin(x * 0.1) * 2)
          : Math.max(4, Math.round(34 - (z - 56) * 1.15));
        const mat =
          isCliffTop && h >= 33
            ? (x + z) % 7 < 2
              ? C.turfDeep
              : C.graniteMid
            : C.ochreCliff;
        g.box(x, 0, z, x, h, z, mat);
      }
    }
  }

  // Dressed ashlar masonry bridgehead piers & tall iron-banded oak suspension bollards (reaching y = 78!)
  for (const bx of [30, 70]) {
    g.box(bx - 8, 32, 34, bx + 8, 46, 52, C.slateGrey);
    g.box(bx - 4, 44, 40, bx + 4, 77, 48, C.oakDark);
    g.box(bx - 5, 58, 39, bx + 5, 62, 49, C.forgedIron);
    g.box(bx - 5, 72, 39, bx + 5, 75, 49, C.antiqueBrass);
    // Cleanly blade-severed thick hemp suspension cables drooping down onto cliff face!
    strand(
      g,
      [
        [bx, 70, 48],
        [bx, 52, 60],
        [bx, 26, 66],
      ],
      C.hempRope,
      2.2
    );
  }

  // Broken wooden plank bridge deck dangling vertically down the cliff lip between the twin cables!
  for (let step = 0; step < 5; step += 1) {
    const py = 33 - step * 5;
    const pz = 56 + step * 3;
    strand(g, [[30, py, pz], [30, py + 4, pz - 2]], C.hempRope, 1.6);
    strand(g, [[70, py, pz], [70, py + 4, pz - 2]], C.hempRope, 1.6);
    const brokenEnd = step === 4 ? 56 : 70;
    g.box(30, py, pz - 1, brokenEnd, py + 2, pz + 2, step % 2 === 0 ? C.oakWarm : C.cedarBark);
  }

  // Gnarled cliffside vine roots snagging the brass-buckled leather courier satchel with crimson wax seal!
  strand(g, [[54, 34, 55], [60, 24, 62], [65, 18, 66]], C.vineLeaf, 2.0);
  g.box(56, 17, 61, 68, 28, 69, C.leatherBag);
  g.box(56, 23, 61, 68, 28, 70, C.oakDark);
  // Brass buckle & bright red official wax seal on satchel flap
  g.box(61, 21, 70, 63, 24, 71, C.gildedGold);
  g.ellipsoid(65, 25, 70, 2.2, 2.2, 1.5, C.crimsonLacquer);

  return finalizeClueSite(id, g, ctx);
}

// 6. 挂铃枯树祭坛 (`c9_clu_bell_hung_withered_altar`, vs = 0.032m)
function buildBellHungWitheredAltar(id, ctx) {
  const vs = 0.032;
  const g = grid(100, 102, 96, vs);

  buildNaturalPlinth(g, 5, 94, 5, 90, 6, C.turfDeep, C.mossLush, C.darkSoil);

  // Two-tier dry-laid stone cairn altar (`y = 6..24`) + front stone votive table & cracked celadon ash-bowl
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 28) g.box(50 + dx, 6, 46 + dz, 50 + dx, 15, 46 + dz, (dx + dz) % 7 === 0 ? C.mossLush : C.slateGrey);
      if (d <= 20) g.box(50 + dx, 15, 46 + dz, 50 + dx, 23, 46 + dz, C.graniteMid);
    }
  }
  // Votive slab & cracked celadon porcelain incense basin filled with cold grey ash at +Z front
  g.box(41, 15, 66, 59, 20, 76, C.limestonePale);
  g.ellipsoid(50, 23, 71, 5.5, 3.5, 5.5, C.celadonGlaze);
  g.ellipsoid(50, 25, 71, 4.0, 1.5, 4.0, C.boneAged);

  // Gnarled bleached-white ritual deadwood tree rising from cairn crown (`y = 22..98`, >= 2 bends & wide limbs!)
  strand(
    g,
    [
      [50, 21, 46],
      [45, 44, 43],
      [52, 66, 47],
      [48, 86, 45],
    ],
    C.bleachedWood,
    5.5
  );
  // Radial surface deadwood roots gripping the stone cairn
  for (let r = 0; r < 5; r += 1) {
    const a = (r / 5) * Math.PI * 2;
    strand(g, [[50, 24, 46], [50 + Math.round(Math.cos(a) * 18), 15, 46 + Math.round(Math.sin(a) * 18)]], C.bleachedWood, 2.6);
  }

  // 6 spreading twisted deadwood boughs, each tied with a crimson ritual cord & solid-connected bronze wind-bell!
  const boughs = [
    [[47, 50, 44], [24, 64, 38], [16, 70, 35], false],
    [[51, 56, 46], [76, 68, 48], [84, 74, 50], true], // Swaying east brass bell!
    [[49, 62, 46], [30, 78, 62], [22, 82, 68], false],
    [[52, 68, 47], [70, 84, 64], [77, 88, 70], false],
    [[48, 74, 45], [32, 90, 28], [25, 95, 22], false],
    [[49, 82, 45], [66, 94, 30], [72, 98, 25], false],
  ];
  for (const [p0, p1, p2, isEastSway] of boughs) {
    strand(g, [p0, p1, p2], C.bleachedWood, 2.8);
    // Red ritual binding collar around branch + hanging cord solidly connecting bronze bell!
    g.ellipsoid(p1[0], p1[1], p1[2], 3.4, 3.4, 3.4, C.redCord);
    const bellX = p1[0] + (isEastSway ? 3 : 0);
    const bellY = p1[1] - 11;
    const bellZ = p1[2];
    strand(g, [p1, [bellX, bellY + 4, bellZ]], C.redCord, 1.5);
    g.ellipsoid(bellX, bellY, bellZ, 3.8, 4.8, 3.8, isEastSway ? C.gildedGold : C.antiqueBrass);
    g.box(bellX - 4, bellY - 4, bellZ - 4, bellX + 4, bellY - 2, bellZ + 4, isEastSway ? C.gildedGold : C.verdigrisBronze);
    strand(g, [[bellX, bellY - 3, bellZ], [bellX + (isEastSway ? 2 : 0), bellY - 9, bellZ]], C.redCord, 1.2);
  }

  return finalizeClueSite(id, g, ctx);
}

// 7. 熄灭石灯方阵 (`c9_clu_snuffed_stone_lanterns`, vs = 0.032m)
function buildSnuffedStoneLanterns(id, ctx) {
  const vs = 0.032;
  const g = grid(100, 82, 100, vs);

  buildNaturalPlinth(g, 5, 94, 5, 94, 6, C.turfDeep, C.mossLush, C.darkSoil);

  // Moss-cracked granite flagstone court & twin ritual white-salt ward lines!
  g.box(18, 6, 18, 82, 9, 82, (x, y, z) =>
    x % 12 === 0 || z % 12 === 0 ? C.mossLush(x, y, z) : C.graniteMid(x, y, z)
  );
  g.box(34, 9, 64, 66, 10, 66, C.whiteSalt);
  g.box(34, 9, 72, 66, 10, 74, C.whiteSalt);

  // Helper to sculpt traditional carved granite shrine lantern (upright or leaning, snuffed or lit!)
  function sculptStoneLantern(bx, bz, tiltDx, tiltDz, heightScale, litJade) {
    const topY = Math.round(36 * heightScale);
    const tx = bx + tiltDx;
    const tz = bz + tiltDz;
    // Base plinth + column shaft
    g.box(bx - 7, 9, bz - 7, bx + 7, 14, bz + 7, C.slateGrey);
    strand(g, [[bx, 13, bz], [tx, 13 + topY, tz]], C.graniteMid, 3.8);
    // Firebox chamber
    const fy = 14 + topY;
    g.box(tx - 6, fy, tz - 6, tx + 6, fy + 11, tz + 6, litJade ? C.limestonePale : C.charredRock);
    g.clearBox(tx - 3, fy + 2, tz - 7, tx + 3, fy + 9, tz + 7);
    g.clearBox(tx - 7, fy + 2, tz - 3, tx + 7, fy + 9, tz + 3);
    if (litJade) {
      // Cold bioluminescent jade-emerald flame burning inside central lantern!
      strand(g, [[tx, fy + 1, tz], [tx, fy + 8, tz]], C.jadeFlame, 2.4);
    } else {
      g.ellipsoid(tx, fy + 2, tz, 2.5, 1.5, 2.5, C.charredRock);
    }
    // Pagoda eave roof & lotus finial
    for (let r = 0; r <= 7; r += 1) {
      const hw = 11 - r;
      g.box(tx - hw, fy + 11 + r, tz - hw, tx + hw, fy + 11 + r, tz + hw, r < 2 ? C.mossLush : C.slateGrey);
    }
    g.ellipsoid(tx, fy + 20, tz, 2.8, 3.5, 2.8, litJade ? C.jadeFlame : C.graniteMid);
  }

  // 4 outer snuffed soot-blackened stone lanterns (2 leaning askew, 2 upright) + 1 tall central jade-lit lantern!
  sculptStoneLantern(27, 27, -5, -3, 0.82, false);
  sculptStoneLantern(73, 27, 2, -4, 0.85, false);
  sculptStoneLantern(27, 73, -6, 4, 0.78, false);
  sculptStoneLantern(73, 73, 4, 2, 0.82, false);
  sculptStoneLantern(50, 48, 0, 0, 1.15, true);

  return finalizeClueSite(id, g, ctx);
}

// 8. 苔衣无面石像 (`c9_clu_faceless_moss_statues`, vs = 0.032m)
function buildFacelessMossStatues(id, ctx) {
  const vs = 0.032;
  const g = grid(100, 84, 96, vs);

  buildNaturalPlinth(g, 5, 94, 5, 90, 7, C.turfDeep, C.mossLush, C.darkSoil);

  // Sunken mossy flagstone sanctuary & central hollowed stone altar with fresh dewy white wildflowers!
  g.box(22, 6, 22, 78, 9, 76, C.slateGrey);
  g.box(40, 9, 44, 60, 18, 58, C.graniteMid);
  for (const [fx, fz] of [[46, 50], [50, 52], [54, 49], [49, 47]]) {
    strand(g, [[fx, 18, fz], [fx, 23, fz]], C.sproutLeaf, 1.1);
    g.ellipsoid(fx, 24, fz, 2.2, 1.6, 2.2, C.whiteSalt);
    g.set(fx, 25, fz, C.arcCyan);
  }
  // Dropped iron mason's chisel on front stone slab
  strand(g, [[38, 10, 66], [46, 10, 69]], C.forgedIron, 1.3);
  g.set(47, 10, 69, C.brightSteel);

  // Twin looming moss-draped kneeling ancient knight statues facing inward (`x = 26` and `x = 74`, `y` up to 80!)
  for (const s of [-1, 1]) {
    const sx = 50 + s * 24;
    const sz = 46;
    const mossStone = (x, y, z) =>
      y > 52 && z * s < sz * s || (x + y + z) % 5 === 0 ? C.mossLush(x, y, z) : C.limestonePale(x, y, z);

    // Kneeling armoured greaves & robe base
    g.box(sx - 10, 9, sz - 11, sx + 10, 26, sz + 11, mossStone);
    // Broad knight torso & pauldrons angled toward center altar
    g.ellipsoid(sx, 40, sz, 11, 16, 10, mossStone);
    g.ellipsoid(sx, 49, sz - 6, 12, 8, 6, C.mossLush);
    // Arms resting hands on stone greatsword planted between knees!
    strand(g, [[sx, 46, sz + 6], [sx - s * 7, 34, sz + 8]], mossStone, 4.0);
    g.box(sx - s * 9 - 1, 9, sz + 8, sx - s * 9 + 1, 42, sz + 10, C.slateGrey);
    g.box(sx - s * 9 - 4, 35, sz + 8, sx - s * 9 + 4, 37, sz + 10, C.antiqueBrass);

    // Hooded knight head (`y = 58..78`) with visage cleanly & eerie-flatly chiselled away facing inward!
    const hx = sx - s * 2;
    g.ellipsoid(hx, 67, sz + 1, 8.5, 10.5, 8.5, mossStone);
    // Deliberately chiselled flat vertical plane slicing off the entire face toward the center!
    if (s < 0) {
      g.clearBox(hx + 4, 58, sz - 8, hx + 12, 78, sz + 11);
      g.box(hx + 3, 60, sz - 4, hx + 3, 74, sz + 6, C.marbleClean);
    } else {
      g.clearBox(hx - 12, 58, sz - 8, hx - 4, 78, sz + 11);
      g.box(hx - 3, 60, sz - 4, hx - 3, 74, sz + 6, C.marbleClean);
    }
  }

  return finalizeClueSite(id, g, ctx);
}

// 9. 彩绘兽骨洞门 (`c9_clu_painted_bone_cave_arch`, vs = 0.034m)
function buildPaintedBoneCaveArch(id, ctx) {
  const vs = 0.034;
  const g = grid(104, 98, 88, vs);

  buildNaturalPlinth(g, 5, 98, 5, 82, 7, C.ochreCliff, C.duneSand, C.darkSoil);

  // Looming ochre-limestone cliff bluff at rear (`z = 10..48`) with dark recessed cave portal & hunting murals!
  g.ellipsoid(52, 42, 28, 42, 42, 20, C.ochreCliff);
  g.ellipsoid(22, 32, 38, 16, 30, 16, C.ochreCliff);
  g.ellipsoid(82, 34, 38, 16, 32, 16, C.ochreCliff);
  // Carve deep cavern mouth & line back wall with dark shadow + vermilion ochre hunting murals!
  g.clearBox(32, 8, 22, 72, 56, 52);
  g.box(34, 8, 20, 70, 54, 22, C.charredRock);
  // Prehistoric red-ochre beast & hunter stick-murals on flanking rock cheeks
  for (const mx of [24, 78]) {
    g.box(mx - 4, 22, 48, mx + 4, 36, 50, C.limestonePale);
    strand(g, [[mx - 3, 28, 50], [mx + 2, 31, 50], [mx + 3, 25, 50]], C.crimsonLacquer, 1.1);
  }

  // Monumental gothic portal arch built from 3 pairs of giant bleached behemoth ribs painted in vermilion & indigo stripes!
  for (let pair = 0; pair < 3; pair += 1) {
    const rz = 46 + pair * 8;
    const spanX = 28 - pair * 2;
    const peakY = 82 - pair * 5;
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [52 + s * spanX, 7, rz],
          [52 + s * (spanX - 4), 46, rz + 1],
          [52 + s * 4, peakY, rz + 2],
        ],
        (x, y, z) =>
          Math.floor(y / 6) % 3 === 0
            ? C.crimsonLacquer(x, y, z)
            : Math.floor(y / 6) % 3 === 1
              ? C.indigoMap(x, y, z)
              : C.boneBleached(x, y, z),
        3.2
      );
    }
    // Ridge binding cord joining rib tips
    g.ellipsoid(52, peakY, rz + 2, 5, 3.5, 3.5, C.redCord);
  }

  // Horned behemoth skull lintel crowning the outer rib arch (`y = 78..94`) + hanging bone wind-chimes!
  g.ellipsoid(52, 82, 64, 9, 7, 10, C.boneBleached);
  strand(g, [[46, 85, 62], [30, 94, 56]], C.boneAged, 2.6);
  strand(g, [[58, 85, 62], [74, 94, 56]], C.boneAged, 2.6);
  for (const cx of [45, 52, 59]) {
    strand(g, [[cx, 77, 65], [cx, 66, 65]], C.redCord, 1.2);
    g.ellipsoid(cx, 65, 65, 1.8, 3.2, 1.8, C.boneBleached);
  }

  // Wet red-ochre pigment copper bowl on threshold stone
  g.ellipsoid(32, 10, 68, 5.5, 3.0, 5.5, C.warmCopper);
  g.ellipsoid(32, 12, 68, 4.0, 1.5, 4.0, C.crimsonLacquer);

  return finalizeClueSite(id, g, ctx);
}

// 10. 半透巨蛇蜕皮 (`c9_clu_translucent_serpent_slough`, vs = 0.032m)
function buildTranslucentSerpentSlough(id, ctx) {
  const vs = 0.032;
  const g = grid(104, 78, 96, vs);

  buildNaturalPlinth(g, 5, 98, 5, 90, 7, C.turfDeep, C.mossLush, C.darkSoil);

  // Crushed emerald fern fronds & jagged granite crag pillars with polished scrape edges (`y` up to 74!)
  strand(g, [[34, 7, 36], [28, 48, 32], [24, 72, 28]], C.graniteMid, 7.5);
  strand(g, [[68, 7, 46], [72, 42, 44], [75, 58, 42]], C.slateGrey, 6.5);
  // Polished silvery-white rock edge scraped smooth by the moulting serpent
  strand(g, [[33, 22, 39], [28, 52, 36]], C.marbleClean, 2.2);

  // Flattened fern clumps on forest floor
  for (const [fx, fz] of [[20, 64], [82, 66], [52, 24]]) {
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2;
      strand(g, [[fx, 8, fz], [fx + Math.round(Math.cos(a) * 10), 12, fz + Math.round(Math.sin(a) * 10)]], C.sproutLeaf, 1.6);
    }
  }

  // 4-meter iridescent translucent pale-jade giant serpent slough coiled over both rock pillars!
  const sloughPath = [
    [18, 9, 72],
    [38, 10, 66],
    [35, 28, 42],
    [29, 54, 34],
    [48, 46, 42],
    [68, 38, 48],
    [76, 22, 60],
    [62, 12, 74],
    [50, 22, 78],
  ];
  const sloughMat = (x, y, z) =>
    (x + y + z) % 4 === 0 ? C.sloughTeal(x, y, z) : (x * 3 + z) % 7 === 0 ? C.arcCyan(x, y, z) : C.sloughPearl(x, y, z);

  strand(g, sloughPath, sloughMat, 5.2);
  // Residual sulfur-yellow dorsal spine spikes along the shed serpent husk
  for (let i = 1; i < sloughPath.length - 1; i += 1) {
    const [sx, sy, sz] = sloughPath[i];
    strand(g, [[sx, sy + 4, sz], [sx, sy + 10, sz - 2]], C.sulfurYellow, 1.5);
  }
  // Hollow split translucent serpent head-husk & ghostly eye-scale caps at front (`[50, 22, 78]`)!
  g.ellipsoid(50, 23, 80, 7.5, 5.5, 9.0, sloughMat);
  g.clearBox(46, 20, 81, 54, 24, 90);
  g.ellipsoid(45, 26, 82, 2.2, 2.2, 2.2, C.whiteSalt);
  g.ellipsoid(55, 26, 82, 2.2, 2.2, 2.2, C.whiteSalt);

  return finalizeClueSite(id, g, ctx);
}

// 11. 焦痕巨爪古木 (`c9_clu_claw_charred_great_trunk`, vs = 0.034m, sink = 12 -> minY = -0.408m <= -0.35m, zero coaster platter, 0 boxes)
function buildClawCharredGreatTrunk(id, ctx) {
  const vs = 0.034;
  const G = 12; // 12 * 0.034m = 0.408m submerged roots -> minY = -0.408m <= -0.35m
  const g = grid(104, 108, 100, vs);

  const bark = qBlockW11(C.cedarBark, 1);
  const heart = qBlockW11(C.heartwood, 1);
  const charBark = qBlockW11(C.charredRock, 1);
  const moss = qBlockW11(C.mossLush, 1);
  const soil = qBlockW11(C.darkSoil, 1);

  // 7 Asymmetric gnarled charred-cedar plank buttress roots plunging to y = 0..2 (minY = -0.408m, deep open bays, zero base platter!)
  const rootSpecs = [
    [0.18, 39, 0],
    [1.04, 33, 1],
    [1.96, 41, 0],
    [2.88, 31, 2],
    [3.72, 38, 0],
    [4.60, 34, 1],
    [5.46, 37, 0],
  ];
  for (const [idx, [ang, reach, tipY]] of rootSpecs.entries()) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const bend = (idx % 2 === 0 ? 1 : -1) * 0.16;
    const cb = Math.cos(ang + bend);
    const sb = Math.sin(ang + bend);
    strand(
      g,
      [
        [52 + Math.round(ca * 13), G + 21 - (idx % 3) * 2, 48 + Math.round(sa * 13)],
        [52 + Math.round(ca * 24), G + 7, 48 + Math.round(sa * 23)],
        [52 + Math.round(cb * (reach - 7)), 4, 48 + Math.round(sb * (reach - 7))],
        [52 + Math.round(cb * reach), tipY, 48 + Math.round(sb * reach)],
      ],
      idx === 0 || idx === 6 ? charBark : bark,
      idx % 2 === 0 ? 4.2 : 3.6
    );
    // Upper root-crest moss & bark ridge
    strand(
      g,
      [
        [52 + Math.round(ca * 15), G + 23, 48 + Math.round(sa * 15)],
        [52 + Math.round(ca * 25), G + 10, 48 + Math.round(sa * 24)],
      ],
      idx % 3 === 1 ? moss : bark,
      2.2
    );
  }

  // Asymmetric small mossy root-crotch forest-humus pockets tucked strictly between inner buttresses (zero round base!)
  for (const [px, pz, rx, rz, topOff] of [
    [37, 36, 8, 6, 3],
    [66, 38, 7, 8, 2],
    [49, 64, 9, 6, 2],
  ]) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.0) {
          fillColW11(g, px + dx, G - 2, G + topOff, pz + dz, (dx + dz) % 5 === 0 ? moss : soil);
        }
      }
    }
  }
  // Subterranean heartwood taproot core anchoring trunk center down to y = 1
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      if (dx * dx + dz * dz <= 76) {
        fillColW11(g, 52 + dx, 2, G + 4, 48 + dz, soil);
      }
    }
  }

  // Hollow millennial giant cedar trunk snapped unevenly at y = G + 54 .. G + 86!
  for (let y = G - 2; y <= G + 86; y += 1) {
    const relY = Math.max(0, y - G);
    const rad = 22 - Math.round(Math.min(20, relY) * 0.18);
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const jaggedTop = G + 64 + Math.round(Math.sin(ang * 3) * 12 + Math.cos(ang * 5) * 8);
        if (y <= jaggedTop && d <= rad && (y <= G + 3 || d >= rad - 5.5)) {
          const isInner = y > G + 3 && d < rad - 2.5;
          const scorched = dz > 8 && y >= G + 18 && y <= G + 60 && Math.abs(dx) <= 16;
          const matFn = isInner ? heart : scorched && (dx + y) % 5 === 0 ? charBark : bark;
          g.set(52 + dx, y, 48 + dz, matFn(52 + dx, y, 48 + dz));
        }
      }
    }
  }

  // Three deep diagonal smoking charcoal-and-ember dragon-claw gouges slashing across front (+Z) trunk face!
  for (const gxOff of [-10, 0, 10]) {
    for (let s = 0; s <= 32; s += 1) {
      const cx = 52 + gxOff - 6 + Math.round(s * 0.4);
      const cy = G + 55 - s;
      const cz = 67;
      g.clearBox(cx - 1, cy - 1, cz - 2, cx + 1, cy + 1, cz + 4);
      const emberFn = s % 4 === 0 ? C.emberRed : charBark;
      for (let zz = cz - 5; zz <= cz - 3; zz += 1) {
        for (let xx = cx - 2; xx <= cx + 2; xx += 1) {
          fillColW11(g, xx, cy - 1, cy + 1, zz, emberFn);
        }
      }
    }
  }

  // Oozing golden amber pine resin tears & wedged pale-bone megafauna talon tip in central gash!
  strand(g, [[52, G + 41, 65], [53, G + 23, 67]], C.amberResin, 2.2);
  strand(g, [[52, G + 39, 64], [55, G + 45, 75]], C.boneBleached, 2.4);

  return finalizeSubmergedClueSite(id, g, ctx, +(G * vs).toFixed(5));
}

// 12. 蓝菌覆骨兽冢 (`c9_clu_blue_fungus_bone_mound`, vs = 0.032m)
function buildBlueFungusBoneMound(id, ctx) {
  const vs = 0.032;
  const g = grid(106, 76, 94, vs);

  // Damp mossy forest hollow dusted with glowing cyan-blue spore patches
  buildNaturalPlinth(g, 5, 100, 5, 88, 7, C.darkSoil, C.mossLush, C.turfDeep);
  for (let a = 0; a < 18; a += 1) {
    const ang = (a / 18) * Math.PI * 2;
    g.ellipsoid(53 + Math.round(Math.cos(ang) * 32), 7, 46 + Math.round(Math.sin(ang) * 26), 4, 1.5, 4, C.fungusCyan);
  }

  // Central ancient behemoth spine ridge & 5 pairs of looming arched bleached ribs (`y` up to 72!)
  strand(g, [[22, 16, 46], [52, 24, 46], [82, 12, 46]], C.boneAged, 4.5);
  for (let r = 0; r < 5; r += 1) {
    const rx = 34 + r * 11;
    const peakH = 66 - Math.abs(r - 2) * 5;
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [rx, 22, 46],
          [rx + 2, peakH, 46 + s * 15],
          [rx + 4, 28, 46 + s * 25],
          [rx + 3, 7, 46 + s * 23],
        ],
        C.boneBleached,
        2.8
      );
    }
  }

  // Twin-horned colossal behemoth skull resting at west end (`x = 12..34`)!
  g.ellipsoid(24, 20, 46, 11, 9, 10, C.boneBleached);
  g.ellipsoid(14, 15, 46, 8, 5, 7, C.boneAged);
  strand(g, [[26, 26, 38], [18, 54, 24], [28, 70, 20]], C.boneAged, 3.2);
  strand(g, [[26, 26, 54], [18, 54, 68], [28, 70, 72]], C.boneAged, 3.2);

  // Tiered bioluminescent cobalt-blue & cyan shelf-fungi + tall glowing mushroom clusters sprouting over bones!
  const fungi = [
    [45, 52, 60, 8, 3.0], [56, 58, 31, 9, 3.2], [35, 44, 63, 7, 2.8],
    [67, 46, 62, 7.5, 2.8], [25, 28, 52, 6.5, 2.5], [52, 26, 46, 8.5, 3.5],
  ];
  for (const [fx, fy, fz, fr, fh] of fungi) {
    strand(g, [[fx, Math.max(8, fy - 14), fz], [fx, fy, fz]], C.whiteSalt, 2.2);
    g.ellipsoid(fx, fy + 1, fz, fr, fh, fr, C.fungusCobalt);
    g.ellipsoid(fx, fy + 3, fz, fr * 0.6, fh * 0.7, fr * 0.6, C.fungusCyan);
  }

  // Snapped rusted hunting spear wedged diagonally under the east ribs!
  strand(g, [[70, 8, 66], [88, 30, 52]], C.oakDark, 1.6);
  strand(g, [[66, 6, 69], [72, 10, 64]], C.rustedIron, 2.2);

  return finalizeClueSite(id, g, ctx);
}

// 13. 藤链封锁古门 (`c9_clu_chained_vine_vault_door`, vs = 0.034m)
function buildChainedVineVaultDoor(id, ctx) {
  const vs = 0.034;
  const g = grid(102, 94, 84, vs);

  buildNaturalPlinth(g, 5, 96, 5, 78, 7, C.turfDeep, C.mossLush, C.darkSoil);

  // Forested hillside earthen & granite escarpment bank (`z = 10..48`, `y` up to 90!)
  for (let z = 10; z <= 48; z += 1) {
    for (let x = 10; x <= 92; x += 1) {
      const dx = (x - 51) / 42;
      const dz = (z - 26) / 24;
      if (dx * dx + dz * dz <= 1.0) {
        const h = Math.max(8, Math.round(88 * (1 - Math.pow(dx, 2) * 0.55 - Math.max(0, (z - 24) / 26) * 0.65)));
        g.box(x, 6, z, x, h, z, h > 54 || z < 26 ? C.turfDeep : C.graniteMid);
      }
    }
  }

  // Massive circular ashlar stone portal frame & twin verdigris-bronze vault doors (`cx = 51, cy = 44, z = 45..52`)!
  for (let dy = -32; dy <= 32; dy += 1) {
    for (let dx = -32; dx <= 32; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 32 && r >= 24 && 44 + dy >= 7) {
        g.box(51 + dx, 44 + dy, 44, 51 + dx, 44 + dy, 52, C.limestonePale);
      } else if (r < 24 && 44 + dy >= 7) {
        const isSeam = Math.abs(dx) <= 1;
        const isBoss = Math.abs(Math.hypot(dx, dy) - 16) < 1.5;
        g.box(
          51 + dx,
          44 + dy,
          45,
          51 + dx,
          44 + dy,
          49,
          isSeam ? C.forgedIron : isBoss ? C.antiqueBrass : C.verdigrisBronze
        );
      }
    }
  }

  // Crisscrossing heavy rusted iron chains + century-old woody green vines sealing the circular vault door!
  strand(g, [[25, 18, 52], [51, 44, 53], [77, 70, 52]], C.rustedIron, 2.4);
  strand(g, [[25, 70, 52], [51, 44, 53], [77, 18, 52]], C.forgedIron, 2.4);
  // Freshly hacksawed bright-silver central chain link + dropped broken steel saw blade on stone threshold!
  g.ellipsoid(51, 44, 54, 4.0, 3.5, 2.5, C.silverVein);
  g.box(56, 8, 60, 68, 9, 62, C.brightSteel);
  g.box(53, 8, 59, 56, 10, 63, C.oakWarm);

  // Gnarled creeping century vines & foliage draping across upper stone arch down to ground
  strand(g, [[20, 8, 52], [32, 58, 52], [54, 78, 50], [78, 46, 51], [82, 8, 53]], C.vineLeaf, 2.6);
  strand(g, [[36, 66, 52], [48, 50, 52]], C.sproutLeaf, 2.0);

  return finalizeClueSite(id, g, ctx);
}

// 14. 半露黄铜齿井 (`c9_clu_half_exposed_gear_shaft`, vs = 0.032m)
function buildHalfExposedGearShaft(id, ctx) {
  const vs = 0.032;
  const g = grid(100, 76, 98, vs);

  // Mudslide-eroded turf hillside collapsing into a stone-lined subterranean clockwork shaft (`cx = 50, cz = 50`)
  for (let z = 5; z <= 92; z += 1) {
    for (let x = 5; x <= 94; x += 1) {
      const dx = x - 50;
      const dz = z - 50;
      const rNorm = Math.hypot(dx / 44, dz / 42);
      if (rNorm <= 1.0) {
        const shaftR = Math.hypot(dx, dz);
        if (shaftR < 26) {
          g.box(x, 0, z, x, 5, z, C.basaltBlack);
        } else if (shaftR <= 31) {
          // Exposed dressed stone shaft kerb (higher on rear hillside, collapsed in front)
          const kerbH = z < 52 ? 22 : 13;
          g.box(x, 0, z, x, kerbH, z, C.slateGrey);
        } else {
          const slopeH = Math.max(5, Math.round(14 + (55 - z) * 0.16));
          g.box(x, 0, z, x, slopeH, z, z < 40 ? C.turfDeep : C.mudRut);
        }
      }
    }
  }

  // Colossal horizontal toothed antique-brass crown gear (`y = 11..16`, `r = 21`) inside the shaft!
  for (let dz = -23; dz <= 23; dz += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const tooth = Math.cos(ang * 16) > 0.2;
      if (r <= 18 && r >= 13 || r <= 6 || (Math.abs(dx) <= 2 || Math.abs(dz) <= 2) && r <= 18 || tooth && r <= 22 && r >= 18) {
        g.box(50 + dx, 11, 50 + dz, 50 + dx, 15, 50 + dz, r > 17 ? C.gildedGold : C.antiqueBrass);
      }
    }
  }
  strand(g, [[50, 4, 50], [50, 26, 50]], C.forgedIron, 4.5);

  // Giant vertical forged-steel & brass bevel gear (`y` up to 70!) meshing on the east side, jammed by a fallen granite boulder!
  for (let dy = -26; dy <= 26; dy += 1) {
    for (let dz = -26; dz <= 26; dz += 1) {
      const r = Math.hypot(dy, dz);
      const ang = Math.atan2(dz, dy);
      const tooth = Math.cos(ang * 16) > 0.2;
      if (r <= 21 && r >= 15 || r <= 7 || (Math.abs(dy) <= 2 || Math.abs(dz) <= 2) && r <= 21 || tooth && r <= 25 && r >= 21) {
        g.box(64, 42 + dy, 50 + dz, 68, 42 + dy, 50 + dz, r > 20 ? C.brightSteel : C.forgedIron);
      }
    }
  }
  // Axle block bolting vertical bevel gear solidly into stone shaft wall
  g.box(64, 12, 46, 78, 46, 54, C.slateGrey);
  // Wedged granite boulder & crackling cyan-white electric spark arc at jammed gear teeth!
  g.ellipsoid(58, 22, 60, 7.5, 6.5, 7.0, C.graniteMid);
  strand(g, [[61, 16, 54], [64, 24, 52], [60, 28, 56]], C.arcCyan, 1.8);

  // Bent copper exhaust pipe on west rim venting violet alchemical oil-mist plume!
  strand(g, [[23, 12, 42], [23, 38, 42], [29, 42, 46]], C.warmCopper, 3.0);
  strand(g, [[29, 42, 46], [33, 56, 48], [30, 68, 45]], C.fumeViolet, 3.4);

  return finalizeClueSite(id, g, ctx);
}

// 15. 嵌壁断崖吊笼 (`c9_clu_cliff_recessed_lift_cage`, vs = 0.034m, sink = 13 -> minY = -0.442m <= -0.40m, 0 stamp bloat)
function buildCliffRecessedLiftCage(id, ctx) {
  const vs = 0.034;
  const G = 13; // 13 * 0.034m = 0.442m submerged bedrock roots -> minY = -0.442m <= -0.40m!
  const g = grid(96, 124, 86, vs);

  const cliffOchre = qBlockW11(C.ochreCliff, 1);
  const cliffSlate = qBlockW11(C.slateGrey, 1);
  const granite = qBlockW11(C.graniteMid, 1);
  const basalt = qBlockW11(C.basaltBlack, 1);
  const soil = qBlockW11(C.darkSoil, 1);

  // Asymmetric L-shaped quarry cliff ledge & front-right winch stone shelf (zero circular platter, 0 per-column g.box!)
  for (let z = 10; z <= 66; z += 1) {
    for (let x = 8; x <= 86; x += 1) {
      const inRearCliff = z <= 46 && x >= 10 && x <= 84;
      const inCageLanding = z > 46 && z <= 57 && x >= 26 && x <= 64 && z <= 56 - Math.round(Math.abs(x - 45) * 0.16);
      const inWinchPier = z >= 42 && z <= 65 && x >= 58 && x <= 82 && (x - 70) * (x - 70) / 160 + (z - 54) * (z - 54) / 150 <= 1.0;
      if (inRearCliff || inCageLanding || inWinchPier) {
        const ledgeTop = G + 6 + Math.round(Math.sin(x * 0.12 + z * 0.1) * 1.3);
        const subFloor = inRearCliff && (Math.abs(x - 21) <= 7 || Math.abs(x - 47) <= 8 || Math.abs(x - 73) <= 7)
          ? 0
          : inWinchPier && Math.abs(x - 71) <= 6 && Math.abs(z - 56) <= 6
            ? 1
            : G - 5;
        const matFn = subFloor <= 1 && z > 40 ? basalt : (x + z) % 9 === 0 ? granite : z > 48 ? soil : cliffOchre;
        fillColW11(g, x, subFloor, ledgeTop, z, matFn);
      }
    }
  }

  // Four jagged diagonal bedrock root spurs anchoring the quarry face & winch pier down to y = 0 (-0.442m)
  strand(g, [[20, G + 10, 24], [14, 4, 18], [12, 0, 15]], basalt, 4.2);
  strand(g, [[75, G + 10, 24], [81, 4, 19], [83, 0, 16]], basalt, 4.2);
  strand(g, [[33, G + 8, 36], [30, 2, 34], [29, 0, 33]], basalt, 3.6);
  strand(g, [[71, G + 8, 56], [74, 2, 60], [75, 0, 62]], granite, 3.8);

  // Looming red-ochre quarry cliff wall (z = 10..44, y up to G + 104) with carved vertical hoist shaft recess!
  for (let z = 10; z <= 44; z += 1) {
    for (let x = 10; x <= 84; x += 1) {
      const dx = (x - 47) / 38;
      if (Math.abs(dx) <= 1.0) {
        const cliffH = G + Math.round(104 * (1 - dx * dx * 0.28) - (z - 10) * 0.35);
        const wallMat = ((x >> 2) + (z >> 2)) % 5 === 0 ? cliffSlate : cliffOchre;
        fillColW11(g, x, G + 6, Math.max(G + 12, cliffH), z, wallMat);
      }
    }
  }
  // Carve vertical elevator recess channel (x = 32..62, z = 26..46, y = G + 8 .. G + 92)
  g.clearBox(32, G + 8, 26, 62, G + 92, 46);

  // Twin full-height wrought-iron vertical guide rails anchored deep into bedrock + overhead pulley beam!
  g.box(32, 2, 34, 35, G + 94, 38, C.forgedIron);
  g.box(59, 2, 34, 62, G + 94, 38, C.forgedIron);
  g.box(28, G + 92, 24, 66, G + 97, 46, C.oakDark);
  g.ellipsoid(47, G + 91, 38, 6.5, 6.5, 2.5, C.antiqueBrass);
  g.box(46, G + 56, 37, 48, G + 92, 39, C.warmCopper);

  // Suspended wrought-iron miner's lift cage jammed ~0.55m above cliff apron, locked onto both guide rails!
  g.box(34, G + 22, 28, 60, G + 25, 48, C.forgedIron);
  g.box(34, G + 53, 28, 60, G + 56, 48, C.forgedIron);
  for (const cx of [35, 41, 47, 53, 59]) {
    g.box(cx, G + 25, 47, cx + 1, G + 53, 48, C.forgedIron);
    g.box(cx, G + 25, 28, cx + 1, G + 53, 29, C.forgedIron);
  }
  for (const cz of [33, 38, 43]) {
    g.box(34, G + 25, cz, 36, G + 53, cz + 1, C.forgedIron);
    g.box(58, G + 25, cz, 60, G + 53, cz + 1, C.forgedIron);
  }
  // Supply crate & glowing warm-gold storm lantern inside the suspended cage!
  g.box(39, G + 25, 33, 49, G + 35, 43, C.oakWarm);
  g.box(51, G + 25, 36, 56, G + 33, 41, C.antiqueBrass);
  g.ellipsoid(53, G + 29, 38, 2.2, 3.0, 2.2, C.lanternGold);

  // Cliff-base iron winch control box with glowing jade-green indicator lever on front-right apron
  g.box(65, G + 6, 50, 77, G + 20, 62, C.forgedIron);
  strand(g, [[71, G + 18, 56], [76, G + 29, 63]], C.antiqueBrass, 1.6);
  g.ellipsoid(76, G + 30, 63, 2.4, 2.4, 2.4, C.jadeFlame);

  return finalizeSubmergedClueSite(id, g, ctx, +(G * vs).toFixed(5));
}

// 16. 浅滩微光铜闸 (`c9_clu_submerged_bronze_sluice`, vs = 0.032m)
function buildSubmergedBronzeSluice(id, ctx) {
  const vs = 0.032;
  const g = grid(102, 92, 96, vs);

  // Clear creek shoal basin with gravel banks & turquoise water channel
  for (let z = 5; z <= 90; z += 1) {
    for (let x = 5; x <= 96; x += 1) {
      const nx = (x - 51) / 45;
      const nz = (z - 48) / 42;
      if (nx * nx + nz * nz <= 1.0) {
        const inChannel = Math.abs(x - 51) < 23;
        const h = inChannel ? 8 : Math.round(13 + Math.abs(x - 51) * 0.12);
        g.box(x, 0, z, x, h, z, inChannel ? (z > 52 && (x + z) % 9 === 0 ? C.waterFoam : C.shoalWater) : C.graniteMid);
      }
    }
  }

  // Twin dressed ashlar canal weir piers (`x = 18..34` and `x = 68..84`, `y` up to 74) + stone lintel bridge!
  for (const px of [26, 76]) {
    g.box(px - 9, 8, 34, px + 9, 72, 56, (x, y, z) => (y < 18 ? C.mossLush(x, y, z) : C.limestonePale(x, y, z)));
    // White barnacle clusters along waterline
    g.ellipsoid(px + (px < 51 ? 9 : -9), 11, 48, 2.5, 3.0, 7.0, C.whiteSalt);
  }
  g.box(16, 68, 33, 86, 76, 57, C.slateGrey);

  // Ancient verdigris-bronze floodgate with beast-mask relief & submerged bars glowing with warm amber underlight!
  g.box(35, 28, 42, 67, 68, 48, C.verdigrisBronze);
  // Sculpted bronze beast-mask boss & eyes on upper sluice gate
  g.ellipsoid(51, 50, 49, 10, 9, 3.5, C.antiqueBrass);
  g.ellipsoid(46, 52, 52, 2.2, 2.0, 1.8, C.lanternGold);
  g.ellipsoid(56, 52, 52, 2.2, 2.0, 1.8, C.lanternGold);
  // Half-submerged bronze grate bars (`y = 8..28`) with warm amber-gold chamber light shining from behind (`z = 38..41`)!
  g.box(37, 8, 37, 65, 27, 41, C.lanternGold);
  for (let gx = 37; gx <= 65; gx += 5) {
    g.box(gx, 8, 42, gx + 2, 28, 46, C.verdigrisBronze);
    g.ellipsoid(gx + 1, 11, 47, 2.0, 2.2, 1.8, C.whiteSalt);
  }

  // Freshly greased golden-brass screw rod & spoked sluice capstan wheel atop stone lintel (`y = 76..89`)!
  g.box(49, 68, 43, 53, 89, 47, C.gildedGold);
  sculptHollowHoop(g, 51, 82, 45, 13, 1.8, Math.PI * 0.5, 0, C.antiqueBrass);
  strand(g, [[38, 82, 45], [64, 82, 45]], C.gildedGold, 1.5);
  strand(g, [[51, 82, 32], [51, 82, 58]], C.gildedGold, 1.5);

  // Waterside reeds on shoal banks
  for (const [rx, rz] of [[18, 66], [22, 72], [82, 64], [79, 71]]) {
    strand(g, [[rx, 13, rz], [rx + 1, 35, rz + 1]], C.sproutLeaf, 1.3);
    g.ellipsoid(rx + 1, 33, rz + 1, 1.8, 3.5, 1.8, C.oakWarm);
  }

  return finalizeClueSite(id, g, ctx);
}

// 17. 星图残破望楼 (`c9_clu_star_chart_ruined_tower`, vs = 0.034m)
function buildStarChartRuinedTower(id, ctx) {
  const vs = 0.034;
  const g = grid(104, 92, 100, vs);

  buildNaturalPlinth(g, 5, 98, 5, 94, 7, C.turfDeep, C.mossLush, C.darkSoil);

  // Half-collapsed octagonal pale-ashlar watchtower base (`cx = 52, cz = 50, r = 34`) & timber observatory deck (`y = 32`)!
  for (let dz = -34; dz <= 34; dz += 1) {
    for (let dx = -34; dx <= 34; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.71);
      if (oct <= 34) {
        const ang = Math.atan2(dz, dx);
        // Crumbling crenellated parapet: tall on NW/back (`y` up to 58), breached low on SE/front (`y = 34`)
        const wallCap = dz < -6 ? 56 + Math.round(Math.sin(dx * 0.35) * 4) : 35 + Math.round(Math.max(0, -dx) * 0.35);
        if (oct >= 28) {
          g.box(52 + dx, 7, 50 + dz, 52 + dx, wallCap, 50 + dz, (dx + dz) % 9 === 0 ? C.mossLush : C.limestonePale);
        } else {
          g.box(52 + dx, 7, 50 + dz, 52 + dx, 29, 50 + dz, C.slateGrey);
          g.box(52 + dx, 30, 50 + dz, 52 + dx, 32, 50 + dz, C.oakWarm);
        }
        void ang;
      }
    }
  }
  // Stone steps leading up front breach (`z = 78..90`)
  g.box(44, 7, 78, 60, 22, 88, C.graniteMid);

  // Carved indigo-stone star-dial pedestal + interlocking brass armillary astrolabe hoops & NE brass spyglass (`y` up to 88!)
  g.ellipsoid(56, 35, 46, 13, 3.0, 13, C.indigoMap);
  strand(g, [[56, 32, 46], [56, 83, 46]], C.antiqueBrass, 2.6);
  strand(g, [[39, 66, 46], [73, 66, 46]], C.antiqueBrass, 1.6);
  strand(g, [[56, 66, 30], [56, 66, 62]], C.antiqueBrass, 1.6);
  sculptHollowHoop(g, 56, 66, 46, 17, 1.8, 0.35, 0.2, C.gildedGold);
  sculptHollowHoop(g, 56, 66, 46, 14, 1.6, -0.45, 0.55, C.antiqueBrass);
  // Long brass spyglass telescope barrel mounted through central gimbal toward northeast night sky!
  strand(g, [[45, 55, 55], [56, 66, 46], [68, 84, 34]], C.gildedGold, 2.6);
  g.ellipsoid(69, 85, 33, 3.0, 3.0, 3.0, C.arcCyan);

  // Heavy oak astronomer's table (`x = 28..45, z = 52..66`) with indigo-gold star chart, stone weight & red-wax letter!
  g.box(28, 32, 52, 45, 43, 66, C.oakDark);
  g.box(30, 44, 54, 43, 45, 64, C.indigoMap);
  strand(g, [[32, 45, 56], [38, 45, 61], [41, 45, 57]], C.gildedGold, 0.8);
  g.ellipsoid(41, 46, 62, 2.0, 1.8, 2.0, C.graniteMid);
  g.box(31, 45, 60, 35, 45, 63, C.parchment);
  g.set(33, 46, 61, C.crimsonLacquer);

  return finalizeClueSite(id, g, ctx);
}

// 18. 异香无人果圃 (`c9_clu_century_fragrant_orchard`, vs = 0.038m, sink = 10 -> minY = -0.380m <= -0.35m, LOD0 <= 150k, LOD1 <= 45k, zero platter, 0 stamp bloat)
function buildCenturyFragrantOrchard(id, ctx) {
  const vs = 0.038;
  const G = 10; // 10 * 0.038m = 0.380m submerged roots -> minY = -0.380m <= -0.35m!
  const g = grid(106, 114, 104, vs);

  const qO = (fn) => qBlockW11(fn, 7);
  const soil = qO(C.darkSoil);
  const turf = qO(C.turfDeep);
  const moss = qO(C.mossLush);
  const granite = qO(C.graniteMid);
  const slate = qBlockW11(C.slateGrey, 3);
  const water = qBlockW11(C.shoalWater, 3);
  const marble = qBlockW11(C.marbleClean, 3);
  const bark = qBlockW11(C.cedarBark, 3);
  const sprout = qO(C.sproutLeaf);
  const vine = qO(C.vineLeaf);
  const goldFruit = qBlockW11(C.goldenFruit, 3);
  const rubyFruit = qBlockW11(C.rubyBlush, 3);

  // Irregular 5-lobe star-shaped orchard humus bank & dry-stone terrace arms (zero circular platter, 0 g.box column stamps!)
  const bankSpurs = [
    { ax: 52, az: 47, bx: 22, bz: 71, w0: 16, w1: 12 },
    { ax: 52, az: 47, bx: 78, bz: 71, w0: 16, w1: 12 },
    { ax: 52, az: 47, bx: 21, bz: 21, w0: 15, w1: 9 },
    { ax: 52, az: 47, bx: 83, bz: 23, w0: 15, w1: 9 },
    { ax: 52, az: 47, bx: 52, bz: 83, w0: 13, w1: 8 },
  ];
  for (let z = 12; z <= 90; z += 1) {
    for (let x = 12; x <= 93; x += 1) {
      let bestFrac = -1;
      for (const arm of bankSpurs) {
        const vx = arm.bx - arm.ax;
        const vz = arm.bz - arm.az;
        const t = Math.max(0, Math.min(1, ((x - arm.ax) * vx + (z - arm.az) * vz) / (vx * vx + vz * vz)));
        const px = arm.ax + vx * t;
        const pz = arm.az + vz * t;
        const hw = arm.w0 + (arm.w1 - arm.w0) * t;
        const d = Math.hypot(x - px, z - pz);
        if (d <= hw) {
          const f = 1 - d / hw;
          if (f > bestFrac) bestFrac = f;
        }
      }
      if (bestFrac >= 0) {
        const topH = G + 3 + Math.round((bestFrac * 3) / 2) * 2;
        const botY = bestFrac > 0.55 ? G - 2 : G - 1;
        const matFn = bestFrac < 0.2 ? granite : ((x >> 3) + (z >> 3)) % 3 === 0 ? turf : soil;
        fillColW11(g, x, botY, topH, z, matFn);
      }
    }
  }

  // Weathered L-corner dry-laid fieldstone orchard ruin walls sitting atop the terrace spurs (0 g.box!)
  const wallSegs = [
    [14, 17, 16, 36],
    [16, 38, 14, 17],
    [84, 87, 16, 38],
    [66, 86, 16, 19],
    [16, 33, 79, 82],
    [71, 86, 79, 82],
  ];
  for (const [x0, x1, z0, z1] of wallSegs) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const ruinH = G + 9 + Math.round(Math.sin(x * 0.2 + z * 0.22) * 2);
        fillColW11(g, x, G + 1, ruinH, z, ((x >> 2) + (z >> 2)) % 4 === 0 ? moss : granite);
      }
    }
  }

  // Mossy stone orchard well on front-left spur (cx = 27, cz = 67) + white marble bench with oiled shears & celadon jar!
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 8.5 && r >= 5.5) fillColW11(g, 27 + dx, G + 2, G + 13, 67 + dz, slate);
      else if (r < 5.5) fillColW11(g, 27 + dx, G + 2, G + 8, 67 + dz, water);
    }
  }
  g.box(64, G + 2, 65, 81, G + 10, 72, marble);
  strand(g, [[67, G + 11, 67], [72, G + 11, 70]], C.brightSteel, 0.9);
  strand(g, [[67, G + 11, 70], [72, G + 11, 67]], C.brightSteel, 0.9);
  g.ellipsoid(77, G + 14, 68, 3.6, 4.2, 3.6, qBlockW11(C.celadonGlaze, 3));
  g.ellipsoid(77, G + 17, 68, 2.4, 1.0, 2.4, water);

  // 6 Asymmetric gnarled century-orchard buttress & taproots plunging below ground to y = 0..1 (minY = -0.380m <= -0.35m, zero base platter!)
  const orchardRoots = [
    [0.24, 29, 0],
    [1.22, 26, 1],
    [2.30, 31, 0],
    [3.35, 27, 1],
    [4.38, 30, 0],
    [5.32, 27, 1],
  ];
  for (const [idx, [ang, reach, tipY]] of orchardRoots.entries()) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    strand(
      g,
      [
        [52, G + 15, 47],
        [52 + Math.round(ca * 14), G + 5, 47 + Math.round(sa * 14)],
        [52 + Math.round(ca * (reach - 5)), 3, 47 + Math.round(sa * (reach - 5))],
        [52 + Math.round(ca * reach), tipY, 47 + Math.round(sa * reach)],
      ],
      bark,
      idx % 2 === 0 ? 3.2 : 2.8
    );
  }

  // Century-old gnarled fragrant orchard trunk (3 organic bends) & 8 wide-spreading fruit-laden boughs!
  strand(
    g,
    [
      [52, 2, 47],
      [52, G + 6, 47],
      [48, G + 24, 44],
      [54, G + 41, 49],
      [51, G + 56, 47],
    ],
    bark,
    5.6
  );

  const crowns = [
    [[50, G + 39, 46], [23, G + 60, 31], 14, 10],
    [[54, G + 40, 48], [81, G + 62, 33], 14, 10],
    [[49, G + 42, 48], [23, G + 62, 69], 14, 10],
    [[55, G + 42, 49], [81, G + 60, 70], 14, 10],
    [[50, G + 47, 45], [50, G + 68, 23], 15, 10],
    [[53, G + 47, 49], [52, G + 66, 77], 15, 10],
    [[49, G + 51, 47], [31, G + 76, 48], 14, 10],
    [[54, G + 51, 48], [74, G + 76, 50], 14, 10],
    [[51, G + 56, 47], [52, G + 83, 48], 16, 11],
  ];
  for (const [b0, b1, crx, cry] of crowns) {
    strand(g, [b0, b1], bark, 2.6);
    g.ellipsoid(b1[0], b1[1], b1[2], crx, cry, crx, (x, y, z) =>
      y > b1[1] + 3
        ? sprout(x, y, z)
        : (((x >> 3) + (y >> 3) + (z >> 3)) % 3 === 0)
          ? moss(x, y, z)
          : vine(x, y, z)
    );
    // Glowing golden-crimson fragrant pear-apples hanging under each sub-crown!
    for (let f = 0; f < 2; f += 1) {
      const fa = (f / 2) * Math.PI * 2 + b1[0] * 0.14;
      const fx = b1[0] + Math.round(Math.cos(fa) * (crx * 0.6));
      const fz = b1[2] + Math.round(Math.sin(fa) * (crx * 0.6));
      const fy = b1[1] - cry + 2;
      strand(g, [[fx, fy + 4, fz], [fx, fy + 1, fz]], bark, 0.8);
      g.ellipsoid(fx, fy, fz, 2.2, 2.8, 2.2, (x, y, z) => (y > fy ? rubyFruit(x, y, z) : goldFruit(x, y, z)));
    }
  }

  return finalizeSubmergedClueSite(id, g, ctx, +(G * vs).toFixed(5));
}

/* ==========================================================================
 * PART 2 V3 REGISTRY & UPGRADE ENTRYPOINT (18 ENTRIES -> 36/36 FULL CLOSURE)
 * ========================================================================== */

export const PART2_CLUE_SCULPT_SPECS = Object.freeze({
  c9_clu_lodestone_hover_array: Object.freeze({
    vs: 0.032,
    span: [90, 83, 90],
    build: buildLodestoneHoverArray,
  }),
  c9_clu_vitrified_lightning_pit: Object.freeze({
    vs: 0.032,
    span: [91, 79, 89],
    build: buildVitrifiedLightningPit,
  }),
  c9_clu_overturned_gilded_coach: Object.freeze({
    vs: 0.032,
    span: [93, 70, 86],
    build: buildOverturnedGildedCoach,
  }),
  c9_clu_snapped_banner_camp: Object.freeze({
    vs: 0.032,
    span: [88, 78, 86],
    build: buildSnappedBannerCamp,
  }),
  c9_clu_severed_bridge_satchel: Object.freeze({
    vs: 0.032,
    span: [88, 78, 83],
    build: buildSeveredBridgeSatchel,
  }),
  c9_clu_bell_hung_withered_altar: Object.freeze({
    vs: 0.032,
    span: [88, 101, 86],
    build: buildBellHungWitheredAltar,
  }),
  c9_clu_snuffed_stone_lanterns: Object.freeze({
    vs: 0.032,
    span: [88, 79, 90],
    build: buildSnuffedStoneLanterns,
  }),
  c9_clu_faceless_moss_statues: Object.freeze({
    vs: 0.032,
    span: [88, 78, 86],
    build: buildFacelessMossStatues,
  }),
  c9_clu_painted_bone_cave_arch: Object.freeze({
    vs: 0.034,
    span: [93, 97, 78],
    build: buildPaintedBoneCaveArch,
  }),
  c9_clu_translucent_serpent_slough: Object.freeze({
    vs: 0.032,
    span: [91, 78, 86],
    build: buildTranslucentSerpentSlough,
  }),
  c9_clu_claw_charred_great_trunk: Object.freeze({
    vs: 0.034,
    span: [88, 87, 86],
    build: buildClawCharredGreatTrunk,
  }),
  c9_clu_blue_fungus_bone_mound: Object.freeze({
    vs: 0.032,
    span: [93, 74, 84],
    build: buildBlueFungusBoneMound,
  }),
  c9_clu_chained_vine_vault_door: Object.freeze({
    vs: 0.034,
    span: [89, 89, 74],
    build: buildChainedVineVaultDoor,
  }),
  c9_clu_half_exposed_gear_shaft: Object.freeze({
    vs: 0.032,
    span: [89, 72, 85],
    build: buildHalfExposedGearShaft,
  }),
  c9_clu_cliff_recessed_lift_cage: Object.freeze({
    vs: 0.034,
    span: [83, 105, 73],
    build: buildCliffRecessedLiftCage,
  }),
  c9_clu_submerged_bronze_sluice: Object.freeze({
    vs: 0.032,
    span: [91, 92, 85],
    build: buildSubmergedBronzeSluice,
  }),
  c9_clu_star_chart_ruined_tower: Object.freeze({
    vs: 0.034,
    span: [92, 89, 90],
    build: buildStarChartRuinedTower,
  }),
  c9_clu_century_fragrant_orchard: Object.freeze({
    vs: 0.038,
    span: [114, 119, 112],
    build: buildCenturyFragrantOrchard,
  }),
});

const W11_PART2_SUBMERGED_SINK_CELLS = Object.freeze({
  c9_clu_claw_charred_great_trunk: 12,
  c9_clu_cliff_recessed_lift_cage: 13,
  c9_clu_century_fragrant_orchard: 10,
});

const _p2W11SpanCache = new Map();
function resolveP2W11Span(id, sculpt) {
  if (!(id in W11_PART2_SUBMERGED_SINK_CELLS)) return sculpt.span;
  if (_p2W11SpanCache.has(id)) return _p2W11SpanCache.get(id);
  const sample = sculpt.build(id, { lodLevel: 0 });
  const span = Object.freeze([
    Math.round((sample.bounds.max.x - sample.bounds.min.x) / sculpt.vs),
    Math.round((sample.bounds.max.y - sample.bounds.min.y) / sculpt.vs),
    Math.round((sample.bounds.max.z - sample.bounds.min.z) / sculpt.vs),
  ]);
  sample.dispose();
  _p2W11SpanCache.set(id, span);
  return span;
}


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c9_clu_submerged_bronze_sluice: Object.freeze({ mod: _wtHmMod0, vs: 0.035, span: Object.freeze([128, 78, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -2.24, y: 0, z: -1.96 }), max: Object.freeze({ x: 2.24, y: 2.73, z: 1.96 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "shoal_bronze_sluice_pool", outlineXZ: Object.freeze([Object.freeze([-0.735, -1.61]), Object.freeze([0.735, -1.61]), Object.freeze([0.735, 1.61]), Object.freeze([-0.735, 1.61])]), bottomY: 0.315, levelY: 0.56, rimY: 0.77, waveM: 0.022 })]), flows: Object.freeze([Object.freeze({ id: "bronze_gate_spill_cascade", kind: "cascade", source: Object.freeze([0, 0.755, -0.02]), receiver: "shoal_bronze_sluice_pool", landingXZ: Object.freeze([0, 0.08]), widthM: 1.08, spanXZ: Object.freeze([1, 0]) })]) }) }),
});

export function upgradeCluePart2Entry(entry, rawSpec, buildInteractionSocketsFn) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const sculpt = PART2_CLUE_SCULPT_SPECS[entry.id];
  if (!sculpt) return entry;

  const span = resolveP2W11Span(entry.id, sculpt);
  const sinkCells = W11_PART2_SUBMERGED_SINK_CELLS[entry.id] || 0;
  const sinkM = sinkCells > 0 ? +(sinkCells * sculpt.vs).toFixed(5) : 0;
  const [w, h, d] = span.map((n) => +(n * sculpt.vs).toFixed(5));
  const nextBounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: sinkM > 0 ? -sinkM : 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: +(h - sinkM).toFixed(5), z: d / 2 }),
  });
  const nextSockets =
    typeof buildInteractionSocketsFn === 'function' && rawSpec
      ? buildInteractionSocketsFn(rawSpec, nextBounds)
      : entry.interactionSockets;

  return upgrade(entry, sculpt.build, sculpt.vs, span, {
    ...(sinkM > 0 ? { allowSubmergedBelowZero: true, bounds: nextBounds } : {}),
    interactionSockets: nextSockets,
    createInstance() {
      const inst = entry.createInstance();
      inst.interactionSockets = nextSockets;
      return inst;
    },
  });
}
