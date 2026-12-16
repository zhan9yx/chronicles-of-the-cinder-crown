/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 04 (Carbon-02):
 * Part 1/2 upgrade for `pack_c8_mh_subspecies_and_endgame_gear` (24 assets):
 * - 16 Endgame Subspecies Rare Monster Part Trophies (`small_props_culinary_relics`, 0.0065m-0.0075m pitch)
 * - 8 Articulated Endgame Subspecies & Elder-Class Monsters (`creatures_fauna_and_pets`, 0.024m-0.030m pitch)
 */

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
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile } from '../../../../core/creature_motion/AnatomyLoft.js';

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

/**
 * Sweeps a 6-connected organic volume along `[x, y, z, rx, ry, rz]` control points.
 */
function sweepTube(g, samples, mat, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.8));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        a[3] + (b[3] - a[3]) * t,
        a[4] + (b[4] - a[4]) * t,
        a[5] + (b[5] - a[5]) * t,
        mat,
        matKey
      );
    }
  }
}

/**
 * Stamps a 6-connected barycentric membrane / vane / feather blade between 3 3D points.
 */
function stampMembraneTri(g, p0, p1, p2, fillMat, edgeMat, radius = 0.85, matKey = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.7));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = steps === 0 ? 0 : j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      const col = isEdge ? edgeMat : fillMat;
      if (radius <= 0.6) {
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);
        g.set(ix, iy, iz, typeof col === 'function' ? col(ix, iy, iz) : col, matKey);
      } else {
        g.ellipsoid(px, py, pz, radius, radius, radius, col, matKey);
      }
    }
  }
}

/**
 * Stepped Hunter's Guild hardwood & stone trophy plinth grounded at `y = 0` with metal corner clasps and plaque.
 */
function stampGuildPlinth(g, cx, cz, rx, rz, woodMat, stoneMat, metalMat, velvetMat = null) {
  const x0 = Math.round(cx - rx);
  const x1 = Math.round(cx + rx);
  const z0 = Math.round(cz - rz);
  const z1 = Math.round(cz + rz);
  g.box(x0, 0, z0, x1, 2, z1, woodMat);
  g.box(x0 + 2, 3, z0 + 2, x1 - 2, 5, z1 - 2, stoneMat);
  if (velvetMat) {
    g.box(x0 + 4, 6, z0 + 4, x1 - 4, 6, z1 - 4, velvetMat);
  }
  for (const bx of [x0, x1 - 2]) {
    for (const bz of [z0, z1 - 2]) {
      g.box(bx, 0, bz, bx + 2, 4, bz + 2, metalMat, 'guild_metal');
    }
  }
  const pw = Math.max(8, Math.min(18, Math.round(rx * 0.9)));
  const px0 = Math.round(cx - pw * 0.5);
  g.box(px0, 1, z1, px0 + pw, 4, z1 + 1, metalMat, 'guild_metal');
  relief(g, px0, 1, z1 + 1, pw, 3, metalMat);
}

/**
 * Stamps a concentric severed anatomical marrow cross-section disc.
 */
function stampMarrowDisk(g, cx, cy, cz, r, axis, hideMat, boneMat, marrowMat) {
  const ri = Math.ceil(r);
  for (let u = -ri; u <= ri; u += 1) {
    for (let v = -ri; v <= ri; v += 1) {
      const d = Math.hypot(u, v);
      if (d > r) continue;
      const m = d < r * 0.36 ? marrowMat : d < r * 0.74 ? boneMat : hideMat;
      const ix = Math.round(axis === 'x' ? cx : cx + u);
      const iy = Math.round(axis === 'y' ? cy : axis === 'x' ? cy + u : cy + v);
      const iz = Math.round(axis === 'z' ? cz : cz + v);
      g.set(ix, iy, iz, typeof m === 'function' ? m(ix, iy, iz) : m);
    }
  }
}

// ============================================================================
// PART A: 16 Endgame Subspecies Rare Monster Part Trophies (0.0065m - 0.0075m)
// ============================================================================

// 1. c8_end_part_storm_azurewyvern (苍翼蓄电膜)
export function buildPartStormAzurewyvern(id, ctx = {}) {
  const g = grid(72, 74, 44, 0.0068);
  const darkOak = paint('timber', 0x3b281c);
  const thunderSlate = paint('ashlar', 0x1c2842);
  const brass = paint('metal', 0xdea944);
  const iron = paint('metal', 0x2c3340);
  const azureScale = paint('scale', 0x1b46a8);
  const wingMembrane = paint('silk', 0x0b73b8);
  const electricCyan = paint('glaze', 0x4be3ff);
  const goldSpar = paint('endgrain', 0xf0c246);
  const bone = paint('endgrain', 0xebe5d5);

  stampGuildPlinth(g, 36, 22, 24, 13, darkOak, thunderSlate, brass);
  // Iron mounting stanchion clamping severed wing-joint
  g.box(16, 6, 19, 24, 15, 25, iron, 'guild_metal');
  sweepTube(g, [[18, 12, 22, 4.8, 4.8, 4.2], [25, 28, 22, 3.8, 3.8, 3.4], [32, 54, 21, 2.8, 2.8, 2.6], [42, 69, 21, 1.4, 1.4, 1.4]], azureScale);
  stampMarrowDisk(g, 16, 12, 22, 4.4, 'x', azureScale, bone, electricCyan);

  // Three golden wing-finger phalanges fanning dual conductive capacitor membranes
  const wrist = [29, 46, 21];
  const f1 = [63, 62, 20];
  const f2 = [65, 39, 23];
  const f3 = [54, 16, 22];
  stampMembraneTri(g, wrist, f1, f2, wingMembrane, electricCyan, 0.9);
  stampMembraneTri(g, wrist, f2, f3, wingMembrane, electricCyan, 0.9);
  stampMembraneTri(g, [21, 16, 22], wrist, f3, azureScale, wingMembrane, 0.95);

  sweepTube(g, [[...wrist, 2.2, 2.2, 2.2], [...f1, 1.0, 1.0, 1.0]], goldSpar);
  sweepTube(g, [[...wrist, 2.0, 2.0, 2.0], [...f2, 1.0, 1.0, 1.0]], goldSpar);
  sweepTube(g, [[...wrist, 1.8, 1.8, 1.8], [...f3, 1.0, 1.0, 1.0]], goldSpar);
  // Hooked alula thumb-claw & branching silver-cyan lightning capacitor veins across membrane
  sweepTube(g, [[29, 48, 21, 1.8, 1.8, 1.8], [23, 58, 24, 0.9, 0.9, 0.9]], bone);
  strand(g, [[34, 45, 22], [46, 48, 22], [57, 45, 22]], electricCyan, 1.0);
  strand(g, [[46, 48, 22], [53, 55, 21]], electricCyan, 0.8);
  strand(g, [[35, 36, 22], [47, 30, 23], [56, 25, 22]], electricCyan, 0.9);

  return finish(id, g, ctx);
}

// 2. c8_end_part_rediron_moltencrab (赤铁巨蟹螯)
export function buildPartRedironMoltencrab(id, ctx = {}) {
  const g = grid(56, 58, 78, 0.0068);
  const basalt = paint('ashlar', 0x26262b);
  const charredWood = paint('timber', 0x38231a);
  const bronze = paint('metal', 0xc97b38);
  const darkIron = paint('metal', 0x2b2f38);
  const redironShell = paint('scale', 0x991f1c);
  const slagCrust = paint('ashlar', 0x4d1715);
  const magmaVein = paint('glaze', 0xf26419);
  const whiteHot = paint('glaze', 0xffdf70);
  const crabFlesh = paint('endgrain', 0xf2e5d5);

  stampGuildPlinth(g, 28, 39, 19, 30, charredWood, basalt, bronze);
  for (const z of [24, 48]) {
    g.box(22, 6, z, 34, 15, z + 4, darkIron, 'guild_metal');
  }

  // Massive lower fixed propodus crusher claw + severed muscle/shell cross-section at -Z
  sweepTube(
    g,
    [
      [28, 18, 13, 8.5, 8.0, 4.5],
      [28, 20, 28, 11.5, 9.5, 7.0],
      [28, 18, 46, 10.0, 7.5, 7.0],
      [28, 16, 63, 5.5, 4.5, 5.0],
      [28, 18, 71, 2.5, 2.5, 2.5],
    ],
    redironShell
  );
  stampMarrowDisk(g, 28, 18, 9, 7.8, 'z', slagCrust, whiteHot, crabFlesh);
  // Hammered dark-iron dorsal armor ridges & glowing magma fissures
  for (let z = 18; z <= 48; z += 7) {
    g.ellipsoid(28, 28, z, 6.5, 2.5, 2.6, slagCrust);
    strand(g, [[20, 23, z], [28, 27, z + 2], [36, 23, z]], magmaVein, 0.9);
  }

  // Arched upper movable dactylus pincer jaw gaping open (y -> 51) + interlocking white-hot molar teeth
  sweepTube(
    g,
    [
      [28, 28, 29, 7.0, 6.0, 5.5],
      [28, 43, 43, 5.8, 5.5, 5.5],
      [28, 47, 57, 4.2, 4.2, 4.5],
      [28, 34, 69, 2.2, 2.4, 2.4],
    ],
    slagCrust
  );
  sweepTube(g, [[28, 47, 41, 3.0, 2.5, 3.5], [28, 51, 53, 2.4, 2.2, 3.0]], redironShell);
  for (const [tz, ly, uy] of [[42, 24, 38], [49, 22, 41], [56, 20, 41], [63, 18, 36]]) {
    g.ellipsoid(28, ly, tz, 3.0, 2.4, 2.2, whiteHot);
    g.ellipsoid(28, uy, tz, 2.6, 2.4, 2.0, magmaVein);
  }

  return finish(id, g, ctx);
}

// 3. c8_end_part_frostbone_archmammoth (霜骸弯巨牙)
export function buildPartFrostboneArchmammoth(id, ctx = {}) {
  const g = grid(54, 80, 76, 0.007);
  const pineWood = paint('timber', 0x4a3425);
  const frostSlate = paint('ashlar', 0x324054);
  const darkIron = paint('metal', 0x262d38);
  const frostIvory = paint('endgrain', 0xeef3f8);
  const agedBone = paint('timber', 0xc8d3e0);
  const glacierIce = paint('glaze', 0x4dc9f6);
  const deepIce = paint('glaze', 0x1b76b5);
  const hempRope = paint('thatch', 0xa87d46);

  stampGuildPlinth(g, 27, 36, 18, 27, pineWood, frostSlate, darkIron);
  // Heavy iron anvil-cradle & hemp lashing holding tusk base
  g.box(19, 6, 15, 35, 20, 23, darkIron, 'guild_metal');
  g.box(18, 6, 40, 22, 25, 44, pineWood);
  g.box(32, 6, 40, 36, 25, 44, pineWood);
  g.box(18, 21, 40, 36, 24, 44, darkIron, 'guild_metal');

  // Sweeping double-curved helical mammoth arch-tusk with solid frost-jade marrow core at root (-Z)
  const tuskPts = [];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const x = 27 + Math.sin(t * Math.PI * 1.25) * 8.5 * t;
    const y = 18 + Math.pow(t, 1.55) * 57;
    const z = 13 + Math.sin(t * Math.PI * 0.62) * 54;
    const r = 7.4 * (1 - t * 0.78);
    tuskPts.push([x, y, z, r, r, r]);
  }
  sweepTube(g, tuskPts, frostIvory);
  stampMarrowDisk(g, 27, 18, 10, 7.0, 'z', agedBone, frostIvory, glacierIce);

  // Iron & rope reinforcement bands near root + jagged glacier-ice crystal spires encrusted along tusk curve
  for (const zBand of [18, 25]) {
    lathe(g, 27, zBand, [[13, 7.8], [23, 7.8]], zBand === 18 ? darkIron : hempRope, zBand === 18 ? 'guild_metal' : 1);
  }
  for (let k = 4; k <= 16; k += 3) {
    const [tx, ty, tz, tr] = tuskPts[k];
    strand(g, [[tx, ty, tz], [tx - 4, ty + 7, tz - 3]], k % 2 === 0 ? glacierIce : deepIce, Math.max(1.0, tr * 0.42));
  }

  return finish(id, g, ctx);
}

// 4. c8_end_part_venomfog_plumeserpent (飞蛇剧毒囊)
export function buildPartVenomfogPlumeserpent(id, ctx = {}) {
  const g = grid(62, 64, 52, 0.0065);
  const bogWood = paint('timber', 0x333d2e);
  const mossStone = paint('ashlar', 0x1e3b31);
  const brass = paint('metal', 0xd4a243);
  const emeraldScale = paint('scale', 0x129968);
  const violetSac = paint('glaze', 0x8f2bc9);
  const miasmaPink = paint('glaze', 0xe86bf5);
  const goldEyeSpot = paint('glaze', 0xf7d147);
  const silkCord = paint('silk', 0xa82834);

  stampGuildPlinth(g, 31, 26, 21, 16, bogWood, mossStone, brass);
  // Specimen brass pedestal ring cradling the twin-lobed miasma venom gland
  lathe(g, 31, 26, [[6, 11], [10, 13]], mossStone);

  // Twin distended emerald-and-violet glandular venom sacs + crimson ligature tying off top excretory duct
  g.ellipsoid(23, 21, 26, 9.2, 11.5, 8.5, emeraldScale);
  g.ellipsoid(38, 23, 26, 9.6, 12.5, 8.8, violetSac);
  sweepTube(g, [[24, 30, 26, 3.2, 3.2, 3.2], [31, 41, 26, 3.8, 3.8, 3.8], [38, 33, 26, 3.2, 3.2, 3.2]], miasmaPink);
  lathe(g, 31, 26, [[40, 4.4], [42, 4.4]], silkCord);
  lathe(g, 31, 26, [[43, 3.2], [46, 2.0]], miasmaPink);

  // Fan of 5 iridescent violet-emerald hood crown plumes radiating behind the venom sac (y -> 61)
  for (let k = -2; k <= 2; k += 1) {
    const ang = k * 0.36;
    const tipX = 31 + Math.sin(ang) * 24;
    const tipY = 59 - Math.abs(k) * 4;
    const vaneX = 31 + Math.sin(ang) * 18 + (k >= 0 ? 5 : -5);
    stampMembraneTri(g, [31, 16, 20], [vaneX, 38, 18], [tipX, tipY, 17], k % 2 === 0 ? violetSac : emeraldScale, miasmaPink, 0.85);
    strand(g, [[31, 14, 20], [tipX, tipY, 17]], emeraldScale, 1.1);
    g.ellipsoid(31 + Math.sin(ang) * 16, 44 - Math.abs(k) * 2, 18, 2.2, 2.6, 1.2, goldEyeSpot);
  }

  return finish(id, g, ctx);
}

// 5. c8_end_part_prismhorn_monocular (独目折光角)
export function buildPartPrismhornMonocular(id, ctx = {}) {
  const g = grid(58, 82, 56, 0.0068);
  const darkWalnut = paint('timber', 0x3b2620);
  const indigoSlate = paint('ashlar', 0x262454);
  const silver = paint('metal', 0xbac7d6);
  const browArmor = paint('scale', 0x362f8c);
  const prismCyan = paint('glaze', 0x22d3ee);
  const prismIce = paint('glaze', 0xcffafe);
  const prismViolet = paint('glaze', 0x9b3be6);
  const cyclopsGold = paint('glaze', 0xf7c936);

  stampGuildPlinth(g, 29, 28, 20, 19, darkWalnut, indigoSlate, silver);

  // Heavy indigo armored forehead skull-plate with remnant faceted golden monocular lens socket on front (+Z)
  g.ellipsoid(29, 13, 28, 13.5, 7.5, 12.5, browArmor);
  g.ellipsoid(29, 14, 39, 6.2, 5.6, 3.0, indigoSlate);
  g.ellipsoid(29, 14, 41, 4.4, 4.0, 2.2, cyclopsGold);
  g.box(28, 12, 43, 30, 16, 43, 0x111322);

  // Central hexagonal-stepped spiral refraction main horn rising to y = 79 + flanking violet prism tines
  for (let y = 17; y <= 78; y += 1) {
    const t = (y - 17) / 61;
    const twist = t * Math.PI * 2.2;
    const cx = 29 + Math.cos(twist) * 1.6 * (1 - t * 0.5);
    const cz = 27 + t * 8 + Math.sin(twist) * 1.6 * (1 - t * 0.5);
    const r = Math.max(1.0, 7.6 * (1 - t * 0.86));
    const col = t > 0.72 ? prismIce : y % 7 === 0 ? prismViolet : prismCyan;
    g.ellipsoid(cx, y, cz, r, 0.7, r * 0.88, col);
  }
  for (const s of [-1, 1]) {
    sweepTube(
      g,
      [
        [29 + s * 9, 16, 26, 4.2, 4.2, 4.2],
        [29 + s * 16, 33, 28, 2.8, 2.8, 2.8],
        [29 + s * 20, 50, 31, 1.1, 1.1, 1.1],
      ],
      prismViolet
    );
  }

  return finish(id, g, ctx);
}

// 6. c8_end_part_embermane_flamelion (炎狮燃火鬃)
export function buildPartEmbermaneFlamelion(id, ctx = {}) {
  const g = grid(66, 72, 56, 0.0068);
  const ashStone = paint('ashlar', 0x2b2628);
  const ironwood = paint('timber', 0x452218);
  const gold = paint('metal', 0xe3ad3d);
  const crimsonPelt = paint('fur', 0x8a1c18);
  const flameOrange = paint('fur', 0xe85d17);
  const emberGold = paint('glaze', 0xfcc92b);
  const lionFang = paint('endgrain', 0xf5efe0);

  stampGuildPlinth(g, 33, 28, 22, 18, ironwood, ashStone, gold);

  // Armored volcanic neck-ruff collar & twin curved ivory lion fangs mounted on front trophy shield
  g.ellipsoid(33, 13, 28, 13.5, 7.5, 11.5, crimsonPelt);
  for (const s of [-1, 1]) {
    sweepTube(g, [[33 + s * 7, 13, 37, 2.6, 2.6, 2.6], [33 + s * 9, 9, 43, 1.8, 1.8, 1.8], [33 + s * 7, 5, 45, 0.9, 0.9, 0.9]], lionFang);
  }

  // Nine roaring layered crimson-orange-gold flame-mane plumes radiating upward like a royal fire crown (y -> 69)
  const plumes = [
    [33, 68, 26, emberGold],
    [21, 61, 27, flameOrange],
    [45, 62, 27, flameOrange],
    [12, 48, 29, crimsonPelt],
    [54, 49, 29, crimsonPelt],
    [25, 56, 19, emberGold],
    [41, 55, 19, emberGold],
    [16, 36, 23, flameOrange],
    [50, 37, 23, flameOrange],
  ];
  for (const [tx, ty, tz, tipMat] of plumes) {
    const mx = (33 + tx) * 0.5 + (tx < 33 ? -3 : 3);
    const my = (15 + ty) * 0.52;
    const mz = (28 + tz) * 0.5 - 2;
    sweepTube(
      g,
      [
        [33 + (tx - 33) * 0.25, 15, 28, 4.6, 4.6, 4.2],
        [mx, my, mz, 3.2, 3.4, 3.0],
        [tx, ty, tz, 1.1, 1.4, 1.1],
      ],
      tipMat
    );
  }

  return finish(id, g, ctx);
}

// 7. c8_end_part_silvercrest_galehawk (银冠破风翎)
export function buildPartSilvercrestGalehawk(id, ctx = {}) {
  const g = grid(64, 80, 48, 0.0066);
  const slate = paint('ashlar', 0x2c3645);
  const walnut = paint('timber', 0x4d3321);
  const silver = paint('metal', 0xd6e0eb);
  const steelFeather = paint('feather', 0xb8c7d9);
  const galeEdge = paint('glaze', 0x5cd6ff);
  const raptorGold = paint('scale', 0xd99429);
  const blackTalon = paint('metal', 0x1e242e);

  stampGuildPlinth(g, 32, 24, 21, 14, walnut, slate, silver);

  // Scaled golden raptor talon gripping a steel perch bar on the trophy plinth!
  g.box(18, 10, 22, 46, 13, 25, walnut);
  g.box(29, 6, 22, 35, 11, 25, silver, 'guild_metal');
  for (const dx of [-5, 0, 5]) {
    sweepTube(g, [[32 + dx, 14, 23, 2.2, 2.2, 2.2], [32 + dx, 12, 29, 1.6, 1.6, 1.6], [32 + dx, 7, 30, 0.9, 0.9, 0.9]], raptorGold);
    g.ellipsoid(32 + dx, 6, 30, 1.0, 1.4, 1.4, blackTalon, 'guild_metal');
  }

  // Three razor-edged wind-cleaver primary pinions sweeping skyward to y = 77
  const feathers = [
    { bx: 32, tx: 35, ty: 77, tz: 21, vx: 48, mat: silver, edge: galeEdge },
    { bx: 28, tx: 16, ty: 65, tz: 19, vx: 8, mat: steelFeather, edge: silver },
    { bx: 36, tx: 50, ty: 61, tz: 25, vx: 57, mat: steelFeather, edge: galeEdge },
  ];
  for (const f of feathers) {
    sweepTube(g, [[f.bx, 13, 23, 2.2, 2.2, 2.2], [f.tx, f.ty, f.tz, 0.9, 0.9, 0.9]], silver);
    stampMembraneTri(g, [f.bx, 19, 23], [f.vx, (19 + f.ty) * 0.56, f.tz + 2], [f.tx, f.ty, f.tz], f.mat, f.edge, 0.85);
  }

  return finish(id, g, ctx);
}

// 8. c8_end_part_abyssjaw_lanternwhale (渊鲸诱光须)
export function buildPartAbyssjawLanternwhale(id, ctx = {}) {
  const g = grid(64, 76, 52, 0.0068);
  const abyssStone = paint('ashlar', 0x12192b);
  const bogOak = paint('timber', 0x2e2522);
  const bronze = paint('metal', 0xb88940);
  const whaleSkin = paint('scale', 0x1b2847);
  const baleenPlate = paint('thatch', 0x8f9bb3);
  const barbelBlue = paint('glaze', 0x0e87cc);
  const lureCyan = paint('glaze', 0x5cf2ff);
  const lureCore = paint('glaze', 0xe6ffff);

  stampGuildPlinth(g, 32, 26, 22, 16, bogOak, abyssStone, bronze);

  // Curved abyssal mandible bone & fringed baleen comb plate mounted on plinth
  sweepTube(g, [[16, 9, 24, 5.2, 4.8, 4.5], [32, 11, 26, 6.5, 5.8, 5.2], [48, 9, 24, 5.2, 4.8, 4.5]], whaleSkin);
  for (let x = 19; x <= 45; x += 3) {
    strand(g, [[x, 15, 22], [x, 27 + (x % 2) * 3, 18]], baleenPlate, 1.0);
  }

  // Three S-curving bioluminescent angler barbels suspending glowing photophore lantern orbs (y -> 73)
  const lures = [
    { x0: 22, xm: 12, xt: 20, yt: 58, zt: 31, r: 4.4 },
    { x0: 32, xm: 36, xt: 31, yt: 70, zt: 34, r: 5.5 },
    { x0: 42, xm: 52, xt: 44, yt: 54, zt: 30, r: 4.0 },
  ];
  for (const l of lures) {
    sweepTube(
      g,
      [
        [l.x0, 15, 27, 2.6, 2.6, 2.6],
        [l.xm, 36, 24, 2.0, 2.0, 2.0],
        [l.xt, l.yt + 3, l.zt - 3, 1.5, 1.5, 1.5],
        [l.xt, l.yt - 2, l.zt, 1.3, 1.3, 1.3],
      ],
      barbelBlue
    );
    g.ellipsoid(l.xt, l.yt - 4, l.zt, l.r, l.r * 1.15, l.r, lureCyan);
    g.ellipsoid(l.xt, l.yt - 4, l.zt + 1, l.r * 0.6, l.r * 0.65, l.r * 0.6, lureCore);
  }

  return finish(id, g, ctx);
}

// 9. c8_end_part_jadeplate_pangolord (翠甲叠鳞片)
export function buildPartJadeplatePangolord(id, ctx = {}) {
  const g = grid(64, 68, 52, 0.0068);
  const darkTeak = paint('timber', 0x3d2a1d);
  const karstStone = paint('ashlar', 0x1c382f);
  const gold = paint('metal', 0xdba948);
  const deepJade = paint('scale', 0x0c6e52);
  const emeraldJade = paint('glaze', 0x1cc48b);
  const paleJade = paint('glaze', 0xaef7dc);
  const tailHide = paint('timber', 0x45594e);

  stampGuildPlinth(g, 32, 26, 22, 16, darkTeak, karstStone, gold);

  // Armored tail-club core angled upward with 3 tiers of imbricated bevel-edged emerald jade plates (y -> 65)
  sweepTube(g, [[32, 10, 28, 9.0, 6.5, 7.5], [32, 28, 25, 7.5, 6.0, 6.5], [32, 46, 22, 5.2, 4.5, 4.8]], tailHide);

  const plates = [
    [20, 10, 31, 34, deepJade, emeraldJade],
    [44, 10, 31, 34, deepJade, emeraldJade],
    [23, 22, 29, 48, emeraldJade, paleJade],
    [41, 22, 29, 48, emeraldJade, paleJade],
    [32, 14, 34, 44, deepJade, emeraldJade],
    [32, 32, 28, 65, emeraldJade, paleJade],
  ];
  for (const [cx, y0, z0, yTip, fillM, rimM] of plates) {
    stampMembraneTri(g, [cx - 8, y0, z0], [cx + 8, y0, z0], [cx, yTip, z0 - 5], fillM, rimM, 1.3);
    strand(g, [[cx, y0 + 2, z0 + 1], [cx, yTip - 1, z0 - 4]], paleJade, 1.1);
  }

  return finish(id, g, ctx);
}

// 10. c8_end_part_thunderhoof_violetstag (紫鹿引雷角)
export function buildPartThunderhoofVioletstag(id, ctx = {}) {
  const g = grid(70, 78, 52, 0.0068);
  const ebonyWood = paint('timber', 0x2e2029);
  const slate = paint('ashlar', 0x281d45);
  const gold = paint('metal', 0xebba46);
  const skullBone = paint('endgrain', 0xe8e0d0);
  const royalViolet = paint('glaze', 0x7b2cbf);
  const amethyst = paint('glaze', 0xc77dff);
  const lightningGold = paint('glaze', 0xfff078);

  stampGuildPlinth(g, 35, 26, 22, 16, ebonyWood, slate, gold);

  // Carved stag skull frontal coronet & gold-filigree pedicle boss
  g.ellipsoid(35, 11, 26, 9.5, 5.5, 8.0, skullBone);
  for (const s of [-1, 1]) {
    lathe(g, 35 + s * 5, 26, [[14, 3.8], [17, 3.4]], gold, 'guild_metal');
    // Twin branching multi-tined violet crystal lightning-rod antlers (y -> 75)
    sweepTube(
      g,
      [
        [35 + s * 5, 17, 26, 3.2, 3.2, 3.2],
        [35 + s * 14, 33, 29, 2.6, 2.6, 2.6],
        [35 + s * 22, 53, 25, 2.0, 2.0, 2.0],
        [35 + s * 17, 74, 21, 1.0, 1.0, 1.0],
      ],
      royalViolet
    );
    // Brow tine, bez tine & royal crown tines with golden lightning-marrow tips
    sweepTube(g, [[35 + s * 11, 27, 28, 1.9, 1.9, 1.9], [35 + s * 13, 36, 38, 0.9, 0.9, 0.9]], amethyst);
    sweepTube(g, [[35 + s * 19, 45, 27, 1.7, 1.7, 1.7], [35 + s * 28, 60, 32, 0.9, 0.9, 0.9]], lightningGold);
    sweepTube(g, [[35 + s * 20, 58, 24, 1.5, 1.5, 1.5], [35 + s * 9, 71, 25, 0.9, 0.9, 0.9]], amethyst);
  }
  // Conducting golden arc bridging the inner crown tines
  strand(g, [[26, 71, 25], [35, 67, 26], [44, 71, 25]], lightningGold, 0.8);

  return finish(id, g, ctx);
}

// 11. c8_end_part_obsidian_magmaape (熔拳黑曜甲)
export function buildPartObsidianMagmaape(id, ctx = {}) {
  const g = grid(68, 62, 58, 0.0068);
  const basalt = paint('ashlar', 0x1c1c21);
  const charredOak = paint('timber', 0x362218);
  const bronze = paint('metal', 0xc97f36);
  const obsidian = paint('glaze', 0x16161d);
  const volcanicRock = paint('ashlar', 0x2e2930);
  const goldMagma = paint('glaze', 0xff991f);
  const magmaCore = paint('glaze', 0xffe869);
  const apeBone = paint('endgrain', 0xe6dcc8);

  stampGuildPlinth(g, 34, 29, 23, 19, charredOak, basalt, bronze);

  // Colossal clenched obsidian-and-gold-magma ape knuckle fist resting upright on basalt anvil plinth (y -> 59)
  g.ellipsoid(34, 22, 28, 16.5, 14.5, 13.5, volcanicRock);
  g.ellipsoid(34, 26, 30, 15.5, 12.5, 12.0, obsidian);
  stampMarrowDisk(g, 34, 14, 16, 8.0, 'z', volcanicRock, apeBone, goldMagma);

  // Four massive spiked obsidian knuckle horns jutting forward-upward + glowing golden-veined magma fissures
  for (let k = 0; k < 4; k += 1) {
    const kx = 20 + k * 9;
    g.ellipsoid(kx, 22, 39, 4.4, 6.5, 4.2, obsidian);
    sweepTube(
      g,
      [
        [kx, 31, 35, 3.4, 3.4, 3.4],
        [kx, 46 + (k === 1 || k === 2 ? 4 : 0), 41, 2.0, 2.0, 2.0],
        [kx, 55 + (k === 1 || k === 2 ? 3 : 0), 44, 0.9, 0.9, 0.9],
      ],
      k % 2 === 0 ? obsidian : goldMagma
    );
    strand(g, [[kx, 16, 41], [kx + 1, 28, 41], [34, 35, 33]], magmaCore, 1.0);
  }

  return finish(id, g, ctx);
}

// 12. c8_end_part_quicksand_goldmantis (金镰锯齿刃)
export function buildPartQuicksandGoldmantis(id, ctx = {}) {
  const g = grid(48, 72, 78, 0.0068);
  const desertWood = paint('timber', 0x5c381c);
  const sandstone = paint('ashlar', 0x8a6843);
  const bronze = paint('metal', 0xc98c36);
  const chitinUmber = paint('scale', 0x783912);
  const gildedChitin = paint('metal', 0xe8b430);
  const amberEdge = paint('glaze', 0xffdf6b);
  const ivoryBarb = paint('endgrain', 0xfff8dc);

  stampGuildPlinth(g, 24, 39, 15, 29, desertWood, sandstone, bronze);

  // Articulated mantis coxa/femur pillar rising from plinth (-Z) into sweeping gilded amber scythe blade (+Z)
  sweepTube(
    g,
    [
      [24, 8, 18, 5.2, 5.2, 5.2],
      [24, 28, 22, 4.4, 4.4, 4.4],
      [24, 52, 31, 3.8, 3.8, 3.8],
    ],
    chitinUmber
  );
  // Broad curved golden scythe blade arching forward and plunging down toward +Z (z -> 72, y -> 69)
  const arcA = [24, 53, 31];
  const arcB = [24, 68, 52];
  const arcC = [24, 21, 71];
  stampMembraneTri(g, arcA, arcB, [24, 44, 51], gildedChitin, amberEdge, 1.4, 'guild_metal');
  stampMembraneTri(g, [24, 44, 51], arcB, arcC, gildedChitin, amberEdge, 1.3, 'guild_metal');
  sweepTube(g, [[...arcA, 2.8, 2.8, 2.8], [...arcB, 2.2, 2.2, 2.2], [...arcC, 1.0, 1.0, 1.0]], gildedChitin, 'guild_metal');

  // Row of 7 hooked ivory raptor barbs along the inner cutting edge of the mantis scythe
  for (let b = 0; b < 7; b += 1) {
    const t = b / 6;
    const by = Math.round(t < 0.5 ? 53 * (1 - t * 2) + 45 * (t * 2) : 45 * (1 - (t - 0.5) * 2) + 24 * ((t - 0.5) * 2));
    const bz = Math.round(t < 0.5 ? 33 * (1 - t * 2) + 51 * (t * 2) : 51 * (1 - (t - 0.5) * 2) + 68 * ((t - 0.5) * 2));
    strand(g, [[24, by + 2, bz], [24, by - 5, bz - 4]], ivoryBarb, 1.0);
  }

  return finish(id, g, ctx);
}

// 13. c8_end_part_rimefeather_nightstrigid (夜枭无声羽)
export function buildPartRimefeatherNightstrigid(id, ctx = {}) {
  const g = grid(68, 74, 46, 0.0066);
  const darkPine = paint('timber', 0x332824);
  const nightSlate = paint('ashlar', 0x192336);
  const silver = paint('metal', 0xc8d4e3);
  const rimeWhite = paint('feather', 0xeef4fa);
  const nightPlume = paint('feather', 0x455873);
  const frostFringe = paint('glaze', 0x7be0ff);
  const owlGoldEye = paint('glaze', 0xffcc33);

  stampGuildPlinth(g, 34, 23, 23, 14, darkPine, nightSlate, silver);

  // Sculpted nocturnal owl facial-disc trophy mask at base with twin frost-ear tufts & silent primary plumes (y -> 71)
  lathe(g, 34, 24, [[5, 8.0], [11, 6.5]], silver, 'guild_metal');
  g.ellipsoid(34, 16, 25, 11.5, 9.5, 5.5, rimeWhite);
  for (const s of [-1, 1]) {
    g.ellipsoid(34 + s * 5, 18, 29, 3.6, 3.6, 1.8, nightPlume);
    g.ellipsoid(34 + s * 5, 18, 30, 2.2, 2.2, 1.2, owlGoldEye);
    sweepTube(g, [[34 + s * 8, 23, 25, 2.0, 2.0, 2.0], [34 + s * 15, 36, 24, 0.9, 0.9, 0.9]], frostFringe);
  }
  sweepTube(g, [[34, 16, 30, 1.8, 2.2, 1.8], [34, 12, 32, 0.8, 1.0, 0.8]], silver, 'guild_metal');

  // Five fanned acoustic hoarfrost wing plumes rising behind the owl facial disc
  for (let k = -2; k <= 2; k += 1) {
    const tx = 34 + k * 11;
    const ty = 70 - Math.abs(k) * 6;
    const vx = tx + (k >= 0 ? 5 : -5);
    stampMembraneTri(
      g,
      [34 + k * 2, 21, 21],
      [vx, (21 + ty) * 0.58, 20],
      [tx, ty, 19],
      Math.abs(k) % 2 === 0 ? rimeWhite : nightPlume,
      frostFringe,
      0.9
    );
    strand(g, [[34 + k * 2, 19, 21], [tx, ty, 19]], silver, 1.0);
  }

  return finish(id, g, ctx);
}

// 14. c8_end_part_starfall_prismdrake (星陨龙晶核)
export function buildPartStarfallPrismdrake(id, ctx = {}) {
  const g = grid(60, 76, 58, 0.0066);
  const astralStone = paint('ashlar', 0x171830);
  const meteorIron = paint('metal', 0x343854);
  const gold = paint('metal', 0xe6b84c);
  const starBlue = paint('glaze', 0x3b82f6);
  const prismCyan = paint('glaze', 0x72f2ff);
  const nebulaMagenta = paint('glaze', 0xe066ff);
  const dragonBone = paint('endgrain', 0xded9ce);

  stampGuildPlinth(g, 30, 29, 20, 19, astralStone, astralStone, gold);

  // Six dragon-rib & meteoric-iron claw prongs cradling the suspended starfall dragon gem cluster
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    sweepTube(
      g,
      [
        [30 + Math.cos(a) * 10, 6, 29 + Math.sin(a) * 10, 2.5, 2.5, 2.5],
        [30 + Math.cos(a) * 15, 22, 29 + Math.sin(a) * 15, 2.0, 2.0, 2.0],
        [30 + Math.cos(a) * 10, 36, 29 + Math.sin(a) * 10, 1.2, 1.2, 1.2],
      ],
      i % 2 === 0 ? dragonBone : meteorIron,
      i % 2 === 0 ? 1 : 'guild_metal'
    );
  }
  // Solid crystalline root pedestal linking plinth center directly into the floating-look mana core
  lathe(g, 30, 29, [[6, 7.5], [16, 5.5], [26, 9.5]], starBlue);

  // Faceted multi-spired Starfall Dragon Mana-Core cluster (central spire rising to y = 73 + 6 subsidiary crystal prisms)
  g.ellipsoid(30, 35, 29, 11.5, 12.5, 11.5, starBlue);
  sweepTube(g, [[30, 32, 29, 7.5, 7.5, 7.5], [30, 56, 29, 4.5, 4.5, 4.5], [30, 73, 29, 1.0, 1.0, 1.0]], prismCyan);
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3 + 0.4;
    sweepTube(
      g,
      [
        [30 + Math.cos(a) * 5, 29, 29 + Math.sin(a) * 5, 4.0, 4.0, 4.0],
        [30 + Math.cos(a) * 15, 51 + (i % 2) * 6, 29 + Math.sin(a) * 15, 1.0, 1.0, 1.0],
      ],
      i % 2 === 0 ? nebulaMagenta : prismCyan
    );
  }

  return finish(id, g, ctx);
}

// 15. c8_end_part_blackmire_polyboa (黑沼再生皮)
export function buildPartBlackmirePolyboa(id, ctx = {}) {
  const g = grid(70, 64, 50, 0.0068);
  const bogTimber = paint('timber', 0x473121);
  const mireSlate = paint('ashlar', 0x1f2421);
  const iron = paint('metal', 0x2d3330);
  const blackScale = paint('scale', 0x1e2422);
  const venomGreen = paint('scale', 0x1ea358);
  const regenGland = paint('glaze', 0x9d4edd);
  const boaFang = paint('endgrain', 0xf2ebd9);
  const rawhide = paint('thatch', 0xb58d54);

  stampGuildPlinth(g, 35, 25, 25, 15, bogTimber, mireSlate, iron);

  // Tannery A-frame timber stretcher posts & crossbar + rolled coil of glossy blackmire boa hide at base
  for (const s of [-1, 1]) {
    sweepTube(g, [[35 + s * 21, 6, 22, 2.4, 2.4, 2.4], [35 + s * 18, 59, 25, 2.0, 2.0, 2.0]], bogTimber);
    sweepTube(g, [[35 + s * 21, 6, 31, 1.8, 1.8, 1.8], [35 + s * 18, 42, 25, 1.5, 1.5, 1.5]], bogTimber);
  }
  sweepTube(g, [[14, 57, 25, 2.0, 2.0, 2.0], [56, 57, 25, 2.0, 2.0, 2.0]], bogTimber);

  // Stretched diamond-banded regenerating boa hide pelt laced to the frame with rawhide cords
  drape(
    g,
    28,
    38,
    (u, v) => [21 + u, 54 - v, 25 + Math.round(Math.sin(v * 0.25) * 1.5)],
    (x, y, z) => ((Math.abs(x - 35) + Math.abs(y - 35)) % 9 < 3 ? venomGreen(x, y, z) : blackScale(x, y, z))
  );
  for (const [px, py, tx, ty] of [[21, 54, 17, 57], [49, 54, 53, 57], [21, 18, 15, 14], [49, 18, 55, 14]]) {
    strand(g, [[px, py, 25], [tx, ty, 25]], rawhide, 0.8);
  }
  // Pulsing violet regeneration sac & twin curved hollow venom fangs mounted at front base
  g.ellipsoid(35, 35, 27, 5.2, 7.5, 3.0, regenGland);
  sweepTube(g, [[20, 10, 31, 3.8, 3.8, 3.8], [50, 10, 31, 3.8, 3.8, 3.8]], blackScale);
  for (const s of [-1, 1]) {
    sweepTube(g, [[35 + s * 8, 13, 33, 2.0, 2.0, 2.0], [35 + s * 6, 22, 37, 0.8, 0.8, 0.8]], boaFang);
  }

  return finish(id, g, ctx);
}

// 16. c8_end_part_galewing_dunefish (沙鳐浮空鳍)
export function buildPartGalewingDunefish(id, ctx = {}) {
  const g = grid(76, 64, 46, 0.0066);
  const acaciaWood = paint('timber', 0x694221);
  const duneStone = paint('ashlar', 0x9c7a4c);
  const brass = paint('metal', 0xe3b144);
  const sandGoldScale = paint('scale', 0xdba028);
  const windTurquoise = paint('glaze', 0x2dd4bf);
  const aeroSac = paint('glaze', 0xa7f3d0);
  const sawBone = paint('endgrain', 0xf5ebd6);

  stampGuildPlinth(g, 38, 23, 26, 14, acaciaWood, duneStone, brass);

  // Streamlined sand-gold pectoral wing-fin sweeping diagonally to y = 61 + serrated rostral saw-bone on front rack!
  const root = [16, 10, 22];
  const apex = [64, 60, 21];
  const trail = [58, 15, 25];
  stampMembraneTri(g, root, apex, trail, sandGoldScale, windTurquoise, 1.0);
  sweepTube(g, [[...root, 4.2, 4.2, 3.8], [38, 34, 21, 2.8, 2.8, 2.6], [...apex, 1.0, 1.0, 1.0]], sandGoldScale);
  for (let r = 0; r < 4; r += 1) {
    const t = 0.22 + r * 0.18;
    const rx0 = root[0] + (apex[0] - root[0]) * t;
    const ry0 = root[1] + (apex[1] - root[1]) * t;
    strand(g, [[rx0, ry0, 22], [rx0 + 14 * (1 - t * 0.4), ry0 - 11, 24]], windTurquoise, 1.0);
    g.ellipsoid(rx0 + 5, ry0 - 4, 23, 2.4, 1.6, 1.6, aeroSac);
  }

  // Serrated dunefish rostral saw-bone resting across twin brass brackets on front of plinth
  for (const x of [24, 52]) {
    g.box(x, 6, 29, x + 3, 12, 32, brass, 'guild_metal');
  }
  sweepTube(g, [[17, 12, 31, 2.8, 2.2, 2.2], [60, 12, 31, 1.4, 1.2, 1.2]], sawBone);
  for (let sx = 21; sx <= 57; sx += 5) {
    strand(g, [[sx, 12, 32], [sx + 1, 12, 36]], sawBone, 0.8);
  }

  return finish(id, g, ctx);
}

// ============================================================================
// Group B — 8 Articulated Endgame Subspecies & Elder-Class Monsters (V3 Rigs)
// ============================================================================

function makeEndgameSolve(vs, extraFn = null) {
  return (n, t, clip) => {
    const key = n.name;
    const r = n.rotation;
    const p = n.position;

    // Supplemental motion on custom anatomical appendages across standard V3 clips
    if (key.startsWith('trunk')) {
      const idx = key.endsWith('1') ? 1 : 0;
      r.x += (clip === 'attack' ? -0.45 * Math.sin(4 * t) : 0.14 * Math.sin(2.2 * t - idx * 0.7)) + (clip === 'graze' ? 0.32 : 0);
      r.y += 0.1 * Math.cos(1.7 * t - idx * 0.6);
    } else if (key.startsWith('tusk') || key.startsWith('horn')) {
      if (clip === 'attack') r.x -= 0.18 * Math.sin(5 * t);
    } else if (key.startsWith('lure')) {
      const tip = key.endsWith('bulb');
      r.x += (tip ? 0.28 : 0.16) * Math.sin(3 * t - (tip ? 0.8 : 0)) + (clip === 'attack' ? 0.35 : 0);
      r.y += 0.18 * Math.cos(2.4 * t);
    } else if (key.startsWith('mane') || key.startsWith('fin')) {
      r.x += 0.08 * Math.sin(3.5 * t) + (clip === 'attack' ? 0.22 : 0);
    } else if (key.startsWith('foot')) {
      if (clip === 'walk' || clip === 'run') {
        r.x += 0.22 * Math.sin(t * (clip === 'run' ? 9 : 5) + n.phase);
      } else if (clip === 'fly') {
        r.x += 0.35;
      }
    }

    // Canonical C8 Endgame combat & ecology states
    if (clip === 'subspecies_enrage') {
      const pulse = Math.sin(6 * t);
      if (key === 'pelvis' || key === 'torso') {
        p.y += vs * (2.5 + 1.8 * Math.abs(pulse));
        r.x -= 0.18 + 0.06 * pulse;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x -= 0.22 - 0.08 * pulse;
        r.y += 0.12 * Math.sin(4 * t);
      } else if (key === 'jaw') {
        r.x += 0.58 + 0.14 * Math.abs(pulse);
      } else if (key.startsWith('wing') || key.startsWith('arm')) {
        r.z += n.side * (0.42 + 0.18 * pulse);
      } else if (key.startsWith('tail')) {
        r.y += 0.32 * Math.sin(5 * t);
      }
    } else if (clip === 'endgame_signature_attack') {
      const strike = Math.sin(4.5 * t);
      if (key === 'pelvis' || key === 'torso') {
        p.z += vs * 3.2 * strike;
        r.x += 0.24 * strike;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x += 0.34 * strike;
      } else if (key === 'jaw') {
        r.x += 0.64 * Math.max(0, strike);
      } else if (key.startsWith('wing') || key.startsWith('arm')) {
        r.x -= 0.48 * strike;
        r.z += n.side * 0.36 * strike;
      } else if (key.startsWith('tail')) {
        r.x += 0.28 * strike;
      }
    } else if (clip === 'part_break_stagger') {
      const flinch = Math.sin(5 * t) * Math.exp(-0.4 * (t % 2));
      if (key === 'pelvis' || key === 'torso') {
        p.z -= vs * 2.5 * Math.abs(flinch);
        r.z += 0.18 * flinch;
        r.x -= 0.14;
      } else if (key.startsWith('neck') || key === 'head') {
        r.z -= 0.25 * flinch;
        r.y += 0.22 * flinch;
      } else if (key === 'jaw') {
        r.x += 0.35;
      }
    } else if (clip === 'defeat') {
      if (key === 'pelvis' || key === 'torso') {
        p.y -= vs * 5.0;
        r.z += 0.28;
        r.x += 0.12;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x += 0.35;
      } else if (key.startsWith('leg') || key.startsWith('arm')) {
        r.z += n.side * 0.32;
      } else if (key.startsWith('wing')) {
        r.z -= n.side * 0.25;
      }
    }

    extraFn?.(n, t, clip, vs);
  };
}

function sealEndgameBone(g, ax, ay, az) {
  const x0 = Math.max(0, Math.min(g.dimX - 2, Math.round(ax)));
  const y0 = Math.max(0, Math.min(g.dimY - 2, Math.round(ay)));
  const z0 = Math.max(0, Math.min(g.dimZ - 2, Math.round(az)));
  let fallback = 0;
  for (let r = 0; r <= 4 && !fallback; r += 1) {
    for (let dy = -r; dy <= r && !fallback; dy += 1) {
      for (let dz = -r; dz <= r && !fallback; dz += 1) {
        for (let dx = -r; dx <= r && !fallback; dx += 1) {
          const v = g.get(x0 + dx, y0 + dy, z0 + dz);
          if (v) fallback = v & 0xffffff;
        }
      }
    }
  }
  if (fallback) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          if (!g.get(x0 + dx, y0 + dy, z0 + dz)) {
            g.set(x0 + dx, y0 + dy, z0 + dz, fallback, 1);
          }
        }
      }
    }
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });
}

function buildFourFoldEndgameWing(wBone, s, side, cfg) {
  const foldNames = ['shoulder', 'inner', 'wrist', 'tip'];
  const {
    parentRoot = 'torso',
    cuts,
    ridge,
    lead,
    chordAt,
    camber = 4,
    minY,
    maxY,
    minZ,
    maxZ,
    sparMat,
    cuffMat,
    clawMat = null,
    shadeFn,
    extraFn = null,
  } = cfg;

  for (let i = 0; i < 4; i += 1) {
    const uStart = cuts[i];
    const uEnd = cuts[i + 1];
    const boneName = 'wing_' + side + '_' + foldNames[i];
    const parentName = i === 0 ? parentRoot : 'wing_' + side + '_' + foldNames[i - 1];
    const pivot = [s * uStart, ridge(uStart), lead(uStart)];
    const xLo = s < 0 ? -uEnd - 3 : uStart - 3;
    const xHi = s < 0 ? -uStart + 3 : uEnd + 3;

    wBone(boneName, parentName, pivot, [xLo, xHi, minY, maxY, minZ, maxZ], (wg) => {
      wg.ellipsoid(pivot[0], pivot[1], pivot[2] - 1, 2.8, 2.5, 2.8, cuffMat || sparMat);
      for (let u = uStart - 1; u <= uEnd; u += 1) {
        const along = (u - uStart) / Math.max(1, uEnd - uStart);
        const top = ridge(u);
        const front = lead(u);
        const chord = chordAt(u, i, along);
        let prevY = top;
        for (let dz = 0; dz <= chord; dz += 1) {
          const frac = dz / Math.max(1, chord);
          const drop = Math.round(camber * (frac * 0.65 + 0.35 * Math.sin(Math.PI * frac)));
          const curY = top - drop;
          const yLo = Math.min(prevY, curY) - 1;
          const yHi = dz <= 1 ? Math.max(prevY, curY) + 1 : Math.max(prevY, curY);
          for (let yy = yLo; yy <= yHi; yy += 1) {
            const col = shadeFn(s * u, yy, front - dz, i, dz, chord, u);
            if (col != null) wg.set(s * u, yy, front - dz, col);
          }
          prevY = curY;
        }
      }
      wg.limb(
        [
          [s * uStart, ridge(uStart), lead(uStart), i === 0 ? 2.6 : 2.1, i === 0 ? 2.4 : 1.9, i === 0 ? 2.6 : 2.1],
          [s * uEnd, ridge(uEnd), lead(uEnd), i === 3 ? 1.1 : 1.8, i === 3 ? 1.1 : 1.7, i === 3 ? 1.2 : 1.8],
        ],
        sparMat
      );
      if (clawMat && i === 2) {
        wg.limb(
          [
            [s * uStart, ridge(uStart) + 1, lead(uStart), 1.9, 1.9, 1.9],
            [s * (uStart + 3), ridge(uStart) + 6, lead(uStart) + 5, 1.0, 1.0, 1.0],
          ],
          clawMat
        );
      }
      if (extraFn) extraFn(wg, i, uStart, uEnd);
    });
  }
}

const W06_PART1_ENDGAME_MOTION = Object.freeze({
  c8_end_storm_azurewyvern: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.32,
      sway: 0.052,
      lateral: 0.016,
      counter: 0.064,
      wingLag: 0.64,
      wingAsymmetry: 0.07,
      glideRatio: 0.48,
      tailLag: 0.72,
      crestLag: 0.26,
      curiosity: 0.22,
      breathHz: 0.48,
      breath: 0.007,
      idle: 'guard',
      windup: 0.46,
      strike: 0.2,
      recovery: 0.54,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land', 'roar',
      'attack_bite', 'attack_tail_sweep', 'attack_wing_gust', 'attack_breath', 'attack_pounce',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_venomfog_plumeserpent: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 1.44,
      sway: 0.14,
      lateral: 0.028,
      counter: 0.05,
      wingLag: 0.54,
      wingAsymmetry: 0.08,
      glideRatio: 0.42,
      tailLag: 0.78,
      crestLag: 0.3,
      curiosity: 0.32,
      breathHz: 0.52,
      breath: 0.006,
      idle: 'coil',
      windup: 0.38,
      strike: 0.17,
      recovery: 0.46,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'swim', 'takeoff', 'fly_flap', 'fly_glide', 'land', 'backstep', 'roar',
      'attack_bite', 'attack_breath', 'attack_tail_sweep', 'attack_wing_gust',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_silvercrest_galehawk: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.16,
      sway: 0.048,
      lateral: 0.014,
      counter: 0.052,
      wingLag: 0.52,
      wingAsymmetry: 0.06,
      glideRatio: 0.66,
      tailLag: 0.5,
      crestLag: 0.22,
      curiosity: 0.34,
      breathHz: 0.64,
      breath: 0.005,
      idle: 'guard',
      windup: 0.3,
      strike: 0.14,
      recovery: 0.36,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land', 'backstep', 'roar',
      'attack_bite', 'attack_pounce', 'attack_wing_gust',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_abyssjaw_lanternwhale: {
    motionProfile: Object.freeze({
      archetype: 'aquatic',
      strideHz: 0.48,
      sway: 0.056,
      lateral: 0.018,
      counter: 0.04,
      wingLag: 0.62,
      wingAsymmetry: 0.05,
      glideRatio: 0.72,
      tailLag: 0.78,
      crestLag: 0.32,
      curiosity: 0.12,
      breathHz: 0.28,
      breath: 0.008,
      idle: 'prowl',
      windup: 0.78,
      strike: 0.34,
      recovery: 0.88,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'swim', 'dive', 'surface', 'bank', 'roar',
      'attack_breach_slam', 'attack_tail_sweep', 'attack_charge', 'attack_bite',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
});


const W13_PART1_ENDGAME_MOTION = Object.freeze({
  c8_end_rediron_moltencrab: {
    motionProfile: Object.freeze({
      archetype: 'crustacean_arachnid',
      strideHz: 1.48,
      sway: 0.055,
      lateral: 0.024,
      counter: 0.042,
      wingLag: 0,
      wingAsymmetry: 0,
      glideRatio: 0,
      tailLag: 0.28,
      crestLag: 0.22,
      curiosity: 0.16,
      breathHz: 0.44,
      breath: 0.006,
      idle: 'guard',
      windup: 0.54,
      strike: 0.24,
      recovery: 0.62,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'roar',
      'attack_claw_l', 'attack_claw_r', 'attack_charge', 'attack_stomp', 'attack_breath',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_frostbone_archmammoth: {
    motionProfile: Object.freeze({
      archetype: 'colossal_boss',
      strideHz: 0.72,
      sway: 0.036,
      lateral: 0.012,
      counter: 0.048,
      wingLag: 0,
      wingAsymmetry: 0,
      glideRatio: 0,
      tailLag: 0.56,
      crestLag: 0.18,
      curiosity: 0.14,
      breathHz: 0.32,
      breath: 0.008,
      idle: 'guard',
      windup: 0.76,
      strike: 0.34,
      recovery: 0.84,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'roar',
      'attack_charge', 'attack_stomp', 'attack_tail_sweep', 'attack_breath',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_prismhorn_monocular: {
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.42,
      sway: 0.044,
      lateral: 0.015,
      counter: 0.056,
      wingLag: 0,
      wingAsymmetry: 0,
      glideRatio: 0,
      tailLag: 0.62,
      crestLag: 0.24,
      curiosity: 0.22,
      breathHz: 0.46,
      breath: 0.006,
      idle: 'guard',
      windup: 0.52,
      strike: 0.22,
      recovery: 0.56,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'roar',
      'attack_charge', 'attack_bite', 'attack_stomp', 'attack_tail_sweep', 'attack_breath',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_embermane_flamelion: {
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.76,
      sway: 0.058,
      lateral: 0.018,
      counter: 0.072,
      wingLag: 0,
      wingAsymmetry: 0,
      glideRatio: 0,
      tailLag: 0.68,
      crestLag: 0.28,
      curiosity: 0.26,
      breathHz: 0.54,
      breath: 0.007,
      idle: 'prowl',
      windup: 0.36,
      strike: 0.16,
      recovery: 0.44,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'roar',
      'attack_bite', 'attack_pounce', 'attack_claw_l', 'attack_claw_r', 'attack_tail_sweep', 'attack_breath',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
});

function createWorldRig(id, vs, archetype, ctx, extraSolve = null, rigOptions = {}) {
  const { sealJoints = false, ...restOpts } = rigOptions;
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    ...restOpts,
    solve: makeEndgameSolve(vs, extraSolve),
  });
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, pivot, wBox, sculptFn) {
    const [wx0, wx1, wy0, wy1, wz0, wz1] = wBox;
    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [pivot[0] - wx0, pivot[1] - wy0, pivot[2] - wz0];
    bone(name, parent, pivot, dims, anchor, (g) => {
      const wrapCol = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
        raw: g,
        set(x, y, z, c, m = 1) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const iz = Math.round(z);
          g.set(ix - wx0, iy - wy0, iz - wz0, typeof c === 'function' ? c(ix, iy, iz) : c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = 1) {
          g.box(
            Math.round(x0) - wx0,
            Math.round(y0) - wy0,
            Math.round(z0) - wz0,
            Math.round(x1) - wx0,
            Math.round(y1) - wy0,
            Math.round(z1) - wz0,
            wrapCol(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = 1) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrapCol(c), m);
        },
        tube(samples, c, m = 1) {
          sweepTube(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrapCol(c),
            m
          );
        },
        line(pts, c, r = 0, m = 1) {
          strand(
            g,
            pts.map((p) => [p[0] - wx0, p[1] - wy0, p[2] - wz0]),
            wrapCol(c),
            r,
            m
          );
        },
        tri(p0, p1, p2, fillC, edgeC, radius = 0.9, m = 1) {
          stampMembraneTri(
            g,
            [p0[0] - wx0, p0[1] - wy0, p0[2] - wz0],
            [p1[0] - wx0, p1[1] - wy0, p1[2] - wz0],
            [p2[0] - wx0, p2[1] - wy0, p2[2] - wz0],
            wrapCol(fillC),
            wrapCol(edgeC),
            radius,
            m
          );
        },
      };
      wg.limb = (samples, c, m = 1) => {
        for (let i = 0; i < samples.length - 1; i += 1) {
          const a = samples[i];
          const b = samples[i + 1];
          const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const steps = Math.max(2, Math.ceil(dist * 1.8));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            g.ellipsoid(
              a[0] - wx0 + (b[0] - a[0]) * t,
              a[1] - wy0 + (b[1] - a[1]) * t,
              a[2] - wz0 + (b[2] - a[2]) * t,
              a[3] + (b[3] - a[3]) * t,
              a[4] + (b[4] - a[4]) * t,
              a[5] + (b[5] - a[5]) * t,
              wrapCol(c),
              m
            );
          }
        }
      };
      sculptFn(wg);
      if (sealJoints) {
        sealEndgameBone(g, anchor[0], anchor[1], anchor[2]);
      }
    });
  }

  return { wBone, complete };
}

// 17. c8_end_storm_azurewyvern (雷暴苍翼龙) - Bipedal thunder wyvern (avian, vs=0.028m, 4-fold wings, <=132k LOD0, D)
export function buildStormAzurewyvern(id, ctx = {}) {
  const spec = W06_PART1_ENDGAME_MOTION.c8_end_storm_azurewyvern;
  const { wBone, complete } = createWorldRig(id, 0.028, 'avian', ctx, null, {
    lodStep: 3,
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const azureScale = paint('scale', 0x1e4e8c);
  const deepCobalt = paint('scale', 0x10284a);
  const paleBelly = paint('scale', 0xa8c7e6);
  const stormCyan = paint('glaze', 0x45f0ff);
  const thunderGold = paint('metal', 0xf0c246);
  const wyvernHorn = paint('endgrain', 0xf2ebd9);
  const palateCol = 0xc84b68;
  const throatWallCol = 0x5e1928;
  const tongueCol = 0xe06d85;

  const bodyShade = (x, y, z) => (y < 36 ? paleBelly(x, y, z) : y > 54 ? deepCobalt(x, y, z) : azureScale(x, y, z));

  wBone('pelvis', 'root', [0, 38, -8], [-18, 18, 22, 58, -26, 10], (wg) => {
    wg.ellipsoid(0, 38, -8, 11.8, 10.4, 14.2, bodyShade);
    for (const z of [-18, -10, -2]) {
      wg.limb([[0, 47, z, 2.0, 2.0, 2.2], [0, 55, z - 4, 0.9, 0.9, 1.0]], thunderGold);
    }
  });

  wBone('torso', 'pelvis', [0, 42, 4], [-22, 22, 26, 68, -6, 36], (wg) => {
    wg.limb(
      [
        [0, 42, 1, 11.4, 10.0, 7.6],
        [0, 47, 14, 14.0, 12.6, 11.2],
        [0, 51, 26, 11.8, 10.8, 8.8],
      ],
      (x, y, z) => (y < 41 && Math.abs(x) < 7 ? stormCyan(x, y, z) : bodyShade(x, y, z))
    );
    wg.limb([[0, 37, 10, 4.0, 3.2, 4.2], [0, 42, 26, 3.6, 3.2, 3.6]], stormCyan);
    for (const z of [7, 16, 24]) {
      wg.limb([[0, 57, z, 2.2, 2.2, 2.2], [0, 66, z - 4, 0.9, 0.9, 0.9]], thunderGold);
    }
  });

  wBone('neck_0', 'torso', [0, 52, 28], [-13, 13, 42, 72, 20, 46], (wg) => {
    wg.ellipsoid(0, 52, 28, 8.2, 8.0, 5.5, azureScale);
    wg.limb([[0, 52, 28, 8.0, 8.0, 6.0], [0, 61, 40, 6.6, 6.6, 5.6]], bodyShade);
    wg.limb([[0, 60, 34, 1.7, 1.7, 1.7], [0, 67, 30, 0.9, 0.9, 0.9]], thunderGold);
  });

  wBone('neck_1', 'neck_0', [0, 61, 40], [-12, 12, 52, 80, 33, 57], (wg) => {
    wg.ellipsoid(0, 61, 40, 6.6, 6.4, 5.0, azureScale);
    wg.limb([[0, 61, 40, 6.5, 6.5, 5.2], [0, 69, 51, 5.6, 5.6, 5.2]], bodyShade);
    wg.limb([[0, 68, 45, 1.5, 1.5, 1.5], [0, 75, 41, 0.9, 0.9, 0.9]], thunderGold);
  });

  // Roaring azure-wyvern skull with maxillary fangs, coral palate & closed pharyngeal throat back-wall
  wBone('head', 'neck_1', [0, 69, 51], [-22, 22, 58, 93, 32, 83], (wg) => {
    wg.ellipsoid(0, 70, 56, 8.2, 7.2, 9.6, azureScale);
    wg.limb([[0, 69, 60, 6.2, 5.0, 5.6], [0, 68, 72, 3.8, 3.5, 4.8], [0, 67, 79, 2.0, 2.2, 2.4]], deepCobalt);
    wg.limb([[0, 72, 73, 1.5, 1.5, 1.5], [0, 78, 77, 0.9, 0.9, 0.9]], thunderGold);
    // Upper coral palate, glowing lightning breath groove & closed pharyngeal throat back-wall
    wg.box(-3, 66, 60, 3, 67, 74, palateCol);
    wg.box(-1, 66, 61, 1, 66, 70, stormCyan);
    wg.box(-5, 63, 56, 5, 69, 59, throatWallCol);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.2, 71, 60, 2.1, 2.3, 2.6, stormCyan);
      wg.set(s * 7, 71, 61, deepCobalt);
      wg.limb(
        [
          [s * 5, 74, 54, 2.8, 2.8, 2.8],
          [s * 11, 82, 44, 2.0, 2.0, 2.0],
          [s * 16, 89, 35, 1.0, 1.0, 1.0],
        ],
        thunderGold
      );
      wg.limb([[s * 7, 68, 53, 2.0, 2.0, 2.0], [s * 15, 73, 42, 0.9, 0.9, 0.9]], stormCyan);
      for (const fz of [64, 69, 74]) {
        wg.line([[s * 3, 66, fz], [s * 3, 63, fz]], wyvernHorn, 0.8);
      }
    }
  });

  // Articulated lower wyvern jaw with overlapping pharyngeal hinge cuff, mandibular fangs & arched tongue
  wBone('jaw', 'head', [0, 64, 56], [-10, 10, 56, 70, 50, 78], (wg) => {
    wg.ellipsoid(0, 65, 56, 4.6, 3.2, 3.4, throatWallCol);
    wg.limb([[0, 63, 57, 5.0, 2.8, 4.2], [0, 61, 72, 2.8, 2.0, 3.8]], paleBelly);
    wg.limb([[0, 64, 60, 2.4, 1.5, 3.0], [0, 63, 70, 1.4, 1.2, 2.6]], tongueCol);
    for (const s of [-1, 1]) {
      for (const fz of [63, 68, 72]) {
        wg.line([[s * 2.5, 62, fz], [s * 2.5, 65, fz + 1]], wyvernHorn, 0.75);
      }
    }
  });

  const wyvernWingCfg = {
    cuts: [12, 31, 51, 69, 86],
    ridge: (u) => 54 + Math.round(16 * Math.sin(((u - 12) / 74) * Math.PI * 0.82)),
    lead: (u) => 19 + Math.round(5 * Math.sin(((u - 12) / 74) * Math.PI) - ((u - 12) / 74) * 14),
    chordAt: (u, foldIdx, along) =>
      Math.max(7, Math.round((34 - ((u - 12) / 74) * 21) * (1 - 0.08 * Math.sin(Math.PI * along)))),
    camber: 5,
    minY: 38,
    maxY: 79,
    minZ: -32,
    maxZ: 30,
    sparMat: azureScale,
    cuffMat: azureScale,
    clawMat: thunderGold,
    shadeFn(_wx, _wy, _wz, foldIdx, dz, chord) {
      if (dz <= 1) return 0xf0c246;
      if (dz >= chord - 2) return 0x45f0ff;
      if (dz < chord * 0.38) return foldIdx >= 2 ? 0x163a6b : 0x1e4e8c;
      return foldIdx >= 2 ? 0x10284a : 0x163a6b;
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    buildFourFoldEndgameWing(wBone, s, side, wyvernWingCfg);

    wBone('leg_B' + side + '_upper', 'pelvis', [s * 10, 34, -8], [...xBox(3, 21), 15, 42, -18, 10], (wg) => {
      wg.ellipsoid(s * 10, 34, -8, 6.2, 6.2, 6.0, azureScale);
      wg.limb([[s * 10, 34, -8, 5.8, 6.0, 5.8], [s * 13, 20, 2, 4.2, 4.2, 4.2]], azureScale);
    });

    wBone('leg_B' + side + '_lower', 'leg_B' + side + '_upper', [s * 13, 20, 2], [...xBox(6, 21), 2, 26, -13, 9], (wg) => {
      wg.ellipsoid(s * 13, 20, 2, 4.3, 4.3, 4.3, deepCobalt);
      wg.limb(
        [
          [s * 13, 20, 2, 4.0, 4.0, 4.0],
          [s * 13, 11, -7, 3.1, 3.1, 3.1],
          [s * 13, 4, -2, 2.9, 2.9, 2.9],
        ],
        deepCobalt
      );
    });

    wBone('foot_B' + side, 'leg_B' + side + '_lower', [s * 13, 4, -2], [...xBox(5, 22), 0, 9, -13, 13], (wg) => {
      const fx = s * 13;
      wg.ellipsoid(fx, 3, -1, 4.0, 2.6, 4.2, deepCobalt);
      wg.box(fx - 3, 0, -4, fx + 3, 1, 5, deepCobalt);
      for (const dx of [-3, 0, 3]) {
        wg.limb([[fx + dx, 2.2, 2, 1.5, 1.4, 1.5], [fx + Math.round(dx * 1.2), 0.8, 10, 0.9, 0.8, 0.9]], wyvernHorn);
        wg.box(fx + Math.round(dx * 1.2), 0, 7, fx + Math.round(dx * 1.2), 1, 10, wyvernHorn);
      }
      wg.box(fx - 1, 0, -10, fx + 1, 1, -4, wyvernHorn);
    });
  }

  wBone('tail_0', 'pelvis', [0, 37, -21], [-11, 11, 26, 50, -47, -16], (wg) => {
    wg.ellipsoid(0, 37, -21, 7.4, 6.8, 5.5, azureScale);
    wg.limb([[0, 37, -21, 7.2, 6.8, 5.6], [0, 33, -42, 5.2, 5.0, 5.2]], bodyShade);
    wg.limb([[0, 42, -31, 1.5, 1.5, 1.5], [0, 48, -35, 0.9, 0.9, 0.9]], thunderGold);
  });

  wBone('tail_1', 'tail_0', [0, 33, -42], [-10, 10, 23, 45, -69, -37], (wg) => {
    wg.ellipsoid(0, 33, -42, 5.3, 4.9, 4.6, azureScale);
    wg.limb([[0, 33, -42, 5.2, 4.8, 4.8], [0, 30, -64, 3.6, 3.6, 4.2]], bodyShade);
    wg.limb([[0, 37, -53, 1.4, 1.4, 1.4], [0, 43, -57, 0.9, 0.9, 0.9]], thunderGold);
  });

  wBone('tail_2', 'tail_1', [0, 30, -64], [-15, 15, 20, 42, -92, -60], (wg) => {
    wg.ellipsoid(0, 30, -64, 3.7, 3.6, 3.8, deepCobalt);
    wg.limb([[0, 30, -64, 3.5, 3.5, 3.8], [0, 29, -82, 5.4, 4.2, 6.0]], deepCobalt);
    for (const s of [-1, 1]) {
      wg.limb([[s * 4, 30, -78, 1.8, 1.8, 1.8], [s * 12, 31, -85, 0.9, 0.9, 0.9]], thunderGold);
    }
    wg.limb([[0, 32, -80, 2.0, 2.0, 2.0], [0, 38, -89, 0.9, 0.9, 0.9]], stormCyan);
  });

  return complete();
}

// 18. c8_end_rediron_moltencrab (赤铁熔甲蟹) — Asymmetric furnace fortress crab (`arachnid`, vs=0.028m, 23 nodes)
export function buildRedironMoltencrab(id, ctx = {}) {
  const spec = W13_PART1_ENDGAME_MOTION.c8_end_rediron_moltencrab;
  const { wBone, complete } = createWorldRig(
    id,
    0.028,
    'arachnid',
    ctx,
    (n, t, clip) => {
      if (n.name === 'arm_L_lower' && clip === 'attack') {
        n.rotation.x -= 0.42 * Math.sin(5 * t);
      }
    },
    {
      motionProfile: ctx.motionProfile ?? spec.motionProfile,
      availableActions: ctx.availableActions ?? spec.availableActions,
      sealJoints: true,
    }
  );
  const pharynxDark = paint('ashlar', 0x160a0a);
  const redIron = paint('scale', 0x8f2418);
  const slagBasalt = paint('ashlar', 0x2a1f1e);
  const forgedBronze = paint('metal', 0xc8762e);
  const magmaGlow = paint('glaze', 0xff6b1a);
  const magmaCore = paint('glaze', 0xffdf5e);
  const molarBone = paint('endgrain', 0xf0e4ce);

  wBone('pelvis', 'root', [0, 20, -12], [-28, 28, 9, 34, -31, 6], (wg) => {
    wg.ellipsoid(0, 20, -12, 22.0, 8.5, 14.5, slagBasalt);
    wg.ellipsoid(0, 18, -22, 14.0, 5.5, 6.0, redIron);
    wg.line([[-10, 20, -26], [0, 22, -27], [10, 20, -26]], magmaGlow, 1.2);
  });

  wBone('torso', 'pelvis', [0, 24, -2], [-44, 44, 12, 58, -22, 28], (wg) => {
    wg.ellipsoid(
      0,
      26,
      3,
      36.0,
      12.5,
      20.5,
      (x, y, z) => ((Math.abs(x) + Math.abs(z)) % 13 === 0 && y > 24 ? magmaGlow(x, y, z) : redIron(x, y, z))
    );
    // Lateral sawtooth iron marginal spikes & 4 smoking basalt furnace chimneys on dorsal deck
    for (const s of [-1, 1]) {
      for (const z of [-10, -1, 8, 16]) {
        wg.tube([[s * 32, 25, z, 3.0, 2.2, 2.5], [s * 41, 27, z + 2, 1.0, 1.0, 1.0]], forgedBronze);
      }
      wg.tube([[s * 13, 35, -5, 5.2, 5.2, 5.2], [s * 15, 50, -7, 3.8, 3.8, 3.8]], slagBasalt);
      wg.ellipsoid(s * 15, 51, -7, 2.8, 1.8, 2.8, magmaCore);
      wg.tube([[s * 7, 36, 7, 4.6, 4.6, 4.6], [s * 8, 54, 6, 3.4, 3.4, 3.4]], slagBasalt);
      wg.ellipsoid(s * 8, 55, 6, 2.4, 1.8, 2.4, magmaCore);
    }
  });

  wBone('head', 'torso', [0, 21, 20], [-16, 16, 13, 32, 15, 31], (wg) => {
    wg.ellipsoid(0, 21, 22, 12.0, 6.5, 6.0, slagBasalt);
    wg.ellipsoid(0, 23, 27, 8.0, 3.5, 3.0, forgedBronze);
    // Closed pharyngeal furnace wall, ribbed upper mouthplate & crusher teeth
    wg.box(-7, 16, 20, 7, 23, 23, pharynxDark);
    wg.box(-5, 20, 24, 5, 21, 27, forgedBronze);
    for (const x of [-4, -1, 1, 4]) {
      wg.box(x, 19, 27, x, 20, 28, molarBone);
    }
  });

  wBone('jaw', 'head', [0, 17, 23], [-12, 12, 11, 22, 19, 32], (wg) => {
    wg.box(-6, 14, 21, 6, 18, 23, pharynxDark);
    wg.ellipsoid(0, 17, 25, 3.6, 1.3, 3.0, magmaGlow);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.5, 16, 26, 4.2, 3.0, 4.0, redIron);
    }
    for (const x of [-3, 0, 3]) {
      wg.box(x, 18, 27, x, 19, 28, molarBone);
    }
    wg.line([[-4, 16, 29], [0, 16, 30], [4, 16, 29]], magmaCore, 1.0);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Stalked compound magma-eyes
    wBone(`ear_${side}`, 'head', [s * 7, 25, 23], [...xBox(4, 16), 22, 38, 19, 31], (wg) => {
      wg.tube([[s * 7, 25, 23, 1.8, 1.8, 1.8], [s * 11, 33, 26, 2.2, 2.2, 2.2]], slagBasalt);
      wg.ellipsoid(s * 11, 34, 27, 2.5, 2.5, 2.5, magmaCore);
    });
  }

  // Left Colossal Anvil Crusher Claw (`arm_L_upper` -> `arm_L_lower`)
  wBone('arm_L_upper', 'torso', [-26, 22, 15], [-47, -20, 14, 32, 10, 36], (wg) => {
    wg.tube([[-26, 22, 15, 5.5, 5.5, 5.5], [-40, 22, 30, 6.2, 6.2, 6.2]], slagBasalt);
    wg.tube([[-36, 26, 24, 2.0, 2.0, 2.0], [-43, 30, 26, 1.0, 1.0, 1.0]], forgedBronze);
  });

  wBone('arm_L_lower', 'arm_L_upper', [-40, 22, 30], [-52, -16, 7, 37, 24, 62], (wg) => {
    wg.tube(
      [
        [-40, 22, 30, 7.5, 8.0, 7.0],
        [-34, 21, 44, 10.5, 11.5, 11.0],
        [-26, 18, 56, 5.5, 6.5, 6.0],
      ],
      redIron
    );
    wg.tube([[-34, 28, 42, 4.5, 4.0, 4.5], [-24, 24, 57, 2.2, 2.5, 3.0]], slagBasalt);
    for (const z of [46, 51, 55]) {
      wg.ellipsoid(-28, 21, z, 2.2, 2.0, 1.8, molarBone);
    }
    wg.line([[-42, 22, 36], [-35, 22, 48], [-27, 19, 56]], magmaCore, 1.2);
  });

  // Right Serrated Forge-Shear Cutter Claw (`arm_R_upper` -> `arm_R_lower`)
  wBone('arm_R_upper', 'torso', [26, 22, 15], [20, 45, 14, 31, 10, 35], (wg) => {
    wg.tube([[26, 22, 15, 4.8, 4.8, 4.8], [38, 22, 29, 5.0, 5.0, 5.0]], slagBasalt);
  });

  wBone('arm_R_lower', 'arm_R_upper', [38, 22, 29], [16, 46, 11, 33, 24, 64], (wg) => {
    wg.tube([[38, 22, 29, 5.8, 6.2, 5.5], [32, 21, 43, 6.5, 6.8, 7.5]], redIron);
    // Upper and lower elongated scissor blades
    wg.tube([[31, 24, 43, 3.2, 2.6, 3.5], [22, 23, 60, 1.2, 1.4, 1.8]], forgedBronze);
    wg.tube([[31, 18, 43, 3.2, 2.6, 3.5], [22, 19, 59, 1.2, 1.4, 1.8]], redIron);
    for (const z of [47, 52, 56]) {
      wg.ellipsoid(26, 21, z, 1.6, 1.6, 1.4, molarBone);
    }
  });

  // 6 Segmented Spiked Iron Walking Legs grounded at y = 0
  const legRows = [
    ['F', 30, 21, 7, 48, 27, 15, 58, 18, 'torso'],
    ['M', 31, 21, -5, 51, 27, -5, 62, -6, 'torso'],
    ['B', 20, 19, -16, 42, 25, -24, 52, -29, 'pelvis'],
  ];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    for (const [row, x0, y0, z0, xk, yk, zk, xf, zf, par] of legRows) {
      const zLo = Math.min(z0, zk, zf) - 6;
      const zHi = Math.max(z0, zk, zf) + 6;
      wBone(`leg_${row}${side}_upper`, par, [s * x0, y0, z0], [...xBox(x0 - 6, xk + 6), y0 - 6, yk + 8, zLo, zHi], (wg) => {
        wg.tube([[s * x0, y0, z0, 4.2, 4.2, 4.2], [s * xk, yk, zk, 3.6, 3.6, 3.6]], redIron);
        wg.tube([[s * xk, yk + 1, zk, 1.8, 1.8, 1.8], [s * (xk + 2), yk + 6, zk, 0.9, 0.9, 0.9]], forgedBronze);
      });
      wBone(
        `leg_${row}${side}_lower`,
        `leg_${row}${side}_upper`,
        [s * xk, yk, zk],
        [...xBox(xk - 5, xf + 5), 0, yk + 5, zLo, zHi],
        (wg) => {
          wg.tube(
            [
              [s * xk, yk, zk, 3.5, 3.5, 3.5],
              [s * (xf - 2), 12, zf, 2.6, 2.6, 2.6],
              [s * xf, 1, zf, 1.6, 1.6, 1.6],
            ],
            slagBasalt
          );
          wg.ellipsoid(s * xf, 1, zf, 1.8, 1.2, 1.8, forgedBronze);
        }
      );
    }
  }

  return complete();
}

// 19. c8_end_frostbone_archmammoth (霜骸古猛犸) — Exo-ribbed glacier mammoth (`quadruped`, vs=0.030m, 23 nodes)
export function buildFrostboneArchmammoth(id, ctx = {}) {
  const spec = W13_PART1_ENDGAME_MOTION.c8_end_frostbone_archmammoth;
  const K = 0.030 / 0.036;
  const sc = (v) => Math.round(v * K);
  const { wBone: rawWBone, complete } = createWorldRig(id, 0.036, 'quadruped', ctx, null, {
    lodStep: 3,
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const wBone = (name, parent, pivot, wBox, sculptFn) => {
    const sPivot = [sc(pivot[0]), sc(pivot[1]), sc(pivot[2])];
    const sBox = [
      Math.floor(wBox[0] * K) - 1,
      Math.ceil(wBox[1] * K) + 1,
      Math.max(0, Math.floor(wBox[2] * K) - (wBox[2] === 0 ? 0 : 1)),
      Math.ceil(wBox[3] * K) + 1,
      Math.floor(wBox[4] * K) - 1,
      Math.ceil(wBox[5] * K) + 1,
    ];
    rawWBone(name, parent, sPivot, sBox, (wg) => {
      const swg = {
        raw: wg.raw,
        set(x, y, z, c, m = 1) {
          wg.set(x * K, y * K, z * K, c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = 1) {
          wg.box(x0 * K, y0 * K, z0 * K, x1 * K, y1 * K, z1 * K, c, m);
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = 1) {
          wg.ellipsoid(cx * K, cy * K, cz * K, rx * K, ry * K, rz * K, c, m);
        },
        tube(samples, c, m = 1) {
          wg.tube(
            samples.map((s) => [s[0] * K, s[1] * K, s[2] * K, s[3] * K, s[4] * K, s[5] * K]),
            c,
            m
          );
        },
        line(pts, c, r = 0, m = 1) {
          wg.line(
            pts.map((p) => [p[0] * K, p[1] * K, p[2] * K]),
            c,
            r * K,
            m
          );
        },
      };
      sculptFn(swg);
    });
  };
  const rawWool = paint('fur', 0x4b3a33);
  const rawHoarfrost = paint('fur', 0x9ab3c9);
  const mammothWool = (x, y, z) => rawWool(x & ~3, y & ~3, z & ~3);
  const hoarfrostFur = (x, y, z) => rawHoarfrost(x & ~3, y & ~3, z & ~3);
  const rawBone = paint('endgrain', 0xede6d6);
  const frostBone = (x, y, z) => rawBone(x & ~3, y & ~3, z & ~3);
  const glacierIce = paint('glaze', 0x70e4ff);
  const rawSlate = paint('ashlar', 0x263240);
  const deepSlate = (x, y, z) => rawSlate(x & ~3, y & ~3, z & ~3);
  const pharynxDark = paint('ashlar', 0x181016);
  const oralTongue = paint('fur', 0x9c4654);
  const upperPalate = paint('fur', 0x5c2632);

  const coatShade = (x, y, z) => (y > 68 || y < 28 ? hoarfrostFur(x, y, z) : mammothWool(x, y, z));

  wBone('pelvis', 'root', [0, 50, -22], [-26, 26, 24, 78, -46, 4], (wg) => {
    wg.ellipsoid(0, 50, -22, 20.0, 19.5, 21.0, coatShade);
    for (const s of [-1, 1]) {
      wg.tube([[s * 6, 67, -20, 2.6, 2.6, 2.6], [s * 20, 48, -22, 2.0, 2.0, 2.0]], frostBone);
    }
  });

  wBone('torso', 'pelvis', [0, 58, 4], [-30, 30, 24, 102, -22, 34], (wg) => {
    wg.tube(
      [
        [0, 54, -10, 21.5, 21.0, 12.0],
        [0, 62, 8, 24.0, 25.5, 18.0],
        [0, 64, 22, 20.0, 22.0, 11.0],
      ],
      coatShade
    );
    // Shaggy subarctic belly wool skirt & dorsal frost-bone neural spines + external rib cage
    for (let z = -8; z <= 20; z += 7) {
      wg.tube([[0, 84, z, 3.0, 3.0, 2.6], [0, 98 - Math.abs(z - 8) * 0.4, z - 3, 1.2, 1.2, 1.2]], glacierIce);
      for (const s of [-1, 1]) {
        wg.tube(
          [
            [s * 4, 83, z, 2.6, 2.6, 2.2],
            [s * 23, 64, z + 1, 2.4, 2.4, 2.0],
            [s * 21, 40, z, 1.6, 1.6, 1.6],
          ],
          frostBone
        );
      }
    }
  });

  wBone('neck_0', 'torso', [0, 66, 26], [-20, 20, 46, 92, 18, 44], (wg) => {
    wg.tube([[0, 66, 26, 15.5, 16.5, 9.0], [0, 70, 38, 13.5, 15.0, 8.0]], coatShade);
  });

  wBone('head', 'neck_0', [0, 70, 38], [-22, 22, 52, 106, 30, 64], (wg) => {
    wg.ellipsoid(0, 75, 46, 13.5, 16.5, 12.5, mammothWool);
    // Split frost-bone cranial armor shield & glacier crown spikes
    wg.ellipsoid(0, 86, 47, 11.5, 8.0, 9.5, frostBone);
    for (const s of [-1, 1]) {
      wg.tube([[s * 6, 91, 46, 2.8, 2.8, 2.8], [s * 10, 103, 41, 1.2, 1.2, 1.2]], glacierIce);
      wg.ellipsoid(s * 11, 74, 52, 2.2, 2.2, 2.4, glacierIce);
    }
    wg.tube([[0, 68, 52, 8.5, 8.5, 7.0], [0, 64, 57, 7.5, 7.5, 5.0]], mammothWool);
    // Closed pharyngeal back-wall, ribbed upper palate & grinding molars
    wg.box(-6, 58, 41, 6, 67, 44, pharynxDark);
    wg.box(-5, 62, 45, 5, 64, 53, upperPalate);
    for (const s of [-1, 1]) {
      for (const z of [47, 50, 53]) {
        wg.box(s * 4, 60, z, s * 5, 62, z + 1, frostBone);
      }
    }
  });

  wBone('jaw', 'head', [0, 58, 43], [-12, 12, 48, 65, 38, 57], (wg) => {
    wg.tube([[0, 58, 43, 7.5, 5.0, 6.0], [0, 55, 52, 5.5, 4.0, 4.5]], hoarfrostFur);
    wg.box(-5, 54, 41, 5, 59, 44, pharynxDark);
    wg.ellipsoid(0, 57.5, 47, 3.2, 1.4, 4.6, oralTongue);
    for (const s of [-1, 1]) {
      for (const z of [46, 49, 51]) {
        wg.box(s * 4, 58, z, s * 4, 59, z + 1, frostBone);
      }
    }
  });

  // 2-stage articulated prehensile mammoth trunk
  wBone('trunk_0', 'head', [0, 64, 56], [-10, 10, 36, 71, 50, 71], (wg) => {
    wg.tube([[0, 64, 56, 6.5, 6.5, 6.0], [0, 42, 64, 5.0, 5.0, 5.0]], mammothWool);
    for (const y of [58, 51, 45]) {
      wg.ellipsoid(0, y, 61, 5.6, 1.4, 5.2, frostBone);
    }
  });

  wBone('trunk_1', 'trunk_0', [0, 42, 64], [-8, 8, 16, 47, 53, 73], (wg) => {
    wg.tube(
      [
        [0, 42, 64, 4.8, 4.8, 4.8],
        [0, 22, 67, 3.6, 3.6, 3.6],
        [0, 24, 58, 2.8, 2.8, 2.8],
      ],
      hoarfrostFur
    );
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone(`ear_${side}`, 'head', [s * 11, 75, 43], [...xBox(7, 24), 58, 82, 33, 48], (wg) => {
      wg.tube([[s * 11, 75, 43, 3.2, 3.2, 3.2], [s * 17, 70, 40, 3.5, 7.5, 4.5]], hoarfrostFur);
    });

    // Sweeping double-curved glacier-ivory mammoth tusks
    wBone(`tusk_${side}`, 'head', [s * 8, 62, 53], [...xBox(5, 30), 28, 74, 48, 98], (wg) => {
      wg.tube(
        [
          [s * 8, 62, 53, 4.2, 4.2, 4.2],
          [s * 17, 42, 68, 3.6, 3.6, 3.6],
          [s * 23, 35, 83, 3.0, 3.0, 3.0],
          [s * 18, 68, 94, 1.3, 1.3, 1.3],
        ],
        (x, y, z) => (z > 84 && y > 48 ? glacierIce(x, y, z) : frostBone(x, y, z))
      );
    });

    // Massive tree-trunk pillar legs grounded at y = 0
    for (const [front, z0, par] of [[true, 15, 'torso'], [false, -22, 'pelvis']]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 15 : 14);
      wBone(`leg_${tag}_upper`, par, [lx, 44, z0], [...xBox(4, 26), 19, 52, z0 - 11, z0 + 11], (wg) => {
        wg.tube([[lx, 44, z0, 8.5, 9.0, 8.5], [lx, 23, z0, 7.2, 7.2, 7.2]], coatShade);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 23, z0], [...xBox(4, 26), 0, 29, z0 - 12, z0 + 13], (wg) => {
        wg.tube([[lx, 23, z0, 7.0, 7.0, 7.0], [lx, 3, z0 + 1, 8.0, 4.0, 8.2]], deepSlate);
        wg.box(lx - 6, 0, z0 - 5, lx + 6, 2, z0 + 7, deepSlate);
        for (const dx of [-4, 0, 4]) {
          wg.ellipsoid(lx + dx, 2, z0 + 8, 1.8, 2.0, 1.8, frostBone);
        }
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 48, -41], [-8, 8, 35, 53, -53, -37], (wg) => {
    wg.tube([[0, 48, -41, 4.0, 4.0, 4.0], [0, 39, -49, 3.2, 3.2, 3.2]], mammothWool);
  });
  wBone('tail_1', 'tail_0', [0, 39, -49], [-7, 7, 26, 43, -58, -45], (wg) => {
    wg.tube([[0, 39, -49, 3.0, 3.0, 3.0], [0, 29, -54, 2.6, 2.6, 2.6]], mammothWool);
  });
  wBone('tail_2', 'tail_1', [0, 29, -54], [-8, 8, 14, 33, -62, -50], (wg) => {
    wg.tube([[0, 29, -54, 2.8, 2.8, 2.8], [0, 18, -57, 4.2, 4.5, 4.0]], hoarfrostFur);
  });

  return complete();
}

// 20. c8_end_venomfog_plumeserpent (毒雾飞羽蛇) - Rearing S-coiled 4-fold winged serpent (serpentine_aquatic, vs=0.026m, pinches=0, D)
export function buildVenomfogPlumeserpent(id, ctx = {}) {
  const spec = W06_PART1_ENDGAME_MOTION.c8_end_venomfog_plumeserpent;
  const { wBone, complete } = createWorldRig(id, 0.026, 'serpentine_aquatic', ctx, null, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const emeraldScale = paint('scale', 0x117a56);
  const abyssalViolet = paint('feather', 0x4b227a);
  const venomMagenta = paint('glaze', 0xe040fb);
  const acidGold = paint('scale', 0xd9c24c);
  const cyanPlume = paint('glaze', 0x3ef0d8);
  const ivoryFang = paint('endgrain', 0xf7f1e1);
  const palateCol = 0xb83dba;
  const throatWallCol = 0x4a153b;

  const bellyScale = (x, y, z) => (z > 10 && Math.abs(x) < 6 ? acidGold(x, y, z) : emeraldScale(x, y, z));

  // Grounded heavy S-coil resting cleanly on y = 0 with smooth rear transition into tail_0
  wBone('pelvis', 'root', [0, 9, -4], [-26, 26, 0, 26, -24, 21], (wg) => {
    wg.limb(
      [
        [-18, 7, -18, 6.8, 6.6, 6.8],
        [-4, 8, -6, 8.0, 7.4, 8.0],
        [15, 8, 8, 8.4, 7.6, 8.4],
        [4, 17, 11, 8.0, 8.0, 8.0],
      ],
      emeraldScale
    );
    wg.box(-8, 0, -10, 16, 2, 12, acidGold);
  });

  wBone('torso', 'pelvis', [4, 17, 11], [-16, 16, 10, 73, -6, 22], (wg) => {
    wg.limb(
      [
        [4, 17, 11, 7.8, 7.8, 7.8],
        [-3, 42, 8, 7.5, 7.5, 7.5],
        [0, 68, 13, 7.2, 7.2, 7.2],
      ],
      bellyScale
    );
  });

  wBone('neck_0', 'torso', [0, 68, 13], [-16, 16, 61, 91, 5, 30], (wg) => {
    wg.limb([[0, 68, 13, 7.0, 7.0, 7.0], [0, 86, 18, 6.5, 6.5, 6.5]], bellyScale);
    wg.ellipsoid(0, 77, 21, 7.8, 9.0, 6.2, venomMagenta);
  });

  wBone('neck_1', 'neck_0', [0, 86, 18], [-14, 14, 79, 103, 10, 31], (wg) => {
    wg.limb([[0, 86, 18, 6.4, 6.4, 6.0], [0, 97, 23, 6.0, 5.8, 5.8]], abyssalViolet);
  });

  // Venomous serpent skull with hollow fangs, recessed venomous palate & closed pharyngeal back-wall
  wBone('head', 'neck_1', [0, 97, 23], [-14, 14, 89, 110, 17, 47], (wg) => {
    wg.ellipsoid(0, 99, 28, 7.4, 5.8, 8.2, emeraldScale);
    wg.limb([[0, 98, 32, 5.8, 4.2, 5.2], [0, 97, 43, 3.4, 2.8, 3.8]], emeraldScale);
    wg.box(-3, 95, 31, 3, 96, 41, palateCol);
    wg.box(-4, 92, 27, 4, 98, 30, throatWallCol);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.6, 100, 33, 1.8, 2.0, 2.3, acidGold);
      wg.set(s * 6, 100, 34, abyssalViolet);
      wg.limb([[s * 3.0, 96, 39, 1.3, 1.3, 1.3], [s * 2.8, 92, 41, 0.8, 0.8, 0.8]], ivoryFang);
    }
  });

  // Articulated lower serpent mandible with overlapping hinge seal & forked magenta tongue
  wBone('jaw', 'head', [0, 93, 27], [-9, 9, 88, 97, 23, 47], (wg) => {
    wg.ellipsoid(0, 94, 27, 4.0, 2.4, 2.6, throatWallCol);
    wg.limb([[0, 93, 28, 4.6, 2.2, 3.8], [0, 92, 42, 2.6, 1.8, 3.2]], acidGold);
    wg.line([[0, 93, 35], [0, 93, 43]], venomMagenta, 0.9);
    wg.line([[0, 93, 43], [-2, 93, 46]], venomMagenta, 0.75);
    wg.line([[0, 93, 43], [2, 93, 46]], venomMagenta, 0.75);
  });

  const serpentWingCfg = {
    parentRoot: 'neck_0',
    cuts: [7, 19, 32, 44, 55],
    ridge: (u) => 80 + Math.round(14 * Math.sin(((u - 7) / 48) * Math.PI * 0.78)),
    lead: (u) => 16 - Math.round(10 * ((u - 7) / 48)),
    chordAt: (u) => Math.max(6, Math.round(24 * (1 - ((u - 7) / 48) * 0.5))),
    camber: 4,
    minY: 54,
    maxY: 102,
    minZ: -20,
    maxZ: 22,
    sparMat: abyssalViolet,
    cuffMat: emeraldScale,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (dz <= 1) return emeraldScale(wx, wy, wz);
      if (dz >= chord - 2) return venomMagenta(wx, wy, wz);
      if ((Math.abs(wx) + dz) % 6 === 0) return cyanPlume(wx, wy, wz);
      return foldIdx >= 2 ? cyanPlume(wx, wy, wz) : abyssalViolet(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone('ear_' + side, 'head', [s * 5, 102, 26], [...xBox(2, 20), 98, 118, 6, 30], (wg) => {
      wg.limb([[s * 5, 102, 26, 2.1, 2.1, 2.1], [s * 15, 114, 10, 1.0, 1.0, 1.0]], cyanPlume);
      wg.tri([s * 5, 101, 25], [s * 15, 114, 10], [s * 11, 102, 13], abyssalViolet, venomMagenta, 0.8);
    });

    buildFourFoldEndgameWing(wBone, s, side, serpentWingCfg);
  }

  // Smoothly monotonically tapering posterior serpent tail chain (pinches = []) + non-axial tail plume fan
  wBone('tail_0', 'pelvis', [-18, 7, -18], [-26, -4, 1, 15, -39, -12], (wg) => {
    wg.limb([[-18, 7, -18, 6.2, 5.6, 6.0], [-9, 7, -35, 5.0, 4.6, 5.0]], emeraldScale);
  });
  wBone('tail_1', 'tail_0', [-9, 7, -35], [-16, 12, 2, 14, -54, -30], (wg) => {
    wg.limb([[-9, 7, -35, 4.8, 4.4, 4.8], [5, 7, -50, 3.8, 3.5, 3.8]], emeraldScale);
  });
  wBone('tail_2', 'tail_1', [5, 7, -50], [-8, 12, 3, 13, -67, -46], (wg) => {
    wg.limb([[5, 7, -50, 3.6, 3.3, 3.6], [0, 7, -64, 2.4, 2.2, 2.6]], abyssalViolet);
  });
  wBone('plume_tail', 'tail_2', [0, 7, -64], [-14, 14, 4, 24, -75, -60], (wg) => {
    wg.ellipsoid(0, 7, -64, 2.4, 2.2, 2.4, abyssalViolet);
    for (let k = -2; k <= 2; k += 1) {
      wg.tri([0, 8, -63], [k * 5, 20 - Math.abs(k) * 2, -72], [k * 3, 10, -68], cyanPlume, venomMagenta, 0.8);
    }
  });

  return complete();
}

// 21. c8_end_prismhorn_monocular (晶角独目兽) — Cyclops prism-horn charger (`quadruped`, vs=0.024m, 20 nodes)
export function buildPrismhornMonocular(id, ctx = {}) {
  const spec = W13_PART1_ENDGAME_MOTION.c8_end_prismhorn_monocular;
  const { wBone, complete } = createWorldRig(id, 0.024, 'quadruped', ctx, null, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const pharynxDark = paint('ashlar', 0x140d21);
  const oralTongue = paint('fur', 0x8f3a66);
  const upperPalate = paint('fur', 0x4b1d3d);
  const indigoCarapace = paint('scale', 0x26294a);
  const slateHide = paint('ashlar', 0x3f466b);
  const prismCyan = paint('glaze', 0x4df4ff);
  const prismViolet = paint('glaze', 0xb666ff);
  const cyclopsGold = paint('glaze', 0xffcc29);
  const crystalWhite = paint('endgrain', 0xf0f8ff);

  wBone('pelvis', 'root', [0, 32, -20], [-22, 22, 16, 58, -40, 2], (wg) => {
    wg.ellipsoid(0, 32, -20, 15.5, 14.0, 17.5, slateHide);
    for (const s of [-1, 1]) {
      wg.tube([[s * 5, 43, -18, 2.8, 2.8, 2.8], [s * 9, 54, -24, 1.0, 1.0, 1.0]], prismViolet);
    }
  });

  wBone('torso', 'pelvis', [0, 35, 5], [-26, 26, 17, 68, -17, 32], (wg) => {
    wg.tube(
      [
        [0, 33, -8, 16.0, 15.0, 10.0],
        [0, 37, 8, 19.5, 18.0, 16.0],
        [0, 38, 21, 16.5, 16.0, 10.0],
      ],
      indigoCarapace
    );
    // Dorsal & shoulder refraction crystal clusters
    for (const [cx, cy, cz, tx, ty, tz, mat] of [
      [0, 52, 4, 0, 65, -2, prismCyan],
      [0, 53, 15, 0, 66, 11, prismViolet],
      [-14, 46, 11, -22, 57, 7, prismCyan],
      [14, 46, 11, 22, 57, 7, prismCyan],
    ]) {
      wg.tube([[cx, cy, cz, 3.2, 3.2, 3.2], [tx, ty, tz, 1.0, 1.0, 1.0]], mat);
    }
  });

  wBone('neck_0', 'torso', [0, 39, 24], [-17, 17, 25, 56, 18, 40], (wg) => {
    wg.tube([[0, 39, 24, 13.0, 12.5, 7.0], [0, 41, 35, 11.5, 11.5, 6.5]], slateHide);
  });

  wBone('head', 'neck_0', [0, 41, 35], [-18, 18, 30, 58, 29, 56], (wg) => {
    wg.ellipsoid(0, 42, 42, 11.5, 10.5, 10.5, indigoCarapace);
    // Giant Central Cyclops Refraction Eye framed by brow carapace
    wg.ellipsoid(0, 43, 50, 5.6, 5.2, 3.2, prismCyan);
    wg.ellipsoid(0, 43, 51.5, 3.6, 3.6, 2.2, cyclopsGold);
    wg.box(0, 41, 53, 0, 45, 54, indigoCarapace);
    // Closed pharyngeal back-wall, ribbed upper palate & upper fangs
    wg.box(-6, 34, 35, 6, 41, 38, pharynxDark);
    wg.box(-5, 36, 39, 5, 38, 49, upperPalate);
    for (const s of [-1, 1]) {
      for (const z of [42, 46, 49]) {
        wg.box(s * 4, 34, z, s * 5, 36, z + 1, crystalWhite);
      }
    }
  });

  // Colossal helical refraction prism horn jutting forward from brow
  wBone('horn_prism', 'head', [0, 49, 45], [-9, 9, 44, 70, 40, 86], (wg) => {
    wg.tube(
      [
        [0, 49, 45, 5.2, 5.2, 5.2],
        [0, 56, 62, 3.8, 3.8, 3.8],
        [0, 65, 82, 1.2, 1.2, 1.2],
      ],
      (x, y, z) => ((x + z) % 5 < 2 ? prismViolet(x, y, z) : prismCyan(x, y, z))
    );
    wg.line([[2, 50, 48], [-2, 56, 62], [1, 63, 78]], crystalWhite, 1.0);
  });

  wBone('jaw', 'head', [0, 33, 38], [-13, 13, 25, 42, 33, 57], (wg) => {
    wg.tube([[0, 33, 38, 8.5, 4.5, 5.5], [0, 31, 51, 6.5, 3.8, 5.0]], slateHide);
    wg.box(-5, 31, 36, 5, 35, 39, pharynxDark);
    wg.ellipsoid(0, 34, 44, 3.2, 1.3, 5.0, oralTongue);
    for (const s of [-1, 1]) {
      wg.tube([[s * 6, 32, 49, 2.0, 2.0, 2.0], [s * 8, 39, 54, 0.9, 0.9, 0.9]], crystalWhite);
      for (const z of [41, 45, 48]) {
        wg.box(s * 4, 34, z, s * 4, 35, z, crystalWhite);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone(`ear_${side}`, 'head', [s * 10, 46, 40], [...xBox(7, 24), 42, 60, 27, 44], (wg) => {
      wg.tube([[s * 10, 46, 40, 2.6, 2.6, 2.6], [s * 20, 56, 31, 1.0, 1.0, 1.0]], prismViolet);
    });

    for (const [front, z0, par] of [[true, 13, 'torso'], [false, -20, 'pelvis']]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 16 : 14);
      wBone(`leg_${tag}_upper`, par, [lx, 30, z0], [...xBox(8, 25), 13, 37, z0 - 9, z0 + 9], (wg) => {
        wg.tube([[lx, 30, z0, 6.2, 6.8, 6.2], [lx + s * 2, 16, z0 + (front ? -2 : 2), 4.8, 4.8, 4.8]], indigoCarapace);
      });
      wBone(
        `leg_${tag}_lower`,
        `leg_${tag}_upper`,
        [lx + s * 2, 16, z0 + (front ? -2 : 2)],
        [...xBox(8, 26), 0, 21, z0 - 9, z0 + 13],
        (wg) => {
          wg.tube(
            [
              [lx + s * 2, 16, z0 + (front ? -2 : 2), 4.6, 4.6, 4.6],
              [lx + s * 1, 3, z0 + 1, 5.2, 3.2, 5.5],
            ],
            slateHide
          );
          wg.box(lx + s * 1 - 4, 0, z0 - 3, lx + s * 1 + 4, 2, z0 + 5, indigoCarapace);
          for (const dx of [-3, 0, 3]) {
            wg.tube([[lx + s * 1 + dx, 2, z0 + 5, 1.4, 1.4, 1.4], [lx + s * 1 + dx, 1, z0 + 10, 0.8, 0.8, 0.8]], prismCyan);
          }
        }
      );
    }
  }

  wBone('tail_0', 'pelvis', [0, 33, -36], [-8, 8, 25, 41, -54, -32], (wg) => {
    wg.tube([[0, 33, -36, 4.8, 4.5, 4.5], [0, 31, -50, 3.8, 3.6, 4.0]], slateHide);
  });
  wBone('tail_1', 'tail_0', [0, 31, -50], [-7, 7, 24, 39, -68, -46], (wg) => {
    wg.tube([[0, 31, -50, 3.6, 3.5, 3.8], [0, 31, -64, 3.0, 3.0, 3.5]], slateHide);
  });
  wBone('tail_2', 'tail_1', [0, 31, -64], [-13, 13, 22, 44, -84, -60], (wg) => {
    wg.tube([[0, 31, -64, 3.0, 3.0, 3.5], [0, 33, -76, 5.0, 4.8, 5.5]], prismViolet);
    for (const s of [-1, 1]) {
      wg.tube([[s * 3, 33, -75, 2.0, 2.0, 2.0], [s * 10, 37, -80, 1.0, 1.0, 1.0]], prismCyan);
    }
  });

  return complete();
}

// 22. c8_end_embermane_flamelion (烬鬃炎狮兽) — Blazing crown-maned apex lion (`quadruped`, vs=0.024m, 20 nodes)
export function buildEmbermaneFlamelion(id, ctx = {}) {
  const spec = W13_PART1_ENDGAME_MOTION.c8_end_embermane_flamelion;
  const { wBone, complete } = createWorldRig(id, 0.024, 'quadruped', ctx, null, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const pharynxDark = paint('ashlar', 0x1b0909);
  const oralTongue = paint('fur', 0xb83232);
  const upperPalate = paint('fur', 0x631919);
  const tawnyBronze = paint('fur', 0x9c3d16);
  const obsidianHide = paint('scale', 0x291a18);
  const crimsonMane = paint('fur', 0xc92a18);
  const emberOrange = paint('glaze', 0xff7b1c);
  const solarGold = paint('glaze', 0xffe159);
  const lionFang = paint('endgrain', 0xfaf2df);

  wBone('pelvis', 'root', [0, 35, -22], [-18, 18, 20, 50, -42, 0], (wg) => {
    wg.ellipsoid(0, 35, -22, 12.5, 12.0, 17.0, tawnyBronze);
  });

  wBone('torso', 'pelvis', [0, 39, 4], [-22, 22, 21, 59, -16, 28], (wg) => {
    wg.tube(
      [
        [0, 36, -9, 13.0, 13.0, 9.0],
        [0, 40, 7, 16.0, 16.5, 15.0],
        [0, 43, 19, 14.5, 15.0, 9.0],
      ],
      (x, y, z) => (y > 46 && z > 0 ? obsidianHide(x, y, z) : tawnyBronze(x, y, z))
    );
    for (const s of [-1, 1]) {
      wg.line([[s * 14, 36, 4], [s * 15, 43, 11], [s * 12, 48, 17]], emberOrange, 1.1);
    }
  });

  wBone('neck_0', 'torso', [0, 46, 22], [-16, 16, 33, 62, 16, 39], (wg) => {
    wg.tube([[0, 46, 22, 11.5, 12.0, 7.0], [0, 51, 33, 10.0, 10.5, 6.5]], crimsonMane);
  });

  // Radiating multi-layered sunburst flame-mane ruff crowning neck & shoulders
  wBone('mane_crown', 'neck_0', [0, 49, 27], [-28, 28, 26, 80, 6, 42], (wg) => {
    wg.ellipsoid(0, 50, 27, 15.5, 16.5, 10.5, crimsonMane);
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const col = i % 3 === 0 ? solarGold : i % 2 === 0 ? emberOrange : crimsonMane;
      wg.tube(
        [
          [dx * 10, 50 + dy * 10, 28, 3.8, 3.8, 3.8],
          [dx * 19, 52 + dy * 18, 20, 2.6, 2.6, 2.6],
          [dx * 24, 55 + dy * 22, 12, 1.1, 1.1, 1.1],
        ],
        col
      );
    }
  });

  wBone('head', 'neck_0', [0, 51, 33], [-15, 15, 42, 66, 28, 55], (wg) => {
    wg.ellipsoid(0, 53, 39, 9.5, 8.5, 9.0, tawnyBronze);
    wg.tube([[0, 51, 43, 6.5, 5.0, 5.5], [0, 50, 50, 4.8, 4.0, 4.0]], tawnyBronze);
    wg.ellipsoid(0, 52, 52, 2.2, 1.6, 1.6, obsidianHide);
    // Closed pharyngeal back-wall, ribbed upper palate & upper cheek teeth
    wg.box(-5, 46, 35, 5, 52, 38, pharynxDark);
    wg.box(-4, 48, 39, 4, 50, 49, upperPalate);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 55, 44, 1.8, 1.8, 2.0, solarGold);
      wg.tube([[s * 3.6, 48, 48, 1.5, 1.5, 1.5], [s * 3.5, 43, 49, 0.8, 0.8, 0.8]], lionFang);
      for (const z of [42, 45]) {
        wg.box(s * 3, 47, z, s * 4, 48, z, lionFang);
      }
    }
  });

  wBone('jaw', 'head', [0, 45, 37], [-10, 10, 35, 50, 32, 53], (wg) => {
    wg.tube([[0, 45, 37, 5.8, 3.2, 4.5], [0, 43, 48, 4.0, 2.6, 4.0]], tawnyBronze);
    wg.box(-4, 43, 35, 4, 46, 38, pharynxDark);
    wg.ellipsoid(0, 45.5, 43, 2.6, 1.1, 4.4, oralTongue);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 45, 46, s * 3, 47, 47, lionFang);
      wg.box(s * 3, 45, 42, s * 3, 46, 43, lionFang);
    }
    wg.tube([[0, 42, 45, 2.6, 2.6, 2.6], [0, 37, 41, 1.1, 1.1, 1.1]], emberOrange);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone(`ear_${side}`, 'head', [s * 8, 59, 36], [...xBox(5, 17), 56, 70, 28, 40], (wg) => {
      wg.tube([[s * 8, 59, 36, 2.4, 2.4, 2.2], [s * 13, 67, 32, 1.1, 1.1, 1.1]], emberOrange);
    });

    for (const [front, z0, par] of [[true, 14, 'torso'], [false, -22, 'pelvis']]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 12 : 11);
      wBone(`leg_${tag}_upper`, par, [lx, 33, z0], [...xBox(5, 20), 14, 40, z0 - 9, z0 + 9], (wg) => {
        wg.tube([[lx, 33, z0, 5.5, 6.2, 5.5], [lx, 17, z0 + (front ? -2 : -4), 4.0, 4.0, 4.0]], tawnyBronze);
      });
      wBone(
        `leg_${tag}_lower`,
        `leg_${tag}_upper`,
        [lx, 17, z0 + (front ? -2 : -4)],
        [...xBox(5, 20), 0, 22, z0 - 11, z0 + 11],
        (wg) => {
          wg.tube(
            [
              [lx, 17, z0 + (front ? -2 : -4), 3.8, 3.8, 3.8],
              [lx, 3, z0 + 1, 4.4, 2.8, 5.0],
            ],
            obsidianHide
          );
          wg.box(lx - 3, 0, z0 - 2, lx + 3, 2, z0 + 5, obsidianHide);
          wg.tube([[lx, 11, z0 - 3, 1.8, 1.8, 1.8], [lx, 15, z0 - 8, 0.9, 0.9, 0.9]], emberOrange);
          for (const dx of [-2, 0, 2]) {
            wg.line([[lx + dx, 1, z0 + 5], [lx + dx, 1, z0 + 8]], lionFang, 0.8);
          }
        }
      );
    }
  }

  wBone('tail_0', 'pelvis', [0, 37, -38], [-6, 6, 32, 48, -56, -34], (wg) => {
    wg.tube([[0, 37, -38, 3.0, 3.0, 3.0], [0, 43, -52, 2.5, 2.5, 2.5]], tawnyBronze);
  });
  wBone('tail_1', 'tail_0', [0, 43, -52], [-6, 6, 39, 56, -69, -48], (wg) => {
    wg.tube([[0, 43, -52, 2.4, 2.4, 2.4], [0, 51, -65, 2.2, 2.2, 2.2]], crimsonMane);
  });
  wBone('tail_2', 'tail_1', [0, 51, -65], [-10, 10, 46, 68, -82, -61], (wg) => {
    wg.tube([[0, 51, -65, 2.5, 2.5, 2.5], [0, 59, -75, 4.8, 5.2, 4.8]], emberOrange);
    wg.tube([[0, 56, -72, 3.0, 3.0, 3.0], [0, 64, -79, 1.2, 1.2, 1.2]], solarGold);
  });

  return complete();
}

// 23. c8_end_silvercrest_galehawk (银冠裂风鹰) - Proud silver-crested storm raptor (avian, vs=0.024m, 4-fold wings, footGap=0, D)
export function buildSilvercrestGalehawk(id, ctx = {}) {
  const spec = W06_PART1_ENDGAME_MOTION.c8_end_silvercrest_galehawk;
  const { wBone, complete } = createWorldRig(id, 0.024, 'avian', ctx, null, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const silverPlume = paint('feather', 0xdce6f2);
  const stormSlate = paint('feather', 0x3b4f6b);
  const galeCyan = paint('glaze', 0x4ef2e2);
  const raptorGold = paint('metal', 0xebb63b);
  const talonObsidian = paint('metal', 0x1e242e);
  const palateCol = 0xd66876;
  const throatWallCol = 0x782834;
  const tongueCol = 0xf08a96;

  wBone('pelvis', 'root', [0, 31, -7], [-16, 16, 18, 45, -23, 8], (wg) => {
    wg.ellipsoid(0, 31, -7, 10.5, 10.0, 13.0, stormSlate);
  });

  wBone('torso', 'pelvis', [0, 42, 4], [-18, 18, 28, 62, -10, 22], (wg) => {
    wg.limb(
      [
        [0, 35, -3, 11.0, 10.5, 9.5],
        [0, 45, 5, 13.0, 13.5, 12.0],
        [0, 53, 10, 10.5, 10.5, 9.0],
      ],
      (x, y, z) => (z > 4 ? silverPlume(x, y, z) : stormSlate(x, y, z))
    );
    wg.line([[0, 38, 15], [0, 48, 17], [0, 55, 16]], galeCyan, 1.2);
  });

  wBone('neck_0', 'torso', [0, 55, 10], [-13, 13, 49, 69, 2, 23], (wg) => {
    wg.ellipsoid(0, 55, 10, 8.2, 8.0, 7.2, silverPlume);
    wg.limb([[0, 55, 10, 8.2, 8.0, 7.5], [0, 64, 14, 6.8, 6.8, 6.5]], silverPlume);
  });

  // Storm-raptor skull with hooked golden maxilla, recessed coral palate & closed pharyngeal back-wall
  wBone('head', 'neck_0', [0, 64, 14], [-12, 12, 56, 86, -4, 36], (wg) => {
    wg.ellipsoid(0, 66, 18, 7.2, 6.8, 8.0, silverPlume);
    wg.limb(
      [
        [0, 65, 24, 4.0, 3.6, 4.0],
        [0, 64, 30, 2.2, 2.4, 3.0],
        [0, 59, 32, 1.0, 1.4, 1.2],
      ],
      raptorGold
    );
    wg.box(-2, 62, 24, 2, 63, 29, palateCol);
    wg.box(-3, 60, 20, 3, 65, 23, throatWallCol);
    wg.tri([0, 70, 19], [0, 83, 1], [0, 68, 8], silverPlume, galeCyan, 1.0);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.5, 67, 21, 1.8, 1.8, 2.0, raptorGold);
      wg.set(s * 6, 67, 22, talonObsidian);
    }
  });

  wBone('jaw', 'head', [0, 60, 20], [-7, 7, 55, 65, 16, 31], (wg) => {
    wg.ellipsoid(0, 61, 20, 3.0, 2.0, 2.2, throatWallCol);
    wg.limb([[0, 60, 20, 3.0, 1.8, 2.8], [0, 60, 28, 1.5, 1.3, 2.0]], raptorGold);
    wg.box(-1, 61, 22, 1, 61, 27, tongueCol);
  });

  const galehawkWingCfg = {
    cuts: [11, 27, 44, 59, 72],
    ridge: (u) => 50 + Math.round(15 * Math.sin(((u - 11) / 61) * Math.PI * 0.78)),
    lead: (u) => 8 + Math.round(3 * Math.sin(((u - 11) / 61) * Math.PI) - ((u - 11) / 61) * 14),
    chordAt: (u, foldIdx, along) =>
      Math.max(6, Math.round((27 - ((u - 11) / 61) * 16) * (1 - 0.06 * Math.sin(Math.PI * along)))),
    camber: 4,
    minY: 36,
    maxY: 72,
    minZ: -30,
    maxZ: 16,
    sparMat: silverPlume,
    cuffMat: silverPlume,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (dz <= 1) return silverPlume(wx, wy, wz);
      if (dz >= chord - 2) return galeCyan(wx, wy, wz);
      if (foldIdx === 0) return silverPlume(wx, wy, wz);
      return (foldIdx + dz) % 4 === 0 ? silverPlume(wx, wy, wz) : stormSlate(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone('ear_' + side, 'head', [s * 5, 68, 15], [...xBox(3, 18), 64, 81, -2, 19], (wg) => {
      wg.limb([[s * 5, 68, 15, 2.0, 2.0, 2.0], [s * 14, 78, 2, 0.9, 0.9, 0.9]], galeCyan);
    });

    buildFourFoldEndgameWing(wBone, s, side, galehawkWingCfg);

    wBone('leg_B' + side + '_upper', 'pelvis', [s * 8, 27, -4], [...xBox(2, 16), 11, 33, -11, 6], (wg) => {
      wg.ellipsoid(s * 8, 27, -4, 4.8, 5.0, 4.8, silverPlume);
      wg.limb([[s * 8, 27, -4, 4.6, 5.0, 4.6], [s * 9, 14, 1, 3.4, 3.4, 3.4]], silverPlume);
    });

    wBone('leg_B' + side + '_lower', 'leg_B' + side + '_upper', [s * 9, 14, 1], [...xBox(2, 17), 0, 19, -9, 13], (wg) => {
      const lx = s * 9;
      wg.ellipsoid(lx, 14, 1, 3.2, 3.2, 3.2, raptorGold);
      wg.limb([[lx, 14, 1, 3.0, 3.0, 3.0], [lx, 2.5, 2, 2.8, 2.3, 2.8]], raptorGold);
      wg.box(lx - 2, 0, -1, lx + 2, 1, 5, raptorGold);
      for (const dx of [-3, 0, 3]) {
        wg.limb([[lx + dx, 2.2, 3, 1.3, 1.3, 1.3], [lx + Math.round(dx * 1.1), 0.8, 10, 0.9, 0.8, 0.9]], talonObsidian);
        wg.box(lx + Math.round(dx * 1.1), 0, 7, lx + Math.round(dx * 1.1), 1, 10, talonObsidian);
      }
      wg.box(lx - 1, 0, -7, lx + 1, 1, -1, talonObsidian);
    });
  }

  wBone('tail_0', 'pelvis', [0, 28, -18], [-10, 10, 19, 34, -36, -14], (wg) => {
    wg.limb([[0, 28, -18, 5.8, 4.0, 5.0], [0, 23, -32, 5.2, 3.2, 4.5]], stormSlate);
  });
  wBone('tail_1', 'tail_0', [0, 23, -32], [-13, 13, 14, 28, -49, -28], (wg) => {
    wg.limb([[0, 23, -32, 5.2, 3.0, 4.0], [0, 18, -45, 7.0, 2.6, 4.0]], silverPlume);
  });
  wBone('tail_2', 'tail_1', [0, 18, -45], [-19, 19, 9, 24, -66, -41], (wg) => {
    wg.ellipsoid(0, 18, -45, 4.2, 2.4, 3.0, silverPlume);
    for (const s of [-1, 1]) {
      wg.tri([0, 18, -45], [s * 16, 13, -62], [s * 5, 15, -56], silverPlume, galeCyan, 0.95);
    }
  });

  return complete();
}

// 24. c8_end_abyssjaw_lanternwhale (渊颚灯笼鲸) - Continuous loft leviathan + 4-fold flippers + baleen/tongue/closed throat + D
const LANTERNWHALE_SECTIONS = axialProfile([
  [-82, 22, 3.6, 3.8],
  [-62, 22, 7.4, 7.0],
  [-42, 22, 11.6, 10.8],
  [-20, 22, 16.4, 15.6],
  [4, 22, 20.8, 20.6],
  [14, 22, 21.5, 22.0],
  [28, 24, 19.2, 19.6],
  [42, 25, 16.2, 16.4],
  [54, 26, 12.2, 11.8],
  [62, 26, 7.2, 6.8],
  [65, 26, 3.6, 3.4],
]);

export function buildAbyssjawLanternwhale(id, ctx = {}) {
  const spec = W06_PART1_ENDGAME_MOTION.c8_end_abyssjaw_lanternwhale;
  const { wBone, complete } = createWorldRig(id, 0.03, 'serpentine_aquatic', ctx, null, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const trenchBlue = paint('scale', 0x10213b);
  const abyssalIndigo = paint('scale', 0x1f3d63);
  const throatPleat = paint('timber', 0x67809e);
  const pleatGroove = paint('scale', 0x384e69);
  const lureCyan = paint('glaze', 0x3bf7ff);
  const lanternGold = paint('glaze', 0xffe46b);
  const whaleFang = paint('endgrain', 0xf2ece1);
  const baleenMat = paint('thatch', 0x9aa8bf);
  const palateCol = 0x702d4a;
  const throatWallCol = 0x3d1628;
  const whaleTongueCol = 0x9e3b58;

  const whaleSkin = (wx, wy, wz, cY, rY) => {
    const vNorm = (wy - cY) / Math.max(1, rY);
    if (vNorm < -0.34) {
      if (wz > -8 && Math.abs(wx) % 3 === 1) return pleatGroove(wx, wy, wz);
      return throatPleat(wx, wy, wz);
    }
    if (Math.abs(wy - 25) <= 1.5 && Math.abs(wz) % 9 < 3) return lureCyan(wx, wy, wz);
    return vNorm > 0.3 ? trenchBlue(wx, wy, wz) : abyssalIndigo(wx, wy, wz);
  };

  function loftWhale(wg, wz0, wz1, filterFn = null) {
    for (let wz = wz0; wz <= wz1; wz += 1) {
      const [cY, rX, rY] = LANTERNWHALE_SECTIONS(wz);
      const maxDx = Math.floor(rX);
      for (let wx = -maxDx; wx <= maxDx; wx += 1) {
        const dy = rY * Math.sqrt(Math.max(0, 1 - (wx / Math.max(0.8, rX)) ** 2));
        const yLo = Math.ceil(cY - dy);
        const yHi = Math.floor(cY + dy);
        for (let wy = yLo; wy <= yHi; wy += 1) {
          const col = filterFn
            ? filterFn(wx, wy, wz, cY, rX, rY, yLo, yHi)
            : whaleSkin(wx, wy, wz, cY, rY);
          if (col != null) wg.set(wx, wy, wz, col);
        }
      }
    }
  }

  // Torso (wz = -19..29, touches exact y = 0 smoothly at chest wz = 14)
  wBone('torso', 'root', [0, 22, 8], [-24, 24, 0, 46, -21, 31], (wg) => {
    loftWhale(wg, -19, 29);
  });

  wBone('fin_dorsal', 'torso', [0, 40, -5], [-5, 5, 36, 61, -24, 3], (wg) => {
    wg.tri([0, 39, 1], [0, 58, -19], [0, 39, -15], trenchBlue, lureCyan, 1.1);
  });

  // Head: arched abyssal rostrum + hanging fringed baleen plates + outer fangs + vaulted palate + closed pharyngeal throat wall
  wBone('head', 'torso', [0, 27, 29], [-22, 22, 18, 46, 26, 67], (wg) => {
    loftWhale(wg, 27, 65, (wx, wy, wz, cY, rX, rY) => {
      if (wz >= 33 && wz <= 64 && wy < 25) {
        // Hanging baleen comb curtain along upper jaw margins above open mouth chamber
        const edgeDist = rX * Math.sqrt(Math.max(0, 1 - ((25 - cY) / Math.max(1, rY)) ** 2)) - Math.abs(wx);
        if (wz >= 36 && wz <= 59 && wy >= 20 && edgeDist >= 0.6 && edgeDist <= 2.4 && wz % 2 === 0) {
          return baleenMat(wx, wy, wz);
        }
        return null;
      }
      // Solidly closed dark-crimson pharyngeal throat back-wall sealing rear of oral cavity (wz = 28..33)
      if (wz >= 28 && wz <= 33 && Math.abs(wx) <= Math.max(3, Math.floor(rX - 3)) && wy >= 19 && wy <= 31) {
        return throatWallCol;
      }
      // Vaulted oral roof palate inside open upper rostrum
      if (wz >= 34 && wz <= 61 && Math.abs(wx) <= Math.max(2, Math.floor(rX - 3)) && wy >= 25 && wy <= 26) {
        return palateCol;
      }
      return whaleSkin(wx, wy, wz, cY, rY);
    });

    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 15, 30, 43, 2.2, 2.2, 2.6, lanternGold);
      wg.set(s * 16, 30, 44, trenchBlue);
      for (const fz of [39, 45, 51, 57]) {
        const [, rX] = LANTERNWHALE_SECTIONS(fz);
        const fx = s * Math.max(3, Math.floor(rX - 2));
        wg.limb([[fx, 25, fz, 1.3, 1.3, 1.3], [fx, 21, fz, 0.8, 0.8, 0.8]], whaleFang);
      }
    }
  });

  // Cavernous rorqual lower jaw with grooved pleats, massive domed whale tongue, outer fangs & closed pharyngeal back-wall
  wBone('jaw', 'head', [0, 17, 30], [-21, 21, 2, 25, 26, 66], (wg) => {
    loftWhale(wg, 27, 64, (wx, wy, wz, cY, rX, rY, yLo) => {
      if (wy > 21) return null;
      if (wz <= 33 && Math.abs(wx) <= Math.max(3, Math.floor(rX - 3)) && wy >= 14) {
        return throatWallCol;
      }
      // Open cavernous lower oral bowl with domed muscular whale tongue in center
      if (wz >= 34 && wz <= 60 && wy >= yLo + 4) {
        const maxW = Math.max(2, rX - 3);
        if (Math.abs(wx) < maxW) {
          const tongueTop = yLo + 5 + Math.round(2.5 * Math.cos(((wz - 46) / 16) * Math.PI * 0.5) * (1 - (wx / maxW) ** 2));
          return wy <= tongueTop && wz <= 56 ? whaleTongueCol : null;
        }
      }
      return whaleSkin(wx, wy, wz, cY, rY);
    });

    for (const s of [-1, 1]) {
      for (const fz of [38, 44, 50, 56, 61]) {
        const [, rX] = LANTERNWHALE_SECTIONS(fz);
        const fx = s * Math.max(3, Math.floor(rX - 2));
        wg.limb([[fx, 19, fz, 1.4, 1.4, 1.4], [fx, 23, fz - 1, 0.8, 0.8, 0.8]], whaleFang);
      }
    }
  });

  wBone('lure_stalk', 'head', [0, 39, 43], [-6, 6, 36, 61, 39, 76], (wg) => {
    wg.limb(
      [
        [0, 39, 43, 2.8, 2.8, 2.8],
        [0, 56, 56, 2.1, 2.1, 2.1],
        [0, 49, 72, 1.7, 1.7, 1.7],
      ],
      abyssalIndigo
    );
  });

  wBone('lure_bulb', 'lure_stalk', [0, 49, 72], [-10, 10, 34, 57, 65, 81], (wg) => {
    wg.ellipsoid(0, 47, 73, 5.5, 6.2, 5.5, lureCyan);
    wg.ellipsoid(0, 47, 75, 3.2, 3.6, 3.2, lanternGold);
    for (const dx of [-3, 0, 3]) {
      wg.line([[dx, 42, 73], [Math.round(dx * 1.3), 36, 71]], lureCyan, 0.9);
    }
  });

  // 4-Fold Long Humpback-Style Pectoral Flippers (wings = [4, 4]) with scalloped cyan nodules & overlapping joint cuffs
  const whaleFlipperCfg = {
    cuts: [19, 31, 43, 54, 65],
    ridge: (u) => 17 - Math.round(9 * Math.sin(((u - 19) / 46) * Math.PI * 0.65)),
    lead: (u) => 14 - Math.round(22 * Math.pow((u - 19) / 46, 1.18)),
    chordAt: (u) => Math.max(5, Math.round(16 * Math.pow(1 - (u - 19) / 50, 0.55) + 1.5 * Math.sin(u * 0.8))),
    camber: 2,
    minY: 3,
    maxY: 22,
    minZ: -28,
    maxZ: 18,
    sparMat: trenchBlue,
    cuffMat: trenchBlue,
    shadeFn(wx, wy, wz, foldIdx, dz, chord, u) {
      if (dz <= 1) return u % 4 === 0 ? lureCyan(wx, wy, wz) : trenchBlue(wx, wy, wz);
      if (dz >= chord - 1) return lureCyan(wx, wy, wz);
      return foldIdx >= 2 ? trenchBlue(wx, wy, wz) : abyssalIndigo(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone('ear_' + side, 'head', [s * 16, 26, 38], [...xBox(13, 28), 14, 30, 29, 43], (wg) => {
      wg.limb([[s * 16, 26, 38, 2.0, 2.0, 2.0], [s * 25, 16, 32, 1.0, 1.0, 1.0]], lureCyan);
    });

    buildFourFoldEndgameWing(wBone, s, side, whaleFlipperCfg);
  }

  // Continuous posterior body & peduncle chain (pelvis -> tail_0 -> tail_1 -> horizontal flukes tail_2)
  wBone('pelvis', 'torso', [0, 22, -20], [-19, 19, 5, 40, -44, -17], (wg) => {
    loftWhale(wg, -42, -18);
  });

  wBone('tail_0', 'pelvis', [0, 22, -42], [-14, 14, 10, 35, -64, -39], (wg) => {
    loftWhale(wg, -62, -40);
  });

  wBone('tail_1', 'tail_0', [0, 22, -62], [-10, 10, 14, 31, -84, -59], (wg) => {
    loftWhale(wg, -82, -60);
  });

  // Broad horizontal whale tail flukes keeping vertical envelope strictly non-increasing (pinches = 0!)
  wBone('tail_2', 'tail_1', [0, 22, -81], [-36, 36, 17, 27, -104, -78], (wg) => {
    wg.ellipsoid(0, 22, -81, 4.2, 3.2, 3.5, trenchBlue);
    for (let x = -34; x <= 34; x += 1) {
      const t = Math.abs(x) / 34;
      const front = -80 - Math.round(15 * Math.pow(t, 1.35));
      const chord = Math.max(3, Math.round(4 + 12 * Math.pow(1 - t, 0.6) - 5 * Math.max(0, 1 - t * 7)));
      const liftY = Math.round(2 * t * t);
      const halfThick = t < 0.35 ? 2 : 1;
      for (let dz = 0; dz <= chord; dz += 1) {
        const col = dz >= chord - 1 ? lureCyan : Math.abs(x) % 7 === 0 ? abyssalIndigo : trenchBlue;
        wg.box(x, 22 - halfThick + liftY, front - dz, x, 22 + halfThick + liftY, front - dz, col);
      }
    }
  });

  return complete();
}

// ============================================================================
// Measured LOD0 Span Registry & Entry Upgrader (24 Part 1/2 Assets)
// ============================================================================

export const PART1_ENDGAME_CONFIGS = Object.freeze({
  // 16 Rare Monster Part Trophies (`small_props_culinary_relics`)
  c8_end_part_storm_azurewyvern: Object.freeze({ build: buildPartStormAzurewyvern, vs: 0.0068, span: [55, 71, 29] }),
  c8_end_part_rediron_moltencrab: Object.freeze({ build: buildPartRedironMoltencrab, vs: 0.0068, span: [39, 54, 65] }),
  c8_end_part_frostbone_archmammoth: Object.freeze({ build: buildPartFrostboneArchmammoth, vs: 0.007, span: [37, 77, 64] }),
  c8_end_part_venomfog_plumeserpent: Object.freeze({ build: buildPartVenomfogPlumeserpent, vs: 0.0065, span: [43, 61, 35] }),
  c8_end_part_prismhorn_monocular: Object.freeze({ build: buildPartPrismhornMonocular, vs: 0.0068, span: [43, 79, 41] }),
  c8_end_part_embermane_flamelion: Object.freeze({ build: buildPartEmbermaneFlamelion, vs: 0.0068, span: [45, 70, 39] }),
  c8_end_part_silvercrest_galehawk: Object.freeze({ build: buildPartSilvercrestGalehawk, vs: 0.0066, span: [50, 78, 31] }),
  c8_end_part_abyssjaw_lanternwhale: Object.freeze({ build: buildPartAbyssjawLanternwhale, vs: 0.0068, span: [45, 75, 35] }),
  c8_end_part_jadeplate_pangolord: Object.freeze({ build: buildPartJadeplatePangolord, vs: 0.0068, span: [45, 67, 35] }),
  c8_end_part_thunderhoof_violetstag: Object.freeze({ build: buildPartThunderhoofVioletstag, vs: 0.0068, span: [57, 76, 35] }),
  c8_end_part_obsidian_magmaape: Object.freeze({ build: buildPartObsidianMagmaape, vs: 0.0068, span: [47, 59, 41] }),
  c8_end_part_quicksand_goldmantis: Object.freeze({ build: buildPartQuicksandGoldmantis, vs: 0.0068, span: [31, 71, 63] }),
  c8_end_part_rimefeather_nightstrigid: Object.freeze({ build: buildPartRimefeatherNightstrigid, vs: 0.0066, span: [55, 72, 31] }),
  c8_end_part_starfall_prismdrake: Object.freeze({ build: buildPartStarfallPrismdrake, vs: 0.0066, span: [41, 75, 41] }),
  c8_end_part_blackmire_polyboa: Object.freeze({ build: buildPartBlackmirePolyboa, vs: 0.0068, span: [51, 62, 33] }),
  c8_end_part_galewing_dunefish: Object.freeze({ build: buildPartGalewingDunefish, vs: 0.0066, span: [54, 62, 31] }),

  // 8 Articulated Endgame Subspecies & Elder-Class Monsters (`creatures_fauna_and_pets`)
  c8_end_storm_azurewyvern: Object.freeze({
    build: buildStormAzurewyvern,
    vs: 0.028,
    span: [175, 91, 171],
    motionProfile: W06_PART1_ENDGAME_MOTION.c8_end_storm_azurewyvern.motionProfile,
    availableActions: W06_PART1_ENDGAME_MOTION.c8_end_storm_azurewyvern.availableActions,
  }),
  c8_end_rediron_moltencrab: Object.freeze({
    build: buildRedironMoltencrab,
    vs: 0.028,
    span: [127, 58, 94],
    motionProfile: W13_PART1_ENDGAME_MOTION.c8_end_rediron_moltencrab.motionProfile,
    availableActions: W13_PART1_ENDGAME_MOTION.c8_end_rediron_moltencrab.availableActions,
  }),
  c8_end_frostbone_archmammoth: Object.freeze({
    build: buildFrostboneArchmammoth,
    vs: 0.036,
    span: [43, 87, 130],
    motionProfile: W13_PART1_ENDGAME_MOTION.c8_end_frostbone_archmammoth.motionProfile,
    availableActions: W13_PART1_ENDGAME_MOTION.c8_end_frostbone_archmammoth.availableActions,
  }),
  c8_end_venomfog_plumeserpent: Object.freeze({
    build: buildVenomfogPlumeserpent,
    vs: 0.026,
    span: [113, 116, 119],
    motionProfile: W06_PART1_ENDGAME_MOTION.c8_end_venomfog_plumeserpent.motionProfile,
    availableActions: W06_PART1_ENDGAME_MOTION.c8_end_venomfog_plumeserpent.availableActions,
  }),
  c8_end_prismhorn_monocular: Object.freeze({
    build: buildPrismhornMonocular,
    vs: 0.024,
    span: [47, 68, 165],
    motionProfile: W13_PART1_ENDGAME_MOTION.c8_end_prismhorn_monocular.motionProfile,
    availableActions: W13_PART1_ENDGAME_MOTION.c8_end_prismhorn_monocular.availableActions,
  }),
  c8_end_embermane_flamelion: Object.freeze({
    build: buildEmbermaneFlamelion,
    vs: 0.024,
    span: [51, 79, 135],
    motionProfile: W13_PART1_ENDGAME_MOTION.c8_end_embermane_flamelion.motionProfile,
    availableActions: W13_PART1_ENDGAME_MOTION.c8_end_embermane_flamelion.availableActions,
  }),
  c8_end_silvercrest_galehawk: Object.freeze({
    build: buildSilvercrestGalehawk,
    vs: 0.024,
    span: [147, 85, 96],
    motionProfile: W06_PART1_ENDGAME_MOTION.c8_end_silvercrest_galehawk.motionProfile,
    availableActions: W06_PART1_ENDGAME_MOTION.c8_end_silvercrest_galehawk.availableActions,
  }),
  c8_end_abyssjaw_lanternwhale: Object.freeze({
    build: buildAbyssjawLanternwhale,
    vs: 0.03,
    span: [133, 60, 179],
    motionProfile: W06_PART1_ENDGAME_MOTION.c8_end_abyssjaw_lanternwhale.motionProfile,
    availableActions: W06_PART1_ENDGAME_MOTION.c8_end_abyssjaw_lanternwhale.availableActions,
  }),
});

export function upgradePart1EndgameEntry(entry) {
  const cfg = PART1_ENDGAME_CONFIGS[entry.id];
  if (!cfg) return entry;
  const overrides = {};
  if (cfg.motionProfile) overrides.motionProfile = cfg.motionProfile;
  if (cfg.availableActions) overrides.availableActions = cfg.availableActions;
  const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
  if (!upgraded.creatureMeta) return upgraded;
  const b = upgraded.bounds;
  const scaledSockets = Object.freeze(
    upgraded.creatureMeta.sockets.map((sock) => {
      if (sock.socketId === 'head') {
        return Object.freeze({
          ...sock,
          position: Object.freeze({ x: 0, y: round4(b.max.y * 0.78), z: round4(b.max.z * 0.66) }),
        });
      }
      if (sock.socketId === 'chest') {
        return Object.freeze({
          ...sock,
          position: Object.freeze({ x: 0, y: round4(b.max.y * 0.52), z: 0 }),
        });
      }
      return sock;
    })
  );
  return Object.freeze({
    ...upgraded,
    creatureMeta: Object.freeze({
      ...upgraded.creatureMeta,
      sockets: scaledSockets,
    }),
  });
}
