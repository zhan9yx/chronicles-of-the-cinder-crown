/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 03 (Carbon-04): Part 1/2 V3 Mastercraft resculpts for
 * pack_c6_mh_monster_ecology_parts — all 24 ecological monster carvable trophies
 * and natural field-track specimen dioramas (`small_props_culinary_relics`).
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero external IP terms, and zero module-top-level Three.js or VoxelCraftGrid allocations.
 * - <= 0.007m micro-voxel pitch, <= 3 draw calls, >= 16 coherent material tones,
 *   single 6-connected component, and full backwards compatibility via `budgetVariant`.
 */

import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.007; // 7mm museum-grade specimen pitch (<= 0.008m rule ceiling)
const VS_FINE = 0.0065; // 6.5mm pitch for delicate blades, feathers, and cocoons

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';

/* ============================================================================
 * 1. Shared Quantized Anatomical & Geological Material Painters
 * ========================================================================== */

const walnutWood = paint('timber', 0x4b2e1e);
const oakWood = paint('timber', 0x764c2f);
const driftWood = paint('timber', 0x5c4634);
const boneIvory = paint('endgrain', 0xede0c8);
const agedBone = paint('endgrain', 0xcab899);
const marrowGlaze = paint('glaze', 0x74191e);
const muscleFascia = paint('fur', 0xa62626);

const chasedBrass = paint('metal', 0xd8a23d);
const forgedIron = paint('metal', 0x353b46);
const darkSteel = paint('metal', 0x4c5462);
const brightSteel = paint('metal', 0x9aa6b6);
const obsidianGlass = paint('metal', 0x202332);

const crimsonVelvet = paint('silk', 0x731c28);
const hunterVerdeCloth = paint('silk', 0x264e3a);
const hempCord = paint('thatch', 0x9f7844);

const basaltStone = paint('ashlar', 0x3f3d3c);
const slateStone = paint('ashlar', 0x4e5c6c);
const sandstoneRock = paint('ashlar', 0xa46c34);
const duneSand = paint('tile', 0xd19748);
const forestMud = paint('tile', 0x3a2b20);
const mireMud = paint('tile', 0x2a2623);
const mossTuft = paint('thatch', 0x437829);
const snowCrust = paint('plaster', 0xe2ebf3);
const glacierIce = paint('glaze', 0x4ca3d8);

/* ============================================================================
 * 2. Shared Specimen Pedestal, Field-Track Terrain & Anatomy Helpers
 * ========================================================================== */

function finishSpecimen(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/**
 * Sculpts a beveled octagonal Hunter's Guild walnut-and-brass trophy specimen mount
 * grounded at y = 0, with velvet inset pad, brass guild nameplate, and iron cradle struts.
 */
function buildTrophyMount(g, cx, cz, rx, rz, linerPaint = crimsonVelvet, strutOffsets = [-10, 10]) {
  for (let y = 0; y <= 7; y += 1) {
    const shrink = y >= 5 ? y - 4 : 0;
    const arx = rx - shrink;
    const arz = rz - shrink;
    const matFn = y === 3 ? chasedBrass : y >= 5 ? oakWood : walnutWood;
    const matKey = y === 3 ? MAT_METAL : 1;
    for (let dz = -arz; dz <= arz; dz += 1) {
      for (let dx = -arx; dx <= arx; dx += 1) {
        const u = Math.abs(dx) / Math.max(1, arx);
        const v = Math.abs(dz) / Math.max(1, arz);
        if (u <= 1 && v <= 1 && u + v <= 1.48) {
          g.set(cx + dx, y, cz + dz, matFn(cx + dx, y, cz + dz), matKey);
        }
      }
    }
  }
  // Inset velvet specimen cushion at y = 8
  const lrx = Math.max(6, rx - 6);
  const lrz = Math.max(6, rz - 6);
  for (let dz = -lrz; dz <= lrz; dz += 1) {
    for (let dx = -lrx; dx <= lrx; dx += 1) {
      const u = Math.abs(dx) / lrx;
      const v = Math.abs(dz) / lrz;
      if (u + v <= 1.42) {
        g.set(cx + dx, 8, cz + dz, linerPaint(cx + dx, 8, cz + dz));
      }
    }
  }
  // Front chased-brass guild rank plaque (+Z face)
  const pz = cz + rz - 1;
  g.box(cx - 8, 2, pz, cx + 8, 6, pz + 1, chasedBrass, MAT_METAL);
  relief(g, cx - 9, 1, pz + 1, 18, 6, oakWood);

  // Corner brass rivets
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rvx = cx + sx * Math.round(rx * 0.68);
      const rvz = cz + sz * Math.round(rz * 0.68);
      g.box(rvx - 1, 7, rvz - 1, rvx + 1, 9, rvz + 1, chasedBrass, MAT_METAL);
    }
  }

  // Forged-iron specimen support cradles rising from y = 8 to bridge solidly into the trophy
  for (const off of strutOffsets) {
    g.box(cx + off - 1, 8, cz - 2, cx + off + 1, 15, cz + 2, forgedIron, MAT_METAL);
    strand(
      g,
      [
        [cx + off - 5, 15, cz],
        [cx + off, 12, cz],
        [cx + off + 5, 15, cz],
      ],
      forgedIron,
      1.2,
      MAT_METAL
    );
  }
}

/**
 * Sculpts an organic multi-layered geological field-track sample slab grounded at y = 0.
 */
function buildTerrainTrackSlab(g, cx, cz, rx, rz, topH, basePaint, topPaint, rimPaint) {
  for (let dz = -rz; dz <= rz; dz += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wobble = 1 + 0.08 * Math.sin(ang * 3 + 0.7) + 0.05 * Math.cos(ang * 5);
      const norm = Math.hypot(dx / (rx * wobble), dz / (rz * wobble));
      if (norm > 1.0) continue;
      const h = Math.max(3, Math.round(topH * (1 - 0.32 * Math.pow(norm, 2.4)) + 1.4 * Math.sin(dx * 0.25 + dz * 0.2)));
      for (let y = 0; y <= h; y += 1) {
        const fn = y <= 3 ? basePaint : y >= h - 1 && norm > 0.78 ? rimPaint : topPaint;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
  // Hunter's brass survey scale marker pin staked at front-right corner
  const px = cx + Math.round(rx * 0.62);
  const pz = cz + Math.round(rz * 0.58);
  g.box(px, 2, pz, px + 1, topH + 7, pz + 1, chasedBrass, MAT_METAL);
  g.box(px - 2, topH + 5, pz, px + 3, topH + 8, pz + 1, crimsonVelvet);
}

/**
 * Sculpts a 4-layer anatomical severed cross-section face (outer hide -> muscle -> cortical bone -> marrow).
 */
function stampAnatomicSeverance(g, cx, cy, cz, rOuter, axis, hidePaint) {
  const rCeil = Math.ceil(rOuter);
  for (let dv = -rCeil; dv <= rCeil; dv += 1) {
    for (let du = -rCeil; du <= rCeil; du += 1) {
      const d = Math.hypot(du, dv);
      if (d > rOuter) continue;
      const fn =
        d <= rOuter * 0.26
          ? marrowGlaze
          : d <= rOuter * 0.56
            ? boneIvory
            : d <= rOuter * 0.84
              ? muscleFascia
              : hidePaint;
      if (axis === 'z') {
        const x = Math.round(cx + du);
        const y = Math.round(cy + dv);
        const z = Math.round(cz);
        g.set(x, y, z, fn(x, y, z));
      } else if (axis === 'x') {
        const x = Math.round(cx);
        const y = Math.round(cy + dv);
        const z = Math.round(cz + du);
        g.set(x, y, z, fn(x, y, z));
      } else {
        const x = Math.round(cx + du);
        const y = Math.round(cy);
        const z = Math.round(cz + dv);
        g.set(x, y, z, fn(x, y, z));
      }
    }
  }
}

/**
 * Sculpts a smooth tapered organic horn, spine, claw, or stalk along 3D control points `[x, y, z, rx, ry?, rz?]`.
 */
function sculptTaperedCurve(g, pts, colorFn, matKey = 1) {
  for (let s = 0; s < pts.length - 1; s += 1) {
    const a = pts[s];
    const b = pts[s + 1];
    const steps = Math.max(8, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.5));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
      const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
      if (rx <= 0.85 && ry <= 0.85 && rz <= 0.85) {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        g.set(ix, iy, iz, typeof colorFn === 'function' ? colorFn(ix, iy, iz, t) : colorFn, matKey);
      } else {
        g.ellipsoid(x, y, z, rx, ry, rz, colorFn, matKey);
      }
    }
  }
}

/* ============================================================================
 * 3. Twenty-Four Bespoke Ecological Monster Trophies & Field Tracks
 * ========================================================================== */

// 1. c6_mhe_part_cragback_lizard — 巨蜥锤尾
function buildPartCragbackLizard(id, ctx) {
  const g = grid(84, 58, 96, VS);
  const cragScale = paint('scale', 0x4b4640);
  const basaltPlate = paint('ashlar', 0x2f2c2a);
  const hideUnder = paint('scale', 0x6e6559);
  buildTrophyMount(g, 42, 48, 28, 36, hunterVerdeCloth, [-8, 8]);

  // Mossy rock bed & amber mineral cluster on mount
  g.ellipsoid(30, 10, 56, 7, 3, 6, mossTuft);
  sculptTaperedCurve(g, [[54, 9, 58, 2.8], [58, 17, 61, 1.0]], 0xf59e0b, MAT_GLOW);

  // Muscular severed tail base (+Z) sweeping into massive armored basalt tail-club (-Z)
  sculptTaperedCurve(
    g,
    [
      [42, 19, 76, 8.5, 7.5, 4.0],
      [42, 18, 56, 9.5, 8.0, 5.0],
      [42, 21, 34, 15.5, 11.5, 13.0],
      [42, 22, 19, 11.0, 8.5, 8.0],
    ],
    (x, y, z) => (y < 17 ? hideUnder(x, y, z) : cragScale(x, y, z))
  );
  stampAnatomicSeverance(g, 42, 19, 79, 8.2, 'z', hideUnder);

  // Tiered overlapping basalt dorsal armor scutes & glowing amber mineral seams
  for (let row = 0; row < 5; row += 1) {
    const zc = 22 + row * 10;
    const w = row < 3 ? 13 - row : 8;
    const topY = row < 3 ? 33 - row : 28;
    g.ellipsoid(42, topY, zc, w, 3.5, 5.5, basaltPlate);
    g.box(42 - 2, topY + 2, zc - 2, 42 + 2, topY + 3, zc + 2, 0xf59e0b, MAT_GLOW);
  }
  // Six heavy bone-tipped lateral & dorsal crag spikes on the tail hammer
  for (const [sx, sy, sz, tx, ty, tz] of [
    [28, 22, 34, 14, 26, 30],
    [56, 22, 34, 70, 26, 30],
    [30, 23, 22, 17, 28, 16],
    [54, 23, 22, 67, 28, 16],
    [38, 31, 30, 34, 46, 25],
    [46, 31, 24, 50, 48, 18],
  ]) {
    sculptTaperedCurve(g, [[sx, sy, sz, 3.6], [tx, ty, tz, 0.9]], boneIvory);
  }
  return finishSpecimen(id, g, ctx);
}

// 2. c6_mhe_part_frosthorn_stag — 古鹿霜角
function buildPartFrosthornStag(id, ctx) {
  const g = grid(84, 114, 78, VS);
  const frostFur = paint('fur', 0x677789);
  const cryoHorn = paint('timber', 0x5ca9d6);
  const rimeCrystal = paint('glaze', 0x9ce3ff);
  buildTrophyMount(g, 42, 39, 26, 25, crimsonVelvet, [0]);

  // Fur-wrapped frontal pedicle & ringed antler coronet burr with cryo-ring cut face
  g.ellipsoid(40, 12, 39, 10, 4.5, 10, frostFur);
  lathe(g, 40, 39, [[13, 8.5], [16, 9.5], [19, 7.5]], boneIvory);
  stampAnatomicSeverance(g, 40, 9, 39, 7.5, 'y', frostFur);

  // Sweeping helical main frost-antler beam rising to y = 106
  sculptTaperedCurve(
    g,
    [
      [40, 18, 39, 5.5],
      [32, 38, 45, 4.6],
      [29, 62, 38, 3.8],
      [38, 86, 30, 2.8],
      [50, 106, 25, 1.1],
    ],
    (x, y, z) => (y > 76 ? rimeCrystal(x, y, z) : y > 36 ? cryoHorn(x, y, z) : boneIvory(x, y, z))
  );
  // Four branching crystalline brow, bez, trez, and royal crown tines + hoarfrost icicles
  const tines = [
    [[34, 33, 44, 3.4], [20, 44, 56, 2.2], [15, 55, 62, 0.9]],
    [[30, 52, 41, 3.0], [46, 65, 52, 2.0], [58, 78, 56, 0.9]],
    [[32, 70, 35, 2.6], [18, 86, 28, 1.7], [13, 98, 22, 0.8]],
    [[41, 89, 29, 2.2], [58, 98, 36, 1.4], [66, 108, 40, 0.8]],
  ];
  for (const branch of tines) {
    sculptTaperedCurve(g, branch, rimeCrystal);
    const tip = branch[branch.length - 1];
    g.ellipsoid(tip[0], tip[1], tip[2], 1.4, 1.8, 1.4, 0xd8f8ff, MAT_GLOW);
    // Hanging rime-ice crystal spur underneath tine
    strand(g, [[branch[1][0], branch[1][1], branch[1][2]], [branch[1][0], branch[1][1] - 8, branch[1][2]]], 0xb8f0ff, 0.9, MAT_GLOW);
  }
  return finishSpecimen(id, g, ctx);
}

// 3. c6_mhe_part_redscale_wyvern — 飞龙赤鳞
function buildPartRedscaleWyvern(id, ctx) {
  const g = grid(82, 88, 68, VS);
  const wyvernScale = paint('scale', 0xa91d1d);
  const brightCrimson = paint('scale', 0xd93829);
  const charKeel = paint('ashlar', 0x2a1817);
  buildTrophyMount(g, 41, 34, 27, 22, hunterVerdeCloth, [-9, 9]);

  // Scorched basalt cradle & hooked ivory wing-claw spur on right side
  g.ellipsoid(41, 12, 34, 17, 4.5, 11, basaltStone);
  sculptTaperedCurve(
    g,
    [
      [53, 13, 38, 3.8],
      [62, 22, 44, 2.6],
      [66, 33, 40, 1.1],
    ],
    boneIvory
  );

  // Overlapping fan of 3 serrated crimson wyvern reverse-scales (central prime plate + 2 flanking plates)
  const plates = [
    { cx: 26, topY: 56, zOff: 31, halfW: 11, tiltX: -0.25 },
    { cx: 56, topY: 54, zOff: 31, halfW: 11, tiltX: 0.25 },
    { cx: 41, topY: 80, zOff: 35, halfW: 16, tiltX: 0 },
  ];
  for (const pl of plates) {
    for (let y = 13; y <= pl.topY; y += 1) {
      const t = (y - 13) / Math.max(1, pl.topY - 13);
      const bulge = Math.sin(t * Math.PI * 0.88);
      const hw = Math.max(1, Math.round(pl.halfW * (1 - Math.pow(t, 1.55)) * (0.65 + 0.45 * bulge)));
      const serrate = y % 5 === 0 ? 1 : 0;
      const rowCx = pl.cx + Math.round((y - 13) * pl.tiltX);
      const rowZ = pl.zOff - Math.round(t * 7);
      for (let dx = -hw - serrate; dx <= hw + serrate; dx += 1) {
        const edge = Math.abs(dx) >= hw - 1;
        const keel = Math.abs(dx) <= 2;
        const archZ = rowZ + Math.round((1 - (dx * dx) / Math.max(1, (hw + 2) * (hw + 2))) * 3);
        const fn = keel ? charKeel : edge ? brightCrimson : wyvernScale;
        g.box(rowCx + dx, y, archZ - 1, rowCx + dx, y, archZ + 1, fn);
      }
      if (pl.tiltX === 0 && y % 6 === 0 && y < pl.topY - 6) {
        g.set(rowCx, y, rowZ + 4, 0xff8c24, MAT_GLOW);
      }
    }
  }
  return finishSpecimen(id, g, ctx);
}

// 4. c6_mhe_part_mire_king_crab — 蟹王巨螯
function buildPartMireKingCrab(id, ctx) {
  const g = grid(74, 68, 98, VS);
  const crabShell = paint('scale', 0xa63918);
  const crabBelly = paint('glaze', 0xd67c3e);
  const swampAlgae = paint('thatch', 0x4b7728);
  buildTrophyMount(g, 37, 49, 24, 36, crimsonVelvet, [-7, 7]);

  // Severed carpus joint (-Z) & massive swollen crusher propodus + fixed lower finger (+Z)
  sculptTaperedCurve(
    g,
    [
      [37, 20, 16, 9.0, 8.0, 4.0],
      [37, 21, 38, 14.5, 11.5, 10.0],
      [37, 19, 62, 10.5, 7.5, 9.0],
      [37, 17, 85, 3.2, 3.0, 4.0],
    ],
    (x, y, z) => (y < 18 ? crabBelly(x, y, z) : crabShell(x, y, z))
  );
  stampAnatomicSeverance(g, 37, 20, 13, 8.4, 'z', crabShell);

  // High-arched movable upper dactyl pincer gaping open above the crushing bite
  sculptTaperedCurve(
    g,
    [
      [37, 29, 38, 9.5, 7.0, 6.0],
      [37, 45, 58, 7.5, 6.5, 6.0],
      [37, 42, 76, 5.2, 5.0, 5.0],
      [37, 27, 88, 2.0, 2.4, 2.2],
    ],
    crabShell
  );
  // Interlocking white molar crushing denticles along upper & lower jaw margins
  for (const tz of [54, 61, 68, 75, 81]) {
    g.ellipsoid(37, 24, tz, 3.2, 2.4, 2.2, boneIvory);
    g.ellipsoid(37, 36 - Math.floor((tz - 54) * 0.2), tz, 2.8, 2.2, 2.0, agedBone);
  }
  // Barnacles, dorsal chitin spines, and swamp algae patches on upper carapace
  for (const [bx, by, bz] of [
    [29, 31, 34],
    [45, 30, 42],
    [35, 50, 58],
    [41, 48, 66],
  ]) {
    g.ellipsoid(bx, by, bz, 3.5, 2.5, 3.5, swampAlgae);
    lathe(g, bx + 2, bz - 2, [[by, 2.4], [by + 3, 1.4]], boneIvory);
  }
  return finishSpecimen(id, g, ctx);
}

// 5. c6_mhe_part_prism_beetle — 甲虫晶壳
function buildPartPrismBeetle(id, ctx) {
  const g = grid(80, 72, 88, VS_FINE);
  const prismTeal = paint('glaze', 0x188fa8);
  const prismIndigo = paint('metal', 0x4643b5);
  const darkChitin = paint('scale', 0x1d233a);
  buildTrophyMount(g, 40, 44, 26, 31, crimsonVelvet, [-9, 9]);

  // Iron mounting stanchions rising from y = 8 cushion directly into the vaulted elytra & horn base
  for (const [sx, sz, topY] of [[31, 38, 28], [49, 38, 28], [40, 62, 26]]) {
    g.box(sx - 1, 8, sz - 1, sx + 1, topY, sz + 1, forgedIron, MAT_METAL);
  }
  // Vaulted hollow iridescent beetle elytra dome angled forward on iron struts
  for (let z = 18; z <= 68; z += 1) {
    const tz = (z - 18) / 50;
    const hw = Math.max(4, Math.round(21 * Math.sin(Math.max(0.12, tz * Math.PI * 0.92))));
    const archBase = 15 + Math.round(tz * 8);
    const archRise = Math.round(18 * Math.sin(Math.max(0.15, tz * Math.PI * 0.9)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const u = Math.abs(dx) / Math.max(1, hw);
      const yTop = archBase + Math.round(archRise * (1 - u * u));
      const isSeam = Math.abs(dx) <= 1;
      const isFacet = (Math.abs(dx) + Math.floor(z / 5)) % 6 === 0;
      const fn = isSeam ? darkChitin : isFacet ? prismIndigo : prismTeal;
      g.box(40 + dx, yTop - 2, z, 40 + dx, yTop, z, fn, isFacet ? MAT_METAL : 1);
    }
  }
  // Crystalline dorsal prism ridges & forked rhino-beetle horn crown at front (+Z)
  for (const cz of [28, 38, 48, 58]) {
    sculptTaperedCurve(g, [[40, 32, cz, 3.0], [40, 46, cz - 3, 1.0]], 0x56f0ff, MAT_GLOW);
  }
  sculptTaperedCurve(
    g,
    [
      [40, 22, 64, 5.0],
      [40, 38, 74, 3.2],
      [40, 54, 79, 2.0],
    ],
    prismIndigo,
    MAT_METAL
  );
  for (const s of [-1, 1]) {
    sculptTaperedCurve(g, [[40, 52, 78, 1.8], [40 + s * 9, 63, 81, 0.9]], 0x7ef9ff, MAT_GLOW);
  }
  return finishSpecimen(id, g, ctx);
}

// 6. c6_mhe_track_shadow_strigibear — 枭熊爪痕 (field_track)
function buildTrackShadowStrigibear(id, ctx) {
  const g = grid(90, 66, 84, VS);
  const barkPaint = paint('timber', 0x4a311e);
  const heartRings = paint('endgrain', 0xc89d66);
  const darkPlume = paint('feather', 0x3b2b63);
  const silverPlume = paint('feather', 0x9b8ec4);
  buildTerrainTrackSlab(g, 45, 42, 37, 34, 11, basaltStone, forestMud, mossTuft);

  // Deep 4-toed giant bear-talon paw impression stamped into the front forest mud (+Z)
  g.ellipsoid(44, 11, 55, 11, 3.5, 8, (x, y, z) => forestMud(x, y, z));
  g.clearBox(37, 8, 51, 51, 14, 59);
  for (const tx of [34, 40, 47, 53]) {
    g.clearBox(tx - 2, 8, 61, tx + 2, 14, 67);
    g.set(tx, 7, 65, 0x1a1412);
  }

  // Weathered mossy forest stump on rear half (-Z) raked by 4 deep splintered diagonal claw gouges
  for (let y = 10; y <= 54; y += 1) {
    const r = Math.round(18 - (y - 10) * 0.08);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const flute = 1 + 0.09 * Math.sin(Math.atan2(dz, dx) * 7);
        if (Math.hypot(dx, dz) <= r * flute) {
          const fn = y >= 52 && Math.hypot(dx, dz) < r - 2 ? heartRings : barkPaint;
          g.set(43 + dx, y, 29 + dz, fn(43 + dx, y, 29 + dz));
        }
      }
    }
  }
  g.ellipsoid(27, 53, 27, 6, 2.5, 5, mossTuft);
  g.ellipsoid(60, 28, 30, 4.5, 1.8, 4.5, paint('glaze', 0xd67e28));

  // Carve 4 deep diagonal claw slashes across front bark face + raw pale sapwood lips
  for (const gx of [33, 39, 45, 51]) {
    for (let s = 0; s <= 22; s += 1) {
      const cx = Math.round(gx - 3 + s * 0.32);
      const cy = 20 + s;
      g.clearBox(cx - 1, cy, 42, cx + 1, cy + 1, 49);
      g.set(cx + 2, cy, 44, boneIvory(cx + 2, cy, 44));
    }
  }
  // Snagged shadow-strigibear contour feathers & fur tuft caught on the lower bark splinter
  sculptTaperedCurve(g, [[53, 21, 44, 1.5], [63, 29, 49, 2.8, 1.2, 2.2], [70, 36, 52, 0.9]], darkPlume);
  sculptTaperedCurve(g, [[51, 19, 45, 1.2], [58, 24, 51, 2.0, 1.0, 1.8], [63, 28, 54, 0.8]], silverPlume);
  return finishSpecimen(id, g, ctx);
}

// 7. c6_mhe_part_thunder_mane_lion — 山狮雷鬃
function buildPartThunderManeLion(id, ctx) {
  const g = grid(84, 96, 80, VS_FINE);
  const goldMane = paint('fur', 0xd89b1c);
  const darkMane = paint('fur', 0x7c4d12);
  const beeswaxCuff = paint('glaze', 0x9e5a16);
  buildTrophyMount(g, 42, 40, 27, 26, crimsonVelvet, [-7, 7]);

  // Insulated beeswax-and-leather binding collar + curved thunder-lion canine fang beside it
  lathe(g, 39, 39, [[9, 11], [15, 12], [21, 9.5]], beeswaxCuff);
  lathe(g, 39, 39, [[13, 12.6], [15, 12.6]], chasedBrass, MAT_METAL);
  sculptTaperedCurve(g, [[56, 10, 44, 4.0], [63, 24, 48, 2.6], [61, 38, 45, 0.9]], boneIvory);

  // Nine spiky charged golden & electric-blue storm-mane plumes fanning upward
  const locks = [
    [39, 89, 39, true],
    [22, 76, 44, false],
    [56, 78, 36, false],
    [28, 82, 25, true],
    [51, 80, 53, false],
    [16, 60, 33, false],
    [62, 62, 47, true],
    [34, 68, 56, false],
    [45, 70, 23, false],
  ];
  for (const [tx, ty, tz, isCharged] of locks) {
    sculptTaperedCurve(
      g,
      [
        [39, 20, 39, 4.5],
        [Math.round((39 + tx) * 0.52), Math.round((20 + ty) * 0.54), Math.round((39 + tz) * 0.52), 3.1],
        [tx, ty, tz, 0.9],
      ],
      (x, y, z) => (y < 36 ? darkMane(x, y, z) : goldMane(x, y, z))
    );
    if (isCharged) {
      strand(
        g,
        [
          [39, 26, 39],
          [Math.round((39 + tx) * 0.5) + 3, Math.round((24 + ty) * 0.52), Math.round((39 + tz) * 0.5) - 2],
          [tx, ty + 2, tz],
        ],
        0x52e5ff,
        0.9,
        MAT_GLOW
      );
    }
  }
  return finishSpecimen(id, g, ctx);
}

// 8. c6_mhe_part_magmacore_tortoise — 铁龟熔核
function buildPartMagmacoreTortoise(id, ctx) {
  const g = grid(84, 72, 84, VS);
  const ironScute = paint('metal', 0x2e3138);
  const slagCrust = paint('ashlar', 0x4d3a34);
  const magmaGlaze = paint('glaze', 0xe85d1a);
  buildTrophyMount(g, 42, 42, 28, 28, hunterVerdeCloth, [-10, 10]);

  // Basalt & iron cradle pillars rising from y = 8 cushion into the domed tortoise carapace
  g.ellipsoid(42, 14, 42, 14, 8, 14, basaltStone);
  for (const sx of [28, 56]) {
    for (const sz of [32, 52]) {
      g.box(sx - 1, 8, sz - 1, sx + 1, 24, sz + 1, forgedIron, MAT_METAL);
    }
  }
  // Domed hexagonal black-iron tortoise carapace plate split by glowing molten fissures
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const hexR = Math.max(Math.abs(dx), Math.round(Math.abs(dx) * 0.5 + Math.abs(dz) * 0.88));
      if (hexR > 23) continue;
      const domeY = 14 + Math.round(16 * (1 - (hexR / 24) * (hexR / 24)));
      const inCrack = Math.abs(dx - dz * 0.4) <= 2 || Math.abs(dz + dx * 0.5) <= 2;
      if (inCrack && hexR < 18) {
        g.box(42 + dx, domeY - 4, 42 + dz, 42 + dx, domeY - 1, 42 + dz, 0xffaa2b, MAT_GLOW);
      } else {
        const ring = hexR % 6 === 0 ? slagCrust : ironScute;
        g.box(42 + dx, domeY - 4, 42 + dz, 42 + dx, domeY, 42 + dz, ring, hexR % 6 === 0 ? 1 : MAT_METAL);
      }
    }
  }
  // Pulsing faceted volcanic magmacore crystal erupting from the central carapace breach
  g.ellipsoid(42, 34, 42, 10, 13, 10, magmaGlaze);
  sculptTaperedCurve(g, [[42, 32, 42, 7.0], [42, 59, 42, 1.2]], 0xffcf48, MAT_GLOW);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    sculptTaperedCurve(
      g,
      [
        [42 + Math.cos(a) * 11, 24, 42 + Math.sin(a) * 11, 3.4],
        [42 + Math.cos(a) * 15, 42, 42 + Math.sin(a) * 15, 1.4],
      ],
      ironScute,
      MAT_METAL
    );
  }
  return finishSpecimen(id, g, ctx);
}

// 9. c6_mhe_part_thorn_sand_scorpion — 沙蝎毒针
function buildPartThornSandScorpion(id, ctx) {
  const g = grid(76, 94, 88, VS_FINE);
  const sandChitin = paint('scale', 0xc0883b);
  const darkAculeus = paint('metal', 0x261c2e);
  const amethystToxin = paint('glaze', 0x9d3be0);
  buildTrophyMount(g, 38, 44, 24, 30, crimsonVelvet, [-7, 7]);

  // Three segmented desert-ochre metasoma tail rings curving up into swollen venom telson & amethyst hook
  const segs = [
    [38, 17, 24, 8.5],
    [38, 28, 27, 7.8],
    [38, 44, 31, 7.0],
    [38, 62, 40, 9.2], // swollen telson venom bulb
  ];
  sculptTaperedCurve(g, segs, sandChitin);
  stampAnatomicSeverance(g, 38, 17, 17, 7.5, 'z', sandChitin);

  // Lateral thorn spines on each metasoma segment
  for (const [sy, sz] of [
    [24, 26],
    [38, 29],
    [53, 35],
  ]) {
    for (const s of [-1, 1]) {
      sculptTaperedCurve(g, [[38 + s * 6, sy, sz, 2.2], [38 + s * 15, sy + 7, sz - 3, 0.8]], agedBone);
    }
  }
  // Swollen violet venom sacs flanking telson + curved hollow obsidian-amethyst stinger needle
  g.ellipsoid(38, 63, 41, 10.2, 7.5, 8.5, (x, y, z) => (Math.abs(x - 38) > 6 ? amethystToxin(x, y, z) : sandChitin(x, y, z)));
  sculptTaperedCurve(
    g,
    [
      [38, 69, 44, 4.8],
      [38, 83, 56, 3.0],
      [38, 79, 69, 1.9],
      [38, 61, 72, 0.9],
    ],
    darkAculeus,
    MAT_METAL
  );
  // Dripping glowing purple toxin drop connected to needle tip + crystallized toxin puddle on base
  sculptTaperedCurve(g, [[38, 61, 72, 1.0], [38, 53, 72, 2.2], [38, 50, 72, 0.9]], 0xd966ff, MAT_GLOW);
  g.ellipsoid(38, 9, 64, 6, 1.6, 5, 0xb84dff, MAT_GLOW);
  return finishSpecimen(id, g, ctx);
}

// 10. c6_mhe_part_mist_scythe_mantis — 螳螂前镰
function buildPartMistScytheMantis(id, ctx) {
  const g = grid(74, 92, 98, VS_FINE);
  const jadeChitin = paint('glaze', 0x2a9d7c);
  const deepMantis = paint('scale', 0x185e4b);
  buildTrophyMount(g, 37, 49, 23, 34, crimsonVelvet, [-8, 8]);

  // Pair of offset celadon-jade raptorial mantis fore-scythes mounted in dynamic strike pose
  for (const [ox, yLift, zShift] of [
    [-8, 0, -3],
    [8, 6, 3],
  ]) {
    const bx = 37 + ox;
    // Iron specimen socket & coxa ascending directly from y = 8 mount cushion
    g.box(bx - 2, 8, 23 + zShift, bx + 2, 16, 27 + zShift, forgedIron, MAT_METAL);
    sculptTaperedCurve(
      g,
      [
        [bx, 9, 25 + zShift, 5.2],
        [bx, 38, 34 + zShift, 4.4],
        [bx, 68, 48 + zShift, 3.6],
      ],
      deepMantis
    );
    g.ellipsoid(bx, 38, 34 + zShift, 5.0, 3.8, 3.8, chasedBrass);

    // Sweeping translucent celadon-jade scythe blade (2-3 cells thin!) curving forward & downward
    for (let s = 0; s <= 44; s += 1) {
      const t = s / 44;
      const cz = Math.round(48 + zShift + t * 36);
      const cyTop = Math.round(68 + yLift + Math.sin(t * Math.PI * 0.72) * 12 - t * t * 38);
      const bladeH = Math.max(2, Math.round(13 * (1 - t * 0.82)));
      g.box(bx - 1, cyTop - bladeH, cz, bx + 1, cyTop, cz, jadeChitin);
      g.set(bx, cyTop, cz, 0x9ef7dc, MAT_GLOW);
      // Fine serrated ivory bone saw-teeth along lower cutting edge
      if (s >= 6 && s <= 38 && s % 4 === 0) {
        strand(g, [[bx, cyTop - bladeH, cz], [bx, cyTop - bladeH - 5, cz - 2]], boneIvory, 0.8);
      }
    }
  }
  return finishSpecimen(id, g, ctx);
}

// 11. c6_mhe_part_gale_crest_hawk — 岚鹰风翎
function buildPartGaleCrestHawk(id, ctx) {
  const g = grid(82, 104, 74, VS_FINE);
  const windVane = paint('feather', 0x1d847a);
  const paleVane = paint('feather', 0x8be0d4);
  const goldBeak = paint('metal', 0xdca438);
  buildTrophyMount(g, 41, 37, 26, 23, crimsonVelvet, [-7, 7]);

  // Hooked golden raptor beak-crown trophy resting on the front-right cushion
  sculptTaperedCurve(
    g,
    [
      [51, 14, 34, 5.5],
      [56, 20, 44, 4.0],
      [57, 15, 53, 2.2],
      [56, 10, 55, 0.9],
    ],
    goldBeak,
    MAT_METAL
  );

  // Leather quill-binding cuff & 4 sweeping azure-white primary wind pinions
  lathe(g, 36, 35, [[9, 7], [15, 6.5], [18, 5.5]], oakWood);
  const pinions = [
    { tipX: 38, tipY: 97, tipZ: 43, bowX: 11, col: windVane },
    { tipX: 21, tipY: 85, tipZ: 34, bowX: -10, col: paleVane },
    { tipX: 54, tipY: 81, tipZ: 31, bowX: 10, col: windVane },
    { tipX: 28, tipY: 68, tipZ: 46, bowX: -8, col: windVane },
  ];
  for (const pn of pinions) {
    for (let s = 0; s <= 56; s += 1) {
      const t = s / 56;
      const rx = Math.round(36 + (pn.tipX - 36) * t);
      const ry = Math.round(16 + (pn.tipY - 16) * t);
      const rz = Math.round(35 + (pn.tipZ - 35) * t);
      // Hollow ivory rachis shaft
      g.box(rx, ry, rz, rx + 1, ry + 1, rz, boneIvory);
      if (t > 0.14) {
        const vaneW = Math.max(1, Math.round(Math.sin(t * Math.PI * 0.92) * Math.abs(pn.bowX)));
        const dir = Math.sign(pn.bowX);
        for (let w = 1; w <= vaneW; w += 1) {
          // Delicate barbule notch gaps for lifelike pinion silhouette
          if (s % 13 === 0 && w > vaneW - 2) continue;
          const fn = w >= vaneW - 1 || s % 9 === 0 ? paleVane : pn.col;
          g.set(rx + dir * w, ry, rz + Math.round(w * 0.18), fn(rx + dir * w, ry, rz));
        }
      }
    }
  }
  return finishSpecimen(id, g, ctx);
}

// 12. c6_mhe_track_obsidian_boar — 野猪泥蹄 (field_track)
function buildTrackObsidianBoar(id, ctx) {
  const g = grid(92, 44, 92, VS);
  const volcanicEarth = paint('ashlar', 0x3b312c);
  buildTerrainTrackSlab(g, 46, 46, 38, 38, 12, basaltStone, mireMud, volcanicEarth);

  // Raised splash ridge around deep cloven-hoof charge crater
  g.ellipsoid(46, 13, 48, 22, 4.0, 23, volcanicEarth);

  // Carve deep twin cloven hoofprints & rear dewclaw pits down to glossy wet puddle floor (y = 5)
  for (let z = 30; z <= 66; z += 1) {
    for (let x = 28; x <= 64; x += 1) {
      const t = (z - 34) / 30;
      const leftClove = x >= 33 + Math.round(t * 4) && x <= 43 && z >= 36 && z <= 64;
      const rightClove = x >= 49 && x <= 59 - Math.round(t * 4) && z >= 36 && z <= 64;
      const dewLeft = Math.hypot(x - 35, z - 29) <= 3.5;
      const dewRight = Math.hypot(x - 57, z - 29) <= 3.5;
      if (leftClove || rightClove || dewLeft || dewRight) {
        g.clearBox(x, 6, z, x, 20, z);
        g.set(x, 5, z, marrowGlaze(x, 5, z));
      }
    }
  }
  // Broken glossy obsidian tusk shards & uprooted wild turf clods along leading furrow
  for (const [sx, sz, tx, ty, tz] of [
    [25, 58, 19, 31, 64],
    [67, 54, 73, 34, 60],
    [32, 22, 28, 26, 17],
  ]) {
    sculptTaperedCurve(g, [[sx, 11, sz, 4.2], [tx, ty, tz, 1.0]], obsidianGlass, MAT_METAL);
    strand(g, [[sx, 13, sz + 1], [tx, ty, tz]], 0x7b8cff, 0.7, MAT_GLOW);
  }
  g.ellipsoid(63, 15, 28, 6, 3.5, 5, mossTuft);
  g.ellipsoid(27, 14, 38, 5, 3, 5, hempCord);
  return finishSpecimen(id, g, ctx);
}

// 13. c6_mhe_track_silversilk_spider — 洞蛛丝茧 (field_track)
function buildTrackSilversilkSpider(id, ctx) {
  const g = grid(84, 88, 82, VS_FINE);
  const silverSilk = paint('silk', 0xdfe9f5);
  const blueSilk = paint('silk', 0x9ec5e6);
  buildTerrainTrackSlab(g, 42, 41, 34, 33, 10, slateStone, basaltStone, mossTuft);

  // Gnarled deadwood trunk & damp karst stalagmite jutting up from cavern floor
  sculptTaperedCurve(
    g,
    [
      [31, 9, 34, 9.0],
      [34, 42, 36, 6.0],
      [29, 76, 33, 2.4],
    ],
    driftWood
  );
  sculptTaperedCurve(g, [[33, 46, 36, 3.6], [52, 62, 38, 1.6]], driftWood);

  // Ribbed luminous silver-silk cocoon sac suspended between branch & stalagmite
  g.ellipsoid(47, 44, 43, 12, 19, 12, (x, y, z) => (y % 4 === 0 ? blueSilk(x, y, z) : silverSilk(x, y, z)));

  // Eight taut radial anchor silk strands bridging cocoon to terrain slab & deadwood boughs
  const anchors = [
    [16, 10, 22],
    [67, 10, 20],
    [18, 10, 62],
    [68, 10, 63],
    [45, 10, 68],
    [30, 72, 34],
    [51, 61, 38],
    [33, 35, 35],
  ];
  for (const [ax, ay, az] of anchors) {
    strand(g, [[47, 48, 43], [ax, ay, az]], silverSilk, 1.0);
  }
  // Crystallized cyan-violet spider venom droplets clinging to silk web
  for (const [vx, vy, vz] of [
    [57, 42, 49],
    [40, 34, 53],
    [54, 12, 56],
  ]) {
    g.ellipsoid(vx, vy, vz, 2.4, 3.0, 2.4, 0x7ef4ff, MAT_GLOW);
  }
  return finishSpecimen(id, g, ctx);
}

// 14. c6_mhe_part_mossback_bear — 岩熊厚掌
function buildPartMossbackBear(id, ctx) {
  const g = grid(88, 56, 94, VS);
  const bearFur = paint('fur', 0x563923);
  const callusedPad = paint('ashlar', 0x3b3835);
  buildTrophyMount(g, 44, 47, 30, 34, hunterVerdeCloth, [-10, 10]);

  // Thick moss-mantled ancient bear forepaw resting palm-upward + glowing tree-resin amber nodule
  g.ellipsoid(44, 20, 44, 21, 9.5, 19, (x, y, z) => (y <= 16 && z < 36 ? mossTuft(x, y, z) : bearFur(x, y, z)));
  stampAnatomicSeverance(g, 44, 19, 24, 9.0, 'z', bearFur);
  g.ellipsoid(26, 22, 34, 4.5, 4.0, 4.5, 0xffae2b, MAT_GLOW);

  // Broad pebble-studded slate palmar pad + 5 digital toe pads + 5 heavy curved stone-ivory claws (+Z)
  g.ellipsoid(44, 29, 42, 13, 3.5, 10, callusedPad);
  const toes = [
    [-15, 55, -4],
    [-8, 60, -2],
    [0, 62, 0],
    [8, 60, 2],
    [15, 55, 4],
  ];
  for (const [dx, tz, splay] of toes) {
    g.ellipsoid(44 + dx, 28, tz, 4.0, 3.2, 4.4, callusedPad);
    sculptTaperedCurve(
      g,
      [
        [44 + dx, 26, tz + 3, 3.2],
        [44 + dx + splay, 34, tz + 12, 2.2],
        [44 + dx + splay, 28, tz + 19, 0.9],
      ],
      boneIvory
    );
  }
  return finishSpecimen(id, g, ctx);
}

// 15. c6_mhe_part_venomcrest_salamander — 火蜥毒腺
function buildPartVenomcrestSalamander(id, ctx) {
  const g = grid(84, 72, 78, VS_FINE);
  const poisonViolet = paint('glaze', 0x9b248c);
  const crimsonSkin = paint('scale', 0xc4293e);
  buildTrophyMount(g, 42, 39, 27, 25, hunterVerdeCloth, [-9, 9]);

  // Twin distended magenta-violet poison glands & pleated aposematic neck-crest frill fans
  g.ellipsoid(31, 24, 39, 11, 13, 12, poisonViolet);
  g.ellipsoid(53, 26, 40, 11.5, 14.5, 12.5, poisonViolet);

  // Pleated crimson-and-violet dorsal venom frill fin fanning upward behind the twin sacs
  for (let ray = -4; ray <= 4; ray += 1) {
    const tipX = 42 + ray * 7;
    const tipY = 64 - Math.abs(ray) * 3;
    const tipZ = 31 + Math.abs(ray);
    sculptTaperedCurve(g, [[42 + ray * 2, 18, 36, 2.2], [tipX, tipY, tipZ, 0.9]], crimsonSkin);
    if (ray < 4) {
      const nextX = 42 + (ray + 1) * 7;
      const nextY = 64 - Math.abs(ray + 1) * 3;
      for (let s = 4; s <= 18; s += 1) {
        const t = s / 20;
        const x0 = Math.round(42 + ray * 2 + (tipX - (42 + ray * 2)) * t);
        const x1 = Math.round(42 + (ray + 1) * 2 + (nextX - (42 + (ray + 1) * 2)) * t);
        const ym = Math.round(18 + ((tipY + nextY) * 0.5 - 18) * t);
        const zm = Math.round(36 + (tipZ - 36) * t);
        g.box(Math.min(x0, x1), ym - 1, zm, Math.max(x0, x1), ym + 1, zm, s % 4 === 0 ? crimsonSkin : poisonViolet);
      }
    }
  }
  // Glowing thermal orange excretory ducts & tied leather ligature knot
  sculptTaperedCurve(g, [[31, 35, 41, 2.4], [42, 46, 44, 2.8], [53, 38, 42, 2.4]], 0xff9424, MAT_GLOW);
  g.ellipsoid(42, 48, 44, 4.5, 2.6, 4.5, hempCord);
  return finishSpecimen(id, g, ctx);
}

// 16. c6_mhe_part_goldhorn_sandwyrm — 沙蛟金角
function buildPartGoldhornSandwyrm(id, ctx) {
  const g = grid(78, 116, 78, VS);
  const goldKeratin = paint('metal', 0xdca536);
  const bronzeGroove = paint('scale', 0x9b661e);
  buildTrophyMount(g, 39, 39, 25, 25, crimsonVelvet, [0]);

  // Sandstone gravel & draconic brow-skull boss at base
  g.ellipsoid(39, 13, 39, 15, 5, 15, duneSand);
  g.ellipsoid(39, 18, 39, 12, 5, 12, sandstoneRock);

  // Soaring spiral-fluted golden burrowing nasal horn rising from y = 18 to y = 109
  for (let y = 18; y <= 109; y += 1) {
    const t = (y - 18) / 91;
    const baseR = Math.max(0.8, (1 - Math.pow(t, 0.92)) * 11.5);
    const cx = 39 + Math.sin(t * Math.PI * 1.5) * 1.8;
    const cz = 39 + Math.cos(t * Math.PI * 1.5) * 1.8;
    const rCeil = Math.ceil(baseR + 2);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const ridge = 1 + 0.22 * Math.sin(ang * 3 - t * Math.PI * 10);
        if (d <= baseR * ridge) {
          const isCrest = ridge > 1.1;
          const fn = isCrest ? goldKeratin : bronzeGroove;
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), fn(Math.round(cx + dx), y, Math.round(cz + dz)), isCrest ? MAT_METAL : 1);
        }
      }
    }
  }
  return finishSpecimen(id, g, ctx);
}

// 17. c6_mhe_part_abyss_lantern_shark — 灯鲛荧球
function buildPartAbyssLanternShark(id, ctx) {
  const g = grid(84, 98, 86, VS_FINE);
  const abyssDermal = paint('scale', 0x1e2c42);
  const escaCyan = paint('glaze', 0x24c8e8);
  buildTrophyMount(g, 42, 43, 27, 29, crimsonVelvet, [-11, 11]);

  // Curved cartilaginous shark jawbone arc bristling with 2 staggered rows of serrated white teeth
  for (let i = -18; i <= 18; i += 1) {
    const u = i / 18;
    const jx = 42 + i;
    const jz = 34 + Math.round((1 - u * u) * 18);
    // Lower & upper jaw arch
    g.ellipsoid(jx, 16, jz, 3.2, 3.0, 3.2, boneIvory);
    g.ellipsoid(jx, 33 - Math.round(u * u * 8), jz - 2, 3.0, 2.8, 3.0, agedBone);
    if (i % 4 === 0 && Math.abs(i) <= 16) {
      strand(g, [[jx, 18, jz], [jx, 24, jz + 1]], boneIvory, 0.9);
      strand(g, [[jx + 1, 31 - Math.round(u * u * 8), jz - 2], [jx + 1, 25 - Math.round(u * u * 6), jz]], boneIvory, 0.9);
    }
  }

  // Dermal skull-cartilage block anchoring both the jawbone & illicium stalk solidly to y = 8 mount
  g.box(37, 8, 23, 47, 18, 36, abyssDermal);
  // Overarching deep-sea dermal illicium stalk suspending the radiant bioluminescent esca lure orb
  sculptTaperedCurve(
    g,
    [
      [42, 12, 26, 5.8],
      [42, 54, 24, 3.8],
      [42, 87, 42, 2.8],
      [42, 74, 61, 2.0],
    ],
    abyssDermal
  );
  g.ellipsoid(42, 62, 62, 9.5, 11.5, 9.5, (x, y, z) => (y > 66 ? 0x9effd6 : escaCyan(x, y, z)), MAT_GLOW);
  for (const dx of [-5, 0, 5]) {
    sculptTaperedCurve(g, [[42 + dx, 52, 62, 1.4], [42 + dx * 1.4, 39, 66, 0.8]], 0x7ef9ff, MAT_GLOW);
  }
  return finishSpecimen(id, g, ctx);
}

// 18. c6_mhe_track_whitefur_snow_ape — 雪猿拳印 (field_track)
function buildTrackWhitefurSnowApe(id, ctx) {
  const g = grid(92, 52, 90, VS);
  const whiteApeFur = paint('fur', 0xedf2f7);
  buildTerrainTrackSlab(g, 46, 45, 38, 37, 14, slateStone, snowCrust, slateStone);

  // Carve massive 4-knuckle ape fist impact crater into the frozen snow-slate shelf
  for (const kx of [30, 41, 52, 63]) {
    for (let z = 36; z <= 55; z += 1) {
      for (let x = kx - 4; x <= kx + 4; x += 1) {
        if (Math.hypot((x - kx) / 4.5, (z - 45.5) / 9.5) <= 1.0) {
          g.clearBox(x, 6, z, x, 20, z);
          g.set(x, 5, z, glacierIce(x, 5, z));
        }
      }
    }
  }
  // Radial glowing cryo-ice fracture seams & shattered glacier crystal shards around crater rim
  for (const [sx, sz, tx, ty, tz] of [
    [22, 31, 14, 38, 22],
    [70, 32, 78, 36, 23],
    [20, 58, 13, 42, 66],
    [71, 57, 79, 40, 65],
  ]) {
    sculptTaperedCurve(g, [[sx, 12, sz, 4.2], [tx, ty, tz, 1.0]], glacierIce);
    strand(g, [[46, 6, 45], [sx, 12, sz]], 0x84e8ff, 0.8, MAT_GLOW);
  }
  // Frost-clumped white snow-ape fur tuft snagged on jagged slate lip
  sculptTaperedCurve(g, [[45, 14, 59, 5.5], [48, 23, 66, 3.2], [51, 29, 70, 1.1]], whiteApeFur);
  return finishSpecimen(id, g, ctx);
}

// 19. c6_mhe_part_ironscale_pangolin — 穿山铁鳞
function buildPartIronscalePangolin(id, ctx) {
  const g = grid(84, 76, 78, VS);
  buildTrophyMount(g, 42, 39, 27, 25, crimsonVelvet, [-9, 9]);

  // Curled imbricated cluster of 5 overlapping dark-steel pangolin dermal scales with bright beveled edges
  const scales = [
    { cx: 25, baseZ: 34, topY: 50, hw: 11, tiltX: -0.2 },
    { cx: 59, baseZ: 34, topY: 50, hw: 11, tiltX: 0.2 },
    { cx: 33, baseZ: 40, topY: 61, hw: 13, tiltX: -0.1 },
    { cx: 51, baseZ: 40, topY: 61, hw: 13, tiltX: 0.1 },
    { cx: 42, baseZ: 46, topY: 70, hw: 15, tiltX: 0 },
  ];
  g.ellipsoid(42, 14, 38, 18, 5, 11, basaltStone);

  for (const sc of scales) {
    for (let y = 13; y <= sc.topY; y += 1) {
      const t = (y - 13) / (sc.topY - 13);
      const hw = Math.max(1, Math.round(sc.hw * (1 - Math.pow(t, 1.7))));
      const rcx = sc.cx + Math.round((y - 13) * sc.tiltX);
      const rcz = sc.baseZ - Math.round(t * t * 12);
      for (let dx = -hw; dx <= hw; dx += 1) {
        const isRim = Math.abs(dx) >= hw - 1 || y >= sc.topY - 2;
        const isKeel = Math.abs(dx) <= 1;
        const archZ = rcz + Math.round((1 - (dx * dx) / Math.max(1, (hw + 1) * (hw + 1))) * 3);
        const fn = isRim ? brightSteel : isKeel ? forgedIron : darkSteel;
        g.box(rcx + dx, y, archZ - 1, rcx + dx, y, archZ + 1, fn, MAT_METAL);
      }
    }
  }
  return finishSpecimen(id, g, ctx);
}

// 20. c6_mhe_part_gloomglow_medusa — 浮母魔核
function buildPartGloomglowMedusa(id, ctx) {
  const g = grid(80, 96, 80, VS_FINE);
  const medusaBell = paint('glaze', 0x6e2bb0);
  const coralRock = paint('ashlar', 0x3b2654);
  buildTrophyMount(g, 40, 40, 26, 26, hunterVerdeCloth, [0]);

  // Reef coral base & 6 spiraling translucent violet tentacles cradling the suspended mana nucleus
  g.ellipsoid(40, 13, 40, 14, 5, 14, coralRock);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    sculptTaperedCurve(
      g,
      [
        [40 + Math.cos(a) * 11, 14, 40 + Math.sin(a) * 11, 3.0],
        [40 + Math.cos(a + 0.8) * 15, 38, 40 + Math.sin(a + 0.8) * 15, 2.2],
        [40 + Math.cos(a + 1.5) * 11, 66, 40 + Math.sin(a + 1.5) * 11, 1.5],
      ],
      medusaBell
    );
  }
  // Translucent scalloped medusa umbrella bell cap at top (y = 64..86)
  for (let y = 64; y <= 86; y += 1) {
    const t = (y - 64) / 22;
    const r = Math.max(2, Math.round(16 * Math.sqrt(Math.max(0.05, 1 - t * t))));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && (d >= r - 2.2 || y >= 84)) {
          g.set(40 + dx, y, 40 + dz, medusaBell(40 + dx, y, 40 + dz));
        }
      }
    }
  }
  // Faceted bioluminescent violet-cyan mana octa-crystal suspended at heart (connected to bell & coral stem)
  sculptTaperedCurve(g, [[40, 16, 40, 2.4], [40, 48, 40, 9.5], [40, 88, 40, 1.2]], 0xd580ff, MAT_GLOW);
  g.ellipsoid(40, 48, 40, 10.5, 6.0, 10.5, 0x6ef4ff, MAT_GLOW);
  return finishSpecimen(id, g, ctx);
}

// 21. c6_mhe_part_redhorn_aurochs — 蛮牛赤角
function buildPartRedhornAurochs(id, ctx) {
  const g = grid(104, 82, 76, VS);
  const crimsonHorn = paint('scale', 0xa8231e);
  const bronzeHorn = paint('metal', 0x9e5428);
  const darkRoot = paint('ashlar', 0x262120);
  buildTrophyMount(g, 52, 38, 32, 24, crimsonVelvet, [-10, 10]);

  // Leather-strapped oak frontal skull-shield mount in center
  g.ellipsoid(52, 20, 36, 13, 8, 9, boneIvory);
  g.box(47, 11, 30, 57, 29, 43, hempCord);
  g.box(49, 28, 42, 55, 31, 44, chasedBrass, MAT_METAL);

  // Pair of massive crescent-swept blood-crimson & bronze-ringed wild aurochs horns!
  for (const s of [-1, 1]) {
    sculptTaperedCurve(
      g,
      [
        [52 + s * 10, 21, 36, 8.2],
        [52 + s * 26, 26, 42, 6.6],
        [52 + s * 40, 46, 46, 4.6],
        [52 + s * 35, 72, 40, 1.3],
      ],
      (x, y, z, t) =>
        t < 0.22 ? darkRoot(x, y, z) : Math.floor(t * 18) % 3 === 0 ? bronzeHorn(x, y, z) : crimsonHorn(x, y, z)
    );
  }
  return finishSpecimen(id, g, ctx);
}

// 22. c6_mhe_part_greywing_stonebeast — 石兽翼骨
function buildPartGreywingStonebeast(id, ctx) {
  const g = grid(98, 84, 68, VS);
  const stoneWing = paint('ashlar', 0x6e6d6a);
  const darkSlate = paint('tile', 0x45474c);
  buildTrophyMount(g, 49, 34, 32, 21, hunterVerdeCloth, [-12, 12]);

  // Calcified humerus base (x = 24) + fluted gargoyle ear-horn beside it (x = 70)
  stampAnatomicSeverance(g, 22, 18, 34, 6.5, 'x', stoneWing);
  sculptTaperedCurve(g, [[66, 12, 36, 5.5], [74, 28, 40, 3.6], [78, 44, 37, 1.2]], agedBone);

  // Wing wrist apex at (48, 72, 33) with hooked stone thumb-claw & 2 radiating phalange spars + weathered stone membrane
  const hum = [24, 17, 34];
  const wrist = [48, 70, 33];
  const tipA = [87, 58, 34];
  const tipB = [77, 24, 36];

  // Sculpt weathered stone wing patagium membrane triangles (2 cells thin)
  for (const [p1, p2, p3] of [
    [hum, wrist, tipB],
    [wrist, tipA, tipB],
  ]) {
    for (let u = 0; u <= 28; u += 1) {
      for (let v = 0; v <= 28 - u; v += 1) {
        const a = u / 28;
        const b = v / 28;
        const c = 1 - a - b;
        const mx = Math.round(p1[0] * a + p2[0] * b + p3[0] * c);
        const my = Math.round(p1[1] * a + p2[1] * b + p3[1] * c);
        const mz = Math.round(p1[2] * a + p2[2] * b + p3[2] * c);
        g.box(mx, my, mz, mx, my + 1, mz + 1, darkSlate);
      }
    }
  }
  sculptTaperedCurve(g, [[...hum, 5.2], [...wrist, 4.0], [...tipA, 1.6]], boneIvory);
  sculptTaperedCurve(g, [[...wrist, 3.2], [...tipB, 1.5]], agedBone);
  // Hooked wrist talon & emerald mineral lichen crystal vein
  sculptTaperedCurve(g, [[48, 70, 33, 2.8], [41, 79, 38, 1.0]], mossTuft);
  g.ellipsoid(48, 69, 35, 2.5, 2.5, 2.5, 0x52f2b8, MAT_GLOW);
  return finishSpecimen(id, g, ctx);
}

// 23. c6_mhe_track_sandstone_boa — 土蟒蜕皮 (field_track)
function buildTrackSandstoneBoa(id, ctx) {
  const g = grid(94, 46, 98, VS);
  const shedHusk = paint('scale', 0xe8d9b5);
  const diamondMark = paint('scale', 0xa67438);
  buildTerrainTrackSlab(g, 47, 49, 38, 41, 11, sandstoneRock, duneSand, sandstoneRock);

  // Carve sinuous S-wave boa belly-slide trough across the sand dune slab
  for (let z = 14; z <= 84; z += 1) {
    const waveX = 47 + Math.round(Math.sin((z - 14) * 0.09) * 14);
    g.clearBox(waveX - 6, 8, z, waveX + 6, 15, z);
    g.box(waveX - 6, 7, z, waveX + 6, 7, z, sandstoneRock);
  }
  // Hollow papery diamond-patterned shed snakeskin husk nestled in & arching out of the S-trough!
  for (let z = 18; z <= 80; z += 1) {
    const t = (z - 18) / 62;
    const cx = 47 + Math.round(Math.sin((z - 14) * 0.09) * 14);
    const cy = 13 + Math.round(Math.sin(t * Math.PI) * 6);
    const rOut = 8.4 - Math.abs(t - 0.5) * 2.6;
    const rIn = rOut - 2.3;
    const rCeil = Math.ceil(rOut);
    for (let dy = -rCeil; dy <= rCeil; dy += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= rOut && d >= rIn) {
          if (t > 0.78 && dy > 2 && Math.abs(dx) < 3) continue;
          const isDiamond = (Math.abs(dx) + Math.abs((z % 10) - 5)) <= 4 && dy > 0;
          const fn = isDiamond ? diamondMark : shedHusk;
          const py = Math.max(7, cy + dy);
          g.box(cx + dx, py, z, cx + dx, py, Math.min(80, z + 1), fn);
        }
      }
    }
  }
  // Desert sandstone outcrop & dry scrub tuft
  g.ellipsoid(22, 15, 28, 7, 5, 6, sandstoneRock);
  g.ellipsoid(72, 14, 68, 5, 4, 5, mossTuft);
  return finishSpecimen(id, g, ctx);
}

// 24. c6_mhe_track_jadescale_waterbeast — 水兽巢卵 (field_track)
function buildTrackJadescaleWaterbeast(id, ctx) {
  const g = grid(92, 58, 92, VS);
  const riverCobble = paint('tile', 0x525c54);
  const waterGlaze = paint('glaze', 0x2b8a84);
  const jadeScale = paint('scale', 0x24b383);
  buildTerrainTrackSlab(g, 46, 46, 38, 38, 10, slateStone, riverCobble, mossTuft);

  // Deep 4-toed webbed paddle-foot track stamped into front-left wet river cobbles & pooled with water
  for (let angIdx = -1.5; angIdx <= 1.5; angIdx += 1) {
    const a = angIdx * 0.36 + 0.4;
    for (let r = 0; r <= 16; r += 1) {
      const tx = 34 + Math.round(Math.sin(a) * r);
      const tz = 48 + Math.round(Math.cos(a) * r);
      g.clearBox(tx - 2, 6, tz - 2, tx + 2, 14, tz + 2);
      g.box(tx - 2, 5, tz - 2, tx + 2, 5, tz + 2, waterGlaze);
    }
  }
  // Woven golden-reed marsh nest pocket & hatched jade-speckled eggshell on right half
  for (let i = 0; i < 12; i += 1) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = a0 + 0.7;
    strand(
      g,
      [
        [58 + Math.round(Math.cos(a0) * 13), 12, 42 + Math.round(Math.sin(a0) * 13)],
        [58 + Math.round(Math.cos(a1) * 13), 14, 42 + Math.round(Math.sin(a1) * 13)],
      ],
      hempCord,
      2.2
    );
  }
  g.ellipsoid(56, 18, 41, 6, 8, 6, (x, y, z) => ((x + y + z) % 5 === 0 ? jadeScale(x, y, z) : boneIvory(x, y, z)));
  // Two shed round emerald-jade scales gleaming on the wet river pebbles + standing marsh cattails
  g.ellipsoid(32, 11, 31, 5.5, 1.5, 5.5, jadeScale);
  g.ellipsoid(44, 11, 68, 5.0, 1.5, 5.0, 0x56f5c4, MAT_GLOW);
  for (const [rx, rz, topY] of [
    [22, 24, 51],
    [27, 20, 45],
    [68, 23, 48],
  ]) {
    sculptTaperedCurve(g, [[rx, 10, rz, 1.5], [rx + 2, topY, rz - 2, 0.9]], mossTuft);
    g.ellipsoid(rx + 2, topY - 6, rz - 2, 2.0, 4.5, 2.0, walnutWood);
  }
  return finishSpecimen(id, g, ctx);
}

/* ============================================================================
 * 4. Exact Measured LOD0 Occupied Spans & Part 1 Upgrade Adapter (24 / 24)
 * ========================================================================== */

export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  c6_mhe_part_cragback_lizard: { vs: VS, span: [57, 49, 75], build: buildPartCragbackLizard },
  c6_mhe_part_frosthorn_stag: { vs: VS, span: [57, 110, 52], build: buildPartFrosthornStag },
  c6_mhe_part_redscale_wyvern: { vs: VS, span: [59, 81, 46], build: buildPartRedscaleWyvern },
  c6_mhe_part_mire_king_crab: { vs: VS, span: [49, 54, 79], build: buildPartMireKingCrab },
  c6_mhe_part_prism_beetle: { vs: VS_FINE, span: [53, 64, 69], build: buildPartPrismBeetle },
  c6_mhe_track_shadow_strigibear: { vs: VS, span: [73, 56, 67], build: buildTrackShadowStrigibear },
  c6_mhe_part_thunder_mane_lion: { vs: VS_FINE, span: [55, 92, 54], build: buildPartThunderManeLion },
  c6_mhe_part_magmacore_tortoise: { vs: VS, span: [57, 61, 58], build: buildPartMagmacoreTortoise },
  c6_mhe_part_thorn_sand_scorpion: { vs: VS_FINE, span: [49, 87, 62], build: buildPartThornSandScorpion },
  c6_mhe_part_mist_scythe_mantis: { vs: VS_FINE, span: [47, 79, 73], build: buildPartMistScytheMantis },
  c6_mhe_part_gale_crest_hawk: { vs: VS_FINE, span: [53, 87, 48], build: buildPartGaleCrestHawk },
  c6_mhe_track_obsidian_boar: { vs: VS, span: [76, 36, 74], build: buildTrackObsidianBoar },
  c6_mhe_track_silversilk_spider: { vs: VS_FINE, span: [68, 79, 65], build: buildTrackSilversilkSpider },
  c6_mhe_part_mossback_bear: { vs: VS, span: [61, 37, 70], build: buildPartMossbackBear },
  c6_mhe_part_venomcrest_salamander: { vs: VS_FINE, span: [57, 65, 52], build: buildPartVenomcrestSalamander },
  c6_mhe_part_goldhorn_sandwyrm: { vs: VS, span: [51, 104, 52], build: buildPartGoldhornSandwyrm },
  c6_mhe_part_abyss_lantern_shark: { vs: VS_FINE, span: [55, 90, 60], build: buildPartAbyssLanternShark },
  c6_mhe_track_whitefur_snow_ape: { vs: VS, span: [75, 44, 73], build: buildTrackWhitefurSnowApe },
  c6_mhe_part_ironscale_pangolin: { vs: VS, span: [59, 71, 52], build: buildPartIronscalePangolin },
  c6_mhe_part_gloomglow_medusa: { vs: VS_FINE, span: [53, 90, 54], build: buildPartGloomglowMedusa },
  c6_mhe_part_redhorn_aurochs: { vs: VS, span: [89, 74, 50], build: buildPartRedhornAurochs },
  c6_mhe_part_greywing_stonebeast: { vs: VS, span: [72, 81, 44], build: buildPartGreywingStonebeast },
  c6_mhe_track_sandstone_boa: { vs: VS, span: [76, 28, 80], build: buildTrackSandstoneBoa },
  c6_mhe_track_jadescale_waterbeast: { vs: VS, span: [76, 52, 74], build: buildTrackJadescaleWaterbeast },
});

export function upgradeMhEcologyPart1Entry(entry) {
  const spec = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
