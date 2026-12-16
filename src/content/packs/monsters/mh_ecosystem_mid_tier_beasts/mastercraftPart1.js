/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 09 Carbon-01 (Part 1 / 2 - 24 Entries):
 * `pack_c11_mh_ecosystem_mid_tier_beasts` (`domain: 'monsters'`).
 *
 * Implements 24 bespoke V3 Mastercraft hunting-ecology assets:
 *   Group A - 10 Field Tracking Traces & Monster Part Trophy Materials (`0.0070m - 0.0076m`, <= 1.20m):
 *      1. `c11_mhb_trk_splitwood_boar_mudtracks`
 *      2. `c11_mhb_trk_crest_lizard_molthusk`
 *      3. `c11_mhb_prt_maul_bear_padhide`
 *      4. `c11_mhb_prt_boulder_armadillo_rimeshell`
 *      5. `c11_mhb_prt_sawclaw_crab_pincerplate`
 *      6. `c11_mhb_prt_ramhorn_drake_redhorn`
 *      7. `c11_mhb_prt_firejet_lizard_flamesac`
 *      8. `c11_mhb_prt_mimic_mantis_jadeblade`
 *      9. `c11_mhb_prt_burrow_beetle_amethystback`
 *     10. `c11_mhb_prt_gallop_beast_thunderhorn`
 *   Group B - 14 Articulated Skeletal Mid-Tier Ecosystem Beasts (`0.020m - 0.024m`):
 *     11. `c11_mhb_mon_ironmane_splitwood_boar` (`quadruped`)
 *     12. `c11_mhb_mon_venomthorn_crest_lizard` (`quadruped`)
 *     13. `c11_mhb_mon_mossback_maul_bear` (`quadruped`)
 *     14. `c11_mhb_mon_twintail_gale_weasel` (`quadruped`)
 *     15. `c11_mhb_mon_frostfang_tundra_wolf` (`quadruped`)
 *     16. `c11_mhb_mon_rimeplate_boulder_armadillo` (`quadruped`)
 *     17. `c11_mhb_mon_chillcrest_white_ape` (`biped`)
 *     18. `c11_mhb_mon_snowpeak_hooktalon_vulture` (`avian`)
 *     19. `c11_mhb_mon_sawclaw_reef_giantcrab` (`arachnid`)
 *     20. `c11_mhb_mon_voltfin_tiger_landshark` (`quadruped`)
 *     21. `c11_mhb_mon_saltcrust_waterjet_beast` (`quadruped`)
 *     22. `c11_mhb_mon_coral_thornback_turtle` (`quadruped`)
 *     23. `c11_mhb_mon_sanddive_sickle_scorpion` (`arachnid`)
 *     24. `c11_mhb_mon_redrock_ramhorn_drake` (`winged_drake`)
 *
 * Strict hygiene: zero external IP terms, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_SOLID = 1;
const MAT_GLOW = 'emissive_glow';

// Shared Trophy Plinth, Stone, Timber, Metal & Organic Surface Painters
const S = Object.freeze({
  mudDark: paint('plaster', 0x3b2c20),
  mudWet: paint('glaze', 0x261b13),
  mudPuddle: paint('glaze', 0x3c586b),
  mossGreen: paint('thatch', 0x4e7a3a),
  mossBright: paint('thatch', 0x6ea149),
  barkOak: paint('timber', 0x573a24),
  freshWood: paint('endgrain', 0xd6ad74),
  ochreRock: paint('ashlar', 0x9c623c),
  redSandstone: paint('ashlar', 0x8a432d),
  reefStone: paint('ashlar', 0x6c655a),
  bluestone: paint('ashlar', 0x4c5866),
  slateCarapace: paint('ashlar', 0x526170),
  darkBasalt: paint('ashlar', 0x2f2a29),
  hunterOak: paint('timber', 0x694328),
  walnutStand: paint('timber', 0x4a2d1b),
  velvetCrimson: paint('silk', 0x8f202c),
  brassTrim: paint('metal', 0xd6a23a),
  goldAccent: paint('metal', 0xf0c756),
  forgedIron: paint('metal', 0x363c47),
  steelBristle: paint('metal', 0x737d8a),
  copperCollar: paint('metal', 0xb85c32),
  bronzeElytra: paint('metal', 0x7a5c34),
  boneIvory: paint('plaster', 0xebe2cf),
  clawDark: paint('scale', 0x242022),
  moltAsh: paint('scale', 0xcbd4c6),
  moltVein: paint('glaze', 0x9b54b0),
  venomLime: paint('glaze', 0x8ff04e),
  bearFurDark: paint('fur', 0x4d3728),
  bearFurMid: paint('fur', 0x6e513c),
  pawLeather: paint('fur', 0x26211e),
  frostIce: paint('glaze', 0x85dcff),
  frostDeep: paint('glaze', 0x3d94c7),
  frostWhite: paint('plaster', 0xe8f8ff),
  crabCrimson: paint('scale', 0xb53c2e),
  crabPurple: paint('scale', 0x632b45),
  pearlNacre: paint('glaze', 0xe6eef2),
  drakeHornRed: paint('scale', 0x823626),
  drakeHornDark: paint('scale', 0x36221e),
  lavaCrack: paint('glaze', 0xff6e24),
  flameCore: paint('glaze', 0xffe46b),
  flameSacDeep: paint('glaze', 0x9e2419),
  flameSacMid: paint('glaze', 0xe85a1e),
  crystalSalt: paint('plaster', 0xdfd8c8),
  jadeScythe: paint('glaze', 0x4bbf6b),
  jadeTranslucent: paint('glaze', 0x8ef29e),
  petalPink: paint('silk', 0xf08ca6),
  amethystDeep: paint('glaze', 0x682eb5),
  amethystMid: paint('glaze', 0x9b54f0),
  amethystTip: paint('glaze', 0xd7a8ff),
  thunderBlue: paint('scale', 0x2b4b7e),
  thunderCyan: paint('glaze', 0x54dcff),
  thunderGold: paint('glaze', 0xffdb54),
});

function sweepLimb(g, samples, colorFn, mat = MAT_SOLID) {
  for (let i = 1; i < samples.length; i += 1) {
    const a = samples[i - 1];
    const b = samples[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.6));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const cx = a[0] + (b[0] - a[0]) * t;
      const cy = a[1] + (b[1] - a[1]) * t;
      const cz = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = a[4] + (b[4] - a[4]) * t;
      const rz = a[5] + (b[5] - a[5]) * t;
      g.ellipsoid(cx, cy, cz, rx, ry, rz, colorFn, mat);
    }
  }
}

function stampVane(g, p0, p1, p2, fillCol, edgeCol, rad = 0.95, mat = MAT_SOLID) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      g.ellipsoid(px, py, pz, rad, rad, rad, isEdge ? edgeCol : fillCol, mat);
    }
  }
}

function makeBeastSolve(vs, archetype, extraFn = null) {
  return (n, t, clip) => {
    const key = n.name;
    const r = n.rotation;
    const p = n.position;
    if (clip === 'roar' || clip === 'enrage') {
      const pulse = Math.sin(5.5 * t);
      if (key === 'pelvis' || key === 'torso') {
        p.y += vs * (2.0 + 1.5 * Math.abs(pulse));
        r.x -= 0.22 + 0.07 * pulse;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x -= 0.28 - 0.09 * pulse;
        r.y += 0.11 * Math.sin(4 * t);
      } else if (key === 'jaw') {
        r.x += 0.55 + 0.14 * Math.abs(pulse);
      } else if (key.startsWith('arm')) {
        r.x -= 0.72 + 0.25 * pulse;
        r.z += n.side * (0.35 + 0.15 * pulse);
      } else if (key.startsWith('tail')) {
        r.y += 0.28 * Math.sin(5 * t);
      }
    } else if (clip === 'part_break_stagger') {
      const flinch = Math.sin(5 * t);
      if (key === 'pelvis' || key === 'torso') {
        p.z -= vs * 2.2 * Math.abs(flinch);
        r.z += 0.16 * flinch;
      } else if (key.startsWith('neck') || key === 'head') {
        r.y += 0.22 * flinch;
      }
    } else if (clip === 'defeat') {
      if (key === 'pelvis' || key === 'torso') {
        p.y -= vs * 4.5;
        r.z += 0.28;
      } else if (key.startsWith('leg') || key.startsWith('arm')) {
        r.z += n.side * 0.30;
      }
    }
    if (archetype === 'arachnid' && clip === 'attack' && key.startsWith('arm_')) {
      r.x -= 0.45 * Math.sin(5 * t + n.phase * 0.3);
    }
    extraFn?.(n, t, clip, vs);
  };
}

function createWorldRig(id, vs, archetype, ctx = {}, extraSolve = null) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    solve: makeBeastSolve(vs, archetype, extraSolve),
  });
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, pivot, wBox, sculptFn) {
    const wx0 = Math.min(Math.floor(wBox[0]), Math.round(pivot[0]) - 4);
    const wx1 = Math.max(Math.ceil(wBox[1]), Math.round(pivot[0]) + 4);
    const wy0 = Math.min(Math.floor(wBox[2]), Math.round(pivot[1]) - 4);
    const wy1 = Math.max(Math.ceil(wBox[3]), Math.round(pivot[1]) + 4);
    const wz0 = Math.min(Math.floor(wBox[4]), Math.round(pivot[2]) - 4);
    const wz1 = Math.max(Math.ceil(wBox[5]), Math.round(pivot[2]) + 4);

    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [Math.round(pivot[0]) - wx0, Math.round(pivot[1]) - wy0, Math.round(pivot[2]) - wz0];

    bone(name, parent, pivot.map(Math.round), dims, anchor, (g) => {
      const wrap = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
        raw: g,
        set(x, y, z, c, m = MAT_SOLID) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const iz = Math.round(z);
          g.set(ix - wx0, iy - wy0, iz - wz0, typeof c === 'function' ? c(ix, iy, iz) : c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = MAT_SOLID) {
          g.box(
            Math.round(x0) - wx0,
            Math.round(y0) - wy0,
            Math.round(z0) - wz0,
            Math.round(x1) - wx0,
            Math.round(y1) - wy0,
            Math.round(z1) - wz0,
            wrap(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = MAT_SOLID) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrap(c), m);
        },
        sweep(samples, c, m = MAT_SOLID) {
          sweepLimb(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrap(c),
            m
          );
        },
        line(pts, c, r = 1, m = MAT_SOLID) {
          strand(
            g,
            pts.map((p) => [p[0] - wx0, p[1] - wy0, p[2] - wz0]),
            wrap(c),
            r,
            m
          );
        },
        vane(p0, p1, p2, fillC, edgeC, rad = 0.95, m = MAT_SOLID) {
          stampVane(
            g,
            [p0[0] - wx0, p0[1] - wy0, p0[2] - wz0],
            [p1[0] - wx0, p1[1] - wy0, p1[2] - wz0],
            [p2[0] - wx0, p2[1] - wy0, p2[2] - wz0],
            wrap(fillC),
            wrap(edgeC),
            rad,
            m
          );
        },
      };
      sculptFn(wg);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  }

  return { wBone, complete };
}

/* ==========================================================================
 * GROUP A: 10 FIELD TRACKING TRACES & MONSTER PART TROPHIES (`0.0072m - 0.0076m`)
 * ========================================================================== */

/**
 * 1. 裂木猪泥爪印 (`c11_mhb_trk_splitwood_boar_mudtracks`) — vs = 0.0074m
 * Mossy forest mudstone plinth, two deep water-glistening cloven-hoof mud tracks,
 * tusk-splintered oak tree root exposing fresh heartwood fibers, and snagged steel-bristle tufts.
 */
export function buildSplitwoodBoarMudtracks(id, ctx = {}) {
  const vs = 0.0074;
  const g = grid(116, 62, 98, vs);

  // Forest rock-and-mudstone diorama slab with mossy edges (y = 0..16)
  g.box(10, 0, 10, 106, 6, 88, S.darkBasalt);
  g.ellipsoid(58, 10, 49, 46, 7, 37, S.mudDark);
  g.ellipsoid(28, 13, 24, 16, 4, 12, S.mossGreen);
  g.ellipsoid(88, 13, 72, 15, 4, 12, S.mossBright);

  // Carve two deep cloven-hoof charging tracks with glistening rainwater pools at bottom!
  for (const [hx, hz] of [
    [40, 38],
    [74, 60],
  ]) {
    // Raised displaced mud rim around each heavy hoof impact
    g.ellipsoid(hx, 14, hz, 14, 3.5, 16, S.mudWet);
    // Twin cloven toe gouges & rear dewclaw pits carved down to y = 7
    g.clearBox(hx - 7, 8, hz - 4, hx - 2, 18, hz + 11);
    g.clearBox(hx + 2, 8, hz - 4, hx + 7, 18, hz + 11);
    g.clearBox(hx - 6, 10, hz - 11, hx - 3, 18, hz - 7);
    g.clearBox(hx + 3, 10, hz - 11, hx + 6, 18, hz - 7);
    // Glistening puddle water lining the bottom of the cloven hoof depressions
    g.box(hx - 7, 7, hz - 4, hx - 2, 8, hz + 10, S.mudPuddle);
    g.box(hx + 2, 7, hz - 4, hx + 7, 8, hz + 10, S.mudPuddle);
  }

  // Tusk-shattered oak root arching across rear-left corner, split open with fresh splintered heartwood!
  sweepLimb(
    g,
    [
      [16, 12, 68, 6, 5, 6],
      [30, 22, 54, 7, 6, 7],
      [46, 30, 38, 6, 5, 6],
    ],
    S.barkOak
  );
  // Jagged pale-gold fresh splintered heartwood shards & snagged iron-grey boar bristles!
  strand(g, [[44, 29, 40], [54, 38, 32]], S.freshWood, 2.2);
  strand(g, [[47, 28, 36], [58, 34, 28]], S.freshWood, 1.8);
  strand(g, [[43, 31, 41], [50, 42, 37]], S.freshWood, 1.4);
  // Snagged cluster of metallic steel-grey iron bristles caught on the split bark
  for (const [bx, by, bz] of [
    [36, 26, 48],
    [39, 28, 45],
    [42, 27, 43],
  ]) {
    strand(g, [[bx, by, bz], [bx + 5, by + 13, bz + 4]], S.steelBristle, 0.9);
  }

  // Guild brass tracking marker pin staked beside the fresh track (front-left)
  g.box(22, 12, 72, 24, 32, 74, S.brassTrim);
  g.box(24, 25, 73, 33, 31, 74, S.velvetCrimson);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 2. 飞冠蜥棘皮蜕 (`c11_mhb_trk_crest_lizard_molthusk`) — vs = 0.0074m
 * Weathered ochre sandstone & mossy fallen branch base draped with a pale translucent shed
 * lizard cuticle preserving the fanned neck-frill & dorsal spine row, plus purple venom crystal flakes.
 */
export function buildCrestLizardMolthusk(id, ctx = {}) {
  const vs = 0.0074;
  const g = grid(114, 86, 86, vs);

  // Weathered ochre rock shelf & mossy fallen log (y = 0..24)
  g.box(12, 0, 14, 102, 7, 72, S.redSandstone);
  g.ellipsoid(56, 12, 43, 40, 8, 25, S.ochreRock);
  sweepLimb(
    g,
    [
      [18, 16, 48, 7, 6, 7],
      [56, 22, 42, 8, 7, 8],
      [94, 17, 36, 6, 6, 6],
    ],
    S.barkOak
  );
  g.ellipsoid(32, 23, 47, 10, 3, 6, S.mossGreen);

  // Hollow S-curved pale ash-translucent shed lizard cuticle clinging atop the mossy log (y = 24..68)
  sweepLimb(
    g,
    [
      [24, 25, 48, 3.5, 3.5, 3.5],
      [42, 31, 44, 6.5, 6.0, 6.5],
      [62, 35, 41, 7.5, 6.8, 7.5],
      [78, 42, 40, 5.5, 5.5, 5.5],
      [88, 47, 42, 4.2, 4.0, 4.8],
    ],
    S.moltAsh
  );
  // Carve longitudinal dorsal split along shed skin back revealing hollow husk interior!
  g.clearBox(44, 34, 40, 72, 43, 43);

  // Preserved fanned warning neck-frill husk (`扇冠蜕壳`) flaring on both sides of neck at x = 76
  for (const s of [-1, 1]) {
    stampVane(
      g,
      [76, 42, 40],
      [70, 64, 40 + s * 18],
      [82, 34, 40 + s * 22],
      S.moltAsh,
      S.moltVein,
      1.1
    );
  }
  // Row of pale dorsal molt spines along spine & tail
  for (const [sx, sy, sz] of [
    [34, 32, 46],
    [48, 37, 45],
    [60, 41, 45],
    [72, 45, 42],
  ]) {
    strand(g, [[sx, sy, sz], [sx - 4, sy + 11, sz]], S.boneIvory, 1.1);
  }

  // Residual violet-and-lime venom crystal shards sparkling on the ochre rock below (front-right)
  for (const [vx, vz, h, col] of [
    [68, 58, 12, S.moltVein],
    [73, 56, 15, S.venomLime],
    [77, 60, 10, S.moltVein],
  ]) {
    strand(g, [[vx, 14, vz], [vx + 2, 14 + h, vz + 2]], col, 1.6, MAT_GLOW);
  }
  // Brass guild tracking tag staked at front-left
  g.box(26, 13, 58, 28, 29, 60, S.brassTrim);
  g.box(28, 23, 59, 36, 28, 60, S.goldAccent);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 3. 重锤熊厚掌革 (`c11_mhb_prt_maul_bear_padhide`) — vs = 0.0074m
 * Mortised hunter's hardwood rack cradling a thick rolled moss-dappled umber bear pelt,
 * prominently displaying the callused black-leather battering-paw shock pads & ivory bone claws.
 */
export function buildMaulBearPadhide(id, ctx = {}) {
  const vs = 0.0074;
  const g = grid(112, 96, 82, vs);

  // Mortised hunter's walnut & brass trophy trestle cradle (y = 0..32)
  g.box(12, 0, 14, 100, 6, 68, S.walnutStand);
  for (const px of [20, 88]) {
    g.box(px, 6, 20, px + 5, 44, 25, S.hunterOak);
    g.box(px, 6, 56, px + 5, 32, 61, S.hunterOak);
    strand(g, [[px + 2, 42, 22], [px + 2, 30, 58]], S.hunterOak, 2.2);
  }
  g.box(16, 40, 20, 96, 44, 25, S.walnutStand);
  g.box(16, 28, 56, 96, 32, 61, S.walnutStand);
  relief(g, 42, 1, 68, 28, 4, S.brassTrim);

  // Thick rolled dark-umber bear pelt dusted with emerald moss tufts along rear roll (x = 18..94, y = 30..64)
  for (let x = 18; x <= 94; x += 1) {
    g.ellipsoid(x, 50, 26, 2.0, 13, 12, x % 5 === 0 ? S.mossGreen : S.bearFurDark);
  }
  // Spiral end-grain pelt roll swirl visible on both ends (x = 18 and x = 94)
  for (const ex of [18, 94]) {
    g.ellipsoid(ex, 50, 26, 1.5, 9, 8, S.freshWood);
    g.ellipsoid(ex, 50, 26, 1.6, 5, 4, S.bearFurMid);
  }
  // Draped thick pelt apron sloping forward across trestle bars (z = 26..58) with mossy ruff trim
  for (let z = 26; z <= 58; z += 1) {
    const py = Math.round(48 - ((z - 26) / 32) * 16);
    g.box(22, py, z, 90, py + 5, z, z < 36 ? S.mossBright : S.bearFurMid);
  }

  // Centerpiece Trophy Feature: Massive upturned Maul-Bear Forepaw Pad & 5 Curved Ivory Bone Claws!
  g.ellipsoid(56, 46, 45, 20, 10, 14, S.bearFurDark);
  // Central palmar shock-absorbing black leather pad + 5 digital toe pads
  g.ellipsoid(56, 50, 47, 11, 5, 8, S.pawLeather);
  for (let c = -2; c <= 2; c += 1) {
    const tx = 56 + c * 6;
    const tz = 55 - Math.abs(c) * 2;
    g.ellipsoid(tx, 48, tz, 3.0, 3.2, 3.5, S.pawLeather);
    // Heavy curved ivory-and-horn digging/mauling claws projecting forward!
    strand(g, [[tx, 49, tz + 2], [tx, 52, tz + 8], [tx, 46, tz + 12]], S.boneIvory, 1.6);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 4. 霜甲犰冰棱壳 (`c11_mhb_prt_boulder_armadillo_rimeshell`) — vs = 0.0074m
 * Iron frost-cradle stand holding a curved multi-band grey-brown stone carapace plate
 * whose armored seams erupt with sharp translucent ice-blue frost crystal spires.
 */
export function buildBoulderArmadilloRimeshell(id, ctx = {}) {
  const vs = 0.0074;
  const g = grid(108, 106, 84, vs);
  const cx = 54;
  const cz = 42;

  // Riveted forged-iron insulated trophy stand with frost-rimmed bluestone plinth (y = 0..22)
  g.box(14, 0, 14, 94, 7, 70, S.bluestone);
  g.box(18, 7, 18, 90, 10, 66, S.frostWhite);
  for (const sx of [30, 78]) {
    strand(g, [[sx, 10, 26], [sx, 32, 38]], S.forgedIron, 2.5);
    strand(g, [[sx, 10, 58], [sx, 28, 46]], S.forgedIron, 2.5);
  }
  g.box(26, 26, 36, 82, 30, 48, S.forgedIron);
  g.box(48, 28, 30, 60, 58, 52, S.forgedIron);

  // Curved 3-band overlapping granite-slate heavy dorsal carapace shield (y = 26..76)
  for (let band = 0; band < 3; band += 1) {
    const bz = 32 + band * 9;
    const by0 = 32 + band * 4;
    for (let a = -28; a <= 28; a += 1) {
      const ang = (a / 28) * 1.15;
      const sx = cx + Math.round(Math.sin(ang) * 34);
      const sy = by0 + Math.round(Math.cos(ang) * 26);
      g.box(sx - 1, sy - 4, bz - 4, sx + 1, sy + 2, bz + 4, a % 7 === 0 ? S.darkBasalt : S.slateCarapace);
    }
  }

  // Jagged translucent ice-blue & frost-white glacial crystal blades erupting from carapace seams!
  const spires = [
    [cx, 58, 41, cx, 98, 36, 4.0],
    [cx - 15, 54, 41, cx - 24, 88, 38, 3.4],
    [cx + 15, 54, 41, cx + 24, 88, 38, 3.4],
    [cx - 8, 56, 50, cx - 12, 84, 56, 3.0],
    [cx + 8, 56, 50, cx + 12, 84, 56, 3.0],
    [cx - 26, 44, 34, cx - 38, 68, 30, 2.6],
    [cx + 26, 44, 34, cx + 38, 68, 30, 2.6],
  ];
  spires.forEach(([x0, y0, z0, x1, y1, z1, r0], idx) => {
    sweepLimb(
      g,
      [
        [x0, y0, z0, r0, r0, r0],
        [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5, r0 * 0.68, r0 * 0.68, r0 * 0.68],
        [x1, y1, z1, 1.1, 1.1, 1.1],
      ],
      idx % 2 === 0 ? S.frostIce : S.frostDeep,
      MAT_GLOW
    );
    g.set(x1, y1, z1, S.frostWhite(x1, y1, z1), MAT_GLOW);
  });

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 5. 锯螯蟹巨钳甲 (`c11_mhb_prt_sawclaw_crab_pincerplate`) — vs = 0.0074m
 * Barnacle-crusted sea-reef plinth cradling a massive coral-crimson & purple-iron giant crab
 * pincer shell with gleaming ivory serrated crushing teeth and nacreous pearl joint socket.
 */
export function buildSawclawCrabPincerplate(id, ctx = {}) {
  const vs = 0.0074;
  const g = grid(122, 98, 76, vs);

  // Coastal reef-stone & barnacle base plinth with brass guild cradle (y = 0..20)
  g.box(12, 0, 16, 110, 7, 60, S.reefStone);
  g.ellipsoid(60, 10, 38, 42, 6, 18, S.bluestone);
  for (const bx of [36, 84]) {
    g.box(bx - 3, 12, 32, bx + 3, 28, 44, S.brassTrim);
  }

  // Nacreous pearl-white ball-and-socket hinge knuckle at left end of severed claw (x = 18..34, y = 34..52)
  g.ellipsoid(24, 42, 38, 9, 10, 9, S.pearlNacre);
  g.ellipsoid(32, 43, 38, 10, 12, 10, S.crabPurple);

  // Massive swollen purple-crimson upper propodus shield shell curving to a hooked raptor tip (x = 30..106, y = 38..84)
  sweepLimb(
    g,
    [
      [32, 46, 38, 9, 13, 10],
      [54, 58, 38, 13, 18, 12],
      [78, 62, 38, 12, 16, 10],
      [98, 52, 38, 7, 8, 6],
      [108, 42, 38, 2.5, 3.0, 2.5],
    ],
    (x, y, z) => (y > 64 ? S.crabPurple(x, y, z) : S.crabCrimson(x, y, z))
  );
  // Lower opposing dactyl pincer jaw forming an open serrated bite gap!
  sweepLimb(
    g,
    [
      [34, 35, 38, 7, 7, 8],
      [60, 30, 38, 9, 8, 8],
      [86, 30, 38, 7, 6, 6],
      [104, 35, 38, 2.5, 2.5, 2.5],
    ],
    S.crabCrimson
  );

  // Interlocking gleaming ivory molar & saw-tooth crushing dentition lining upper & lower pincer jaws!
  for (let tx = 48; tx <= 96; tx += 8) {
    g.ellipsoid(tx, 43, 38, 2.6, 3.8, 2.8, S.boneIvory);
    g.ellipsoid(tx + 4, 37, 38, 2.4, 3.5, 2.6, S.boneIvory);
  }
  // Dorsal spiny ridge & calcified reef barnacles crusted onto top of pincer shield
  for (const rx of [48, 62, 76, 88]) {
    strand(g, [[rx, 74, 38], [rx - 4, 86, 38]], S.crabPurple, 2.0);
  }
  g.ellipsoid(58, 68, 48, 4, 3.5, 3, S.pearlNacre);
  g.ellipsoid(66, 64, 49, 3, 3, 2.5, S.crystalSalt);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 6. 撞角龙红岩角 (`c11_mhb_prt_ramhorn_drake_redhorn`) — vs = 0.0074m
 * Forged iron clamp stand supporting a thick spiraling russet-basalt severed battering horn
 * glowing with internal magma-vein stress fissures and scattered shattered redrock chips.
 */
export function buildRamhornDrakeRedhorn(id, ctx = {}) {
  const vs = 0.0074;
  const g = grid(116, 118, 92, vs);

  // Heavy forged-iron & dark-basalt trophy clamp plinth with shattered redrock chips (y = 0..24)
  g.box(16, 0, 16, 100, 7, 76, S.darkBasalt);
  g.box(22, 7, 22, 94, 11, 70, S.forgedIron);
  for (const [rx, rz] of [
    [30, 56],
    [82, 30],
    [76, 58],
  ]) {
    g.ellipsoid(rx, 13, rz, 6, 4, 5, S.redSandstone);
  }
  // Twin vertical iron cradle clamps gripping the heavy horn base
  g.box(34, 11, 34, 42, 38, 58, S.forgedIron);
  g.box(33, 36, 33, 43, 40, 59, S.brassTrim);

  // Monumental spiraling russet-basalt ram horn sweeping upward & coiling to a blackened battering tip!
  const steps = 44;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ang = t * Math.PI * 1.45;
    const hx = Math.round(36 + t * 50 - Math.sin(ang) * 14);
    const hy = Math.round(28 + Math.sin(t * Math.PI * 0.78) * 72);
    const hz = Math.round(46 + Math.cos(ang) * 18 * (1 - t * 0.45));
    const rad = Math.max(2.0, 15.5 * (1 - t * 0.82));
    const isRidge = i % 3 === 0;
    const rActual = isRidge ? rad + 1.1 : rad;
    const mat = t > 0.78 ? S.drakeHornDark : i % 6 === 2 ? S.lavaCrack : S.drakeHornRed;
    g.ellipsoid(hx, hy, hz, rActual, rActual, rActual, mat, i % 6 === 2 ? MAT_GLOW : MAT_SOLID);
  }
  // Jagged broken bone-core cross-section at severed root end (x = 28..34, y = 26..34)
  g.ellipsoid(32, 28, 56, 11, 11, 5, S.boneIvory);
  g.ellipsoid(32, 28, 58, 5, 5, 3, S.lavaCrack, MAT_GLOW);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 7. 喷火蜥炎喉囊 (`c11_mhb_prt_firejet_lizard_flamesac`) — vs = 0.0072m
 * Heat-proof riveted brass lantern basket & thermal crystal-salt bed cradling a swollen,
 * pulsing crimson-to-golden-amber volatile flame organ sac with sealed vascular ducts.
 */
export function buildFirejetLizardFlamesac(id, ctx = {}) {
  const vs = 0.0076;
  const g = grid(82, 104, 82, vs);
  const cx = 41;
  const cz = 41;

  // Riveted brass & dark-basalt thermal containment base filled with white heat-absorbing crystal salt (y = 0..20)
  lathe(g, cx, cz, [[0, 29], [5, 29], [8, 26], [17, 27], [20, 24]], S.forgedIron);
  lathe(g, cx, cz, [[7, 27.5], [9, 27.5]], S.brassTrim);
  lathe(g, cx, cz, [[17, 27.5], [19, 27.5]], S.brassTrim);
  lathe(g, cx, cz, [[18, 22], [21, 19]], S.crystalSalt);

  // Distended pulsing crimson-orange-gold volatile flame organ sac nestled on salt bed (y = 21..72)
  for (let y = 21; y <= 72; y += 1) {
    const t = (y - 21) / 51;
    const pulseR = Math.round(17 * Math.sin(Math.pow(t, 0.75) * Math.PI) + 3.5);
    const sacMat = t < 0.25 ? S.flameSacDeep : t < 0.62 ? S.flameSacMid : S.flameCore;
    g.ellipsoid(cx, y, cz, pulseR, 1.4, pulseR * 0.9, sacMat, t >= 0.3 ? MAT_GLOW : MAT_SOLID);
  }
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + 0.4;
    strand(
      g,
      [
        [cx + Math.round(Math.cos(ang) * 15), 38, cz + Math.round(Math.sin(ang) * 14)],
        [cx + Math.round(Math.cos(ang + 0.4) * 16), 54, cz + Math.round(Math.sin(ang + 0.4) * 15)],
        [cx + Math.round(Math.cos(ang + 0.7) * 6), 71, cz + Math.round(Math.sin(ang + 0.7) * 6)],
      ],
      S.flameSacDeep,
      1.3
    );
  }
  lathe(g, cx, cz, [[71, 6.2], [74, 6.2]], S.copperCollar);
  lathe(g, cx, cz, [[74, 4.5], [78, 5.2]], S.flameSacDeep);

  // Protective 4-ribbed brass containment cage & top carrying bail handle (y = 19..98)
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    strand(
      g,
      [
        [cx + dx * 25, 19, cz + dz * 25],
        [cx + dx * 25, 66, cz + dz * 25],
        [cx + dx * 10, 86, cz + dz * 10],
      ],
      S.brassTrim,
      1.4
    );
  }
  lathe(g, cx, cz, [[50, 25.5], [52, 25.5]], S.brassTrim);
  lathe(g, cx, cz, [[85, 11], [88, 8], [91, 4]], S.brassTrim);
  strand(g, [[cx - 8, 88, cz], [cx, 98, cz], [cx + 8, 88, cz]], S.goldAccent, 1.3);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 8. 拟态螳翠镰刃 (`c11_mhb_prt_mimic_mantis_jadeblade`) — vs = 0.0074m
 * Crimson-velvet entomology trophy board displaying a sweeping crescent translucent emerald-jade
 * mantis raptorial scythe foreleg inlaid with blossom-pink petal veins and razor inner teeth.
 */
export function buildMimicMantisJadeblade(id, ctx = {}) {
  const vs = 0.0074;
  const g = grid(132, 104, 62, vs);

  // Beveled walnut & crimson-velvet trophy mounting board with brass corners & twin cradles (y = 0..24)
  g.box(10, 0, 14, 122, 6, 48, S.walnutStand);
  g.box(14, 6, 18, 118, 9, 44, S.velvetCrimson);
  relief(g, 12, 6, 16, 108, 3, S.brassTrim);
  for (const sx of [34, 88]) {
    g.box(sx - 2, 9, 28, sx + 2, 28, 34, S.brassTrim);
  }

  // Basal bronze-green coxa & femur joint segment anchored on left cradle (x = 18..48, y = 26..56)
  sweepLimb(
    g,
    [
      [20, 34, 31, 6, 7, 5],
      [34, 28, 31, 7, 8, 5],
      [50, 44, 31, 6, 9, 4.5],
    ],
    S.mossGreen
  );
  g.ellipsoid(20, 34, 31, 4.5, 5.5, 4.5, S.pearlNacre);

  // Sweeping Crescent Translucent Emerald-Jade Scythe Foreleg Blade (`翠玉锯刃大镰`, x = 44..118, y = 34..96)
  const arcSteps = 46;
  for (let i = 0; i <= arcSteps; i += 1) {
    const u = i / arcSteps;
    const bx = Math.round(48 + u * 68);
    const archY = Math.round(46 + Math.sin(u * Math.PI * 0.85) * 42 - u * 12);
    const bladeH = Math.max(2, Math.round(16 * Math.sin((0.15 + u * 0.85) * Math.PI)));
    for (let dy = -bladeH; dy <= Math.round(bladeH * 0.45); dy += 1) {
      const isSpine = dy >= Math.round(bladeH * 0.25);
      const isEdge = dy <= -bladeH + 2;
      const isPetalVein = !isSpine && !isEdge && (i + dy) % 9 === 0;
      const halfZ = isEdge ? 1 : isSpine ? 3 : 2;
      const col = isEdge
        ? S.frostWhite
        : isPetalVein
          ? S.petalPink
          : isSpine
            ? S.jadeScythe
            : S.jadeTranslucent;
      g.box(bx, archY + dy, 31 - halfZ, bx, archY + dy, 31 + halfZ, col);
    }
    // Razor predatory inner serration barbs along underside of scythe arc!
    if (i >= 6 && i <= 40 && i % 4 === 0) {
      strand(g, [[bx, archY - bladeH, 31], [bx - 4, archY - bladeH - 8, 31]], S.boneIvory, 1.1);
    }
  }

  // Decorative mimic blossom-petal lobe flare at the elbow joint (x = 46..58, y = 50..68)
  stampVane(g, [48, 48, 31], [38, 68, 34], [58, 66, 28], S.petalPink, S.boneIvory, 1.2);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 9. 掘地虫紫晶背 (`c11_mhb_prt_burrow_beetle_amethystback`) — vs = 0.0074m
 * Timber-and-ore specimen plinth supporting an arched burnished-bronze heavy beetle elytron
 * carapace naturally erupting with multi-faceted translucent deep-violet amethyst crystal prisms.
 */
export function buildBurrowBeetleAmethystback(id, ctx = {}) {
  const vs = 0.0076;
  const g = grid(92, 98, 82, vs);
  const cx = 46;
  const cz = 41;

  // Walnut & cavern-ore specimen base with brass mounting claws (y = 0..16)
  g.box(12, 0, 12, 80, 5, 70, S.walnutStand);
  g.ellipsoid(cx, 9, cz, 28, 5, 23, S.darkBasalt);
  for (const [mx, mz] of [
    [24, 26],
    [68, 26],
    [24, 56],
    [68, 56],
  ]) {
    g.box(mx - 2, 10, mz - 2, mx + 2, 22, mz + 2, S.brassTrim);
  }

  // Solidly seated domed metallic burnished-bronze heavy beetle dorsal elytra carapace (y = 12..46)
  for (let z = 19; z <= 63; z += 1) {
    for (let x = 19; x <= 73; x += 1) {
      const u = (x - cx) / 26;
      const v = (z - cz) / 21;
      const r2 = u * u + v * v;
      if (r2 <= 1.0) {
        const domeH = Math.round(Math.sqrt(1 - r2) * 24);
        const yTop = 20 + domeH;
        const isSuture = Math.abs(x - cx) <= 1 || r2 >= 0.88;
        g.box(x, 12, z, x, yTop, z, isSuture ? S.forgedIron : S.bronzeElytra);
      }
    }
  }

  // Radiating cluster of translucent purple amethyst crystal prisms bursting from the shell!
  const crystals = [
    { x0: cx, y0: 40, z0: cz, dx: 0, dy: 48, dz: 0, r: 6.2 },
    { x0: cx - 8, y0: 38, z0: cz - 5, dx: -11, dy: 38, dz: -6, r: 4.8 },
    { x0: cx + 9, y0: 38, z0: cz + 4, dx: 12, dy: 36, dz: 6, r: 4.6 },
    { x0: cx - 7, y0: 37, z0: cz + 7, dx: -9, dy: 30, dz: 11, r: 4.0 },
    { x0: cx + 7, y0: 37, z0: cz - 7, dx: 10, dy: 32, dz: -10, r: 4.2 },
  ];

  crystals.forEach((cr) => {
    const steps = 24;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(cr.x0 + cr.dx * t);
      const py = Math.round(cr.y0 + cr.dy * t);
      const pz = Math.round(cr.z0 + cr.dz * t);
      const taper = t > 0.76 ? Math.max(0.18, (1 - t) / 0.24) : 1.0;
      const rad = Math.max(1.0, cr.r * taper);
      const cMat = t < 0.35 ? S.amethystDeep : t < 0.78 ? S.amethystMid : S.amethystTip;
      g.ellipsoid(px, py, pz, rad, 1.6, rad, cMat, MAT_GLOW);
    }
  });

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/**
 * 10. 奔雷兽蓄电角 (`c11_mhb_prt_gallop_beast_thunderhorn`) — vs = 0.0074m
 * Insulated bluestone & copper-hooped grounding pedestal mounting a tall, sharp helically
 * fluted cerulean-indigo horn crackling with golden-yellow & cyan-white static arc filaments.
 */
export function buildGallopBeastThunderhorn(id, ctx = {}) {
  const vs = 0.0074;
  const g = grid(92, 146, 92, vs);
  const cx = 46;
  const cz = 46;

  // Insulated bluestone & copper-collared earthing pedestal with ceramic insulator knobs (y = 0..26)
  lathe(g, cx, cz, [[0, 34], [6, 34], [9, 30], [18, 28], [24, 20]], S.bluestone);
  lathe(g, cx, cz, [[18, 28.5], [21, 28.5]], S.copperCollar);
  lathe(g, cx, cz, [[24, 21], [28, 17]], S.brassTrim);
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const ix = cx + Math.round(Math.cos(ang) * 24);
    const iz = cz + Math.round(Math.sin(ang) * 24);
    lathe(g, ix, iz, [[19, 3.5], [26, 2.5], [28, 3.2]], S.pearlNacre);
    g.ellipsoid(ix, 30, iz, 2.0, 2.0, 2.0, S.copperCollar);
  }

  // Tall, sharp helically twisted cerulean-indigo conductive horn rising to y = 140 (`<= 1.05m <= 1.20m`)
  for (let y = 28; y <= 140; y += 1) {
    const t = (y - 28) / 112;
    const baseR = Math.max(1.0, 14.5 * Math.pow(1 - t, 0.88));
    const twist = t * Math.PI * 6;
    const wobbleX = cx + Math.round(Math.sin(t * Math.PI) * 3);
    const wobbleZ = cz + Math.round((1 - Math.cos(t * Math.PI * 0.8)) * 4);
    g.ellipsoid(wobbleX, y, wobbleZ, baseR, 1.2, baseR, S.thunderBlue);
    // Twin helical golden conductive grooves spiraling all the way up the horn!
    for (const phase of [0, Math.PI]) {
      const gx = wobbleX + Math.round(Math.cos(twist + phase) * baseR);
      const gz = wobbleZ + Math.round(Math.sin(twist + phase) * baseR);
      g.ellipsoid(gx, y, gz, 1.5, 1.3, 1.5, y % 5 === 0 ? S.thunderCyan : S.thunderGold, MAT_GLOW);
    }
  }

  // Crackling cyan-white & gold static lightning filaments arcing from copper earthing rods into horn waist!
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 22, 29, cz],
        [cx + s * 19, 48, cz + s * 6],
        [cx + s * 13, 66, cz - s * 4],
        [cx + s * 7, 84, cz + 2],
      ],
      S.thunderCyan,
      1.1,
      MAT_GLOW
    );
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(id, g, ctx);
}

/* ==========================================================================
 * GROUP B (PART 1): 9 QUADRUPED ARTICULATED SKELETAL ECOSYSTEM BEASTS
 * All 9 strictly provide the complete 18+ `quadruped` anatomical joint set:
 * `pelvis, torso, neck_0, head, jaw, ear_L, ear_R, tail_0, tail_1, tail_2`
 * + `leg_{FL,FR,BL,BR}_{upper,lower}` + `foot_{FL,FR,BL,BR}` (23 nodes, <= 24 DC).
 * ========================================================================== */

function buildQuadrupedChassis(id, ctx, cfg) {
  const {
    vs,
    hipY,
    shY,
    pelvisZ,
    torsoZ,
    pelvisR,
    torsoR,
    legX,
    splayX = 0,
    frontZ,
    backZ,
    neckLen,
    neckLift,
    neckR,
    headR,
    snoutLen,
    tailLens,
    tailR,
    tailDrop = [2, 3, 2],
    bodyCol,
    bellyCol,
    darkCol,
    accentCol,
    eyeCol = 0xffb830,
    onPelvis,
    onTorso,
    onNeck,
    onHead,
    onJaw,
    onEar,
    onLimb,
    onFoot,
    onTail,
  } = cfg;

  const { wBone, complete } = createWorldRig(id, vs, 'quadruped', ctx);
  const shadeBody = (x, y, z) => (y < hipY - pelvisR[1] * 0.42 ? bellyCol(x, y, z) : bodyCol(x, y, z));
  const midZ = Math.round((pelvisZ + torsoZ) * 0.5);

  // 1. Pelvis
  wBone(
    'pelvis',
    'root',
    [0, hipY, pelvisZ],
    [-pelvisR[0] - 12, pelvisR[0] + 12, Math.max(2, hipY - pelvisR[1] - 6), hipY + pelvisR[1] + 24, pelvisZ - pelvisR[2] - 6, midZ + 6],
    (wg) => {
      wg.ellipsoid(0, hipY, pelvisZ, pelvisR[0], pelvisR[1], pelvisR[2], shadeBody);
      wg.sweep(
        [
          [0, hipY, pelvisZ, pelvisR[0] * 0.9, pelvisR[1] * 0.9, 4],
          [0, Math.round((hipY + shY) * 0.5), midZ + 2, torsoR[0] * 0.85, torsoR[1] * 0.85, 4],
        ],
        shadeBody
      );
      onPelvis?.(wg);
    }
  );

  // 2. Torso
  const neckBaseZ = torsoZ + torsoR[2] - 3;
  const neckBaseY = shY + 2;
  wBone(
    'torso',
    'pelvis',
    [0, Math.round((hipY + shY) * 0.5), midZ],
    [-torsoR[0] - 14, torsoR[0] + 14, Math.max(2, shY - torsoR[1] - 8), shY + torsoR[1] + 34, midZ - 5, neckBaseZ + 8],
    (wg) => {
      wg.sweep(
        [
          [0, Math.round((hipY + shY) * 0.5), midZ - 1, pelvisR[0] * 0.88, pelvisR[1] * 0.88, 5],
          [0, shY, torsoZ, torsoR[0], torsoR[1], torsoR[2]],
          [0, neckBaseY, neckBaseZ, neckR * 1.15, neckR * 1.15, 4],
        ],
        shadeBody
      );
      onTorso?.(wg);
    }
  );

  // 3. Neck (`neck_0`)
  const headZ = neckBaseZ + neckLen;
  const headY = neckBaseY + neckLift;
  wBone(
    'neck_0',
    'torso',
    [0, neckBaseY, neckBaseZ],
    [-neckR - 14, neckR + 14, neckBaseY - neckR - 8, Math.max(neckBaseY, headY) + neckR + 22, neckBaseZ - 5, headZ + 6],
    (wg) => {
      wg.sweep(
        [
          [0, neckBaseY, neckBaseZ - 1, neckR * 1.15, neckR * 1.15, 4],
          [0, headY, headZ + 1, neckR * 0.92, neckR * 0.92, 4],
        ],
        shadeBody
      );
      onNeck?.(wg, neckBaseY, neckBaseZ, headY, headZ);
    }
  );

  // 4. Head
  const snoutZ = headZ + headR[2] + snoutLen;
  wBone(
    'head',
    'neck_0',
    [0, headY, headZ],
    [-headR[0] - 20, headR[0] + 20, headY - headR[1] - 14, headY + headR[1] + 26, headZ - 10, snoutZ + 16],
    (wg) => {
      wg.ellipsoid(0, headY + 1, headZ + Math.round(headR[2] * 0.55), headR[0], headR[1], headR[2], bodyCol);
      wg.sweep(
        [
          [0, headY, headZ + Math.round(headR[2] * 0.7), headR[0] * 0.76, headR[1] * 0.65, 4],
          [0, headY - 1, snoutZ, headR[0] * 0.52, headR[1] * 0.48, 3.5],
        ],
        bodyCol
      );
      wg.ellipsoid(0, headY, snoutZ + 1, headR[0] * 0.42, 2.5, 2.5, darkCol);
      for (const s of [-1, 1]) {
        wg.ellipsoid(s * Math.max(3, headR[0] - 1.5), headY + 2, headZ + Math.round(headR[2] * 0.75), 1.8, 2.0, 2.2, eyeCol);
        wg.set(s * Math.round(headR[0]), headY + 3, headZ + Math.round(headR[2] * 0.75) + 1, 0xffffff);
      }
      onHead?.(wg, headY, headZ, snoutZ);
    }
  );

  // 5. Jaw
  const jawY = headY - Math.max(4, Math.round(headR[1] * 0.65));
  const jawZ = headZ + 3;
  wBone(
    'jaw',
    'head',
    [0, jawY, jawZ],
    [-headR[0] - 10, headR[0] + 10, jawY - 10, jawY + 10, jawZ - 4, snoutZ + 10],
    (wg) => {
      wg.sweep(
        [
          [0, jawY, jawZ, headR[0] * 0.62, 2.8, 3.5],
          [0, jawY, snoutZ - 1, headR[0] * 0.42, 2.2, 3.0],
        ],
        bellyCol
      );
      onJaw?.(wg, jawY, jawZ, snoutZ);
    }
  );

  // 6. Ears / Frills / Lateral Fins (`ear_L`, `ear_R`) + 4 Articulated Limbs & Feet
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * Math.max(4, Math.round(headR[0] * 0.78)), headY + Math.round(headR[1] * 0.55), headZ + 3];
    wBone(
      `ear_${side}`,
      'head',
      earPivot,
      [
        s < 0 ? earPivot[0] - 24 : earPivot[0] - 4,
        s < 0 ? earPivot[0] + 4 : earPivot[0] + 24,
        earPivot[1] - 14,
        earPivot[1] + 22,
        earPivot[2] - 18,
        earPivot[2] + 14,
      ],
      (wg) => {
        if (onEar) {
          onEar(wg, s, earPivot);
        } else {
          wg.sweep(
            [
              [earPivot[0], earPivot[1], earPivot[2], 2.5, 2.5, 2.5],
              [earPivot[0] + s * 5, earPivot[1] + 8, earPivot[2] - 4, 1.4, 1.4, 1.4],
            ],
            accentCol
          );
        }
      }
    );

    for (const isFront of [true, false]) {
      const key = `leg_${isFront ? 'F' : 'B'}${side}`;
      const attachParent = isFront ? 'torso' : 'pelvis';
      const topY = isFront ? shY - 3 : hipY - 2;
      const topZ = isFront ? frontZ : backZ;
      const hx = s * legX;
      const kx = s * (legX + splayX);
      const kneeY = Math.max(8, Math.round(topY * 0.52));
      const kneeZ = topZ + (isFront ? -4 : 5);
      const ankleY = 4;
      const ankleZ = topZ + (isFront ? 1 : -1);
      const rUp = isFront ? cfg.foreR ?? 5.2 : cfg.hindR ?? 5.6;
      const rLo = isFront ? (cfg.foreLowerR ?? rUp * 0.78) : rUp * 0.72;

      wBone(
        `${key}_upper`,
        attachParent,
        [hx, topY, topZ],
        [
          Math.min(hx, kx) - 10,
          Math.max(hx, kx) + 10,
          kneeY - 5,
          topY + 8,
          Math.min(topZ, kneeZ) - 8,
          Math.max(topZ, kneeZ) + 8,
        ],
        (wg) => {
          wg.sweep(
            [
              [hx - s * 2, topY + 1, topZ, rUp * 1.05, rUp * 1.1, rUp],
              [kx, kneeY, kneeZ, rLo * 1.05, rLo * 1.05, rLo * 1.05],
            ],
            bodyCol
          );
          onLimb?.(wg, s, isFront, true, [hx, topY, topZ], [kx, kneeY, kneeZ]);
        }
      );

      wBone(
        `${key}_lower`,
        `${key}_upper`,
        [kx, kneeY, kneeZ],
        [kx - 10, kx + 10, 1, kneeY + 6, Math.min(kneeZ, ankleZ) - 8, Math.max(kneeZ, ankleZ) + 8],
        (wg) => {
          wg.sweep(
            [
              [kx, kneeY, kneeZ, rLo, rLo, rLo],
              [kx, ankleY, ankleZ, rLo * 0.88, rLo * 0.88, rLo * 0.88],
            ],
            darkCol
          );
          onLimb?.(wg, s, isFront, false, [kx, kneeY, kneeZ], [kx, ankleY, ankleZ]);
        }
      );

      wBone(
        `foot_${isFront ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [kx, ankleY, ankleZ],
        [kx - 10, kx + 10, 0, ankleY + 6, ankleZ - 8, ankleZ + 12],
        (wg) => {
          if (onFoot) {
            onFoot(wg, s, isFront, [kx, ankleY, ankleZ], rLo);
          } else {
            wg.ellipsoid(kx, 2.2, ankleZ + 1.5, rLo + 1.2, 2.4, rLo + 2.2, darkCol);
            for (const c of [-2, 0, 2]) {
              wg.line([[kx + c, 2, ankleZ + rLo], [kx + c, 1, ankleZ + rLo + 4]], S.boneIvory, 1.0);
            }
          }
        }
      );
    }
  }

  // 7. Three-segment Articulated Tail (`tail_0`, `tail_1`, `tail_2`)
  let tz = pelvisZ - pelvisR[2] + 2;
  let ty = hipY + 1;
  for (let j = 0; j < 3; j += 1) {
    const segLen = tailLens[j];
    const nextZ = tz - segLen;
    const nextY = ty - tailDrop[j];
    const r0 = tailR[j];
    const r1 = tailR[j + 1];
    wBone(
      `tail_${j}`,
      j === 0 ? 'pelvis' : `tail_${j - 1}`,
      [0, ty, tz],
      [-24, 24, Math.min(ty, nextY) - 14, Math.max(ty, nextY) + 22, nextZ - 16, tz + 6],
      (wg) => {
        wg.sweep(
          [
            [0, ty, tz + 1, r0, r0, 3.5],
            [0, nextY, nextZ, r1, r1, 3.5],
          ],
          j === 2 ? accentCol : bodyCol
        );
        onTail?.(wg, j, [0, ty, tz], [0, nextY, nextZ]);
      }
    );
    tz = nextZ;
    ty = nextY;
  }

  return complete();
}

/**
 * 11. 铁鬃裂木猪 (`c11_mhb_mon_ironmane_splitwood_boar`) — `quadruped`, vs = 0.022m
 */
export function buildIronmaneSplitwoodBoar(id, ctx = {}) {
  const boarHide = paint('fur', 0x4b3a2f);
  const boarBelly = paint('fur', 0x735b4b);
  const ironSlate = paint('scale', 0x3b4048);
  const silverMane = paint('metal', 0x8a94a3);
  return buildQuadrupedChassis(id, ctx, {
    vs: 0.022,
    hipY: 25,
    shY: 30,
    pelvisZ: -16,
    torsoZ: 10,
    pelvisR: [12, 11, 14],
    torsoR: [15, 14, 18],
    legX: 10,
    frontZ: 16,
    backZ: -16,
    foreR: 5.5,
    hindR: 5.8,
    neckLen: 10,
    neckLift: -2,
    neckR: 11,
    headR: [10, 9, 11],
    snoutLen: 11,
    tailLens: [7, 7, 7],
    tailR: [3.5, 2.6, 2.0, 2.8],
    tailDrop: [2, 2, 1],
    bodyCol: boarHide,
    bellyCol: boarBelly,
    darkCol: ironSlate,
    accentCol: silverMane,
    eyeCol: 0xff7a24,
    onTorso(wg) {
      // Towering razor-stiff silver-iron bristle crest along hunched charging shoulders!
      for (let z = -4; z <= 24; z += 4) {
        const crestH = 14 + Math.round(Math.sin(((z + 4) / 28) * Math.PI) * 8);
        wg.sweep([[0, 41, z, 3.5, 3.0, 2.5], [0, 41 + crestH, z - 4, 1.2, 1.2, 1.5]], silverMane);
        for (const s of [-1, 1]) {
          wg.line([[s * 4, 39, z], [s * 8, 49, z - 3]], ironSlate, 1.3);
        }
      }
      // Rock-like shoulder armor calluses
      for (const s of [-1, 1]) {
        wg.ellipsoid(s * 14, 31, 12, 3.5, 6.5, 9.0, ironSlate);
      }
    },
    onNeck(wg, ny, nz) {
      for (let z = nz; z <= nz + 8; z += 4) {
        wg.sweep([[0, ny + 8, z, 3.0, 2.5, 2.2], [0, ny + 21, z - 3, 1.1, 1.1, 1.2]], silverMane);
      }
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal throat back-wall & upper palate so open-jaw roaring never looks hollow
      wg.box(-5, hy - 7, hz + 3, 5, hy - 1, hz + 7, S.velvetCrimson);
      wg.box(-4, hy - 3, hz + 7, 4, hy - 2, sz - 2, S.flameSacDeep);
      // Flattened wedge wood-ramming snout disc & double-tiered upturned white splitwood tusks!
      wg.ellipsoid(0, hy, sz + 2, 6.0, 5.2, 2.5, ironSlate);
      for (const s of [-1, 1]) {
        // Primary colossal upturned wood-splitting tusks
        wg.sweep(
          [
            [s * 6, hy - 3, sz - 5, 2.8, 2.8, 2.8],
            [s * 12, hy + 2, sz + 3, 2.3, 2.3, 2.3],
            [s * 14, hy + 14, sz + 8, 1.2, 1.2, 1.2],
          ],
          S.boneIvory
        );
        // Secondary outer flange tusks
        wg.sweep(
          [
            [s * 7, hy - 2, sz - 9, 2.0, 2.0, 2.0],
            [s * 13, hy + 6, sz - 4, 1.1, 1.1, 1.1],
          ],
          S.boneIvory
        );
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, lower throat seal, fleshy tongue & lower tusks
      wg.ellipsoid(0, jy + 1, jz, 5.2, 2.8, 3.0, boarBelly);
      wg.box(-3, jy + 1, jz + 2, 3, jy + 2, sz - 4, S.velvetCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 5, s * 4, jy + 3, sz - 3, S.boneIvory);
      }
    },
    onFoot(wg, _s, _f, [kx, , az]) {
      // Heavy cloven iron-shod charging hooves
      wg.box(kx - 4, 0, az - 3, kx - 1, 4, az + 5, ironSlate);
      wg.box(kx + 1, 0, az - 3, kx + 4, 4, az + 5, ironSlate);
    },
  });
}

/**
 * 12. 毒棘飞冠蜥 (`c11_mhb_mon_venomthorn_crest_lizard`) — `quadruped`, vs = 0.020m
 */
export function buildVenomthornCrestLizard(id, ctx = {}) {
  const emeraldScale = paint('scale', 0x3b784e);
  const mossBelly = paint('scale', 0xa6bd84);
  const violetSpot = paint('glaze', 0x9c3f8c);
  const goldFrill = paint('glaze', 0xf2b632);
  const lizardPattern = (x, y, z) =>
    (Math.floor(x / 4) + Math.floor(z / 6)) % 5 === 0 ? violetSpot(x, y, z) : emeraldScale(x, y, z);

  return buildQuadrupedChassis(id, ctx, {
    vs: 0.02,
    hipY: 18,
    shY: 20,
    pelvisZ: -18,
    torsoZ: 8,
    pelvisR: [9, 7.5, 13],
    torsoR: [10.5, 8.5, 16],
    legX: 9,
    splayX: 5,
    frontZ: 14,
    backZ: -18,
    foreR: 4.2,
    hindR: 4.8,
    neckLen: 12,
    neckLift: 5,
    neckR: 6.5,
    headR: [7.5, 6.5, 9],
    snoutLen: 10,
    tailLens: [14, 15, 16],
    tailR: [6.0, 4.5, 3.0, 1.4],
    tailDrop: [2, 2, 1],
    bodyCol: lizardPattern,
    bellyCol: mossBelly,
    darkCol: emeraldScale,
    accentCol: violetSpot,
    eyeCol: 0xffb324,
    onTorso(wg) {
      for (let z = -6; z <= 20; z += 5) {
        wg.sweep([[0, 27, z, 2.0, 2.0, 2.0], [0, 38, z - 3, 0.9, 0.9, 0.9]], z % 2 === 0 ? violetSpot : S.venomLime);
      }
    },
    onPelvis(wg) {
      for (const z of [-24, -18, -12]) {
        wg.sweep([[0, 24, z, 1.8, 1.8, 1.8], [0, 33, z - 3, 0.9, 0.9, 0.9]], violetSpot);
      }
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal throat back-wall, upper mucosal palate & twin venom fangs
      wg.box(-4, hy - 5, hz + 2, 4, hy - 1, hz + 6, S.velvetCrimson);
      wg.box(-3, hy - 3, hz + 6, 3, hy - 2, sz - 2, S.flameSacDeep);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 5, sz - 4, s * 4, hy - 2, sz - 2, S.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, fleshy forked lizard tongue & lower venom teeth
      wg.ellipsoid(0, jy + 1, jz, 4.2, 2.2, 2.6, mossBelly);
      wg.box(-2, jy + 1, jz + 2, 2, jy + 2, sz - 3, S.velvetCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 2, jy + 1, sz - 4, s * 3, jy + 3, sz - 2, S.boneIvory);
      }
    },
    onEar(wg, s, [ex, ey, ez]) {
      // Dramatic open purple-and-amber warning umbrella neck-frill fans (`ear_L` / `ear_R`)!
      wg.vane([ex, ey, ez], [ex + s * 20, ey + 16, ez - 6], [ex + s * 21, ey - 8, ez - 4], violetSpot, goldFrill, 1.05);
      wg.line([[ex, ey, ez], [ex + s * 20, ey + 5, ez - 5]], S.venomLime, 1.1);
    },
    onTail(wg, j, [x0, y0, z0], [x1, y1, z1]) {
      const mz = Math.round((z0 + z1) * 0.5);
      const my = Math.round((y0 + y1) * 0.5);
      wg.line([[0, my + 3, mz], [0, my + 10 - j * 2, mz - 2]], S.venomLime, 1.1);
    },
  });
}

/**
 * 13. 青苔重锤熊 (`c11_mhb_mon_mossback_maul_bear`) — `quadruped`, vs = 0.023m
 */
export function buildMossbackMaulBear(id, ctx = {}) {
  const barkFur = paint('fur', 0x594231);
  const tanMuzzle = paint('fur', 0x997c63);
  const boulderShell = paint('ashlar', 0x5c574e);
  return buildQuadrupedChassis(id, ctx, {
    vs: 0.023,
    hipY: 27,
    shY: 33,
    pelvisZ: -16,
    torsoZ: 10,
    pelvisR: [14, 13, 15],
    torsoR: [17, 16, 18],
    legX: 12,
    splayX: 2,
    frontZ: 15,
    backZ: -15,
    foreR: 7.0,
    foreLowerR: 7.5,
    hindR: 6.8,
    neckLen: 9,
    neckLift: 2,
    neckR: 11,
    headR: [10, 9.5, 10],
    snoutLen: 8,
    tailLens: [5, 5, 5],
    tailR: [4.5, 3.8, 3.0, 2.2],
    tailDrop: [3, 3, 2],
    bodyCol: barkFur,
    bellyCol: tanMuzzle,
    darkCol: S.pawLeather,
    accentCol: S.mossGreen,
    onTorso(wg) {
      // Craggy mossy boulder shell armor plates crowning shoulders & upper spine!
      wg.ellipsoid(0, 47, 10, 14, 6, 15, S.mossGreen);
      for (const [bx, bz] of [
        [-8, 14],
        [8, 14],
        [0, 4],
        [-7, -1],
        [7, -1],
      ]) {
        wg.ellipsoid(bx, 50, bz, 6.5, 4.5, 6.5, boulderShell);
        wg.ellipsoid(bx, 53, bz, 5.0, 2.5, 5.0, S.mossBright);
      }
    },
    onPelvis(wg) {
      wg.ellipsoid(0, 39, -16, 11, 4.5, 11, S.mossGreen);
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal throat back-wall, upper palate & upper ursine canines
      wg.box(-5, hy - 7, hz + 3, 5, hy - 1, hz + 7, S.velvetCrimson);
      wg.box(-4, hy - 3, hz + 7, 4, hy - 2, sz - 2, S.flameSacDeep);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 5, sz - 4, s * 4, hy - 2, sz - 2, S.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, fleshy bear tongue & lower fangs
      wg.ellipsoid(0, jy + 1, jz, 5.5, 2.8, 3.0, tanMuzzle);
      wg.box(-3, jy + 1, jz + 2, 3, jy + 2, sz - 3, S.velvetCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 4, jy + 3, sz - 2, S.boneIvory);
      }
    },
    onEar(wg, s, [ex, ey, ez]) {
      // Rounded thick bear ears
      wg.ellipsoid(ex + s * 2, ey + 4, ez - 1, 3.8, 4.0, 2.5, barkFur);
      wg.ellipsoid(ex + s * 2, ey + 4, ez, 2.0, 2.2, 1.5, tanMuzzle);
    },
    onLimb(wg, s, isFront, isUpper, p0, p1) {
      if (isFront && !isUpper) {
        // Thick keratinous siege-maul forearm plating!
        wg.ellipsoid(p0[0] + s * 2, Math.round((p0[1] + p1[1]) * 0.5), p1[2] + 2, 6.5, 8.5, 6.5, boulderShell);
      }
    },
    onFoot(wg, s, isFront, [kx, , az]) {
      const rad = isFront ? 8.0 : 6.0;
      wg.ellipsoid(kx, 3.0, az + 2, rad, 3.5, rad + 1.5, isFront ? boulderShell : S.pawLeather);
      for (const c of [-4, -1, 2, 5]) {
        wg.line([[kx + c, 2, az + rad], [kx + c, 1, az + rad + 5]], S.boneIvory, 1.3);
      }
    },
  });
}

/**
 * 14. 双尾镰风鼬 (`c11_mhb_mon_twintail_gale_weasel`) — `quadruped`, vs = 0.020m
 */
export function buildTwintailGaleWeasel(id, ctx = {}) {
  const slateFur = paint('fur', 0x4b616e);
  const galeSilver = paint('fur', 0xd6e6ed);
  const cyanBlade = paint('glaze', 0x62ded4);
  return buildQuadrupedChassis(id, ctx, {
    vs: 0.02,
    hipY: 22,
    shY: 23,
    pelvisZ: -20,
    torsoZ: 12,
    pelvisR: [8.5, 8.5, 14],
    torsoR: [9.5, 9.0, 18],
    legX: 7,
    frontZ: 18,
    backZ: -20,
    foreR: 4.0,
    hindR: 4.5,
    neckLen: 14,
    neckLift: 9,
    neckR: 6.2,
    headR: [7.0, 6.2, 9],
    snoutLen: 8,
    tailLens: [12, 14, 18],
    tailR: [5.2, 4.5, 3.8, 2.2],
    tailDrop: [-2, -3, -2],
    bodyCol: (x, y, z) => ((y + Math.floor(z / 5)) % 6 === 0 ? galeSilver(x, y, z) : slateFur(x, y, z)),
    bellyCol: galeSilver,
    darkCol: S.clawDark,
    accentCol: cyanBlade,
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal throat back-wall, upper palate & sharp mustelid canines
      wg.box(-3, hy - 5, hz + 2, 3, hy - 1, hz + 6, S.velvetCrimson);
      wg.box(-3, hy - 3, hz + 6, 3, hy - 2, sz - 2, S.flameSacDeep);
      for (const s of [-1, 1]) {
        wg.box(s * 2, hy - 5, sz - 3, s * 3, hy - 2, sz - 1, S.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, fleshy crimson tongue & lower mustelid fangs
      wg.ellipsoid(0, jy + 1, jz, 3.8, 2.2, 2.5, galeSilver);
      wg.box(-2, jy + 1, jz + 2, 2, jy + 2, sz - 2, S.velvetCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 2, jy + 1, sz - 3, s * 3, jy + 3, sz - 1, S.boneIvory);
      }
    },
    onEar(wg, s, [ex, ey, ez]) {
      // Swept-back aerodynamic wind-blade ear crests!
      wg.vane([ex, ey, ez], [ex + s * 10, ey + 13, ez - 14], [ex + s * 4, ey + 3, ez - 11], galeSilver, cyanBlade, 1.0);
    },
    onTail(wg, j, [x0, y0, z0], [x1, y1, z1]) {
      if (j === 1) {
        for (const s of [-1, 1]) {
          wg.sweep([[0, y0, z0, 3.5, 3.0, 3.0], [s * 8, y1 + 2, z1, 3.0, 2.5, 3.0]], slateFur);
        }
      } else if (j === 2) {
        // Signature Twin-Sickle Bifurcated Wind-Feather Scythe Blades fanning wide!
        for (const s of [-1, 1]) {
          wg.vane([s * 7, y0 + 2, z0 + 2], [s * 21, y1 + 12, z1 - 10], [s * 14, y1 - 2, z1 - 4], galeSilver, cyanBlade, 1.1);
        }
      }
    },
  });
}

/**
 * 15. 冰牙雪原狼 (`c11_mhb_mon_frostfang_tundra_wolf`) — `quadruped`, vs = 0.021m
 */
export function buildFrostfangTundraWolf(id, ctx = {}) {
  const tundraCoat = paint('fur', 0x6a86a3);
  const snowRuff = paint('fur', 0xe2eef7);
  const deepWolf = paint('fur', 0x2c3c4f);
  return buildQuadrupedChassis(id, ctx, {
    vs: 0.021,
    hipY: 28,
    shY: 31,
    pelvisZ: -17,
    torsoZ: 10,
    pelvisR: [10, 10.5, 13],
    torsoR: [12.5, 13, 16],
    legX: 9,
    frontZ: 16,
    backZ: -17,
    foreR: 4.6,
    hindR: 5.0,
    neckLen: 11,
    neckLift: 7,
    neckR: 8.5,
    headR: [8.5, 8.0, 10],
    snoutLen: 10,
    tailLens: [11, 12, 12],
    tailR: [5.0, 6.2, 5.2, 2.5],
    tailDrop: [3, 3, 2],
    bodyCol: tundraCoat,
    bellyCol: snowRuff,
    darkCol: deepWolf,
    accentCol: S.frostIce,
    eyeCol: 0xffe054,
    onTorso(wg) {
      // Fluffy white snow-mane ruff & jagged translucent glacier shoulder/spine ice spikes!
      wg.ellipsoid(0, 33, 18, 14, 13, 7, snowRuff);
      for (const z of [2, 10, 18]) {
        wg.sweep([[0, 42, z, 2.5, 2.5, 2.5], [0, 55, z - 5, 1.0, 1.0, 1.0]], S.frostIce);
        for (const s of [-1, 1]) {
          wg.sweep([[s * 10, 38, z, 2.0, 2.0, 2.0], [s * 16, 48, z - 4, 1.0, 1.0, 1.0]], S.frostWhite);
        }
      }
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal throat back-wall & upper palate behind twin saber-fangs
      wg.box(-4, hy - 6, hz + 3, 4, hy - 1, hz + 6, S.velvetCrimson);
      wg.box(-3, hy - 3, hz + 6, 3, hy - 2, sz - 2, S.flameSacDeep);
      // Twin elongated frost-crystal saber-fangs projecting downward from upper lupine jaw!
      for (const s of [-1, 1]) {
        wg.sweep(
          [
            [s * 4.5, hy - 2, sz - 4, 2.0, 2.0, 2.0],
            [s * 5.0, hy - 12, sz - 2, 1.0, 1.0, 1.0],
          ],
          S.frostIce
        );
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, fleshy wolf tongue & lower frost-white fangs
      wg.ellipsoid(0, jy + 1, jz, 4.6, 2.5, 2.8, snowRuff);
      wg.box(-2, jy + 1, jz + 2, 2, jy + 2, sz - 3, S.velvetCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 4, jy + 3, sz - 2, S.frostWhite);
      }
    },
    onEar(wg, s, [ex, ey, ez]) {
      wg.sweep([[ex, ey, ez, 2.8, 2.8, 2.2], [ex + s * 4, ey + 11, ez - 3, 1.0, 1.0, 1.0]], deepWolf);
    },
  });
}

/**
 * 16. 霜甲滚石犰 (`c11_mhb_mon_rimeplate_boulder_armadillo`) — `quadruped`, vs = 0.022m
 */
export function buildRimeplateBoulderArmadillo(id, ctx = {}) {
  const stoneBand = paint('ashlar', 0x5c6e7e);
  const underHide = paint('scale', 0x384652);
  return buildQuadrupedChassis(id, ctx, {
    vs: 0.022,
    hipY: 20,
    shY: 21,
    pelvisZ: -16,
    torsoZ: 8,
    pelvisR: [15, 12, 14],
    torsoR: [17, 14, 17],
    legX: 12,
    splayX: 2,
    frontZ: 14,
    backZ: -15,
    foreR: 5.5,
    hindR: 5.8,
    neckLen: 8,
    neckLift: -2,
    neckR: 8.5,
    headR: [8.5, 7.5, 9],
    snoutLen: 9,
    tailLens: [9, 9, 11],
    tailR: [6.0, 4.8, 4.2, 6.5],
    tailDrop: [3, 2, 0],
    bodyCol: stoneBand,
    bellyCol: underHide,
    darkCol: S.darkBasalt,
    accentCol: S.frostIce,
    onTorso(wg) {
      // Arched segmented granite carapace bands edged in crystalline blue rime-frost!
      for (let z = -4; z <= 20; z += 6) {
        wg.ellipsoid(0, 24, z, 18.5, 14.5, 2.6, z % 12 === 2 ? S.frostIce : stoneBand);
        for (const s of [-1, 1]) {
          wg.sweep([[s * 14, 32, z, 2.2, 2.2, 2.2], [s * 20, 40, z - 2, 1.0, 1.0, 1.0]], S.frostIce);
        }
      }
    },
    onPelvis(wg) {
      for (const z of [-22, -16, -10]) {
        wg.ellipsoid(0, 22, z, 16.5, 12.5, 2.5, z === -16 ? S.frostIce : stoneBand);
      }
    },
    onHead(wg, hy, hz, sz) {
      // Armored shovel-shaped icebreaker forehead shield + sealed pharyngeal back-wall & palate
      wg.box(-6, hy + 2, hz + 2, 6, hy + 6, sz + 1, S.frostIce);
      wg.box(-4, hy - 5, hz + 2, 4, hy - 1, hz + 6, S.velvetCrimson);
      wg.box(-3, hy - 3, hz + 6, 3, hy - 2, sz - 2, S.flameSacDeep);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 4, sz - 4, s * 4, hy - 2, sz - 2, S.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, fleshy crimson tongue & stone-crushing lower teeth
      wg.ellipsoid(0, jy + 1, jz, 4.5, 2.4, 2.8, underHide);
      wg.box(-2, jy + 1, jz + 2, 2, jy + 2, sz - 3, S.velvetCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 4, jy + 3, sz - 2, S.boneIvory);
      }
    },
    onTail(wg, j, _p0, [x1, y1, z1]) {
      if (j === 2) {
        // Frost-crystal spiked boulder tail-mace!
        wg.ellipsoid(x1, y1, z1, 7.5, 6.5, 7.5, stoneBand);
        for (const s of [-1, 1]) {
          wg.line([[s * 6, y1 + 2, z1], [s * 12, y1 + 5, z1 - 2]], S.frostIce, 1.6);
        }
      }
    },
  });
}

/**
 * 20. 电鳍虎纹鲨 (`c11_mhb_mon_voltfin_tiger_landshark`) — `quadruped`, vs = 0.023m
 */
export function buildVoltfinTigerLandshark(id, ctx = {}) {
  const abyssalHide = paint('scale', 0x263d57);
  const tigerStripe = paint('glaze', 0xe0a124);
  const sharkBelly = paint('plaster', 0xdce6f0);
  const voltCyan = paint('glaze', 0x45d8ff);
  const tigerSkin = (x, y, z) =>
    y > 19 && Math.floor((z + Math.abs(x) * 0.4) / 4) % 4 === 0 ? tigerStripe(x, y, z) : abyssalHide(x, y, z);

  return buildQuadrupedChassis(id, ctx, {
    vs: 0.023,
    hipY: 20,
    shY: 22,
    pelvisZ: -17,
    torsoZ: 10,
    pelvisR: [11, 9.5, 14],
    torsoR: [13.5, 11.5, 18],
    legX: 11,
    splayX: 4,
    frontZ: 15,
    backZ: -16,
    foreR: 5.5,
    hindR: 5.2,
    neckLen: 8,
    neckLift: 0,
    neckR: 11,
    headR: [11, 8.5, 11],
    snoutLen: 11,
    tailLens: [11, 12, 15],
    tailR: [7.5, 5.5, 3.8, 2.2],
    tailDrop: [1, 0, -2],
    bodyCol: tigerSkin,
    bellyCol: sharkBelly,
    darkCol: abyssalHide,
    accentCol: voltCyan,
    eyeCol: 0xffe44d,
    onTorso(wg) {
      // Towering crackling cyan-and-gold dorsal capacitor shark fin!
      wg.vane([0, 31, 20], [0, 60, 1], [0, 31, -4], abyssalHide, voltCyan, 1.4);
      wg.line([[0, 36, 14], [0, 48, 6], [0, 57, 2]], tigerStripe, 1.2);
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal throat back-wall, upper shark palate & serrated predatory teeth
      wg.box(-5, hy - 6, hz + 3, 5, hy - 1, hz + 7, S.velvetCrimson);
      wg.box(-4, hy - 3, hz + 7, 4, hy - 2, sz - 2, S.flameSacDeep);
      for (const s of [-1, 1]) {
        for (let tz = sz - 10; tz <= sz - 2; tz += 3) {
          wg.line([[s * 5, hy - 3, tz], [s * 5, hy - 6, tz]], S.boneIvory, 0.9);
        }
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, broad fleshy shark tongue & lower serrated teeth
      wg.ellipsoid(0, jy + 1, jz, 5.5, 2.8, 3.0, sharkBelly);
      wg.box(-3, jy + 1, jz + 2, 3, jy + 2, sz - 3, S.velvetCrimson);
      for (const s of [-1, 1]) {
        for (let tz = sz - 9; tz <= sz - 3; tz += 3) {
          wg.line([[s * 4, jy + 1, tz], [s * 4, jy + 4, tz]], S.boneIvory, 0.9);
        }
      }
    },
    onEar(wg, s, [ex, ey, ez]) {
      // Electrified lateral gill-wing fins (`ear_L` / `ear_R`)
      wg.vane([ex, ey - 2, ez], [ex + s * 13, ey + 5, ez - 9], [ex + s * 11, ey - 5, ez - 8], abyssalHide, voltCyan, 1.0);
    },
    onTail(wg, j, [x0, y0, z0], [x1, y1, z1]) {
      if (j === 2) {
        // Tall vertical asymmetrical heterocercal crescent shark tail fin!
        wg.vane([0, y0 + 2, z0], [0, y1 + 20, z1 - 8], [0, y1, z1], abyssalHide, voltCyan, 1.2);
        wg.vane([0, y0 - 1, z0], [0, y1 - 11, z1 - 5], [0, y1, z1], abyssalHide, tigerStripe, 1.1);
      }
    },
  });
}

/**
 * 21. 盐壳喷水兽 (`c11_mhb_mon_saltcrust_waterjet_beast`) — `quadruped`, vs = 0.022m
 */
export function buildSaltcrustWaterjetBeast(id, ctx = {}) {
  const seaHide = paint('scale', 0x4f6473);
  const kelpMane = paint('thatch', 0x4b8759);
  const spongeGold = paint('thatch', 0xd6a844);
  const saltPlate = paint('plaster', 0xedf5fa);
  return buildQuadrupedChassis(id, ctx, {
    vs: 0.022,
    hipY: 22,
    shY: 24,
    pelvisZ: -16,
    torsoZ: 10,
    pelvisR: [13, 11, 14],
    torsoR: [15, 13, 17],
    legX: 12,
    splayX: 3,
    frontZ: 15,
    backZ: -15,
    foreR: 5.2,
    hindR: 5.5,
    neckLen: 10,
    neckLift: 3,
    neckR: 11.5,
    headR: [9.5, 8.0, 10],
    snoutLen: 10,
    tailLens: [9, 10, 13],
    tailR: [6.5, 5.8, 6.5, 5.5],
    tailDrop: [2, 2, 1],
    bodyCol: (x, y, z) => ((x * 3 + z * 5) % 11 === 0 && y > 26 ? saltPlate(x, y, z) : seaHide(x, y, z)),
    bellyCol: S.crystalSalt,
    darkCol: S.bluestone,
    accentCol: S.thunderCyan,
    onTorso(wg) {
      // Encrusted white sea-salt armor slabs along dorsal ridge + billowing water-storage sponge collar!
      for (const z of [-2, 6, 14]) {
        wg.ellipsoid(0, 36, z, 10, 3.5, 4.5, saltPlate);
      }
      wg.ellipsoid(0, 26, 22, 17.5, 15.0, 8.0, (x, y, z) => ((x + y) % 3 === 0 ? kelpMane(x, y, z) : spongeGold(x, y, z)));
    },
    onNeck(wg, ny, nz) {
      wg.ellipsoid(0, ny + 1, nz + 4, 15.5, 13.5, 8.5, spongeGold);
    },
    onHead(wg, hy, hz, sz) {
      // Broad flattened hydrojet blowhole nozzle snout + sealed pharyngeal back-wall & palate
      wg.ellipsoid(0, hy + 1, sz, 7.5, 4.0, 4.5, seaHide);
      wg.box(-5, hy - 6, hz + 3, 5, hy - 1, hz + 7, S.velvetCrimson);
      wg.box(-4, hy - 3, hz + 7, 4, hy - 2, sz - 2, S.flameSacDeep);
      for (const s of [-1, 1]) {
        wg.box(s * 3 - 1, hy + 3, sz - 1, s * 3 + 1, hy + 5, sz + 1, S.thunderCyan);
        wg.box(s * 3, hy - 4, sz - 4, s * 4, hy - 2, sz - 2, S.boneIvory);
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping mandibular hinge, fleshy crimson tongue & lower aquatic crushing teeth
      wg.ellipsoid(0, jy + 1, jz, 5.2, 2.6, 2.8, S.crystalSalt);
      wg.box(-3, jy + 1, jz + 2, 3, jy + 2, sz - 3, S.velvetCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 3, jy + 1, sz - 4, s * 4, jy + 3, sz - 2, S.boneIvory);
      }
    },
    onFoot(wg, s, _f, [kx, , az]) {
      // Broad webbed amphibious paddle flippers
      wg.box(kx - 5, 0, az - 2, kx + 5, 3, az + 8, kelpMane);
    },
    onTail(wg, j, [x0, y0, z0], [x1, y1, z1]) {
      if (j === 2) {
        // Wide horizontal sea-paddle tail fluke
        wg.ellipsoid(0, y1, Math.round((z0 + z1) * 0.5), 11.5, 2.5, 8.5, seaHide);
      }
    },
  });
}

/**
 * 22. 珊瑚刺背龟 (`c11_mhb_mon_coral_thornback_turtle`) - `quadruped`, vs = 0.023m
 * Sculpted snapping keratin beak oral cavity with crimson palate, tongue & closed pharyngeal back-wall.
 */
export function buildCoralThornbackTurtle(id, ctx = {}) {
  const reefShell = paint('ashlar', 0x375e58);
  const plastronSand = paint('plaster', 0xb8aa8c);
  const coralRed = paint('glaze', 0xe3546a);
  const coralOrange = paint('glaze', 0xf7944d);
  const coralTeal = paint('glaze', 0x52debf);
  const palateCrimson = paint('glaze', 0x992636);
  const pharynxDark = paint('glaze', 0x4f121b);

  return buildQuadrupedChassis(id, ctx, {
    vs: 0.023,
    hipY: 19,
    shY: 20,
    pelvisZ: -14,
    torsoZ: 8,
    pelvisR: [19, 11, 15],
    torsoR: [22, 13, 19],
    legX: 16,
    splayX: 3,
    frontZ: 15,
    backZ: -14,
    foreR: 6.2,
    hindR: 6.2,
    neckLen: 10,
    neckLift: 0,
    neckR: 7.5,
    headR: [8.0, 7.5, 9],
    snoutLen: 6,
    tailLens: [7, 7, 8],
    tailR: [5.0, 4.0, 3.0, 1.5],
    tailDrop: [2, 2, 1],
    bodyCol: reefShell,
    bellyCol: plastronSand,
    darkCol: S.bluestone,
    accentCol: coralRed,
    onTorso(wg) {
      wg.ellipsoid(0, 24, 6, 23, 13, 21, reefShell);
      wg.ellipsoid(0, 16, 6, 24, 3, 22, plastronSand);
      const spires = [
        [0, 35, 8, 0, 56, 5, coralRed, 4.2],
        [-10, 33, 12, -16, 51, 14, coralOrange, 3.6],
        [10, 33, 12, 16, 51, 14, coralRed, 3.6],
        [-9, 33, 0, -14, 48, -3, coralTeal, 3.4],
        [9, 33, 0, 14, 48, -3, coralOrange, 3.4],
      ];
      spires.forEach(([x0, y0, z0, x1, y1, z1, col, r]) => {
        wg.sweep([[x0, y0, z0, r, r, r], [x1, y1, z1, 1.6, 1.6, 1.6]], col);
        wg.line([[x1, y1 - 5, z1], [x1 + (x1 >= 0 ? 5 : -5), y1 + 3, z1 + 3]], coralTeal, 1.5);
      });
    },
    onPelvis(wg) {
      wg.ellipsoid(0, 22, -14, 19, 11, 14, reefShell);
      wg.sweep([[0, 31, -14, 3.5, 3.5, 3.5], [0, 46, -19, 1.5, 1.5, 1.5]], coralRed);
    },
    onHead(wg, hy, hz, sz) {
      // Closed pharyngeal throat back-wall + upper palatal vault + serrated snapping keratin upper beak
      wg.box(-4, hy - 5, hz + 3, 4, hy + 1, hz + 6, pharynxDark);
      wg.box(-3, hy - 2, hz + 7, 3, hy - 1, sz - 1, palateCrimson);
      wg.sweep([[0, hy, sz - 2, 4.6, 4.2, 3.0], [0, hy - 4, sz + 3, 1.6, 2.3, 2.0]], plastronSand);
      for (const s of [-1, 1]) {
        wg.box(s * 3, hy - 3, hz + 8, s * 4, hy - 2, sz, plastronSand);
      }
    },
    onJaw(wg, jy, jz, sz) {
      // Overlapping jaw hinge condyles + hooked lower keratin tomium + fleshy coral-pink tortoise tongue
      wg.ellipsoid(0, jy + 2, jz, 4.6, 2.6, 2.6, reefShell);
      wg.box(-2, jy + 1, jz + 2, 2, jy + 2, sz - 3, coralRed);
      wg.sweep([[0, jy, sz - 3, 3.2, 2.2, 2.2], [0, jy + 2, sz + 1, 1.4, 1.8, 1.6]], plastronSand);
    },
    onEar(wg, s, [ex, ey, ez]) {
      wg.sweep([[ex, ey - 2, ez, 2.5, 2.5, 2.5], [ex + s * 6, ey, ez - 5, 1.2, 1.2, 1.2]], coralOrange);
    },
  });
}

/* ==========================================================================
 * GROUP B (PART 2): 5 SPECIALIZED SKELETAL ARCHETYPE BEASTS
 * (`biped`, `avian`, `arachnid` x2, `winged_drake`)
 * ========================================================================== */

/**
 * 17. 寒冠白毛猿 (`c11_mhb_mon_chillcrest_white_ape`) - `biped` (>= 12 bones, `roar`), vs = 0.023m
 * Forward-leaning muscular snow-white alpine great-ape with sculpted roaring oral cavity,
 * closed pharyngeal throat wall, fleshy tongue, canine tusks, and deep socket overlaps.
 */
export function buildChillcrestWhiteApe(id, ctx = {}) {
  const vs = 0.023;
  const { wBone, complete } = createWorldRig(id, vs, 'biped', ctx);

  const snowPelt = paint('fur', 0xe4edf5);
  const silverFur = paint('fur', 0xb0c2d4);
  const slateSkin = paint('scale', 0x3b4959);
  const crimsonFace = paint('glaze', 0xd64535);
  const palateRose = paint('glaze', 0xb83342);
  const pharynxDark = paint('glaze', 0x4d121a);

  wBone('pelvis', 'root', [0, 28, -6], [-18, 18, 18, 40, -18, 8], (wg) => {
    wg.ellipsoid(0, 28, -6, 13.5, 9.5, 10.5, silverFur);
  });

  wBone('torso', 'pelvis', [0, 34, -3], [-24, 24, 26, 64, -14, 22], (wg) => {
    wg.sweep(
      [
        [0, 31, -5, 13.2, 9.8, 10.2],
        [0, 46, 5, 18.5, 14.5, 13.5],
        [0, 54, 10, 15.0, 11.5, 10.5],
      ],
      (x, y, z) => (z > 9 && Math.abs(x) < 10 && y < 50 ? slateSkin(x, y, z) : snowPelt(x, y, z))
    );
    for (const z of [-2, 4, 10]) {
      wg.sweep([[0, 56, z, 3.0, 3.0, 2.5], [0, 63, z - 4, 1.2, 1.2, 1.2]], S.frostIce);
    }
  });

  wBone('neck_0', 'torso', [0, 54, 10], [-14, 14, 47, 66, 3, 23], (wg) => {
    wg.ellipsoid(0, 56, 12, 11.0, 7.5, 8.5, snowPelt);
  });

  wBone('head', 'neck_0', [0, 59, 15], [-16, 16, 52, 86, 6, 32], (wg) => {
    wg.ellipsoid(0, 62, 18, 9.5, 9.0, 9.5, snowPelt);
    wg.ellipsoid(0, 61, 24, 6.8, 5.8, 4.5, crimsonFace);
    // Closed pharyngeal throat back-wall + upper mucosal palate + upper canine fangs & incisor ridge
    wg.box(-4, 55, 18, 4, 60, 21, pharynxDark);
    wg.box(-4, 58, 22, 4, 60, 27, palateRose);
    wg.box(-3, 57, 27, 3, 58, 28, S.boneIvory);
    wg.box(-6, 64, 25, 6, 66, 28, silverFur);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.5, 63, 27, 1.4, 1.4, 1.5, 0xffe45c);
      wg.line([[s * 4, 58, 26], [s * 4, 55, 27]], S.boneIvory, 1.1);
      wg.sweep([[s * 8, 60, 19, 3.5, 4.0, 3.5], [s * 12, 55, 21, 1.6, 2.0, 1.8]], snowPelt);
    }
    wg.sweep([[0, 68, 18, 4.2, 4.0, 4.5], [0, 84, 12, 1.4, 1.4, 1.8]], S.frostIce);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 4, 67, 18, 3.0, 3.0, 3.2], [s * 9, 79, 13, 1.2, 1.2, 1.4]], S.frostDeep);
    }
  });

  // Roaring fanged lower ape jaw with condyle socket overlap, concave gum trough & muscular tongue
  wBone('jaw', 'head', [0, 56, 20], [-10, 10, 49, 61, 15, 31], (wg) => {
    wg.ellipsoid(0, 57, 19, 5.2, 3.0, 3.0, slateSkin);
    wg.ellipsoid(0, 54, 24, 6.0, 3.2, 5.2, slateSkin);
    wg.box(-3, 55, 21, 3, 56, 27, palateRose);
    wg.box(-2, 56, 27, 2, 57, 28, S.boneIvory);
    for (const s of [-1, 1]) {
      wg.line([[s * 4, 55, 26], [s * 4, 59, 28]], S.boneIvory, 1.1);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone(`ear_${side}`, 'head', [s * 9, 62, 18], [...xBox(7, 16), 58, 68, 14, 23], (wg) => {
      wg.ellipsoid(s * 10, 62, 18, 2.4, 3.0, 2.4, slateSkin);
    });

    wBone(`arm_${side}_upper`, 'torso', [s * 17, 50, 7], [...xBox(11, 32), 26, 58, -2, 20], (wg) => {
      wg.ellipsoid(s * 16, 50, 7, 7.2, 7.5, 7.2, snowPelt);
      wg.sweep([[s * 16, 50, 7, 7.0, 7.5, 7.0], [s * 23, 31, 11, 6.4, 6.4, 6.4]], snowPelt);
    });

    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 23, 31, 11], [...xBox(15, 34), 8, 37, 4, 26], (wg) => {
      wg.ellipsoid(s * 23, 31, 11, 6.5, 6.5, 6.5, snowPelt);
      wg.sweep([[s * 23, 31, 11, 6.4, 6.4, 6.4], [s * 24, 12, 18, 7.2, 7.2, 7.2]], snowPelt);
      wg.sweep([[s * 26, 27, 12, 3.0, 4.0, 3.0], [s * 29, 15, 17, 2.5, 3.5, 2.5]], S.frostIce);
    });

    wBone(`hand_${side}`, `arm_${side}_lower`, [s * 24, 12, 18], [...xBox(15, 34), 0, 17, 10, 28], (wg) => {
      wg.ellipsoid(s * 24, 12, 18, 6.6, 4.2, 6.6, snowPelt);
      wg.ellipsoid(s * 24, 6, 19, 7.5, 6.0, 7.5, slateSkin);
      wg.ellipsoid(s * 24, 7, 23, 7.0, 4.5, 3.5, S.frostIce);
    });

    wBone(`leg_${side}_upper`, 'pelvis', [s * 11, 25, -6], [...xBox(4, 21), 11, 31, -14, 4], (wg) => {
      wg.ellipsoid(s * 11, 26, -6, 6.6, 6.8, 6.6, silverFur);
      wg.sweep([[s * 11, 26, -6, 6.5, 6.8, 6.5], [s * 13, 14, -2, 5.5, 5.5, 5.5]], silverFur);
    });

    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 13, 14, -2], [...xBox(6, 21), 2, 19, -11, 5], (wg) => {
      wg.ellipsoid(s * 13, 14, -2, 5.4, 5.4, 5.4, silverFur);
      wg.sweep([[s * 13, 14, -2, 5.2, 5.2, 5.2], [s * 13, 4, -5, 4.6, 4.6, 4.6]], silverFur);
    });

    wBone(`foot_${side}`, `leg_${side}_lower`, [s * 13, 4, -5], [...xBox(6, 21), 0, 8, -11, 7], (wg) => {
      wg.ellipsoid(s * 13, 4, -5, 4.6, 3.2, 4.6, silverFur);
      wg.ellipsoid(s * 13, 2.5, -1, 5.2, 2.8, 6.8, slateSkin);
    });
  }

  return complete();
}

/**
 * 18. 雪峰钩爪鹫 (`c11_mhb_mon_snowpeak_hooktalon_vulture`) - `avian` (4-fold wings [4,4], `fly`), vs = 0.022m
 * Upgraded to 4-fold articulated alpine soaring wings (`shoulder -> inner -> wrist -> tip`),
 * sculpted hooked raptor beak oral cavity with closed pharyngeal throat back-wall & tongue, and socket overlaps.
 */
export function buildSnowpeakHooktalonVulture(id, ctx = {}) {
  const vs = 0.022;
  const { wBone, complete } = createWorldRig(id, vs, 'avian', ctx);

  const charcoalPlume = paint('feather', 0x383f4a);
  const frostFeather = paint('feather', 0xdde7f2);
  const whiteDown = paint('fur', 0xf2f7fc);
  const raptorGold = paint('scale', 0xd99e32);
  const crimsonSkin = paint('glaze', 0xd94b38);
  const palateRose = paint('glaze', 0xb83240);
  const pharynxDark = paint('glaze', 0x52131b);

  wBone('pelvis', 'root', [0, 30, -8], [-16, 16, 19, 42, -22, 6], (wg) => {
    wg.ellipsoid(0, 30, -8, 10.5, 9.0, 12.0, charcoalPlume);
  });

  wBone('torso', 'pelvis', [0, 34, 2], [-20, 20, 22, 52, -8, 26], (wg) => {
    wg.sweep(
      [
        [0, 31, -3, 10.6, 9.2, 8.5],
        [0, 39, 10, 13.0, 12.0, 11.5],
        [0, 44, 19, 10.5, 9.5, 7.5],
      ],
      (x, y, z) => (y < 33 ? frostFeather(x, y, z) : charcoalPlume(x, y, z))
    );
    wg.ellipsoid(0, 45, 20, 12.5, 9.5, 7.0, whiteDown);
  });

  wBone('neck_0', 'torso', [0, 46, 21], [-10, 10, 40, 62, 15, 34], (wg) => {
    wg.sweep([[0, 45, 19, 6.8, 6.8, 5.8], [0, 56, 28, 5.0, 5.0, 5.0]], crimsonSkin);
  });

  wBone('head', 'neck_0', [0, 56, 28], [-12, 12, 50, 74, 20, 50], (wg) => {
    wg.ellipsoid(0, 58, 31, 6.2, 5.8, 7.2, crimsonSkin);
    wg.sweep([[0, 62, 31, 3.2, 3.5, 5.5], [0, 71, 24, 1.4, 2.0, 2.5]], S.boneIvory);
    // Closed pharyngeal throat back-wall + upper palatal vault + hooked golden tearing upper beak
    wg.box(-3, 53, 33, 3, 58, 36, pharynxDark);
    wg.box(-2, 56, 36, 2, 57, 42, palateRose);
    wg.sweep(
      [
        [0, 58, 36, 3.8, 3.4, 3.5],
        [0, 57, 44, 2.4, 2.8, 3.0],
        [0, 52, 46, 1.1, 1.8, 1.5],
      ],
      raptorGold
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 59, 33, 1.6, 1.6, 1.8, 0xffe454);
      wg.box(s * 2, 55, 38, s * 3, 56, 43, raptorGold);
    }
  });

  wBone('jaw', 'head', [0, 54, 34], [-7, 7, 49, 58, 30, 45], (wg) => {
    wg.ellipsoid(0, 55, 33, 3.4, 2.4, 2.6, crimsonSkin);
    wg.sweep([[0, 53, 34, 3.0, 1.9, 3.0], [0, 53, 42, 1.5, 1.3, 2.2]], raptorGold);
    wg.box(-1, 54, 35, 1, 55, 40, palateRose);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone(`ear_${side}`, 'head', [s * 5, 61, 29], [...xBox(3, 13), 58, 69, 21, 32], (wg) => {
      wg.sweep([[s * 5, 61, 29, 1.9, 1.9, 1.9], [s * 10, 66, 23, 1.0, 1.0, 1.0]], S.boneIvory);
    });

    // Four-Fold Articulated Alpine Soaring Wings (shoulder -> inner -> wrist -> tip) with 2-cell hinge overlaps!
    const pSh = [s * 11, 42, 12];
    const pEl = [s * 27, 50, 14];
    const pWr = [s * 47, 58, 15];
    const pMid = [s * 67, 55, 9];
    const pTip = [s * 84, 50, 2];

    wBone(`wing_${side}_shoulder`, 'torso', pSh, [...xBox(8, 31), 32, 56, -14, 20], (wg) => {
      wg.ellipsoid(pSh[0], pSh[1], pSh[2], 4.4, 4.0, 4.4, charcoalPlume);
      wg.sweep([[...pSh, 4.2, 3.8, 4.2], [...pEl, 3.8, 3.4, 3.8]], charcoalPlume);
      wg.vane(pSh, pEl, [s * 18, 36, -10], charcoalPlume, frostFeather, 1.1);
    });

    wBone(`wing_${side}_inner`, `wing_${side}_shoulder`, pEl, [...xBox(23, 51), 34, 63, -18, 21], (wg) => {
      wg.ellipsoid(pEl[0], pEl[1], pEl[2], 3.9, 3.5, 3.9, charcoalPlume);
      wg.sweep([[...pEl, 3.6, 3.2, 3.6], [...pWr, 3.2, 3.0, 3.2]], charcoalPlume);
      wg.vane(pEl, pWr, [s * 34, 38, -14], charcoalPlume, frostFeather, 1.05);
    });

    wBone(`wing_${side}_wrist`, `wing_${side}_inner`, pWr, [...xBox(43, 71), 36, 63, -22, 20], (wg) => {
      wg.ellipsoid(pWr[0], pWr[1], pWr[2], 3.3, 3.0, 3.3, charcoalPlume);
      wg.sweep([[...pWr, 3.0, 2.8, 3.0], [...pMid, 2.2, 2.1, 2.2]], charcoalPlume);
      wg.vane(pWr, pMid, [s * 54, 40, -18], charcoalPlume, frostFeather, 1.0);
    });

    wBone(`wing_${side}_tip`, `wing_${side}_wrist`, pMid, [...xBox(63, 87), 36, 60, -20, 15], (wg) => {
      wg.ellipsoid(pMid[0], pMid[1], pMid[2], 2.4, 2.2, 2.4, charcoalPlume);
      wg.sweep([[...pMid, 2.1, 2.0, 2.1], [...pTip, 1.3, 1.3, 1.3]], frostFeather);
      wg.vane(pMid, pTip, [s * 74, 41, -14], frostFeather, charcoalPlume, 0.95);
    });

    wBone(`leg_B${side}_upper`, 'pelvis', [s * 8, 26, -4], [...xBox(3, 16), 12, 31, -12, 6], (wg) => {
      wg.sweep([[s * 8, 27, -4, 5.2, 5.5, 5.2], [s * 10, 15, 1, 3.7, 3.7, 3.7]], charcoalPlume);
    });

    wBone(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 10, 15, 1], [...xBox(5, 16), 2, 19, -9, 6], (wg) => {
      wg.ellipsoid(s * 10, 15, 1, 3.6, 3.6, 3.6, charcoalPlume);
      wg.sweep([[s * 10, 15, 1, 3.2, 3.2, 3.2], [s * 10, 4, -3, 2.6, 2.6, 2.6]], raptorGold);
    });

    wBone(`foot_B${side}`, `leg_B${side}_lower`, [s * 10, 4, -3], [...xBox(3, 18), 0, 8, -13, 12], (wg) => {
      wg.ellipsoid(s * 10, 4, -3, 2.8, 2.6, 2.8, raptorGold);
      wg.ellipsoid(s * 10, 3, -2, 3.5, 2.2, 3.8, raptorGold);
      for (const dx of [-3, 0, 3]) {
        wg.sweep([[s * 10 + dx, 3, 0, 1.5, 1.5, 1.5], [s * 10 + dx * 1.3, 1, 9, 0.9, 0.9, 0.9]], S.forgedIron);
      }
      wg.sweep([[s * 10, 3, -4, 1.5, 1.5, 1.5], [s * 10, 1, -11, 0.9, 0.9, 0.9]], S.forgedIron);
    });
  }

  wBone('tail_0', 'pelvis', [0, 29, -18], [-12, 12, 22, 36, -36, -14], (wg) => {
    wg.vane([0, 30, -16], [-10, 26, -34], [10, 26, -34], charcoalPlume, frostFeather, 1.1);
  });
  wBone('tail_1', 'tail_0', [0, 26, -33], [-16, 16, 18, 32, -52, -30], (wg) => {
    wg.vane([0, 27, -31], [-14, 22, -49], [14, 22, -49], frostFeather, charcoalPlume, 1.0);
  });

  return complete();
}

/**
 * 19. 锯螯礁巨蟹 (`c11_mhb_mon_sawclaw_reef_giantcrab`) — `arachnid` (>= 18 bones, `scuttle`), vs = 0.023m
 * Barnacle-and-coral-encrusted wide purple-crimson reef carapace, raised shield-like serrated
 * ivory-toothed giant pincers, stalked eyes, and 8 armored reef-striding crab legs (27 nodes).
 */
export function buildSawclawReefGiantcrab(id, ctx = {}) {
  const vs = 0.023;
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx);

  const shellCrimson = paint('scale', 0xa83e30);
  const shellPurple = paint('scale', 0x5c2940);
  const reefTeal = paint('glaze', 0x4b8799);
  const underShell = paint('plaster', 0xdfc2ad);

  wBone('pelvis', 'root', [0, 18, -10], [-24, 24, 9, 30, -26, 4], (wg) => {
    wg.ellipsoid(0, 18, -10, 19.0, 7.5, 12.5, shellPurple);
  });

  wBone('torso', 'pelvis', [0, 21, 0], [-36, 36, 11, 46, -18, 24], (wg) => {
    wg.ellipsoid(0, 23, 2, 29.5, 11.0, 18.0, (x, y, z) => (y < 18 ? underShell(x, y, z) : shellCrimson(x, y, z)));
    // Marginal sawtooth carapace horns & dorsal calcified reef barnacles / coral spires!
    for (const s of [-1, 1]) {
      for (const z of [-8, 0, 8, 15]) {
        wg.sweep([[s * 26, 22, z, 2.8, 2.0, 2.2], [s * 34, 24, z + 2, 1.0, 1.0, 1.0]], shellPurple);
      }
      wg.ellipsoid(s * 11, 33, -2, 4.8, 3.8, 4.8, S.pearlNacre);
      wg.sweep([[s * 7, 32, 6, 3.2, 3.2, 3.2], [s * 9, 43, 4, 1.5, 1.5, 1.5]], reefTeal);
    }
  });

  wBone('head', 'torso', [0, 19, 17], [-14, 14, 12, 28, 12, 27], (wg) => {
    wg.ellipsoid(0, 19, 19, 10.5, 5.5, 5.2, shellPurple);
    // Sealed pharyngeal oral back-wall & reef-teal upper labrum palate
    wg.box(-4, 15, 16, 4, 20, 19, shellPurple);
    wg.box(-3, 16, 19, 3, 17, 23, reefTeal);
  });

  wBone('jaw', 'head', [0, 15, 20], [-10, 10, 10, 20, 16, 28], (wg) => {
    // Overlapping mandibular hinge, crimson hypopharynx oral lobe & twin serrated bone mandibles
    wg.ellipsoid(0, 16, 20, 4.5, 2.2, 2.5, shellPurple);
    wg.box(-2, 15, 20, 2, 16, 24, S.velvetCrimson);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.8, 15, 23, 3.5, 2.5, 3.2, reefTeal);
      wg.box(s * 2, 14, 24, s * 3, 16, 26, S.boneIvory);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Stalked compound coastal eyes (`ear_L` / `ear_R`)
    wBone(`ear_${side}`, 'head', [s * 6, 22, 20], [...xBox(3, 13), 20, 34, 17, 27], (wg) => {
      wg.sweep([[s * 6, 22, 20, 1.6, 1.6, 1.6], [s * 9, 30, 23, 2.0, 2.0, 2.0]], shellPurple);
      wg.ellipsoid(s * 9, 31, 24, 2.2, 2.2, 2.2, 0xffe459);
    });

    // Twin Raised Shield-Like Serrated Giant Bastion Pincers (`arm_L/R_upper` -> `arm_L/R_lower`)!
    wBone(`arm_${side}_upper`, 'torso', [s * 21, 20, 13], [...xBox(16, 38), 13, 30, 8, 32], (wg) => {
      wg.sweep([[s * 21, 20, 13, 4.8, 4.8, 4.8], [s * 32, 22, 26, 5.2, 5.2, 5.2]], shellPurple);
    });

    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 32, 22, 26], [...xBox(10, 42), 8, 40, 22, 54], (wg) => {
      // Broad shield-like upper pincer plate + lower serrated jaw meeting in front!
      wg.sweep(
        [
          [s * 32, 23, 26, 6.2, 8.5, 6.0],
          [s * 25, 24, 38, 7.5, 11.5, 8.5],
          [s * 16, 22, 48, 4.0, 6.5, 5.0],
        ],
        shellCrimson
      );
      wg.sweep([[s * 28, 15, 30, 4.0, 3.5, 4.5], [s * 16, 15, 47, 2.2, 2.5, 3.0]], shellPurple);
      // Heavy white bone saw-teeth lining the inner pincer bite!
      for (const tz of [36, 41, 46]) {
        wg.ellipsoid(s * 20, 18, tz, 2.0, 2.4, 1.8, S.boneIvory);
      }
    });

    // 4 Pairs (8 Total!) Armored Crab Walking Legs grounded at y = 0
    const crabLegs = [
      ['F1', 25, 18, 8, 39, 24, 15, 47, 18, 'torso'],
      ['F2', 26, 18, 0, 42, 24, 1, 50, 2, 'torso'],
      ['B1', 16, 17, -7, 40, 23, -11, 48, -14, 'pelvis'],
      ['B2', 18, 16, -15, 33, 21, -22, 40, -27, 'pelvis'],
    ];
    for (const [tag, x0, y0, z0, xk, yk, zk, xf, zf, par] of crabLegs) {
      const zLo = Math.min(z0, zk, zf) - 5;
      const zHi = Math.max(z0, zk, zf) + 5;
      wBone(`leg_${tag}${side}_upper`, par, [s * x0, y0, z0], [...xBox(x0 - 5, xk + 5), y0 - 5, yk + 7, zLo, zHi], (wg) => {
        wg.sweep([[s * x0, y0, z0, 3.5, 3.5, 3.5], [s * xk, yk, zk, 3.0, 3.0, 3.0]], shellCrimson);
      });
      wBone(
        `leg_${tag}${side}_lower`,
        `leg_${tag}${side}_upper`,
        [s * xk, yk, zk],
        [...xBox(xk - 5, xf + 5), 0, yk + 5, zLo, zHi],
        (wg) => {
          wg.sweep(
            [
              [s * xk, yk, zk, 3.0, 3.0, 3.0],
              [s * xf, 2, zf, 1.6, 1.6, 1.6],
            ],
            shellPurple
          );
          wg.box(s * xf - 1, 0, zf - 1, s * xf + 1, 2, zf + 1, S.clawDark);
        }
      );
    }
  }

  return complete();
}

/**
 * 23. 沙潜镰尾蝎 (`c11_mhb_mon_sanddive_sickle_scorpion`) — `arachnid` (>= 18 bones, `scuttle`), vs = 0.022m
 * Segmented desert-amber & dark-iron chitin carapace, twin elongated cutting sickle pincers,
 * 8 sand-walking legs, and a high forward-arched multi-segment scorpion tail tipped with a glowing venom stinger!
 */
export function buildSanddiveSickleScorpion(id, ctx = {}) {
  const vs = 0.022;
  const { wBone, complete } = createWorldRig(id, vs, 'arachnid', ctx, (n, t, clip) => {
    if (n.name.startsWith('tail') && clip === 'attack') {
      n.rotation.x += 0.36 * Math.sin(5 * t);
    }
  });

  const amberChitin = paint('scale', 0xb8894f);
  const ironChitin = paint('scale', 0x3b2c1e);
  const sandBelly = paint('plaster', 0xdfc18d);

  wBone('pelvis', 'root', [0, 14, -14], [-18, 18, 7, 24, -28, 2], (wg) => {
    wg.sweep([[0, 15, -2, 13.0, 6.5, 6.0], [0, 14, -22, 9.5, 5.5, 7.0]], (x, y, z) =>
      Math.floor(z / 5) % 2 === 0 ? amberChitin(x, y, z) : ironChitin(x, y, z)
    );
  });

  wBone('torso', 'pelvis', [0, 15, -2], [-20, 20, 8, 26, -10, 22], (wg) => {
    wg.sweep([[0, 15, -4, 13.5, 6.8, 7.0], [0, 16, 14, 14.5, 7.2, 9.0]], (x, y, z) =>
      y < 12 ? sandBelly(x, y, z) : Math.floor(z / 5) % 2 === 0 ? amberChitin(x, y, z) : ironChitin(x, y, z)
    );
  });

  wBone('head', 'torso', [0, 16, 16], [-14, 14, 10, 24, 11, 28], (wg) => {
    wg.ellipsoid(0, 16, 19, 10.5, 5.5, 6.5, ironChitin);
    // Sealed pharyngeal oral back-wall & crimson upper palate
    wg.box(-4, 12, 16, 4, 17, 19, ironChitin);
    wg.box(-3, 13, 19, 3, 14, 24, S.velvetCrimson);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5, 18, 23, 1.6, 1.6, 1.8, 0xff5238);
    }
  });

  wBone('jaw', 'head', [0, 13, 22], [-9, 9, 9, 18, 18, 30], (wg) => {
    // Overlapping cheliceral hinge, crimson oral tongue lobe & twin pincer chelicerae
    wg.ellipsoid(0, 14, 21, 4.0, 2.2, 2.5, ironChitin);
    wg.box(-2, 13, 21, 2, 14, 25, S.velvetCrimson);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 3, 13, 22, 2.5, 2.2, 2.5], [s * 2, 12, 28, 1.2, 1.2, 1.5]], ironChitin);
      wg.box(s * 2, 12, 26, s * 2, 13, 28, S.boneIvory);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Elongated cutting sickle chelae pedipalps (`arm_L/R_upper` -> `arm_L/R_lower`)!
    wBone(`arm_${side}_upper`, 'torso', [s * 12, 16, 16], [...xBox(9, 32), 10, 24, 12, 36], (wg) => {
      wg.sweep([[s * 12, 16, 16, 3.8, 3.5, 3.8], [s * 27, 16, 31, 4.0, 3.8, 4.0]], amberChitin);
    });

    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 27, 16, 31], [...xBox(8, 34), 9, 25, 27, 58], (wg) => {
      wg.ellipsoid(s * 25, 16, 36, 5.2, 4.5, 6.5, ironChitin);
      // Twin long curved razor-sickle pincer blades!
      wg.sweep([[s * 26, 17, 40, 2.4, 2.2, 3.0], [s * 15, 16, 55, 1.0, 1.2, 1.5]], amberChitin);
      wg.sweep([[s * 22, 14, 40, 2.2, 2.0, 3.0], [s * 14, 14, 53, 1.0, 1.2, 1.5]], S.boneIvory);
    });

    // 8 Segmented Desert-Striding Scorpion Legs grounded at y = 0
    const scorpLegs = [
      ['F1', 14, 14, 9, 28, 21, 13, 37, 16, 'torso'],
      ['F2', 14, 14, 1, 30, 21, 1, 39, 1, 'torso'],
      ['B1', 13, 13, -8, 29, 20, -11, 38, -13, 'pelvis'],
      ['B2', 11, 13, -17, 26, 20, -23, 35, -27, 'pelvis'],
    ];
    for (const [tag, x0, y0, z0, xk, yk, zk, xf, zf, par] of scorpLegs) {
      const zLo = Math.min(z0, zk, zf) - 5;
      const zHi = Math.max(z0, zk, zf) + 5;
      wBone(`leg_${tag}${side}_upper`, par, [s * x0, y0, z0], [...xBox(x0 - 4, xk + 4), y0 - 4, yk + 5, zLo, zHi], (wg) => {
        wg.sweep([[s * x0, y0, z0, 3.0, 3.0, 3.0], [s * xk, yk, zk, 2.5, 2.5, 2.5]], amberChitin);
      });
      wBone(
        `leg_${tag}${side}_lower`,
        `leg_${tag}${side}_upper`,
        [s * xk, yk, zk],
        [...xBox(xk - 4, xf + 4), 0, yk + 4, zLo, zHi],
        (wg) => {
          wg.sweep([[s * xk, yk, zk, 2.5, 2.5, 2.5], [s * xf, 2, zf, 1.5, 1.5, 1.5]], ironChitin);
          wg.box(s * xf - 1, 0, zf - 1, s * xf + 1, 2, zf + 1, ironChitin);
        }
      );
    }
  }

  // Overarching 4-Segment Scorpion Tail curling high forward over the carapace with glowing lime venom stinger!
  wBone('tail_0', 'pelvis', [0, 15, -23], [-9, 9, 11, 34, -40, -19], (wg) => {
    wg.sweep([[0, 15, -23, 5.5, 5.0, 4.5], [0, 29, -35, 4.8, 4.5, 4.5]], amberChitin);
  });
  wBone('tail_1', 'tail_0', [0, 29, -35], [-8, 8, 25, 52, -41, -22], (wg) => {
    wg.sweep([[0, 29, -35, 4.6, 4.5, 4.5], [0, 47, -28, 4.2, 4.2, 4.2]], ironChitin);
  });
  wBone('tail_2', 'tail_1', [0, 47, -28], [-8, 8, 43, 62, -32, -4], (wg) => {
    wg.sweep([[0, 47, -28, 4.0, 4.0, 4.0], [0, 56, -8, 3.8, 3.8, 4.0]], amberChitin);
  });
  wBone('tail_3', 'tail_2', [0, 56, -8], [-9, 9, 41, 64, -12, 16], (wg) => {
    // Swollen telson venom bulb & downward-curved glowing lime-crystal sickle stinger!
    wg.ellipsoid(0, 56, -1, 5.2, 4.8, 6.2, ironChitin);
    wg.sweep(
      [
        [0, 55, 4, 3.2, 3.2, 3.2],
        [0, 49, 11, 2.0, 2.0, 2.0],
        [0, 43, 7, 1.0, 1.0, 1.0],
      ],
      S.venomLime
    );
  });

  return complete();
}

/**
 * 24. 红岩撞角龙 (`c11_mhb_mon_redrock_ramhorn_drake`) - `winged_drake` (4-fold wings [4,4], `fly`), vs = 0.025m
 * Adult canyon siege-drake scale (span ~5.35m, length ~5.20m, height ~2.42m) built with continuous
 * Hermite axialProfile loft, 4-fold articulated magma-veined wings, coiled red-gold siege ram-horns,
 * sculpted oral cavity with closed pharyngeal back-wall & tongue, and spiked basalt tail mace.
 */
const RAMHORN_HIDE_A = paint('scale', 0x8a3d2c);
const RAMHORN_HIDE_B = paint('scale', 0xa64d36);
const RAMHORN_BELLY = paint('plaster', 0xc9a184);
const RAMHORN_RIDGE = paint('ashlar', 0x3b241f);
const RAMHORN_MEMBRANE = paint('scale', 0x6b2620);

const RAMHORN_SECTIONS = axialProfile([
  [-110, 36, 2.2, 2.2],
  [-87, 35, 3.8, 4.0],
  [-62, 36, 5.8, 6.0],
  [-38, 39, 8.8, 9.0],
  [-18, 42, 13.8, 13.0],
  [0, 44, 15.2, 15.0],
  [19, 47, 17.5, 18.2],
  [33, 53, 12.8, 14.0],
  [47, 65, 9.0, 9.8],
  [60, 75, 8.6, 8.5],
  [71, 78, 10.6, 9.8],
  [82, 77, 9.4, 8.2],
  [93, 75, 6.4, 5.2],
  [97, 74, 3.6, 2.8],
]);

function ramhornScaleShade(x, y, z, v) {
  const bx = x >> 3;
  const by = y >> 2;
  const bz = z >> 3;
  if (v < -0.52) return RAMHORN_BELLY(bx, by, bz);
  if (v > 0.76) return RAMHORN_RIDGE(bx, by, bz);
  return (by + bz) % 3 === 0 ? RAMHORN_HIDE_B(bx, by, bz) : RAMHORN_HIDE_A(bx, by, bz);
}

function addRamhornFourFoldWing(part, s, side) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const cuts = [13, 37, 61, 85, 107];
  const chordAt = (u, along) =>
    Math.floor(
      Math.min(
        10 + 1.15 * (u - 13),
        4 + Math.pow(Math.max(0, 1 - (u - 13) / 94), 0.62) * (36 - 7 * Math.sin(Math.PI * along))
      )
    );
  const ridge = (u) => 56 + Math.round(7 * Math.sin((u - 13) * 0.042));
  const edge = (u) => 18 + Math.round(5 * Math.sin((u - 13) * 0.046) - 0.19 * (u - 13));

  for (let i = 0; i < 4; i += 1) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const boneName = `wing_${side}_`;
    part(
      boneName + names[i],
      i ? boneName + names[i - 1] : 'torso',
      [s * start, ridge(start), edge(start)],
      [s < 0 ? -end - 2 : start - 2, 34, -38],
      [s < 0 ? 2 - start : end + 2, 74, 30],
      ({ point, rod }) => {
        for (let u = start - 1; u <= end + (i < 3 ? 1 : 0); u += 1) {
          const along = Math.max(0, Math.min(1, (u - start) / Math.max(1, end - start)));
          const chord = chordAt(u, along);
          const top = ridge(u);
          const front = edge(u);
          let previous = top;
          for (let z = 0; z <= chord; z += 1) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const y = top - camber * ((4 * z) / Math.max(1, chord) + 2.4 * Math.sin((Math.PI * z) / Math.max(1, chord)));
            const isMagmaRib = z > 4 && z < chord - 4 && u % 18 <= 1;
            const tint =
              z < 3
                ? 0x87402e
                : z > chord - 3
                  ? 0x3b241f
                  : isMagmaRib
                    ? 0xe86125
                    : z < chord * 0.42
                      ? 0x6e2820
                      : 0x541e1a;
            const next = Math.round(y);
            for (let j = Math.min(previous, next) - 1; j <= Math.max(previous, next); j += 1) {
              point(s * u, j, front - z, tint);
            }
            previous = next;
          }
        }
        rod(
          [
            [s * start, ridge(start), edge(start), 2.6 - i * 0.24],
            [s * end, ridge(end), edge(end), 1.8 - i * 0.2],
          ],
          0x87402e
        );
        const reach = chordAt(start, 0);
        rod(
          [
            [s * start, ridge(start), edge(start), 1.8],
            [s * (start + 3), ridge(start) - 1, edge(start) - reach + 3, 1.0],
          ],
          0x3b241f
        );
        if (i === 2) {
          rod(
            [
              [s * start, ridge(start), edge(start), 2.2],
              [s * (start + 3), ridge(start) + 6, edge(start) + 4, 1.0],
            ],
            0xd99241
          );
        }
      }
    );
  }
}

function addRamhornDrakeLimb(part, s, side, front) {
  const name = `leg_${front ? 'F' : 'B'}${side}`;
  const z = front ? 19 : -18;
  const hip = [s * 11, front ? 44 : 40, z];
  const knee = [s * 17, 23, z + (front ? -6 : 6)];
  const ankle = [s * 16, 6, z + (front ? 0 : -5)];
  const from = s < 0 ? -26 : 3;
  const to = s < 0 ? -3 : 26;

  part(`${name}_upper`, front ? 'torso' : 'pelvis', hip, [from, 15, z - 16], [to, 54, z + 16], ({ rod }) => {
    rod([[...hip, front ? 6.8 : 8.0], [...knee, 5.0]], 0x87402e);
    rod([[s * 16, 35, z, 4.2], [...knee, 3.6]], 0xa34b34);
  });
  part(`${name}_lower`, `${name}_upper`, knee, [from, 2, z - 15], [to, 30, z + 15], ({ rod }) => {
    rod([[...knee, 4.5], [...ankle, 3.5]], 0x3b241f);
    rod([[...knee, 2.8], [s * 18, 16, z, 2.4]], 0x87402e);
  });
  part(`paw_${front ? 'F' : 'B'}${side}`, `${name}_lower`, ankle, [from, 0, z - 13], [to, 12, z + 19], ({ rod }) => {
    rod([[...ankle, 3.6], [s * 16, 4, ankle[2] + 5, 4.2]], 0x3b241f);
    for (const dx of [-3, 0, 3]) {
      rod([[s * 16 + dx, 4, ankle[2] + 5, 2.1], [s * 16 + dx * 1.35, 1, ankle[2] + 11 - Math.abs(dx), 1.3]], 0xebe2cf);
    }
  });
}

export function buildRedrockRamhornDrake(id, ctx = {}) {
  const r = rig(id, 0.025, 'winged_drake', ctx, {
    lodStep: 3,
    solve: makeBeastSolve(0.025, 'winged_drake'),
  });
  const part = sculptor(r);

  const chain = [
    ['pelvis', 'root', -35, 3, -16],
    ['torso', 'pelvis', -2, 33, 0],
    ['neck_0', 'torso', 30, 49, 32],
    ['neck_1', 'neck_0', 46, 63, 47],
    ['tail_0', 'pelvis', -58, -32, -34],
    ['tail_1', 'tail_0', -83, -55, -57],
    ['tail_2', 'tail_1', -110, -80, -81],
  ];
  for (const [name, parent, from, to, pivot] of chain) {
    part(name, parent, [0, Math.round(RAMHORN_SECTIONS(pivot)[0]), pivot], [-22, 16, from - 8], [22, 102, to + 5], ({ loft, rod }) => {
      loft(RAMHORN_SECTIONS, from, to, ramhornScaleShade);
      for (let z = from + 5; z < to; z += 10) {
        const [cy, , ry] = RAMHORN_SECTIONS(z);
        const y = cy + ry - 1;
        rod([[0, y - 1, z, 2.2], [0, y + Math.min(8, ry * 0.7), z - 5, 1.0]], 0x3b241f);
      }
      if (name === 'tail_2') {
        // Signature Spiked Basalt Siege-Hammer Tail Mace!
        rod([[0, 36, -95, 5.2], [0, 36, -108, 6.6]], 0x3b241f);
        for (const s of [-1, 1]) {
          rod([[s * 5, 36, -100, 2.3], [s * 11, 38, -104, 1.1]], 0xd99241);
          rod([[s * 5, 36, -106, 2.1], [s * 10, 37, -110, 1.0]], 0xd99241);
        }
      }
    });
  }

  // Battering-ram armored skull + coiled red-gold siege ram-horns + sculpted upper palate & closed pharynx!
  part('head', 'neck_1', [0, 75, 61], [-24, 64, 44], [24, 106, 99], ({ loft, rod, point }) => {
    loft(RAMHORN_SECTIONS, 60, 97, (x, y, z, v) => {
      if (y < 74) return null;
      if (z > 69 && z < 94 && Math.abs(x) < 5 && y >= 74 && y <= 76) {
        return y === 76 ? 0xa3323a : null; // upper mucosal palate vault
      }
      if (z >= 65 && z <= 69 && Math.abs(x) <= 5 && y >= 74 && y <= 77) {
        return 0x52141c; // solid closed pharyngeal throat back-wall
      }
      return v > 0.55 && z > 67 && z < 89 ? RAMHORN_RIDGE(x >> 3, y >> 2, z >> 3) : ramhornScaleShade(x, y, z, v);
    });
    rod([[0, 85, 72, 5.8], [0, 84, 85, 4.8]], 0x3b241f);
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 6, 84, 74, 4.2],
          [s * 14, 93, 64, 3.5],
          [s * 19, 84, 63, 2.8],
          [s * 18, 73, 72, 2.1],
          [s * 13, 76, 81, 1.3],
        ],
        0xd99241
      );
      rod([[s * 8, 79, 79, 1.9], [s * 9, 80, 76, 1.4]], 0xffbe3b);
      for (let z = 74; z <= 92; z += 5) {
        const fx = s * (z > 86 ? 5 : 6);
        point(fx, 74, z, 0xebe2cf);
        point(fx, 73, z, 0xebe2cf);
      }
    }
  });

  // Articulated lower jaw with hinge overlap, concave oral floor, fleshy crimson tongue & lower fangs!
  part('jaw', 'head', [0, 73, 65], [-13, 63, 60], [13, 79, 97], ({ loft, rod }) => {
    loft(RAMHORN_SECTIONS, 61, 96, (x, y, z, v) => {
      if (y >= 74) return null;
      if (z >= 65 && z <= 69 && Math.abs(x) <= 4 && y >= 71) return 0x52141c;
      if (z > 69 && z < 91 && Math.abs(x) <= 3 && y >= 72) return 0xc9424e; // muscular crimson tongue
      return v < -0.55 ? RAMHORN_BELLY(x >> 3, y >> 2, z >> 3) : RAMHORN_RIDGE(x >> 3, y >> 2, z >> 3);
    });
    for (const s of [-1, 1]) {
      for (let z = 75; z <= 91; z += 5) {
        const fx = s * (z > 85 ? 4 : 5);
        rod([[fx, 72, z, 1.2], [fx, 75, z, 0.9]], 0xebe2cf);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 9, 80, 69], [s < 0 ? -19 : 5, 74, 55], [s < 0 ? -5 : 19, 90, 74], ({ rod }) => {
      rod([[s * 8, 80, 69, 2.4], [s * 15, 83, 60, 1.2]], 0x3b241f);
    });
    addRamhornFourFoldWing(part, s, side);
    addRamhornDrakeLimb(part, s, side, true);
    addRamhornDrakeLimb(part, s, side, false);
  }

  return r.complete();
}

/* ==========================================================================
 * PART 1 V3 REGISTRY & DESCRIPTOR UPGRADE ENTRYPOINT (24 / 48 Entries)
 * ========================================================================== */

export const PART1_MID_TIER_V3_SPECS = Object.freeze({
  // Group A: 10 Field Tracking Traces & Monster Part Trophies (`0.0072m - 0.0074m`)
  c11_mhb_trk_splitwood_boar_mudtracks: {
    build: buildSplitwoodBoarMudtracks,
    vs: 0.0074,
    span: [97, 44, 79],
  },
  c11_mhb_trk_crest_lizard_molthusk: {
    build: buildCrestLizardMolthusk,
    vs: 0.0074,
    span: [92, 66, 59],
  },
  c11_mhb_prt_maul_bear_padhide: {
    build: buildMaulBearPadhide,
    vs: 0.0074,
    span: [89, 64, 56],
  },
  c11_mhb_prt_boulder_armadillo_rimeshell: {
    build: buildBoulderArmadilloRimeshell,
    vs: 0.0074,
    span: [81, 100, 57],
  },
  c11_mhb_prt_sawclaw_crab_pincerplate: {
    build: buildSawclawCrabPincerplate,
    vs: 0.0074,
    span: [99, 89, 45],
  },
  c11_mhb_prt_ramhorn_drake_redhorn: {
    build: buildRamhornDrakeRedhorn,
    vs: 0.0074,
    span: [87, 109, 65],
  },
  c11_mhb_prt_firejet_lizard_flamesac: {
    build: buildFirejetLizardFlamesac,
    vs: 0.0076,
    span: [59, 100, 59],
  },
  c11_mhb_prt_mimic_mantis_jadeblade: {
    build: buildMimicMantisJadeblade,
    vs: 0.0074,
    span: [113, 89, 35],
  },
  c11_mhb_prt_burrow_beetle_amethystback: {
    build: buildBurrowBeetleAmethystback,
    vs: 0.0076,
    span: [69, 90, 59],
  },
  c11_mhb_prt_gallop_beast_thunderhorn: {
    build: buildGallopBeastThunderhorn,
    vs: 0.0074,
    span: [69, 142, 69],
  },

  // Group B: 14 Articulated Skeletal Mid-Tier Ecosystem Beasts (`0.020m - 0.024m`)
  c11_mhb_mon_ironmane_splitwood_boar: {
    build: buildIronmaneSplitwoodBoar,
    vs: 0.022,
    span: [35, 65, 119],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.56,
      sway: 0.072,
      lateral: 0.028,
      counter: 0.095,
      tailLag: 0.52,
      crestLag: 0.24,
      breathHz: 0.52,
      breath: 0.011,
      curiosity: 0.14,
      idle: 'forage',
      windup: 0.42,
      strike: 0.18,
      recovery: 0.48,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_pounce',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_venomthorn_crest_lizard: {
    build: buildVenomthornCrestLizard,
    vs: 0.02,
    span: [57, 49, 133],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.78,
      sway: 0.135,
      lateral: 0.028,
      counter: 0.092,
      tailLag: 0.86,
      crestLag: 0.42,
      breathHz: 0.56,
      breath: 0.011,
      curiosity: 0.19,
      idle: 'prowl',
      windup: 0.34,
      strike: 0.15,
      recovery: 0.44,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_pounce',
      'attack_breath',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_mossback_maul_bear: {
    build: buildMossbackMaulBear,
    vs: 0.023,
    span: [45, 56, 103],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 0.96,
      sway: 0.088,
      lateral: 0.032,
      counter: 0.078,
      tailLag: 0.44,
      crestLag: 0.22,
      breathHz: 0.36,
      breath: 0.013,
      curiosity: 0.12,
      idle: 'guard',
      windup: 0.52,
      strike: 0.22,
      recovery: 0.58,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_charge',
      'attack_stomp',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_twintail_gale_weasel: {
    build: buildTwintailGaleWeasel,
    vs: 0.02,
    span: [33, 52, 141],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 2.12,
      sway: 0.068,
      lateral: 0.022,
      counter: 0.118,
      tailLag: 0.84,
      crestLag: 0.34,
      breathHz: 0.62,
      breath: 0.008,
      curiosity: 0.24,
      idle: 'prowl',
      windup: 0.28,
      strike: 0.13,
      recovery: 0.38,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_pounce',
      'attack_charge',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_frostfang_tundra_wolf: {
    build: buildFrostfangTundraWolf,
    vs: 0.021,
    span: [35, 57, 124],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.88,
      sway: 0.054,
      lateral: 0.022,
      counter: 0.105,
      tailLag: 0.72,
      crestLag: 0.28,
      breathHz: 0.56,
      breath: 0.009,
      curiosity: 0.2,
      idle: 'prowl',
      windup: 0.34,
      strike: 0.15,
      recovery: 0.42,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_pounce',
      'attack_charge',
      'attack_breath',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_rimeplate_boulder_armadillo: {
    build: buildRimeplateBoulderArmadillo,
    vs: 0.022,
    span: [43, 42, 116],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 0.94,
      sway: 0.072,
      lateral: 0.032,
      counter: 0.06,
      tailLag: 0.56,
      crestLag: 0.2,
      breathHz: 0.34,
      breath: 0.01,
      curiosity: 0.1,
      idle: 'guard',
      windup: 0.52,
      strike: 0.21,
      recovery: 0.6,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_tail_sweep',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_chillcrest_white_ape: {
    build: buildChillcrestWhiteApe,
    vs: 0.023,
    span: [63, 86, 46],
    motionProfile: Object.freeze({
      archetype: 'biped',
      strideHz: 1.18,
      sway: 0.068,
      lateral: 0.024,
      counter: 0.11,
      tailLag: 0.45,
      crestLag: 0.31,
      breathHz: 0.46,
      breath: 0.011,
      curiosity: 0.15,
      idle: 'guard',
      windup: 0.48,
      strike: 0.19,
      recovery: 0.54,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_charge',
      'attack_pounce',
      'attack_stomp',
      'attack_breath',
      'hit_flinch',
      'stagger',
      'roar',
      'graze',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_snowpeak_hooktalon_vulture: {
    build: buildSnowpeakHooktalonVulture,
    vs: 0.022,
    span: [171, 73, 98],
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.52,
      sway: 0.04,
      lateral: 0.012,
      counter: 0.04,
      wingLag: 0.72,
      wingAsymmetry: 0.11,
      glideRatio: 0.74,
      tailLag: 0.66,
      crestLag: 0.34,
      breathHz: 0.32,
      breath: 0.006,
      curiosity: 0.18,
      idle: 'preen',
      windup: 0.48,
      strike: 0.2,
      recovery: 0.54,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_pounce',
      'attack_wing_gust',
      'attack_tail_sweep',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_sawclaw_reef_giantcrab: {
    build: buildSawclawReefGiantcrab,
    vs: 0.023,
    span: [103, 45, 82],
    motionProfile: Object.freeze({
      archetype: 'crustacean_arachnid',
      strideHz: 1.12,
      sway: 0.045,
      lateral: 0.048,
      counter: 0.052,
      tailLag: 0.4,
      crestLag: 0.24,
      breathHz: 0.34,
      breath: 0.007,
      curiosity: 0.14,
      idle: 'guard',
      windup: 0.48,
      strike: 0.2,
      recovery: 0.56,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_charge',
      'attack_stomp',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_voltfin_tiger_landshark: {
    build: buildVoltfinTigerLandshark,
    vs: 0.023,
    span: [47, 62, 135],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.44,
      sway: 0.12,
      lateral: 0.028,
      counter: 0.088,
      tailLag: 0.88,
      crestLag: 0.32,
      breathHz: 0.46,
      breath: 0.011,
      curiosity: 0.15,
      idle: 'prowl',
      windup: 0.4,
      strike: 0.17,
      recovery: 0.48,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'dive',
      'surface',
      'attack_bite',
      'attack_charge',
      'attack_tail_sweep',
      'attack_pounce',
      'attack_breath',
      'attack_breach_slam',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_saltcrust_waterjet_beast: {
    build: buildSaltcrustWaterjetBeast,
    vs: 0.022,
    span: [41, 43, 122],
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.06,
      sway: 0.095,
      lateral: 0.03,
      counter: 0.068,
      tailLag: 0.74,
      crestLag: 0.26,
      breathHz: 0.38,
      breath: 0.012,
      curiosity: 0.14,
      idle: 'forage',
      windup: 0.46,
      strike: 0.19,
      recovery: 0.54,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'dive',
      'surface',
      'attack_bite',
      'attack_charge',
      'attack_tail_sweep',
      'attack_breath',
      'attack_stomp',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_coral_thornback_turtle: {
    build: buildCoralThornbackTurtle,
    vs: 0.023,
    span: [49, 61, 107],
    motionProfile: Object.freeze({
      archetype: 'colossal_boss',
      strideHz: 0.62,
      sway: 0.035,
      lateral: 0.022,
      counter: 0.03,
      tailLag: 0.52,
      crestLag: 0.22,
      breathHz: 0.24,
      breath: 0.008,
      curiosity: 0.07,
      idle: 'guard',
      windup: 0.52,
      strike: 0.24,
      recovery: 0.66,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'swim',
      'dive',
      'surface',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_tail_sweep',
      'hit_flinch',
      'stagger',
      'roar',
      'graze',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_sanddive_sickle_scorpion: {
    build: buildSanddiveSickleScorpion,
    vs: 0.022,
    span: [81, 61, 96],
    motionProfile: Object.freeze({
      archetype: 'crustacean_arachnid',
      strideHz: 1.66,
      sway: 0.044,
      lateral: 0.04,
      counter: 0.056,
      tailLag: 0.72,
      crestLag: 0.28,
      breathHz: 0.42,
      breath: 0.006,
      curiosity: 0.16,
      idle: 'prowl',
      windup: 0.36,
      strike: 0.16,
      recovery: 0.44,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_pounce',
      'attack_charge',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  },
  c11_mhb_mon_redrock_ramhorn_drake: {
    build: buildRedrockRamhornDrake,
    vs: 0.025,
    span: [217, 97, 212],
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.04,
      sway: 0.056,
      lateral: 0.018,
      counter: 0.062,
      wingLag: 0.62,
      wingAsymmetry: 0.07,
      glideRatio: 0.36,
      tailLag: 0.68,
      crestLag: 0.28,
      breathHz: 0.34,
      breath: 0.009,
      curiosity: 0.09,
      idle: 'guard',
      windup: 0.52,
      strike: 0.21,
      recovery: 0.62,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_breath',
      'attack_stomp',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  },
});

export function upgradeMidTierBeastPart1Entry(entry) {
  const spec = PART1_MID_TIER_V3_SPECS[entry.id];
  if (spec) {
    if (spec.motionProfile) {
      const wrappedBuild = (id, ctx = {}) =>
        spec.build(id, {
          motionProfile: spec.motionProfile,
          availableActions: spec.availableActions,
          ...ctx,
        });
      const base = upgrade(entry, wrappedBuild, spec.vs, spec.span, {
        motionProfile: spec.motionProfile,
        availableActions: Object.freeze([
          ...new Set(['idle', 'walk', 'run', 'attack', 'special', ...(spec.availableActions || [])]),
        ]),
      });
      return base;
    }
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }
  return entry;
}

export const MID_TIER_BEAST_PART1_IDS = Object.freeze(Object.keys(PART1_MID_TIER_V3_SPECS));
