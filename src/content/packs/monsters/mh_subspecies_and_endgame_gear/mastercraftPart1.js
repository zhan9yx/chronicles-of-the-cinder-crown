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

function createWorldRig(id, vs, archetype, ctx, extraSolve = null) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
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
      sculptFn(wg);
    });
  }

  return { wBone, complete };
}

// 17. c8_end_storm_azurewyvern (雷暴苍翼龙) — Bipedal thunder wyvern (`avian`, vs=0.028m, 22 nodes)
export function buildStormAzurewyvern(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.028, 'avian', ctx);
  const azureScale = paint('scale', 0x1e4e8c);
  const deepCobalt = paint('scale', 0x10284a);
  const paleBelly = paint('scale', 0xa8c7e6);
  const stormCyan = paint('glaze', 0x45f0ff);
  const thunderGold = paint('metal', 0xf0c246);
  const wyvernHorn = paint('endgrain', 0xf2ebd9);

  const bodyShade = (x, y, z) => (y < 36 ? paleBelly(x, y, z) : azureScale(x, y, z));

  wBone('pelvis', 'root', [0, 38, -8], [-20, 20, 22, 60, -28, 12], (wg) => {
    wg.ellipsoid(0, 38, -8, 12.5, 11.0, 15.0, bodyShade);
    for (const z of [-18, -10, -2]) {
      wg.tube([[0, 47, z, 2.2, 2.2, 2.5], [0, 56, z - 4, 1.0, 1.0, 1.2]], thunderGold);
    }
  });

  wBone('torso', 'pelvis', [0, 42, 4], [-24, 24, 26, 70, -6, 38], (wg) => {
    wg.tube(
      [
        [0, 42, 1, 12.0, 10.5, 8.0],
        [0, 47, 14, 15.0, 13.5, 12.0],
        [0, 51, 26, 12.5, 11.5, 9.5],
      ],
      (x, y, z) => (y < 41 && Math.abs(x) < 8 ? stormCyan(x, y, z) : bodyShade(x, y, z))
    );
    // Sternum capacitor keel & dorsal thunder spines
    wg.tube([[0, 37, 10, 4.5, 3.5, 4.5], [0, 42, 26, 4.0, 3.5, 4.0]], stormCyan);
    for (const z of [7, 16, 24]) {
      wg.tube([[0, 58, z, 2.4, 2.4, 2.4], [0, 67, z - 4, 1.0, 1.0, 1.0]], thunderGold);
    }
  });

  wBone('neck_0', 'torso', [0, 52, 28], [-14, 14, 42, 74, 20, 48], (wg) => {
    wg.tube([[0, 52, 28, 8.5, 8.5, 6.5], [0, 61, 40, 7.0, 7.0, 6.0]], bodyShade);
    wg.tube([[0, 60, 34, 1.8, 1.8, 1.8], [0, 68, 30, 0.9, 0.9, 0.9]], thunderGold);
  });

  wBone('neck_1', 'neck_0', [0, 61, 40], [-13, 13, 52, 82, 33, 59], (wg) => {
    wg.tube([[0, 61, 40, 6.8, 6.8, 5.5], [0, 69, 51, 5.8, 5.8, 5.5]], bodyShade);
    wg.tube([[0, 68, 45, 1.6, 1.6, 1.6], [0, 76, 41, 0.9, 0.9, 0.9]], thunderGold);
  });

  wBone('head', 'neck_1', [0, 69, 51], [-24, 24, 56, 94, 30, 84], (wg) => {
    wg.ellipsoid(0, 70, 56, 8.5, 7.5, 10.0, azureScale);
    wg.tube([[0, 69, 60, 6.5, 5.5, 6.0], [0, 68, 73, 4.0, 3.8, 5.0], [0, 66, 79, 2.0, 2.4, 2.5]], deepCobalt);
    wg.tube([[0, 72, 73, 1.6, 1.6, 1.6], [0, 78, 77, 0.9, 0.9, 0.9]], thunderGold);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.5, 71, 60, 2.2, 2.4, 2.8, stormCyan);
      wg.tube(
        [
          [s * 5, 74, 54, 3.0, 3.0, 3.0],
          [s * 11, 82, 44, 2.2, 2.2, 2.2],
          [s * 16, 90, 34, 1.0, 1.0, 1.0],
        ],
        thunderGold
      );
      for (const fz of [64, 69, 74]) {
        wg.line([[s * 3.5, 66, fz], [s * 3.5, 62, fz]], wyvernHorn, 0.8);
      }
    }
  });

  wBone('jaw', 'head', [0, 64, 55], [-11, 11, 56, 70, 49, 79], (wg) => {
    wg.tube([[0, 64, 55, 5.5, 3.2, 4.5], [0, 62, 72, 3.0, 2.2, 4.0]], paleBelly);
    for (const s of [-1, 1]) {
      wg.line([[s * 2.5, 63, 70], [s * 2.5, 66, 71]], wyvernHorn, 0.8);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone(`ear_${side}`, 'head', [s * 7, 68, 52], [...xBox(4, 20), 62, 78, 38, 56], (wg) => {
      wg.tube([[s * 7, 68, 52, 2.2, 2.2, 2.2], [s * 16, 73, 42, 1.0, 1.0, 1.0]], stormCyan);
    });

    // Inner & outer electric-veined storm wings
    wBone(`wing_${side}_inner`, 'torso', [s * 13, 53, 18], [...xBox(9, 48), 40, 84, -22, 34], (wg) => {
      wg.tube([[s * 13, 53, 18, 4.2, 4.2, 4.2], [s * 42, 74, 22, 3.4, 3.4, 3.4]], azureScale);
      wg.tube([[s * 42, 74, 22, 2.2, 2.2, 2.2], [s * 44, 80, 30, 1.0, 1.0, 1.0]], thunderGold);
      wg.tri([s * 13, 52, 18], [s * 42, 73, 21], [s * 19, 45, -16], deepCobalt, stormCyan, 0.9);
      wg.line([[s * 18, 55, 14], [s * 30, 60, 2], [s * 38, 69, 14]], stormCyan, 1.0);
    });

    wBone(`wing_${side}_outer`, `wing_${side}_inner`, [s * 42, 74, 22], [...xBox(38, 90), 38, 80, -32, 28], (wg) => {
      const wrist = [s * 42, 74, 22];
      const tip1 = [s * 85, 62, 6];
      const tip2 = [s * 74, 50, -16];
      const tip3 = [s * 54, 44, -26];
      wg.tube([[...wrist, 3.2, 3.2, 3.2], [...tip1, 1.3, 1.3, 1.3]], azureScale);
      wg.line([wrist, tip2], deepCobalt, 1.4);
      wg.line([wrist, tip3], deepCobalt, 1.4);
      wg.tri(wrist, tip1, tip2, azureScale, stormCyan, 0.85);
      wg.tri(wrist, tip2, tip3, deepCobalt, stormCyan, 0.85);
      wg.line([[s * 46, 71, 16], [s * 65, 61, 2], [s * 79, 61, 4]], thunderGold, 0.9);
    });

    // Digitigrade wyvern hindlegs
    wBone(`leg_B${side}_upper`, 'pelvis', [s * 10, 34, -8], [...xBox(3, 22), 15, 42, -18, 10], (wg) => {
      wg.tube([[s * 10, 34, -8, 6.2, 6.5, 6.2], [s * 13, 20, 2, 4.4, 4.4, 4.4]], azureScale);
    });

    wBone(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 13, 20, 2], [...xBox(6, 21), 1, 26, -13, 9], (wg) => {
      wg.tube(
        [
          [s * 13, 20, 2, 4.2, 4.2, 4.2],
          [s * 13, 11, -7, 3.2, 3.2, 3.2],
          [s * 13, 4, -2, 3.0, 3.0, 3.0],
        ],
        deepCobalt
      );
    });

    wBone(`foot_B${side}`, `leg_B${side}_lower`, [s * 13, 4, -2], [...xBox(5, 22), 0, 9, -13, 13], (wg) => {
      wg.ellipsoid(s * 13, 3, -1, 4.2, 2.8, 4.5, deepCobalt);
      for (const dx of [-3, 0, 3]) {
        wg.tube([[s * 13 + dx, 2.5, 1, 1.6, 1.6, 1.6], [s * 13 + dx * 1.2, 1.2, 10, 0.9, 0.9, 0.9]], wyvernHorn);
      }
      wg.tube([[s * 13, 2.5, -3, 1.5, 1.5, 1.5], [s * 13, 1.2, -10, 0.9, 0.9, 0.9]], wyvernHorn);
    });
  }

  wBone('tail_0', 'pelvis', [0, 37, -21], [-12, 12, 26, 50, -47, -16], (wg) => {
    wg.tube([[0, 37, -21, 7.5, 7.0, 6.0], [0, 33, -42, 5.5, 5.2, 5.5]], bodyShade);
    wg.tube([[0, 42, -31, 1.6, 1.6, 1.6], [0, 48, -35, 0.9, 0.9, 0.9]], thunderGold);
  });

  wBone('tail_1', 'tail_0', [0, 33, -42], [-10, 10, 23, 45, -69, -37], (wg) => {
    wg.tube([[0, 33, -42, 5.4, 5.0, 5.0], [0, 30, -64, 3.8, 3.8, 4.5]], bodyShade);
    wg.tube([[0, 37, -53, 1.5, 1.5, 1.5], [0, 43, -57, 0.9, 0.9, 0.9]], thunderGold);
  });

  wBone('tail_2', 'tail_1', [0, 30, -64], [-15, 15, 20, 42, -92, -60], (wg) => {
    wg.tube([[0, 30, -64, 3.6, 3.6, 4.0], [0, 29, -82, 5.8, 4.6, 6.5]], deepCobalt);
    for (const s of [-1, 1]) {
      wg.tube([[s * 4, 30, -78, 2.0, 2.0, 2.0], [s * 12, 31, -85, 1.0, 1.0, 1.0]], thunderGold);
    }
    wg.tube([[0, 32, -80, 2.2, 2.2, 2.2], [0, 38, -89, 1.0, 1.0, 1.0]], stormCyan);
  });

  return complete();
}

// 18. c8_end_rediron_moltencrab (赤铁熔甲蟹) — Asymmetric furnace fortress crab (`arachnid`, vs=0.028m, 23 nodes)
export function buildRedironMoltencrab(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.028, 'arachnid', ctx, (n, t, clip) => {
    if (n.name === 'arm_L_lower' && clip === 'attack') {
      n.rotation.x -= 0.42 * Math.sin(5 * t);
    }
  });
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
  });

  wBone('jaw', 'head', [0, 17, 23], [-12, 12, 11, 22, 19, 32], (wg) => {
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.5, 16, 26, 4.2, 3.0, 4.0, redIron);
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
  const { wBone, complete } = createWorldRig(id, 0.030, 'quadruped', ctx);
  const mammothWool = paint('fur', 0x4b3a33);
  const hoarfrostFur = paint('fur', 0x9ab3c9);
  const frostBone = paint('endgrain', 0xede6d6);
  const glacierIce = paint('glaze', 0x70e4ff);
  const deepSlate = paint('ashlar', 0x263240);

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
  });

  wBone('jaw', 'head', [0, 58, 43], [-12, 12, 48, 65, 38, 57], (wg) => {
    wg.tube([[0, 58, 43, 7.5, 5.0, 6.0], [0, 55, 52, 5.5, 4.0, 4.5]], hoarfrostFur);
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

// 20. c8_end_venomfog_plumeserpent (毒雾飞羽蛇) — Rearing S-coiled winged serpent (`serpentine_aquatic`, vs=0.026m, 16 nodes)
export function buildVenomfogPlumeserpent(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.026, 'serpentine_aquatic', ctx);
  const emeraldScale = paint('scale', 0x117a56);
  const abyssalViolet = paint('feather', 0x4b227a);
  const venomMagenta = paint('glaze', 0xe040fb);
  const acidGold = paint('scale', 0xd9c24c);
  const cyanPlume = paint('glaze', 0x3ef0d8);
  const ivoryFang = paint('endgrain', 0xf7f1e1);

  const bellyScale = (x, y, z) => (z > 10 && Math.abs(x) < 6 ? acidGold(x, y, z) : emeraldScale(x, y, z));

  // Grounded heavy S-coil resting cleanly on y = 0
  wBone('pelvis', 'root', [0, 9, -4], [-28, 28, 0, 26, -26, 22], (wg) => {
    wg.tube(
      [
        [-20, 7, -18, 7.0, 7.0, 7.0],
        [-4, 7, -6, 8.2, 7.2, 8.2],
        [17, 7, 8, 8.5, 7.2, 8.5],
        [4, 17, 10, 8.0, 8.0, 8.0],
      ],
      emeraldScale
    );
    wg.box(-8, 0, -10, 18, 2, 12, acidGold);
  });

  wBone('torso', 'pelvis', [4, 17, 10], [-18, 18, 11, 74, -8, 22], (wg) => {
    wg.tube(
      [
        [4, 17, 10, 7.8, 7.8, 7.8],
        [-5, 42, 4, 7.6, 7.6, 7.6],
        [0, 68, 12, 7.2, 7.2, 7.2],
      ],
      bellyScale
    );
    for (let y = 26; y <= 62; y += 9) {
      wg.tube([[0, y, 4, 2.0, 2.0, 2.0], [0, y + 6, -3, 1.0, 1.0, 1.0]], cyanPlume);
    }
  });

  wBone('neck_0', 'torso', [0, 68, 12], [-18, 18, 62, 92, 4, 32], (wg) => {
    wg.tube([[0, 68, 12, 7.0, 7.0, 7.0], [0, 86, 18, 6.5, 6.5, 6.5]], bellyScale);
    // Inflated glowing magenta-violet venom-fog throat sac
    wg.ellipsoid(0, 77, 22, 8.2, 9.5, 6.5, venomMagenta);
  });

  wBone('neck_1', 'neck_0', [0, 86, 18], [-16, 16, 80, 104, 10, 32], (wg) => {
    wg.tube([[0, 86, 18, 6.4, 6.4, 6.0], [0, 97, 23, 6.0, 5.8, 5.8]], abyssalViolet);
  });

  wBone('head', 'neck_1', [0, 97, 23], [-16, 16, 88, 112, 17, 48], (wg) => {
    wg.ellipsoid(0, 99, 29, 7.8, 6.0, 9.0, emeraldScale);
    wg.tube([[0, 98, 33, 6.0, 4.5, 5.5], [0, 97, 43, 3.6, 3.0, 4.0]], emeraldScale);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.8, 100, 33, 1.8, 2.0, 2.4, acidGold);
      wg.tube([[s * 3.2, 96, 40, 1.5, 1.5, 1.5], [s * 3.0, 89, 41, 0.8, 0.8, 0.8]], ivoryFang);
    }
  });

  wBone('jaw', 'head', [0, 93, 26], [-10, 10, 85, 97, 22, 53], (wg) => {
    wg.tube([[0, 93, 26, 5.0, 2.6, 4.0], [0, 91, 41, 2.8, 2.0, 3.5]], acidGold);
    // Forked magenta serpent tongue
    wg.line([[0, 92, 40], [0, 91, 46]], venomMagenta, 0.9);
    wg.line([[0, 91, 46], [-3, 90, 50]], venomMagenta, 0.8);
    wg.line([[0, 91, 46], [3, 90, 50]], venomMagenta, 0.8);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Swept iridescent head-crest plumes
    wBone(`ear_${side}`, 'head', [s * 5, 102, 26], [...xBox(2, 20), 98, 118, 6, 30], (wg) => {
      wg.tube([[s * 5, 102, 26, 2.2, 2.2, 2.2], [s * 15, 114, 10, 1.0, 1.0, 1.0]], cyanPlume);
      wg.tri([s * 5, 101, 25], [s * 15, 114, 10], [s * 11, 102, 13], abyssalViolet, venomMagenta, 0.8);
    });

    // Feathered cobra-hood miasma plume-wings
    wBone(`wing_${side}_inner`, 'neck_0', [s * 7, 78, 15], [...xBox(4, 34), 56, 98, 2, 24], (wg) => {
      wg.tube([[s * 7, 78, 15, 3.4, 3.4, 3.0], [s * 28, 90, 12, 2.6, 2.6, 2.4]], abyssalViolet);
      wg.tri([s * 7, 78, 15], [s * 28, 90, 12], [s * 14, 60, 10], abyssalViolet, cyanPlume, 0.9);
    });

    wBone(`wing_${side}_outer`, `wing_${side}_inner`, [s * 28, 90, 12], [...xBox(24, 58), 52, 106, -4, 18], (wg) => {
      const root = [s * 28, 90, 12];
      wg.tube([[...root, 2.5, 2.5, 2.4], [s * 53, 98, 5, 1.2, 1.2, 1.2]], emeraldScale);
      wg.tri(root, [s * 53, 98, 5], [s * 47, 76, 3], cyanPlume, venomMagenta, 0.85);
      wg.tri(root, [s * 47, 76, 3], [s * 34, 58, 5], abyssalViolet, cyanPlume, 0.85);
    });
  }

  wBone('tail_0', 'pelvis', [-20, 7, -18], [-28, -4, 0, 16, -42, -12], (wg) => {
    wg.tube([[-20, 7, -18, 6.6, 6.4, 6.6], [-10, 6, -36, 5.4, 5.2, 5.4]], emeraldScale);
  });
  wBone('tail_1', 'tail_0', [-10, 6, -36], [-17, 14, 1, 18, -57, -31], (wg) => {
    wg.tube([[-10, 6, -36, 5.2, 5.0, 5.2], [7, 10, -52, 4.0, 4.0, 4.0]], emeraldScale);
  });
  wBone('tail_2', 'tail_1', [7, 10, -52], [-14, 16, 5, 34, -74, -47], (wg) => {
    wg.tube([[7, 10, -52, 3.8, 3.8, 3.8], [0, 20, -65, 3.2, 3.2, 3.2]], abyssalViolet);
    for (let k = -2; k <= 2; k += 1) {
      wg.tri([0, 20, -64], [k * 5, 30 - Math.abs(k) * 2, -70], [k * 3, 21, -68], cyanPlume, venomMagenta, 0.8);
    }
  });

  return complete();
}

// 21. c8_end_prismhorn_monocular (晶角独目兽) — Cyclops prism-horn charger (`quadruped`, vs=0.024m, 20 nodes)
export function buildPrismhornMonocular(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.024, 'quadruped', ctx);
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
    for (const s of [-1, 1]) {
      wg.tube([[s * 6, 32, 49, 2.0, 2.0, 2.0], [s * 8, 39, 54, 0.9, 0.9, 0.9]], crystalWhite);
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
  const { wBone, complete } = createWorldRig(id, 0.024, 'quadruped', ctx);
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
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 55, 44, 1.8, 1.8, 2.0, solarGold);
      wg.tube([[s * 3.6, 48, 48, 1.5, 1.5, 1.5], [s * 3.5, 43, 49, 0.8, 0.8, 0.8]], lionFang);
    }
  });

  wBone('jaw', 'head', [0, 45, 37], [-10, 10, 35, 50, 32, 53], (wg) => {
    wg.tube([[0, 45, 37, 5.8, 3.2, 4.5], [0, 43, 48, 4.0, 2.6, 4.0]], tawnyBronze);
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

// 23. c8_end_silvercrest_galehawk (银冠裂风鹰) — Proud silver-crested storm raptor (`avian`, vs=0.024m, 19 nodes)
export function buildSilvercrestGalehawk(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.024, 'avian', ctx);
  const silverPlume = paint('feather', 0xdce6f2);
  const stormSlate = paint('feather', 0x3b4f6b);
  const galeCyan = paint('glaze', 0x4ef2e2);
  const raptorGold = paint('metal', 0xebb63b);
  const talonObsidian = paint('metal', 0x1e242e);

  wBone('pelvis', 'root', [0, 31, -7], [-16, 16, 18, 45, -23, 8], (wg) => {
    wg.ellipsoid(0, 31, -7, 10.5, 10.0, 13.0, stormSlate);
  });

  wBone('torso', 'pelvis', [0, 42, 4], [-18, 18, 28, 62, -10, 22], (wg) => {
    wg.tube(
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
    wg.tube([[0, 55, 10, 8.2, 8.0, 7.5], [0, 64, 14, 6.8, 6.8, 6.5]], silverPlume);
  });

  wBone('head', 'neck_0', [0, 64, 14], [-12, 12, 56, 86, -4, 36], (wg) => {
    wg.ellipsoid(0, 66, 18, 7.2, 6.8, 8.0, silverPlume);
    // Hooked golden storm-raptor upper beak
    wg.tube(
      [
        [0, 65, 24, 4.0, 3.8, 4.0],
        [0, 64, 30, 2.2, 2.5, 3.0],
        [0, 59, 32, 1.0, 1.4, 1.2],
      ],
      raptorGold
    );
    // Central razor-edged silver wind-cutter crest
    wg.tri([0, 70, 19], [0, 83, 1], [0, 68, 8], silverPlume, galeCyan, 1.0);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.5, 67, 21, 1.8, 1.8, 2.0, raptorGold);
    }
  });

  wBone('jaw', 'head', [0, 60, 19], [-7, 7, 55, 65, 16, 31], (wg) => {
    wg.tube([[0, 60, 19, 3.2, 2.0, 3.0], [0, 60, 27, 1.6, 1.4, 2.2]], raptorGold);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone(`ear_${side}`, 'head', [s * 5, 68, 15], [...xBox(3, 18), 64, 81, -2, 19], (wg) => {
      wg.tube([[s * 5, 68, 15, 2.0, 2.0, 2.0], [s * 14, 78, 2, 0.9, 0.9, 0.9]], galeCyan);
    });

    // Mantled layered feathered raptor wings
    wBone(`wing_${side}_inner`, 'torso', [s * 11, 50, 7], [...xBox(8, 41), 38, 72, -20, 16], (wg) => {
      wg.tube([[s * 11, 50, 7, 3.8, 3.8, 3.8], [s * 36, 66, 9, 3.2, 3.2, 3.2]], silverPlume);
      wg.tri([s * 11, 49, 7], [s * 36, 65, 8], [s * 22, 43, -15], silverPlume, stormSlate, 1.0);
      wg.tri([s * 22, 43, -15], [s * 36, 65, 8], [s * 37, 47, -15], stormSlate, galeCyan, 0.95);
    });

    wBone(`wing_${side}_outer`, `wing_${side}_inner`, [s * 36, 66, 9], [...xBox(32, 74), 38, 72, -28, 14], (wg) => {
      const wrist = [s * 36, 66, 9];
      wg.tube([[...wrist, 3.0, 3.0, 3.0], [s * 70, 56, -4, 1.3, 1.3, 1.3]], silverPlume);
      const tips = [
        [s * 70, 56, -4],
        [s * 65, 50, -14],
        [s * 56, 46, -21],
        [s * 44, 44, -22],
      ];
      for (let i = 0; i < tips.length - 1; i += 1) {
        wg.tri(wrist, tips[i], tips[i + 1], i % 2 === 0 ? silverPlume : stormSlate, galeCyan, 0.9);
      }
    });

    // Feathered tibia & golden-scaled taloned raptor tarsi grounded at y = 0
    wBone(`leg_B${side}_upper`, 'pelvis', [s * 8, 27, -4], [...xBox(2, 16), 11, 33, -11, 6], (wg) => {
      wg.tube([[s * 8, 27, -4, 4.8, 5.2, 4.8], [s * 9, 14, 1, 3.4, 3.4, 3.4]], silverPlume);
    });

    wBone(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 9, 14, 1], [...xBox(2, 17), 0, 19, -9, 13], (wg) => {
      wg.tube([[s * 9, 14, 1, 3.0, 3.0, 3.0], [s * 9, 3, 2, 2.8, 2.5, 2.8]], raptorGold);
      for (const dx of [-3, 0, 3]) {
        wg.tube([[s * 9 + dx, 2.5, 3, 1.4, 1.4, 1.4], [s * 9 + dx * 1.1, 1.0, 10, 0.9, 0.9, 0.9]], talonObsidian);
      }
      wg.tube([[s * 9, 2.5, 0, 1.4, 1.4, 1.4], [s * 9, 1.0, -7, 0.9, 0.9, 0.9]], talonObsidian);
    });
  }

  wBone('tail_0', 'pelvis', [0, 28, -18], [-10, 10, 19, 34, -36, -14], (wg) => {
    wg.tube([[0, 28, -18, 5.8, 4.0, 5.0], [0, 23, -32, 5.2, 3.2, 4.5]], stormSlate);
  });
  wBone('tail_1', 'tail_0', [0, 23, -32], [-13, 13, 14, 28, -49, -28], (wg) => {
    wg.tube([[0, 23, -32, 5.2, 3.0, 4.0], [0, 18, -45, 7.0, 2.6, 4.0]], silverPlume);
  });
  wBone('tail_2', 'tail_1', [0, 18, -45], [-19, 19, 9, 24, -66, -41], (wg) => {
    for (const s of [-1, 1]) {
      wg.tri([0, 18, -45], [s * 16, 13, -62], [s * 5, 15, -56], silverPlume, galeCyan, 0.95);
    }
  });

  return complete();
}

// 24. c8_end_abyssjaw_lanternwhale (渊颚灯笼鲸) — Bioluminescent abyssal angler-leviathan (`serpentine_aquatic`, vs=0.030m, 15 nodes)
export function buildAbyssjawLanternwhale(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.030, 'serpentine_aquatic', ctx);
  const trenchBlue = paint('scale', 0x10213b);
  const abyssalIndigo = paint('scale', 0x1f3d63);
  const throatPleat = paint('timber', 0x67809e);
  const lureCyan = paint('glaze', 0x3bf7ff);
  const lanternGold = paint('glaze', 0xffe46b);
  const whaleFang = paint('endgrain', 0xf2ece1);

  const whaleShade = (x, y, z) => {
    if (y < 14) return throatPleat(x, y, z);
    if (Math.abs(y - 24) <= 2 && Math.abs(z) % 8 < 3) return lureCyan(x, y, z);
    return y > 32 ? trenchBlue(x, y, z) : abyssalIndigo(x, y, z);
  };

  wBone('torso', 'root', [0, 24, 6], [-26, 26, 0, 48, -28, 38], (wg) => {
    wg.ellipsoid(0, 24, 6, 21.5, 19.0, 29.0, whaleShade);
    // Twin ventral armored keel skids touching y = 0 cleanly
    for (const s of [-1, 1]) {
      wg.box(s * 8 - 2, 0, -6, s * 8 + 2, 7, 18, trenchBlue);
    }
  });

  wBone('fin_dorsal', 'torso', [0, 41, -4], [-5, 5, 38, 62, -23, 3], (wg) => {
    wg.tri([0, 41, 0], [0, 59, -19], [0, 41, -15], trenchBlue, lureCyan, 1.1);
  });

  wBone('head', 'torso', [0, 27, 31], [-22, 22, 14, 47, 25, 63], (wg) => {
    wg.ellipsoid(0, 29, 43, 18.0, 14.5, 16.5, trenchBlue);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 15, 29, 45, 2.4, 2.4, 2.8, lanternGold);
      for (const z of [39, 45, 51, 56]) {
        wg.tube([[s * (13 - (z - 39) * 0.35), 19, z, 1.6, 1.6, 1.6], [s * (12 - (z - 39) * 0.35), 14, z, 0.8, 0.8, 0.8]], whaleFang);
      }
    }
  });

  // Cavernous fanged abyssal angler lower jaw
  wBone('jaw', 'head', [0, 16, 30], [-20, 20, 4, 26, 25, 67], (wg) => {
    wg.tube(
      [
        [0, 16, 30, 15.5, 5.5, 6.0],
        [0, 11, 46, 14.5, 5.0, 10.0],
        [0, 15, 61, 9.5, 4.5, 5.5],
      ],
      throatPleat
    );
    for (const s of [-1, 1]) {
      for (const z of [38, 44, 50, 56, 61]) {
        const x = s * (13 - (z - 38) * 0.3);
        wg.tube([[x, 14, z, 1.8, 1.8, 1.8], [x * 0.92, 22, z - 1, 0.9, 0.9, 0.9]], whaleFang);
      }
    }
  });

  // Overarching bioluminescent angler stalk & lantern orb
  wBone('lure_stalk', 'head', [0, 41, 43], [-6, 6, 38, 62, 39, 76], (wg) => {
    wg.tube(
      [
        [0, 41, 43, 3.0, 3.0, 3.0],
        [0, 57, 56, 2.2, 2.2, 2.2],
        [0, 49, 72, 1.8, 1.8, 1.8],
      ],
      abyssalIndigo
    );
  });

  wBone('lure_bulb', 'lure_stalk', [0, 49, 72], [-10, 10, 34, 57, 65, 81], (wg) => {
    wg.ellipsoid(0, 47, 73, 5.8, 6.5, 5.8, lureCyan);
    wg.ellipsoid(0, 47, 75, 3.4, 3.8, 3.4, lanternGold);
    for (const dx of [-3, 0, 3]) {
      wg.line([[dx, 42, 73], [dx * 1.3, 36, 71]], lureCyan, 0.9);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xBox = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    wBone(`ear_${side}`, 'head', [s * 16, 23, 40], [...xBox(13, 29), 10, 27, 30, 44], (wg) => {
      wg.tube([[s * 16, 23, 40, 2.0, 2.0, 2.0], [s * 26, 13, 34, 1.0, 1.0, 1.0]], lureCyan);
    });

    // Swept pectoral flippers
    wBone(`wing_${side}_inner`, 'torso', [s * 19, 17, 12], [...xBox(16, 53), 4, 22, -16, 18], (wg) => {
      wg.tube([[s * 19, 17, 12, 4.2, 2.5, 5.5], [s * 49, 7, -10, 2.0, 1.4, 3.0]], trenchBlue);
      wg.tri([s * 19, 17, 14], [s * 49, 7, -10], [s * 23, 14, -8], abyssalIndigo, lureCyan, 1.0);
    });
  }

  wBone('pelvis', 'torso', [0, 23, -21], [-18, 18, 10, 37, -48, -16], (wg) => {
    wg.tube([[0, 23, -21, 15.0, 13.5, 8.0], [0, 22, -43, 11.0, 10.0, 8.0]], whaleShade);
  });

  wBone('tail_0', 'pelvis', [0, 22, -43], [-14, 14, 12, 33, -67, -38], (wg) => {
    wg.tube([[0, 22, -43, 10.5, 9.5, 6.0], [0, 22, -62, 7.5, 7.0, 6.0]], abyssalIndigo);
  });

  wBone('tail_1', 'tail_0', [0, 22, -62], [-10, 10, 14, 30, -84, -57], (wg) => {
    wg.tube([[0, 22, -62, 7.2, 6.8, 5.5], [0, 22, -80, 4.8, 4.5, 5.0]], trenchBlue);
  });

  wBone('tail_2', 'tail_1', [0, 22, -80], [-36, 36, 17, 27, -104, -76], (wg) => {
    wg.ellipsoid(0, 22, -82, 5.5, 3.0, 5.0, trenchBlue);
    for (const s of [-1, 1]) {
      wg.tri([0, 22, -80], [s * 33, 22, -100], [s * 8, 22, -93], trenchBlue, lureCyan, 1.05);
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
  c8_end_storm_azurewyvern: Object.freeze({ build: buildStormAzurewyvern, vs: 0.028, span: [173, 91, 172] }),
  c8_end_rediron_moltencrab: Object.freeze({ build: buildRedironMoltencrab, vs: 0.028, span: [127, 58, 94] }),
  c8_end_frostbone_archmammoth: Object.freeze({ build: buildFrostboneArchmammoth, vs: 0.03, span: [53, 105, 157] }),
  c8_end_venomfog_plumeserpent: Object.freeze({ build: buildVenomfogPlumeserpent, vs: 0.026, span: [109, 116, 121] }),
  c8_end_prismhorn_monocular: Object.freeze({ build: buildPrismhornMonocular, vs: 0.024, span: [47, 68, 165] }),
  c8_end_embermane_flamelion: Object.freeze({ build: buildEmbermaneFlamelion, vs: 0.024, span: [51, 79, 135] }),
  c8_end_silvercrest_galehawk: Object.freeze({ build: buildSilvercrestGalehawk, vs: 0.024, span: [143, 84, 96] }),
  c8_end_abyssjaw_lanternwhale: Object.freeze({ build: buildAbyssjawLanternwhale, vs: 0.03, span: [103, 61, 180] }),
});

export function upgradePart1EndgameEntry(entry) {
  const cfg = PART1_ENDGAME_CONFIGS[entry.id];
  if (!cfg) return entry;
  const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span);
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
