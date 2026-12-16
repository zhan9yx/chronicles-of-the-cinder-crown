import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_03_red_cord_sealed_well.js';
import * as _wtHmMod1 from './hm_03_warm_unattended_hearth.js';

function coarsePaint(kind, hex, step = 2) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(
      Math.floor(x / step) * step,
      Math.floor(y / step) * step,
      Math.floor(z / step) * step
    );
}

function buildTerraceBase(g, x0, x1, z0, z1, topY, mainFn, mossFn, edgeFn) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const rx = Math.max(8, (x1 - x0) * 0.5);
  const rz = Math.max(8, (z1 - z0) * 0.5);
  for (let z = z0; z <= z1; z += 1) {
    const tz = Math.floor(z / 5);
    for (let x = x0; x <= x1; x += 1) {
      const tx = Math.floor((x + (tz % 2) * 3) / 6);
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const lobe = 0.08 * Math.sin(x * 0.14 + z * 0.1) + 0.05 * Math.cos(x * 0.09 - z * 0.15);
      const d2 = nx * nx + nz * nz;
      if (d2 <= 1.0 + lobe) {
        const outer = d2 > 0.78 + lobe;
        const stepUp = !outer && (Math.floor(x / 10) + Math.floor(z / 10)) % 4 === 0 ? 1 : 0;
        const h = outer ? Math.max(1, topY - 1) : topY + stepUp;
        const pick =
          (tx * 3 + tz * 5) % 11 < 2 && mossFn
            ? mossFn
            : outer && edgeFn
              ? edgeFn
              : mainFn;
        g.box(x, 0, z, x, h, z, pick);
      }
    }
  }
}

function buildOctTable(g, cx, cz, y0, y1, rad, fn) {
  const cut = Math.round(rad * 1.42);
  for (let dz = -rad; dz <= rad; dz += 1) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, fn);
      }
    }
  }
}

// ============================================================================
// Group A: 16 Wilderness Rare Clue Props (small_props_culinary_relics)
// ============================================================================

// 1. c9_clu_twin_shadow_sundial — 双影错位青铜古日晷座
function buildTwinShadowSundial(id, ctx) {
  const vs = 0.007;
  const g = grid(114, 96, 110, vs);
  const limestone = paint('ashlar', 0xc8c0ae);
  const marble = paint('ashlar', 0xe8e4da);
  const moss = paint('tile', 0x4b733b);
  const darkSlate = paint('tile', 0x262a34);
  const bronze = paint('metal', 0x9e7832);
  const verdigris = paint('tile', 0x498c78);
  const gold = paint('metal', 0xf2c244);
  const glass = paint('glaze', 0x9edbe8);
  const quartzSand = coarsePaint('plaster', 0xefe2c2, 2);

  buildTerraceBase(g, 5, 108, 5, 104, 4, limestone, moss, darkSlate);

  // Moss-cracked octagonal stone pedestal & fluted marble waist pillar
  buildOctTable(g, 54, 52, 4, 12, 34, limestone);
  buildOctTable(g, 54, 52, 12, 18, 26, marble);
  // Diagonal frost-moss crack across front-left octagonal step
  for (let s = 0; s <= 14; s += 1) {
    g.clearBox(28 + s, 7, 62 + Math.floor(s * 0.5), 29 + s, 13, 63 + Math.floor(s * 0.5));
    g.box(28 + s, 4, 62 + Math.floor(s * 0.5), 29 + s, 6, 63 + Math.floor(s * 0.5), moss);
  }
  lathe(
    g,
    54,
    52,
    [
      [18, 15],
      [23, 12],
      [38, 11],
      [43, 15],
    ],
    marble
  );

  // Tilted bronze sundial plate engraved with starry hour bands (tilted toward +Z)
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 24) {
        const tiltY = 46 - Math.round(dz * 0.22);
        const isRim = d >= 20.5;
        const isHourBand = Math.abs(d - 15.5) < 1.3 || Math.abs(d - 8.5) < 1.1;
        const isWestShadow = dx < -2 && Math.abs(dz - dx * 0.35) < 2.0 && d < 20;
        const isEastShadow = dx > 2 && Math.abs(dz + dx * 0.35) < 2.0 && d < 20;
        let col = bronze;
        if (isRim) col = verdigris;
        else if (isWestShadow) col = darkSlate;
        else if (isEastShadow || isHourBand) col = gold;
        g.box(54 + dx, tiltY - 2, 52 + dz, 54 + dx, tiltY, 52 + dz, col);
      }
    }
  }
  // Support collar joining tilted dial underside solidly to marble capital
  lathe(g, 54, 52, [[42, 14], [47, 16]], verdigris);

  // Crisscrossing paradoxical twin bronze gnomon needles projecting opposing angles
  strand(g, [[54, 46, 52], [41, 68, 44], [36, 78, 48]], bronze, 1.8);
  strand(g, [[48, 46, 56], [41, 68, 44]], verdigris, 1.3);
  strand(g, [[54, 46, 52], [68, 69, 43], [73, 79, 47]], gold, 1.8);
  strand(g, [[60, 46, 56], [68, 69, 43]], bronze, 1.3);

  // Shattered brass-and-glass hourglass on front-right step spilling pale quartz sand
  lathe(g, 79, 70, [[12, 6.5], [14, 6.5]], bronze);
  lathe(g, 79, 70, [[14, 5.5], [19, 2.2], [24, 5.2]], glass);
  // Broken upper glass bulb & spilled sand heap on pedestal step
  g.clearBox(79, 21, 70, 86, 26, 77);
  lathe(g, 79, 70, [[14, 4.0], [17, 1.6]], quartzSand);
  g.ellipsoid(84, 13, 75, 6.5, 2.2, 5.5, quartzSand);
  strand(g, [[74, 13, 70], [74, 24, 70]], bronze, 0.8);
  strand(g, [[84, 13, 70], [84, 20, 70]], bronze, 0.8);

  // Engraved dark-slate star almanac tablet on front-left step
  g.box(26, 12, 68, 44, 15, 82, darkSlate);
  relief(g, 29, 14, 71, 12, 8, gold);

  return finish(id, g, ctx);
}

// 2. c9_clu_violet_fume_rock_seam — 紫烟渗溢裂岩矿脉缝
function buildVioletFumeRockSeam(id, ctx) {
  const vs = 0.0072;
  const g = grid(116, 98, 102, vs);
  const basalt = paint('ashlar', 0x353a45);
  const slate = paint('tile', 0x525a69);
  const gravel = coarsePaint('plaster', 0x6b645b, 2);
  const violetCrystal = paint('glaze', 0x8838c9);
  const plumFume = paint('glaze', 0xc97eff);
  const sulfur = paint('glaze', 0xf0d632);
  const iron = paint('metal', 0x454d57);
  const leather = coarsePaint('plaster', 0x784224, 2);
  const stakeWood = paint('timber', 0x634328);
  const warnCloth = paint('silk', 0xc9262c);

  buildTerraceBase(g, 4, 111, 5, 96, 5, basalt, null, gravel);

  // Layered stepped basalt & slate rock benches flanking oblique seam canyon
  for (let tier = 0; tier < 4; tier += 1) {
    const y0 = 5 + tier * 8;
    const y1 = y0 + 8;
    g.box(14 + tier * 3, y0, 16 + tier * 2, 52 - tier * 2, y1, 74 - tier * 3, tier % 2 ? slate : basalt);
    g.box(62 + tier * 2, y0, 18 + tier * 2, 100 - tier * 3, y1, 72 - tier * 3, tier % 2 ? basalt : slate);
  }

  // Oblique mineral fissure throat & condensed violet-amethyst miasma plume masses
  for (let z = 22; z <= 68; z += 1) {
    const cx = Math.round(56 + (z - 45) * 0.22);
    g.box(cx - 6, 5, z, cx + 6, 26, z, violetCrystal);
    if (z % 4 === 0) {
      g.box(cx - 9, 24, z, cx - 5, 33, z + 2, sulfur);
      g.box(cx + 5, 22, z, cx + 9, 31, z + 2, sulfur);
    }
  }
  // Rising billowing violet miasma crystal-fume condensations (solidly joined stack)
  const fumeLobes = [
    [56, 30, 46, 11, 9, 14, violetCrystal],
    [54, 41, 45, 10, 9, 11, plumFume],
    [58, 52, 47, 9, 8, 9, violetCrystal],
    [55, 62, 44, 7.5, 8, 7.5, plumFume],
    [52, 71, 43, 5.5, 6.5, 5.5, plumFume],
  ];
  for (const [fx, fy, fz, rx, ry, rz, col] of fumeLobes) {
    g.ellipsoid(fx, fy, fz, rx, ry, rz, col, 'emissive_glow');
  }

  // Three hammered iron mining wedges driven along the rock seam edge
  for (const [wx, wy, wz] of [[47, 30, 56], [49, 22, 64], [65, 29, 38]]) {
    g.box(wx - 2, wy, wz - 2, wx + 2, wy + 10, wz + 2, iron);
    g.box(wx - 3, wy + 9, wz - 3, wx + 3, wy + 12, wz + 3, iron);
  }

  // Open leather prospector tool roll on front-right apron (x=68..96, z=70..86)
  g.box(68, 5, 70, 95, 7, 85, leather);
  g.box(67, 6, 70, 72, 11, 85, leather);
  strand(g, [[76, 8, 73], [76, 8, 82]], iron, 1.0);
  strand(g, [[82, 8, 74], [82, 8, 83]], iron, 1.0);
  g.ellipsoid(89, 9, 78, 3.2, 2.5, 4.5, glassColor());

  function glassColor() {
    return paint('glaze', 0x8be0e8);
  }

  // Wooden warning stake & fluttering crimson hazard cloth strip on front-left (x=22, z=72)
  for (let y = 5; y <= 64; y += 1) {
    g.box(21, y, 71, 24, y, 74, stakeWood);
  }
  drape(
    g,
    18,
    14,
    (u, v) => {
      const tu = u / 18;
      const tv = v / 14;
      const px = 23 + tu * 22;
      const py = 61 - tv * 13 - tu * 4 + Math.sin(tu * 4) * 1.5;
      const pz = 72 + Math.sin(tu * 3.2 + tv * 2) * 3.0 * tu;
      return [Math.round(px), Math.round(py), Math.round(pz)];
    },
    warnCloth
  );

  return finish(id, g, ctx);
}

// 3. c9_clu_warm_unattended_hearth — 余温尚存的无人石灶
function buildWarmUnattendedHearth(id, ctx) {
  const vs = 0.007;
  const g = grid(116, 88, 106, vs);
  const cobble = paint('ashlar', 0x686e75);
  const moss = paint('tile', 0x4b703d);
  const earth = coarsePaint('plaster', 0x4d3d30, 2);
  const charcoal = coarsePaint('plaster', 0x242022, 2);
  const ember = paint('glaze', 0xf25f1d);
  const iron = paint('metal', 0x3d434c);
  const copper = paint('metal', 0xbd5c2e);
  const brass = paint('metal', 0xd6a138);
  const cedar = paint('timber', 0x7d5838);
  const ryeCrust = coarsePaint('plaster', 0x573920, 2);
  const ryeCrumb = coarsePaint('endgrain', 0xc9ab78, 2);
  const wool = paint('silk', 0x2e4963);
  const silver = paint('metal', 0xdce6f0);
  const steam = paint('glaze', 0xe8f6fa);

  buildTerraceBase(g, 4, 111, 5, 100, 4, earth, moss, cobble);

  // Semi-enclosed river-cobble windbreak hearth wall (cx=46, cz=46)
  for (let i = 0; i <= 16; i += 1) {
    const a = -0.35 + (i / 16) * (Math.PI + 0.7);
    const sx = Math.round(46 - Math.cos(a) * 21);
    const sz = Math.round(46 - Math.sin(a) * 19);
    g.ellipsoid(sx, 8, sz, 5.5, 5.0, 5.2, cobble);
    if (i >= 2 && i <= 14) {
      g.ellipsoid(sx, 14, sz, 4.8, 4.2, 4.6, cobble);
    }
  }
  // Glowing charcoal bed inside hearth bowl
  g.ellipsoid(46, 6, 46, 15, 3.0, 14, charcoal);
  g.ellipsoid(46, 8, 46, 9.5, 2.8, 9.0, ember, 'emissive_glow');

  // Forged iron trammel crane arch suspending bubbling red-copper tea kettle
  for (let y = 4; y <= 68; y += 1) {
    g.box(24, y, 44, 27, y, 48, iron);
  }
  strand(g, [[26, 66, 46], [52, 66, 46]], iron, 1.8);
  strand(g, [[27, 50, 46], [41, 65, 46]], iron, 1.3);
  strand(g, [[46, 66, 46], [46, 45, 46]], iron, 1.1);

  // Suspended red-copper tea kettle (cx=46, cz=46, y=20..40) with curved spout, bail handle & bubbling steam
  lathe(
    g,
    46,
    46,
    [
      [20, 7.5],
      [24, 11.5],
      [31, 12.0],
      [36, 8.5],
      [39, 5.5],
    ],
    copper
  );
  lathe(g, 46, 46, [[38, 6.2], [40, 2.5]], brass);
  // Kettle gooseneck spout (+X) & arched iron bail handle
  strand(g, [[56, 27, 46], [62, 33, 46], [64, 39, 46]], copper, 1.9);
  strand(g, [[37, 36, 46], [38, 45, 46], [46, 47, 46], [54, 45, 46], [55, 36, 46]], iron, 1.1);
  // Bubbling foam at spout/lid & rising connected steam curl
  strand(g, [[64, 40, 46], [66, 47, 45], [64, 54, 47], [67, 60, 46]], steam, 1.6, 'emissive_glow');

  // Split cedar sitting plank on front-right with wooden trencher & half-loaf of scored dark rye bread
  g.box(56, 4, 66, 100, 12, 84, cedar);
  g.box(60, 12, 69, 80, 14, 81, brass);
  // Half round loaf of dark rye bread with vertical cut face exposing pale crumb
  for (let dx = -8; dx <= 2; dx += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dy = 0; dy <= 7; dy += 1) {
        if ((dx / 8) ** 2 + (dy / 7) ** 2 + (dz / 6) ** 2 <= 1.0) {
          const isCut = dx >= 1;
          const isScore = dy >= 5 && (dx + dz) % 4 === 0;
          const fn = isCut || isScore ? ryeCrumb : ryeCrust;
          g.set(70 + dx, 14 + dy, 75 + dz, fn(70 + dx, 14 + dy, 75 + dz));
        }
      }
    }
  }

  // Hastily dropped wool cloak corner & chased silver cloak clasp brooch on front-left stones (cx=30, cz=74)
  g.box(18, 4, 66, 44, 7, 86, wool);
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    if (i !== 9 && i !== 10) {
      g.box(
        Math.round(31 + Math.cos(a) * 6),
        7,
        Math.round(76 + Math.sin(a) * 6),
        Math.round(31 + Math.cos(a) * 6) + 1,
        9,
        Math.round(76 + Math.sin(a) * 6) + 1,
        silver
      );
    }
  }
  strand(g, [[25, 9, 74], [38, 9, 78]], silver, 0.9);
  g.box(30, 8, 75, 32, 10, 77, steam, 'emissive_glow');

  return finish(id, g, ctx);
}

// 4. c9_clu_arrow_riddled_signpost — 羽箭钉满的分岔旧路牌
function buildArrowRiddledSignpost(id, ctx) {
  const vs = 0.0072;
  const g = grid(112, 148, 96, vs);
  const granite = paint('ashlar', 0x6d6c66);
  const moss = paint('tile', 0x486b3d);
  const gravel = coarsePaint('plaster', 0x7d7365, 2);
  const postOak = paint('timber', 0x543720);
  const boardA = paint('timber', 0x8c653e);
  const boardB = paint('timber', 0x735234);
  const boardC = paint('timber', 0x9e794c);
  const iron = paint('metal', 0x414852);
  const steel = paint('metal', 0xb0bac4);
  const parchment = coarsePaint('plaster', 0xefe2c4, 2);
  const fletchRed = paint('feather', 0xd6322b);
  const fletchBlack = paint('feather', 0x24262c);
  const fletchGold = paint('feather', 0xe5b535);
  const fletchGreen = paint('feather', 0x3b8c52);
  const fletchWhite = paint('feather', 0xede7da);
  const tornFlag = paint('silk', 0x2a4870);

  buildTerraceBase(g, 6, 105, 6, 89, 4, granite, moss, gravel);

  // Roadside cairn stones bracing tilted oak signpost foot
  buildOctTable(g, 54, 46, 4, 15, 20, granite);
  buildOctTable(g, 54, 46, 15, 22, 14, granite);

  // Tilted weathered oak signpost mast rising to y=140
  for (let y = 14; y <= 138; y += 1) {
    const leanX = Math.round((y - 14) * 0.06);
    const r = y > 132 ? Math.max(2, 6 - (y - 132)) : 6;
    g.box(52 + leanX - r, y, 46 - r, 52 + leanX + r, y, 46 + r, postOak);
  }
  g.box(51, 74, 39, 63, 78, 53, iron);

  // Three broken directional wooden boards nailed at staggered heights & angles
  // Board 1 (upper left-pointing arrow plank, y=114..128)
  for (let u = 0; u <= 42; u += 1) {
    const taper = u > 34 ? Math.max(0, 7 - (u - 34)) : 7;
    const bx = 58 - u;
    const by = 121 + Math.round(u * 0.08);
    if (taper > 0 && !(u >= 20 && u <= 23)) {
      g.box(bx, by - taper, 52, bx, by + taper, 55, boardA);
    } else if (taper > 0) {
      g.box(bx, by - taper + 3, 52, bx, by + taper, 55, boardA);
    }
  }
  // Board 2 (middle right-pointing oblique plank, y=92..106)
  for (let u = 0; u <= 44; u += 1) {
    const taper = u > 36 ? Math.max(0, 7 - (u - 36)) : 7;
    const bx = 54 + u;
    const by = 99 - Math.round(u * 0.1);
    const bz = 52 + Math.round(u * 0.16);
    if (taper > 0) {
      g.box(bx, by - taper, bz, bx, by + taper, bz + 2, boardB);
    }
  }
  // Board 3 (lower angled broken plank pointing front-left, y=72..85)
  for (let u = 0; u <= 34; u += 1) {
    const bx = 56 - u;
    const by = 80 - Math.round(u * 0.08);
    const bz = 39 - Math.round(u * 0.22);
    g.box(bx, by - 6, bz, bx, by + 6, bz + 2, boardC);
  }

  // Torn wax-sealed bounty parchment pinned across middle of oak mast (y=52..70)
  g.box(51, 52, 52, 62, 70, 53, parchment);
  g.box(58, 54, 53, 61, 57, 54, fletchRed);

  // Five distinct-fletched arrows deeply embedded at varied incoming combat trajectories
  const arrows = [
    // [tipPos, tailPos, shaftFn, fletchFn]
    [[38, 122, 53], [32, 127, 79], boardC, fletchRed],
    [[74, 97, 56], [83, 104, 81], postOak, fletchBlack],
    [[56, 63, 51], [60, 66, 78], boardA, fletchGold],
    [[36, 79, 35], [27, 85, 13], boardB, fletchGreen],
    [[59, 111, 50], [79, 118, 68], postOak, fletchWhite],
  ];
  for (const [tip, tail, shaftFn, fFn] of arrows) {
    g.box(tip[0] - 1, tip[1] - 1, tip[2] - 1, tip[0] + 1, tip[1] + 1, tip[2] + 1, steel);
    strand(g, [tip, tail], shaftFn, 1.0);
    const fx = Math.round(tail[0] * 0.82 + tip[0] * 0.18);
    const fy = Math.round(tail[1] * 0.82 + tip[1] * 0.18);
    const fz = Math.round(tail[2] * 0.82 + tip[2] * 0.18);
    strand(g, [[fx, fy + 2, fz], [tail[0], tail[1] + 3, tail[2]]], fFn, 1.2);
    strand(g, [[fx, fy - 2, fz], [tail[0], tail[1] - 3, tail[2]]], fFn, 1.2);
  }

  // Snapped tattered pennant cloth hanging from side iron bracket (y=34..68)
  g.box(61, 66, 45, 81, 68, 47, postOak);
  drape(
    g,
    16,
    24,
    (u, v) => {
      const tu = u / 16;
      const tv = v / 24;
      const notch = Math.abs(tu - 0.5) * 8;
      const px = 62 + tu * 18 + Math.sin(tv * 3.8) * 2 * tv;
      const py = 66 - tv * (30 - notch);
      const pz = 46 + Math.sin(tu * 3 + tv * 2.5) * 2.5 * tv;
      return [Math.round(px), Math.round(py), Math.round(pz)];
    },
    tornFlag
  );

  return finish(id, g, ctx);
}

// 5. c9_clu_triple_locked_iron_chest - Triple-Locked Sunken Iron Chest (A: hinged arched lid + triple padlock hasp + hollow interior)
function measureChestGridOffsets(g) {
  const vs = g.voxelSizeMeters;
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function meshChestSubGridInFullFrame(subGrid, fullOffsets) {
  const subOffsets = measureChestGridOffsets(subGrid);
  const dx = fullOffsets.offX - subOffsets.offX;
  const dy = fullOffsets.offY - subOffsets.offY;
  const dz = fullOffsets.offZ - subOffsets.offZ;
  const meshed = subGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of meshed.buffers) {
    totalVerts += b.vertexCount;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    const p = b.positions;
    for (let i = 0; i < p.length; i += 3) {
      positions[vOff * 3 + i] = p[i] + dx;
      positions[vOff * 3 + i + 1] = p[i + 1] + dy;
      positions[vOff * 3 + i + 2] = p[i + 2] + dz;
    }
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iOff + j] = b.indices[j] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }
  return {
    positions,
    normals,
    colors,
    indices,
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
    },
    index: indices,
  };
}

function stampMarshCobbleGround(g, x0, x1, z0, z1, topY, mainFn, mossFn, mudFn) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const rx = Math.max(8, (x1 - x0) * 0.5);
  const rz = Math.max(8, (z1 - z0) * 0.5);
  for (let z = z0; z <= z1; z += 1) {
    const tz = Math.floor(z / 5);
    for (let x = x0; x <= x1; x += 1) {
      const tx = Math.floor((x + (tz % 2) * 3) / 6);
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const lobe = 0.08 * Math.sin(x * 0.14 + z * 0.1) + 0.05 * Math.cos(x * 0.09 - z * 0.15);
      const d2 = nx * nx + nz * nz;
      if (d2 <= 1.0 + lobe) {
        const outer = d2 > 0.78 + lobe;
        const stepUp = !outer && (tx * 7 + tz * 11) % 5 === 0 ? 1 : 0;
        const h = outer ? Math.max(1, topY - 1) : topY + stepUp;
        const pick =
          (tx * 3 + tz * 5) % 11 < 2 && mossFn
            ? mossFn
            : outer && mudFn
              ? mudFn
              : mainFn;
        for (let y = 0; y <= h; y += 1) {
          g.set(x, y, z, pick(x, y, z));
        }
      }
    }
  }
}

const CHEST_HALF_PI_YAW = Math.PI;
const CHEST_ROT_PI = Object.freeze({ x: 0, y: 1, z: 0, w: 0 });
const CHEST_UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeChestFrontTransform(socketId, x, y, z) {
  const px = Math.round(x * 10000) / 10000;
  const py = Math.round(y * 10000) / 10000;
  const pz = Math.round(z * 10000) / 10000;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    yaw: CHEST_HALF_PI_YAW,
    rotation: CHEST_ROT_PI,
    scale: CHEST_UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      -1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, -1, 0,
      px, py, pz, 1,
    ]),
  });
}

export const TRIPLE_LOCKED_CHEST_ARTICULATIONS = Object.freeze([
  Object.freeze({
    node: 'iron_chest_lid',
    type: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.245, -0.1855]),
    angle: -1.48,
    maxAngle: 1.48,
    damping: 11,
  }),
  Object.freeze({
    node: 'triple_lock_hasp',
    type: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.245, 0.112]),
    angle: -0.72,
    maxAngle: 0.72,
    damping: 14,
  }),
]);

export const TRIPLE_LOCKED_CHEST_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'c9_clu_triple_locked_iron_chest_sock_locks',
    entityId: 'c9_clu_triple_locked_iron_chest',
    floorId: 0,
    part: 'triple_lock_hasp',
    actionId: 'act_examine_triple_padlocks',
    labelZh: '端详三色暗锁',
    exitLabelZh: '放下三色暗锁',
    approachLocal: makeChestFrontTransform('locks_approach', 0, 0, 0.76),
    contactLocal: makeChestFrontTransform('locks_contact', 0, 0, 0.44),
    exitLocal: makeChestFrontTransform('locks_exit', 0, 0, 0.9),
    actorAnchor: 'feet',
    approachRadius: 1.4,
    facingTolerance: 0.75,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  }),
  Object.freeze({
    id: 'c9_clu_triple_locked_iron_chest_sock_lid',
    entityId: 'c9_clu_triple_locked_iron_chest',
    floorId: 0,
    part: 'iron_chest_lid',
    actionId: 'act_open_sunken_iron_chest',
    labelZh: '掀开沉铁箱盖',
    exitLabelZh: '合上沉铁箱盖',
    approachLocal: makeChestFrontTransform('lid_approach', 0.26, 0, 0.76),
    contactLocal: makeChestFrontTransform('lid_contact', 0.18, 0, 0.44),
    exitLocal: makeChestFrontTransform('lid_exit', 0.28, 0, 0.9),
    actorAnchor: 'feet',
    approachRadius: 1.4,
    facingTolerance: 0.75,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  }),
  Object.freeze({
    id: 'c9_clu_triple_locked_iron_chest_sock_prybar',
    entityId: 'c9_clu_triple_locked_iron_chest',
    floorId: 0,
    actionId: 'act_inspect_snapped_crowbar',
    labelZh: '查看折断钢钎',
    approachLocal: makeChestFrontTransform('prybar_approach', -0.26, 0, 0.76),
    contactLocal: makeChestFrontTransform('prybar_contact', -0.18, 0, 0.44),
    exitLocal: makeChestFrontTransform('prybar_exit', -0.28, 0, 0.9),
    actorAnchor: 'feet',
    approachRadius: 1.4,
    facingTolerance: 0.75,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  }),
]);

export const TRIPLE_LOCKED_CHEST_FURNISHING_META = Object.freeze({
  role: 'storage',
  functionalSlotType: 'storage_chest',
  interactionType: 'store',
  motionClearanceM: 0.14,
  articulations: TRIPLE_LOCKED_CHEST_ARTICULATIONS,
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 9,
    lockable: true,
    locked: false,
    lootTags: Object.freeze(['relic', 'smuggler_cache', 'bullion', 'cipher_scroll']),
  }),
  containerSpec: Object.freeze({
    kind: 'chest',
    slots: 9,
    lockable: true,
    defaultState: 'closed',
  }),
  interactionSockets: TRIPLE_LOCKED_CHEST_SOCKETS,
});

function buildTripleLockedIronChest(id, ctx = {}) {
  const vs = 0.007;
  const bodyGrid = grid(116, 78, 100, vs);
  const lidGrid = grid(116, 78, 100, vs);
  const locksGrid = grid(116, 78, 100, vs);

  const marshStone = coarsePaint('ashlar', 0x545b58, 6);
  const moss = coarsePaint('tile', 0x456e3e, 6);
  const bogMud = coarsePaint('plaster', 0x47392d, 6);
  const darkIron = coarsePaint('metal', 0x2e333c, 6);
  const rivetSteel = coarsePaint('metal', 0x7e8894, 6);
  const brassChain = coarsePaint('metal', 0xa67e33, 4);
  const sunGold = coarsePaint('metal', 0xf0bc3c, 3);
  const gearCopper = coarsePaint('metal', 0xc25e2e, 3);
  const serpentSilver = coarsePaint('metal', 0xc8d8e6, 3);
  const leadTag = coarsePaint('plaster', 0x6f767d, 4);
  const crimsonVelvet = coarsePaint('silk', 0x6e1f2a, 4);
  const oilskinMap = coarsePaint('plaster', 0xd6c39c, 4);

  // Part A: Marsh cobble & mud bed + hollow black-iron coffer lower chest + real interior storage compartments
  stampMarshCobbleGround(bodyGrid, 8, 107, 9, 90, 4, marshStone, moss, bogMud);

  // Peeking mud-stained oilskin map corner trapped under front-left iron coffer edge
  bodyGrid.box(16, 5, 60, 30, 6, 73, oilskinMap);

  // Outer lower strongbox shell (x = 22..92, z = 24..64, y = 5..35)
  bodyGrid.box(22, 5, 24, 92, 35, 64, darkIron);
  for (const sx of [22, 41, 70, 89]) {
    bodyGrid.box(sx, 5, 23, sx + 3, 35, 65, rivetSteel);
  }
  bodyGrid.box(21, 20, 23, 93, 23, 65, rivetSteel);
  bodyGrid.box(21, 33, 23, 93, 35, 65, rivetSteel);

  // Carve authentic deep hollow storage chamber (x = 26..88, z = 28..60, y = 9..36) — never a solid iron block!
  bodyGrid.clearBox(26, 9, 28, 88, 36, 60);
  // Oilcloth velvet interior lining & twin forged-iron compartment dividers (3 distinct storage bays)
  bodyGrid.box(26, 9, 28, 88, 10, 60, crimsonVelvet);
  bodyGrid.box(26, 11, 28, 26, 32, 60, crimsonVelvet);
  bodyGrid.box(88, 11, 28, 88, 32, 60, crimsonVelvet);
  bodyGrid.box(27, 11, 28, 87, 32, 28, crimsonVelvet);
  bodyGrid.box(27, 11, 60, 87, 32, 60, crimsonVelvet);
  bodyGrid.box(46, 11, 29, 47, 26, 59, darkIron);
  bodyGrid.box(68, 11, 29, 69, 26, 59, darkIron);

  // Stowed smuggler bullion bars, brass astrolabe pocket-compass & wax-sealed scroll packet inside the 3 bays
  bodyGrid.box(30, 11, 33, 42, 15, 43, serpentSilver);
  bodyGrid.box(31, 15, 35, 41, 18, 41, serpentSilver);
  bodyGrid.box(30, 11, 47, 42, 15, 55, sunGold);
  bodyGrid.ellipsoid(57, 13, 43, 6.0, 2.4, 6.0, brassChain);
  bodyGrid.ellipsoid(57, 15, 43, 3.8, 1.4, 3.8, oilskinMap);
  bodyGrid.box(73, 11, 33, 84, 15, 54, oilskinMap);
  bodyGrid.box(77, 15, 41, 80, 16, 45, gearCopper);

  // Rear lower iron hinge knuckles aligned on rear hinge line (y = 31..35, z = 22..24)
  for (const hx of [28, 81]) {
    bodyGrid.box(hx, 31, 21, hx + 5, 35, 24, rivetSteel);
  }
  // Front lower triple staple lugs receiving the 3 warded padlocks
  for (const lx of [36, 56, 76]) {
    bodyGrid.box(lx, 29, 65, lx + 2, 33, 66, rivetSteel);
  }

  // Lower brass chain anchor stubs bolted into marsh stone bed + lead seal plaque & snapped steel pry-bar
  strand(bodyGrid, [[18, 6, 44], [21, 33, 31]], brassChain, 2.0);
  strand(bodyGrid, [[96, 6, 48], [93, 33, 57]], brassChain, 2.0);
  strand(bodyGrid, [[32, 6, 20], [34, 33, 23]], brassChain, 2.0);
  strand(bodyGrid, [[82, 6, 70], [80, 33, 65]], brassChain, 2.0);
  bodyGrid.box(83, 9, 68, 91, 16, 71, leadTag);
  strand(bodyGrid, [[81, 16, 68], [86, 15, 69]], brassChain, 1.0);
  strand(bodyGrid, [[34, 6, 79], [58, 7, 82], [68, 10, 77]], rivetSteel, 1.7);

  // Part B: Independent Hinged Barrel-Vault Iron Lid (iron_chest_lid, pivots around rear hinge [0, 0.245, -0.1855])
  for (let z = 24; z <= 64; z += 1) {
    const nz = (z - 44) / 20;
    const rise = Math.round(14 * Math.max(0, 1 - nz * nz));
    const yTop = 37 + rise;
    for (let x = 22; x <= 92; x += 1) {
      for (let y = 36; y <= yTop; y += 1) {
        lidGrid.set(x, y, z, darkIron(x, y, z));
      }
    }
    if (z >= 28 && z <= 60 && rise >= 4) {
      lidGrid.clearBox(26, 36, z, 88, 34 + rise, z);
    }
  }
  // Raised cross-riveted steel lid ribs, perimeter rim band & rear upper hinge knuckles
  lidGrid.box(21, 36, 23, 93, 38, 26, rivetSteel);
  lidGrid.box(21, 36, 62, 93, 38, 65, rivetSteel);
  lidGrid.box(21, 36, 26, 25, 38, 62, rivetSteel);
  lidGrid.box(89, 36, 26, 93, 38, 62, rivetSteel);
  for (const sx of [22, 41, 70, 89]) {
    for (let z = 24; z <= 64; z += 1) {
      const nz = (z - 44) / 20;
      const topY = 38 + Math.round(14 * Math.max(0, 1 - nz * nz));
      for (let x = sx; x <= sx + 3; x += 1) {
        for (let y = 36; y <= topY; y += 1) {
          lidGrid.set(x, y, z, rivetSteel(x, y, z));
        }
      }
    }
  }
  for (const hx of [28, 81]) {
    lidGrid.box(hx, 35, 21, hx + 5, 39, 24, rivetSteel);
  }
  // Upper crisscrossed brass chain harness bound tightly over the vaulted lid
  strand(lidGrid, [[21, 36, 31], [57, 53, 44], [93, 36, 57]], brassChain, 2.0);
  strand(lidGrid, [[34, 37, 23], [57, 53, 44], [80, 37, 65]], brassChain, 2.0);

  // Part C: Independent Hinged Triple-Emblem Padlock Hasp Assembly (triple_lock_hasp)
  // Front upper clasp bar linking the three distinct warded locks
  locksGrid.box(32, 34, 65, 82, 36, 66, rivetSteel);

  // Lock 1 (Left, x = 31..43): Gilded Brass Sun-Wheel Padlock
  strand(locksGrid, [[34, 33, 65], [37, 37, 67], [40, 33, 65]], sunGold, 1.2);
  locksGrid.box(31, 17, 65, 43, 33, 70, sunGold);
  relief(locksGrid, 33, 20, 70, 8, 9, gearCopper);
  locksGrid.box(36, 23, 70, 38, 26, 71, 0xfff0a6, 'emissive_glow');

  // Lock 2 (Center, x = 51..63): Warm-Copper & Bronze Toothed Gear Padlock
  strand(locksGrid, [[54, 33, 65], [57, 37, 67], [60, 33, 65]], gearCopper, 1.2);
  lathe(locksGrid, 57, 68, [[18, 3], [25, 7], [32, 3]], gearCopper);
  locksGrid.box(51, 18, 65, 63, 33, 70, gearCopper);
  for (const [tx, ty] of [[50, 25], [64, 25], [57, 17], [57, 34]]) {
    locksGrid.box(tx - 1, ty - 1, 67, tx + 1, ty + 1, 71, brassChain);
  }
  locksGrid.box(56, 24, 70, 58, 27, 71, darkIron);

  // Lock 3 (Right, x = 71..83): Dark-Iron & Veinsilver Serpent-Crest Padlock
  strand(locksGrid, [[74, 33, 65], [77, 37, 67], [80, 33, 65]], serpentSilver, 1.2);
  locksGrid.box(71, 17, 65, 83, 33, 70, darkIron);
  relief(locksGrid, 72, 18, 70, 10, 14, serpentSilver);
  strand(locksGrid, [[75, 21, 71], [79, 24, 71], [75, 28, 71], [79, 31, 71]], serpentSilver, 0.8);

  bodyGrid.pruneFloatingVoxels({ policy: 'ground' });

  const fullGrid = grid(116, 78, 100, vs);
  for (let i = 0; i < fullGrid.cells.length; i += 1) {
    if (bodyGrid.cells[i]) fullGrid.cells[i] = bodyGrid.cells[i];
    if (lidGrid.cells[i]) fullGrid.cells[i] = lidGrid.cells[i];
    if (locksGrid.cells[i]) fullGrid.cells[i] = locksGrid.cells[i];
  }
  const pr = fullGrid.pruneFloatingVoxels({ policy: 'ground' });
  const fullHandle = finish(id, fullGrid, ctx, {
    articulatedParts: TRIPLE_LOCKED_CHEST_ARTICULATIONS,
  });
  fullHandle.object3D.prunedFloatingVoxelCount = pr.pruned;

  if ('lodLevel' in ctx) {
    return fullHandle;
  }

  const fullOffsets = measureChestGridOffsets(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshChestSubGridInFullFrame(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: { roughness: 0.82, metalness: 0.24 },
    },
    {
      name: 'iron_chest_lid',
      geometry: meshChestSubGridInFullFrame(lidGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: { roughness: 0.68, metalness: 0.42 },
    },
    {
      name: 'triple_lock_hasp',
      geometry: meshChestSubGridInFullFrame(locksGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: { roughness: 0.56, metalness: 0.58 },
    },
  ];

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: fullHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: fullHandle.bounds,
    buffers: fullHandle.object3D.buffers,
    children,
    stats: fullHandle.stats,
    userData: fullHandle.object3D.userData,
    prunedFloatingVoxelCount: pr.pruned,
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };
  return {
    ...fullHandle,
    articulatedParts: TRIPLE_LOCKED_CHEST_ARTICULATIONS,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      fullHandle.dispose();
    },
  };
}

// 6. c9_clu_red_cord_sealed_well — 红绳符铅封锁的枯井口
function buildRedCordSealedWell(id, ctx) {
  const vs = 0.0072;
  const g = grid(112, 92, 110, vs);
  const bluestone = paint('ashlar', 0x586366);
  const darkTile = paint('tile', 0x434d50);
  const moss = paint('tile', 0x456e43);
  const coverOak = paint('timber', 0x5c3c22);
  const postWood = paint('timber', 0x785333);
  const redCord = paint('silk', 0xc92229);
  const bronzeBell = paint('metal', 0xc99636);
  const claySeal = coarsePaint('plaster', 0x9e2d25, 2);
  const talisman = coarsePaint('plaster', 0xf0e3c2, 2);
  const mist = paint('glaze', 0xd2f5f2);

  buildTerraceBase(g, 5, 106, 5, 104, 5, darkTile, moss, bluestone);

  // Chipped hexagonal bluestone wellhead curb (cx=56, cz=55, y=5..34)
  for (let y = 5; y <= 34; y += 1) {
    const outR = y >= 30 ? 33 : 31;
    const inR = 20;
    for (let dz = -34; dz <= 34; dz += 1) {
      for (let dx = -34; dx <= 34; dx += 1) {
        // True hexagonal metric: max(|dx|, 0.5*|dx| + 0.866*|dz|)
        const hexD = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.87);
        const chipped = y >= 31 && dx < -16 && dz > 10;
        if (!chipped && hexD <= outR && hexD >= inR) {
          const fn = (Math.floor(dx / 3) + Math.floor(y / 3) + Math.floor(dz / 3)) % 9 === 0 ? moss : bluestone;
          g.set(56 + dx, y, 55 + dz, fn(56 + dx, y, 55 + dz));
        }
      }
    }
  }

  // Heavy oak plank lid capping the hexagonal well mouth (y=34..39) with seeping cold mist wisp
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const hexD = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.87);
      if (hexD <= 29) {
        const seam = dx % 9 === 0;
        g.box(56 + dx, 34, 55 + dz, 56 + dx, seam ? 37 : 39, 55 + dz, seam ? postWood : coverOak);
      }
    }
  }
  strand(g, [[47, 38, 62], [45, 44, 65], [47, 50, 64]], mist, 1.3, 'emissive_glow');

  // Crisscrossing vermilion binding cords stretched across oak lid and down 6 stone faces
  const cordPaths = [
    [[24, 14, 55], [26, 39, 55], [56, 41, 55], [86, 39, 55], [88, 14, 55]],
    [[40, 14, 27], [41, 39, 29], [56, 41, 55], [71, 39, 81], [72, 14, 83]],
    [[72, 14, 27], [71, 39, 29], [56, 41, 55], [41, 39, 81], [40, 14, 83]],
  ];
  for (const pts of cordPaths) {
    strand(g, pts, redCord, 1.5);
  }

  // Central bronze suppression bell & stamped mud/talisman seals at knot intersection
  lathe(
    g,
    56,
    55,
    [
      [40, 8.5],
      [43, 7.2],
      [49, 5.5],
      [53, 2.5],
    ],
    bronzeBell
  );
  strand(g, [[54, 53, 55], [56, 57, 55], [58, 53, 55]], bronzeBell, 1.0);

  // Paper talisman slips & stamped red mud seals along front rim
  g.box(63, 26, 80, 71, 40, 84, talisman);
  g.ellipsoid(67, 39, 81, 3.8, 2.0, 3.2, claySeal);
  g.box(38, 27, 80, 45, 40, 84, talisman);
  g.ellipsoid(41, 39, 81, 3.5, 2.0, 3.0, claySeal);

  // Side weathered timber frame upright with tied red cord & hanging bronze ward bell
  g.box(21, 5, 51, 27, 82, 58, postWood);
  g.box(21, 76, 51, 48, 81, 57, coverOak);
  strand(g, [[42, 76, 54], [42, 64, 54]], redCord, 1.1);
  lathe(g, 42, 54, [[58, 4.5], [64, 2.2]], bronzeBell);

  return finish(id, g, ctx);
}

// 7. c9_clu_salt_crusted_totem_pile — 凝盐结壳的海风图腾石堆
function buildSaltCrustedTotemPile(id, ctx) {
  const vs = 0.0072;
  const g = grid(110, 134, 98, vs);
  const reefRock = paint('ashlar', 0x3a404a);
  const maniSlate = paint('tile', 0x5c6470);
  const carvedTotem = paint('timber', 0x2c4b75);
  const saltCrust = coarsePaint('plaster', 0xf2f6fa, 2);
  const saltGlaze = paint('glaze', 0xd6eef7);
  const tideWater = paint('glaze', 0x367da6);
  const whaleBone = paint('endgrain', 0xede5d3);
  const seaFeather = paint('feather', 0xd9a84e);
  const shellPink = paint('glaze', 0xebbfa0);
  const floatGlass = paint('glaze', 0x45c4b0);
  const hemp = coarsePaint('thatch', 0xc7ab76, 2);

  buildTerraceBase(g, 5, 104, 6, 91, 5, reefRock, tideWater, saltCrust);

  // Stacked tidal-eroded flat mani-stone cairn slabs (cx=50, cz=48, y=5..76)
  const cairnSlabs = [
    [5, 16, 28, 23, maniSlate],
    [16, 26, 24, 20, reefRock],
    [26, 36, 20, 17, carvedTotem],
    [36, 45, 17, 14, maniSlate],
    [45, 53, 14, 12, carvedTotem],
    [53, 61, 11, 9, reefRock],
    [61, 68, 8, 7, maniSlate],
  ];
  for (const [idx, [y0, y1, rx, rz, fn]] of cairnSlabs.entries()) {
    const ox = (idx % 2 === 0 ? 1 : -1) * 2;
    for (let y = y0; y <= y1; y += 1) {
      g.ellipsoid(50 + ox, y, 48, rx, 1.6, rz, fn);
    }
    // Thick snow-white sea-salt crystal crust shelves accreted on windward (-X/+Z) side!
    g.ellipsoid(
      50 + ox - Math.round(rx * 0.55),
      y0 + 3,
      48 + Math.round(rz * 0.45),
      Math.max(4, rx * 0.48),
      3.2,
      Math.max(4, rz * 0.45),
      idx % 2 === 0 ? saltCrust : saltGlaze
    );
  }

  // Curved bleached whalebone rib mast planted into the cairn crown rising to y=126
  const bonePts = [];
  for (let s = 0; s <= 12; s += 1) {
    const t = s / 12;
    bonePts.push([50 + Math.sin(t * 2.1) * 10, 65 + t * 60, 48 - t * 4]);
  }
  strand(g, bonePts, whaleBone, 2.4);

  // Wind-vaned sea-bird feathers lashed near whalebone crest
  strand(g, [[58, 104, 45], [76, 111, 47], [86, 108, 49]], seaFeather, 1.8);
  strand(g, [[59, 114, 45], [75, 121, 43], [83, 119, 44]], saltCrust, 1.6);
  g.box(55, 101, 42, 62, 117, 48, hemp);

  // Hanging cord of scallop & cowrie shells draped from whalebone down onto middle cairn stone
  const shellCord = [
    [59, 102, 46],
    [65, 86, 52],
    [67, 68, 56],
    [65, 50, 58],
  ];
  strand(g, shellCord, hemp, 1.0);
  for (const [sx, sy, sz] of [[63, 92, 50], [66, 78, 54], [67, 63, 57]]) {
    g.ellipsoid(sx, sy, sz, 3.4, 2.4, 2.0, shellPink);
  }

  // Turquoise blown-glass fisherman net float nestled in hemp netting at cairn foot
  g.ellipsoid(77, 12, 64, 8.5, 8.0, 8.5, floatGlass, 'emissive_glow');
  strand(g, [[69, 12, 64], [77, 20, 64], [85, 12, 64], [77, 6, 72]], hemp, 1.1);

  return finish(id, g, ctx);
}

// 8. c9_clu_crystallized_cliff_hive — 半晶化岩壁野蜂巨巢
function buildCrystallizedCliffHive(id, ctx) {
  const vs = 0.0072;
  const g = grid(112, 138, 98, vs);
  const cragStone = paint('ashlar', 0x6b6861);
  const darkCrag = paint('tile', 0x4a4f59);
  const moss = paint('tile', 0x457345);
  const combGold = paint('glaze', 0xe8961e);
  const combBright = paint('glaze', 0xffcc47);
  const amethyst = paint('glaze', 0x9448db);
  const glowFlora = paint('glaze', 0x4ee8b5);
  const ironSmoker = paint('metal', 0x4e555e);
  const copper = paint('metal', 0xb86232);

  buildTerraceBase(g, 5, 106, 6, 91, 5, cragStone, moss, darkCrag);

  // Jagged miniature cliff face at rear (-Z: 12..42) rising into cantilevered overhang brow (y=5..130)
  for (let y = 5; y <= 128; y += 1) {
    const t = (y - 5) / 123;
    const overhangZ = y > 86 ? Math.round(((y - 86) / 42) * 28) : Math.round(t * 6);
    const xShrink = Math.round(Math.sin(t * 2.4) * 5);
    g.box(
      18 + Math.max(0, xShrink),
      y,
      14,
      94 - Math.max(0, -xShrink),
      y,
      38 + overhangZ,
      y % 17 < 4 ? darkCrag : cragStone
    );
  }

  // Multi-tiered hexagonal golden-amber wild honeycomb suspended under rock brow (cx=56, cz=52, y=46..104)
  for (let tier = 0; tier < 4; tier += 1) {
    const y0 = 92 - tier * 13;
    const y1 = y0 + 13;
    const rad = 22 - tier * 3;
    for (let y = y0; y <= y1; y += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        for (let dx = -rad; dx <= rad; dx += 1) {
          const hexD = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.87);
          if (hexD <= rad) {
            const cellPit =
              hexD >= rad - 2 &&
              (Math.floor((dx + 40) / 5) + Math.floor((y + 20) / 5)) % 2 === 0 &&
              dx % 5 !== 0 &&
              y % 5 !== 0;
            if (!cellPit) {
              const fn = (tier + Math.floor(dx / 6)) % 3 === 0 ? combBright : combGold;
              g.set(56 + dx, y, 52 + dz, fn(56 + dx, y, 52 + dz));
            }
          }
        }
      }
    }
  }

  // Dripping honey stalactites fusing solidly into lower crystallized amber & amethyst cluster pool!
  const honeyPillars = [
    [[56, 54, 54], [56, 26, 55], [56, 6, 56], 3.8, combBright],
    [[46, 62, 56], [46, 36, 57], [47, 6, 58], 2.5, combGold],
    [[66, 64, 53], [67, 42, 54], 2.4, amethyst],
  ];
  for (const seg of honeyPillars) {
    if (seg.length === 5) {
      strand(g, [seg[0], seg[1], seg[2]], seg[4], seg[3], 'emissive_glow');
    } else {
      strand(g, [seg[0], seg[1]], seg[3], seg[2], 'emissive_glow');
    }
  }
  // Crystallized amber & amethyst cluster shelves on the ledge pool below (y=5..24)
  g.ellipsoid(55, 9, 58, 16, 4.5, 13, combGold, 'emissive_glow');
  for (const [sx, sz, h, col] of [
    [51, 61, 22, combBright],
    [61, 59, 19, amethyst],
    [45, 56, 17, amethyst],
    [64, 64, 16, combBright],
  ]) {
    for (let y = 6; y <= h; y += 1) {
      const r = Math.max(1, Math.round(4.5 * (1 - (y - 6) / (h - 4))));
      buildOctTable(g, sx, sz, y, y, r, col);
    }
  }

  // Bioluminescent moss & glowing nectar blossoms on right rock shoulder + dropped iron bee-smoker on left
  for (const [fx, fz] of [[78, 58], [84, 65], [75, 69]]) {
    g.ellipsoid(fx, 7, fz, 5.5, 3.0, 5.5, moss);
    g.ellipsoid(fx, 10, fz, 3.0, 2.2, 3.0, glowFlora, 'emissive_glow');
  }
  lathe(g, 28, 66, [[5, 6.0], [16, 6.0], [22, 2.5]], ironSmoker);
  g.box(21, 7, 63, 24, 16, 69, copper);

  return finish(id, g, ctx);
}

// 9. c9_clu_steaming_unhatched_egg — 冒着白雾的未孵巨兽温卵
function buildSteamingUnhatchedEgg(id, ctx) {
  const vs = 0.0072;
  const g = grid(106, 102, 104, vs);
  const ashRock = paint('ashlar', 0x36312e);
  const warmStone = coarsePaint('plaster', 0x574338, 3);
  const sulfur = coarsePaint('glaze', 0xebd134, 2);
  const charBough = coarsePaint('timber', 0x29201d, 2);
  const shellDark = coarsePaint('plaster', 0x3d1e24, 3);
  const shellCrimson = coarsePaint('glaze', 0x8f2428, 2);
  const goldCrack = paint('glaze', 0xffb32b);
  const steamMist = coarsePaint('glaze', 0xebf8fc, 2);

  buildTerraceBase(g, 5, 100, 5, 98, 5, ashRock, sulfur, warmStone);

  // Volcanic sulfur-stone & charred-branch nest bowl (cx=53, cz=52, y=5..20)
  buildOctTable(g, 53, 52, 5, 12, 31, warmStone);
  buildOctTable(g, 53, 52, 12, 17, 27, ashRock);
  g.clearBox(36, 10, 35, 70, 18, 69);
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const nx = Math.round(53 + Math.cos(a) * 26);
    const nz = Math.round(52 + Math.sin(a) * 25);
    buildOctTable(g, nx, nz, 12, 18 + (i % 2) * 2, 5, i % 3 === 0 ? sulfur : warmStone);
    const a2 = a + 0.68;
    strand(
      g,
      [
        [53 + Math.cos(a) * 23, 15, 52 + Math.sin(a) * 22],
        [53 + Math.cos(a2) * 24, 18, 52 + Math.sin(a2) * 23],
      ],
      charBough,
      1.8
    );
  }

  // Massive ovoid speckled drake egg standing upright in nest cradle (y=9..84, 2-cell stepped strata)
  for (let y = 9; y <= 84; y += 1) {
    const ySnap = Math.floor(y / 2) * 2;
    const t = (ySnap - 9) / 75;
    const profileR = Math.round(20.5 * Math.sin(Math.pow(Math.max(0.02, t), 0.78) * Math.PI) * (1 - 0.14 * t));
    if (profileR < 2) continue;
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        if (dx * dx + dz * dz <= profileR * profileR) {
          const mottle =
            (Math.floor((dx + 28) / 6) * 3 +
              Math.floor(y / 7) * 7 +
              Math.floor((dz + 28) / 6) * 5) %
              7 <
            2;
          const fn = mottle ? shellCrimson : shellDark;
          g.set(53 + dx, y, 52 + dz, fn(53 + dx, y, 52 + dz));
        }
      }
    }
  }

  // Glowing crimson-gold pulsing fracture veins running across the egg shell
  const crackVeins = [
    [[53, 83, 52], [56, 70, 64], [52, 54, 71], [55, 36, 70], [52, 20, 64]],
    [[53, 83, 52], [42, 68, 44], [37, 52, 42], [40, 32, 45]],
    [[56, 70, 64], [66, 58, 60], [70, 44, 54]],
  ];
  for (const pts of crackVeins) {
    strand(g, pts, goldCrack, 1.2, 'emissive_glow');
  }

  // Coiling white geothermal steam & dew plumes rising directly off the warm shell & nest vents
  const steamWisps = [
    [[70, 16, 58], [74, 29, 57], [71, 44, 60], [74, 58, 56], [67, 65, 53]],
    [[36, 17, 49], [32, 31, 52], [35, 45, 48], [33, 58, 51], [40, 66, 50]],
    [[54, 82, 52], [56, 91, 50], [53, 97, 53]],
  ];
  for (const pts of steamWisps) {
    strand(g, pts, steamMist, 1.5, 'emissive_glow');
  }

  return finish(id, g, ctx);
}

// 10. c9_clu_gold_plume_crag_eyrie — 遗落金翎的危岩猛禽巢
function buildGoldPlumeCragEyrie(id, ctx) {
  const vs = 0.0072;
  const g = grid(110, 102, 106, vs);
  const ochreCrag = paint('ashlar', 0x8c5936);
  const granite = paint('tile', 0x67645e);
  const pineBranch = coarsePaint('timber', 0x5e4128, 2);
  const dryGrass = coarsePaint('thatch', 0xb89a58, 3);
  const goldQuill = paint('metal', 0xf7ca48);
  const goldGlow = paint('glaze', 0xffe47a);
  const silver = paint('metal', 0xd8e2ec);
  const shellTeal = paint('glaze', 0x7fd4c2);

  buildTerraceBase(g, 5, 104, 5, 100, 5, granite, null, ochreCrag);

  // Stepped craggy ochre pinnacle rock benches supporting the raptor eyrie (y=5..30)
  buildOctTable(g, 55, 53, 5, 13, 35, ochreCrag);
  buildOctTable(g, 55, 53, 13, 21, 31, granite);
  buildOctTable(g, 55, 53, 21, 29, 28, ochreCrag);

  // Interwoven gnarled dead-pine bough & dry straw eagle nest bowl (y=28..42)
  buildOctTable(g, 55, 53, 29, 34, 24, dryGrass);
  for (let i = 0; i < 14; i += 1) {
    const a0 = (i / 14) * Math.PI * 2;
    const a1 = a0 + 0.72;
    const r0 = 25 + (i % 2) * 2;
    const r1 = 24 + ((i + 1) % 2) * 2;
    const y0 = 30 + (i % 3) * 3;
    strand(
      g,
      [
        [55 + Math.cos(a0) * r0, y0, 53 + Math.sin(a0) * r0],
        [55 + Math.cos(a1) * r1, y0 + 3, 53 + Math.sin(a1) * r1],
      ],
      pineBranch,
      1.9
    );
  }

  // Two radiant metallic-gold primary flight feathers jutting diagonally from the nest center!
  function sculptGoldenFeather(basePt, tipPt, barbDir) {
    strand(g, [basePt, tipPt], goldQuill, 1.5);
    const steps = 18;
    for (let s = 4; s <= steps; s += 2) {
      const t = s / steps;
      const qx = basePt[0] + (tipPt[0] - basePt[0]) * t;
      const qy = basePt[1] + (tipPt[1] - basePt[1]) * t;
      const qz = basePt[2] + (tipPt[2] - basePt[2]) * t;
      const vaneW = Math.sin(t * Math.PI * 0.92) * 9.5;
      if (vaneW >= 1.5) {
        strand(
          g,
          [
            [qx - barbDir[0] * vaneW, qy + 2, qz - barbDir[2] * vaneW],
            [qx, qy, qz],
            [qx + barbDir[0] * vaneW * 0.75, qy + 2, qz + barbDir[2] * vaneW * 0.75],
          ],
          s % 4 === 0 ? goldGlow : goldQuill,
          1.2,
          s > 12 ? 'emissive_glow' : 1
        );
      }
    }
  }
  sculptGoldenFeather([49, 32, 51], [33, 94, 42], [0.4, 0, 0.9]);
  sculptGoldenFeather([60, 32, 55], [78, 86, 63], [0.35, 0, -0.92]);

  // Scattered gleaming ancient silver coins, dented silver pauldron & turquoise eggshell shards
  g.ellipsoid(63, 36, 43, 7.5, 4.0, 6.5, silver);
  g.clearBox(60, 37, 41, 65, 41, 45);
  for (const [cx, cz] of [[44, 59], [49, 63], [55, 65], [41, 53], [62, 62]]) {
    g.box(cx - 2, 34, cz - 2, cx + 2, 35, cz + 2, silver);
  }
  g.ellipsoid(52, 36, 48, 5.5, 3.8, 5.0, shellTeal);
  g.clearBox(50, 37, 46, 55, 41, 51);

  return finish(id, g, ctx);
}

// 11. c9_clu_star_engraved_stone_dial — 星图凹槽转盘机关石座
function buildStarEngravedStoneDial(id, ctx) {
  const vs = 0.007;
  const g = grid(122, 68, 122, vs);
  const basalt = paint('ashlar', 0x343944);
  const bluestone = paint('ashlar', 0x536070);
  const indigoSlate = paint('tile', 0x26386e);
  const moss = paint('tile', 0x486e40);
  const lapis = paint('glaze', 0x2874eb);
  const starGlow = paint('glaze', 0x6beeff);
  const brass = paint('metal', 0xd9a638);
  const silver = paint('metal', 0xdbe5f0);
  const parchment = coarsePaint('plaster', 0xefe3c6, 2);

  buildTerraceBase(g, 5, 116, 5, 116, 4, basalt, moss, bluestone);

  // Three concentric stepped rotatable stone star-dials (cx=60, cz=60)
  // Tier 1 (Outer zodiac wheel, r=44, y=4..16)
  lathe(g, 60, 60, [[4, 44], [15, 43], [16, 42]], bluestone);
  // Tier 2 (Middle indigo constellation turntable, r=31, y=16..27)
  lathe(g, 60, 60, [[16, 31], [26, 30], [27, 29]], indigoSlate);
  // Tier 3 (Inner dark-basalt astrolabe hub, r=17, y=27..38)
  lathe(g, 60, 60, [[27, 17], [37, 16], [38, 15]], basalt);

  // Carved radial & orbital star-groove channels + inlaid lapis-lazuli star nodes
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const sx1 = Math.round(60 + Math.cos(a) * 37);
    const sz1 = Math.round(60 + Math.sin(a) * 37);
    g.clearBox(sx1 - 1, 15, sz1 - 1, sx1 + 1, 17, sz1 + 1);
    g.box(sx1 - 1, 14, sz1 - 1, sx1 + 1, 15, sz1 + 1, i % 2 === 0 ? lapis : brass);
  }
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.25;
    const sx2 = Math.round(60 + Math.cos(a) * 23);
    const sz2 = Math.round(60 + Math.sin(a) * 23);
    g.ellipsoid(sx2, 27, sz2, 2.5, 1.5, 2.5, i % 2 === 0 ? starGlow : lapis, 'emissive_glow');
  }

  // Central brass polar gnomon spire & 3 misaligned brass/silver pointer tenons on the 3 tiers
  lathe(g, 60, 60, [[38, 6.5], [44, 3.5], [56, 1.8], [60, 3.2]], brass);
  g.ellipsoid(60, 62, 60, 2.8, 2.8, 2.8, starGlow, 'emissive_glow');

  // Pointer tenon 1 (South outer silver alignment latch, z=98..106)
  g.box(57, 10, 97, 63, 19, 106, silver);
  // Pointer tenon 2 (Rotated middle brass pointer tenon at +40 deg)
  strand(g, [[60, 27, 60], [78, 29, 80], [83, 25, 85]], brass, 2.0);
  // Pointer tenon 3 (Inner brass pointer tenon at -55 deg)
  strand(g, [[60, 38, 60], [47, 40, 68]], brass, 1.8);

  // Explorer's chalk-drawn parchment sketch sheet pinned by a stone on front-right apron
  g.box(84, 4, 88, 106, 6, 106, parchment);
  g.ellipsoid(101, 8, 92, 4.0, 2.8, 3.8, bluestone);
  strand(g, [[88, 6, 93], [98, 6, 101]], indigoSlate, 0);

  return finish(id, g, ctx);
}

// 12. c9_clu_dry_riverbed_trapdoor — 干涸河床鹅卵石暗门
function buildDryRiverbedTrapdoor(id, ctx) {
  const vs = 0.007;
  const g = grid(120, 64, 112, vs);
  const riverCobble = paint('ashlar', 0x787268);
  const drySilt = coarsePaint('plaster', 0x9c886b, 2);
  const mud = coarsePaint('plaster', 0x5e4a38, 2);
  const reed = paint('thatch', 0xc2a360);
  const hatchOak = paint('timber', 0x593920);
  const darkIron = paint('metal', 0x333942);
  const steel = paint('metal', 0x848f9c);
  const bronze = paint('metal', 0x4f8f7a);
  const brass = paint('metal', 0xd9a638);
  const cellarGlow = paint('glaze', 0xffbf42);

  buildTerraceBase(g, 4, 115, 5, 106, 5, drySilt, null, riverCobble);

  // Scattered rounded dry riverbed boulders & swept silt ridge
  for (const [bx, bz, rx, rz] of [
    [22, 26, 10, 8],
    [96, 28, 9, 8],
    [24, 82, 11, 8],
    [94, 84, 8, 7],
  ]) {
    g.ellipsoid(bx, 8, bz, rx, 4.8, rz, riverCobble);
  }
  g.ellipsoid(30, 7, 64, 12, 3.8, 14, mud);

  // Iron-framed stone hatch coaming & heavy oak square trapdoor (x=36..86, z=32..80, y=5..16)
  g.box(34, 5, 30, 88, 11, 82, riverCobble);
  g.box(37, 11, 33, 85, 16, 79, hatchOak);
  // Warm cellar lantern light peeking out of slightly pried front-right hatch corner seam
  g.box(72, 10, 76, 85, 13, 80, cellarGlow, 'emissive_glow');

  // Riveted black-iron perimeter frame, cross straps & heavy rear hinges
  for (const x of [37, 59, 82]) g.box(x, 11, 33, x + 3, 17, 79, darkIron);
  for (const z of [33, 54, 76]) g.box(37, 11, z, 85, 17, z + 3, darkIron);
  g.box(43, 15, 29, 48, 19, 36, darkIron);
  g.box(74, 15, 29, 79, 19, 36, darkIron);

  // Exposed verdigris-bronze pull handle loop & recessed brass keyhole escutcheon on front half
  g.box(56, 16, 65, 66, 18, 73, brass);
  g.clearBox(60, 16, 68, 62, 19, 71);
  strand(g, [[46, 17, 67], [44, 21, 72], [51, 21, 72], [49, 17, 67]], bronze, 1.3);

  // Cluster of dry golden riverbed reed stalks leaning at rear-left boulder (x=18..34, z=20..36, y=5..58)
  const reedStalks = [
    [[22, 6, 24], [19, 32, 22], [16, 56, 19]],
    [[25, 6, 27], [24, 34, 25], [22, 59, 24]],
    [[28, 6, 23], [30, 30, 20], [33, 52, 18]],
    [[20, 6, 29], [17, 28, 32], [15, 46, 35]],
  ];
  for (const pts of reedStalks) {
    strand(g, pts, reed, 1.2);
  }

  // Broken-handled iron shovel resting across brushed silt heap & trapdoor corner
  g.box(24, 9, 54, 37, 12, 67, steel);
  g.clearBox(26, 11, 56, 35, 13, 65);
  strand(g, [[36, 11, 61], [52, 18, 60], [66, 24, 59]], hatchOak, 1.7);

  return finish(id, g, ctx);
}

// 13. c9_clu_boiling_alchemy_cauldron — 自行沸腾的野外炼金铜釜
function buildBoilingAlchemyCauldron(id, ctx) {
  const vs = 0.007;
  const g = grid(116, 84, 110, vs);
  const coldStone = paint('ashlar', 0x596069);
  const moss = paint('tile', 0x48733b);
  const soil = coarsePaint('plaster', 0x45382d, 2);
  const bronzeVessel = paint('metal', 0x6e5634);
  const verdigris = paint('tile', 0x478775);
  const copperBand = paint('metal', 0xc26432);
  const brewGreen = paint('glaze', 0x24d968);
  const goldBubble = paint('glaze', 0xffe659);
  const quartz = paint('glaze', 0xc9eef7);
  const parchment = coarsePaint('plaster', 0xefe2c2, 2);
  const singedEdge = paint('timber', 0x2e2119);
  const rubyVial = paint('glaze', 0xd93248);

  buildTerraceBase(g, 5, 110, 5, 104, 4, coldStone, moss, soil);

  // Cold unlit stone trivet pad under cauldron (zero fire!)
  buildOctTable(g, 52, 50, 4, 8, 24, coldStone);

  // Three sculpted beast-head bronze tripod legs supporting the cauldron belly
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.52;
    const fx = Math.round(52 + Math.cos(a) * 20);
    const fz = Math.round(50 + Math.sin(a) * 20);
    const kx = Math.round(52 + Math.cos(a) * 16);
    const kz = Math.round(50 + Math.sin(a) * 16);
    g.box(fx - 3, 8, fz - 3, fx + 3, 12, fz + 3, copperBand);
    strand(g, [[fx, 10, fz], [kx, 22, kz], [52 + Math.cos(a) * 12, 26, 50 + Math.sin(a) * 12]], bronzeVessel, 3.0);
    // Beast mask brow boss at knee
    g.ellipsoid(kx, 23, kz, 4.2, 4.0, 4.2, copperBand);
  }

  // Bellied bronze alchemy cauldron with chased verdigris & copper relief bands (y=18..54)
  lathe(
    g,
    52,
    50,
    [
      [18, 12],
      [24, 20],
      [35, 23],
      [45, 20],
      [50, 17],
      [54, 20],
    ],
    bronzeVessel
  );
  lathe(g, 52, 50, [[33, 23.5], [37, 23.5]], verdigris);
  lathe(g, 52, 50, [[52, 20.5], [54, 20.5]], copperBand);
  // Twin beast-jaw side handles on cauldron shoulders (-X and +X)
  strand(g, [[31, 46, 50], [25, 49, 50], [26, 40, 50], [32, 39, 50]], copperBand, 1.6);
  strand(g, [[73, 46, 50], [79, 49, 50], [78, 40, 50], [72, 39, 50]], copperBand, 1.6);

  // Churning emerald-green & golden-bubble potion brew overflowing cauldron mouth (y=50..70)
  lathe(g, 52, 50, [[49, 17], [55, 17.5]], brewGreen, 'emissive_glow');
  const bubbles = [
    [52, 58, 50, 8.0, 5.5, brewGreen],
    [46, 60, 54, 5.0, 4.5, goldBubble],
    [58, 61, 47, 5.5, 5.0, goldBubble],
    [53, 65, 52, 4.2, 4.2, goldBubble],
    [44, 56, 45, 4.5, 3.5, brewGreen],
    [60, 56, 56, 4.5, 3.8, brewGreen],
    [66, 48, 63, 2.2, 5.0, brewGreen],
  ];
  for (const [bx, by, bz, rx, ry, col] of bubbles) {
    g.ellipsoid(bx, by, bz, rx, ry, rx, col, 'emissive_glow');
  }

  // Carved crystal mortar & pestle + tipped ruby phial on front-left stones (cx=28, cz=76)
  lathe(g, 28, 76, [[4, 7.5], [9, 9.5], [17, 10.5]], quartz);
  g.clearBox(23, 11, 71, 33, 18, 81);
  g.box(24, 10, 72, 32, 12, 80, brewGreen);
  strand(g, [[27, 11, 75], [35, 22, 81]], quartz, 1.8);
  lathe(g, 43, 82, [[4, 3.8], [13, 4.0], [17, 2.0]], rubyVial, 'emissive_glow');

  // Singed-edge alchemy formula parchment notes spread on front-right flat stone (x=68..98, z=68..90)
  g.box(68, 4, 68, 98, 7, 90, singedEdge);
  g.box(70, 7, 70, 95, 8, 87, parchment);
  g.clearBox(91, 6, 83, 99, 9, 91);
  for (let lz = 74; lz <= 83; lz += 3) {
    strand(g, [[73, 8, lz], [89, 8, lz]], singedEdge, 0);
  }

  return finish(id, g, ctx);
}

// 14. c9_clu_wind_self_playing_harp — 迎风自鸣的残破风弦竖琴
function buildWindSelfPlayingHarp(id, ctx) {
  const vs = 0.0072;
  const g = grid(114, 136, 92, vs);
  const hoodooRock = paint('ashlar', 0x78746c);
  const darkSlate = paint('tile', 0x52565e);
  const moss = paint('tile', 0x4a703f);
  const whiteAsh = paint('endgrain', 0xe8dec8);
  const walnut = paint('timber', 0x6b4428);
  const brass = paint('metal', 0xd9a638);
  const copper = paint('metal', 0xc46030);
  const silverString = paint('metal', 0xdbe5f0);
  const indigoScore = paint('silk', 0x263a73);
  const plume = paint('feather', 0xf2e8d5);

  buildTerraceBase(g, 5, 108, 6, 85, 5, hoodooRock, moss, darkSlate);

  // Wind-eroded perforated limestone crag base with natural wind-tunnel holes (y=5..42)
  for (let y = 5; y <= 40; y += 1) {
    const t = (y - 5) / 35;
    const rx = 38 - t * 6;
    const rz = 24 - t * 4;
    g.ellipsoid(56, y, 45, rx, 1.5, rz, y % 8 < 2 ? darkSlate : hoodooRock);
  }
  // Carve two smooth wind-eroded through-holes in rock base (preserving thick pillars around them!)
  g.clearBox(38, 12, 32, 49, 26, 58);
  g.clearBox(64, 14, 32, 74, 25, 58);

  // Streamlined white-wood & walnut carved harp frame anchored atop the perforated stone (y=36..128)
  // Resonant soundbox sweeping upward toward right (x=30..82, y=36..62, z=41..49)
  strand(g, [[30, 38, 45], [56, 40, 45], [80, 56, 45]], walnut, 4.2);
  strand(g, [[30, 41, 45], [56, 43, 45], [79, 59, 45]], whiteAsh, 3.0);

  // Tall sculpted white-wood forepillar rising on left with graceful forward bow (x=30 -> 25 -> 32, y=38..126)
  const pillarPts = [];
  for (let s = 0; s <= 14; s += 1) {
    const t = s / 14;
    pillarPts.push([30 - Math.sin(t * Math.PI) * 6, 38 + t * 86, 45]);
  }
  strand(g, pillarPts, whiteAsh, 3.0);
  g.ellipsoid(30, 126, 45, 5.0, 5.0, 4.5, brass);

  // Sweeping S-curved harmonic neck from forepillar crown (30,124) down to rear post (80,82) -> soundbox (80,56)
  const neckPts = [];
  for (let s = 0; s <= 16; s += 1) {
    const t = s / 16;
    const nx = 30 + t * 50;
    const ny = 124 - t * 34 - Math.sin(t * Math.PI) * 8;
    neckPts.push([nx, ny, 45]);
  }
  strand(g, neckPts, whiteAsh, 2.8);
  strand(g, [[80, 90, 45], [82, 72, 45], [80, 56, 45]], walnut, 2.8);
  relief(g, 36, 114, 47, 14, 7, brass);

  // Taut alternating silver & copper harp strings spanning soundbox to S-neck
  for (let k = 1; k <= 8; k += 1) {
    const t = k / 9;
    const sx = Math.round(32 + t * 44);
    const botY = Math.round(41 + t * 16);
    const topY = Math.round(122 - t * 32 - Math.sin(t * Math.PI) * 7);
    strand(g, [[sx, botY, 45], [sx, topY, 45]], k % 2 === 0 ? copper : silverString, 0);
  }

  // Side copper wind-vane turbine rotor on right post (cx=85, cy=74, cz=45)
  g.box(80, 72, 43, 88, 76, 47, brass);
  for (let v = 0; v < 6; v += 1) {
    const a = (v / 6) * Math.PI * 2;
    strand(
      g,
      [
        [87, 74, 45],
        [87, Math.round(74 + Math.sin(a) * 12), Math.round(45 + Math.cos(a) * 12)],
      ],
      copper,
      1.4
    );
  }

  // Swaying acoustic feather pendants hanging from forepillar scroll
  strand(g, [[26, 123, 45], [20, 108, 47], [18, 95, 48]], brass, 0.9);
  g.ellipsoid(18, 92, 48, 2.5, 5.5, 1.8, plume);
  strand(g, [[23, 120, 45], [16, 116, 45]], brass, 0.9);

  // Indigo music score scroll pinned under a river cobble on front apron
  g.box(44, 5, 66, 72, 7, 80, indigoScore);
  for (let lz = 69; lz <= 77; lz += 3) {
    strand(g, [[47, 7, lz], [68, 7, lz]], silverString, 0);
  }
  g.ellipsoid(67, 9, 71, 4.2, 2.8, 4.0, hoodooRock);

  return finish(id, g, ctx);
}

// 15. c9_clu_unrusted_stone_blade — 千年不锈的贯石古剑
function buildUnrustedStoneBlade(id, ctx) {
  const vs = 0.0072;
  const g = grid(106, 150, 102, vs);
  const granite = paint('ashlar', 0x6e6b64);
  const darkGranite = paint('tile', 0x4c4e54);
  const moss = paint('tile', 0x486e3d);
  const lichen = coarsePaint('plaster', 0xa2ba7d, 2);
  const bladeSteel = paint('metal', 0xd4e6ee);
  const celadonFuller = paint('glaze', 0x8fd9c8);
  const bronzeGuard = paint('metal', 0x4b8f7a);
  const gilded = paint('metal', 0xdba838);
  const hiltWrap = paint('silk', 0x4a2c1d);
  const tassel = paint('silk', 0xc43636);
  const cupPorcelain = paint('glaze', 0xf0ede6);

  buildTerraceBase(g, 5, 100, 6, 95, 5, granite, moss, darkGranite);

  // Split moss-covered granite boulder cleft down the center (y=5..56)
  for (let y = 5; y <= 54; y += 1) {
    const t = (y - 5) / 49;
    const r = 33 * (1 - t * 0.36);
    const cleft = y > 22 ? Math.min(5, Math.floor((y - 22) * 0.18)) : 0;
    for (let dz = -34; dz <= 34; dz += 1) {
      for (let dx = -34; dx <= 34; dx += 1) {
        const d = Math.hypot(dx, dz * 1.08);
        const shift = dx - Math.round((y - 22) * 0.12);
        if (d <= r + 1.8 * Math.sin(dz * 0.25) && Math.abs(shift) >= cleft) {
          const isMoss = y > 36 && (Math.floor(dx / 4) + Math.floor(dz / 4)) % 3 === 0;
          const isLichen = !isMoss && (Math.floor(dx / 5) * 3 + Math.floor(y / 5)) % 7 === 0;
          const fn = isMoss ? moss : isLichen ? lichen : granite;
          g.set(52 + dx, y, 50 + dz, fn(52 + dx, y, 50 + dz));
        }
      }
    }
  }

  // Spotless wide ancient broadsword plunged obliquely halfway into the split granite (y=20..108)
  // Tilt along +X: dx = +0.16 per y cell
  for (let s = 0; s <= 86; s += 1) {
    const by = 20 + s;
    const bx = Math.round(48 + s * 0.16);
    const halfW = 8;
    for (let w = -halfW; w <= halfW; w += 1) {
      const thick = Math.abs(w) <= 2 ? 2 : Math.abs(w) <= 6 ? 1 : 0;
      const isFuller = Math.abs(w) <= 2 && s < 80;
      const fn = isFuller ? celadonFuller : bladeSteel;
      g.box(bx - thick, by, 50 + w, bx + thick, by, 50 + w, fn);
    }
  }

  // Winged archaic verdigris-bronze crossguard perpendicular to tilted blade at s=86 (bx=62, by=106)
  for (let w = -19; w <= 19; w += 1) {
    const wingLift = Math.round(Math.abs(w) * 0.22);
    const halfT = Math.abs(w) < 6 ? 4 : 2;
    g.box(
      62 - halfT,
      105 + wingLift,
      50 + w,
      62 + halfT,
      109 + wingLift,
      50 + w,
      Math.abs(w) < 5 ? gilded : bronzeGuard
    );
  }

  // Cord-wrapped sword grip & gilded loop-pommel rising to y=140
  for (let h = 0; h <= 24; h += 1) {
    const hy = 109 + h;
    const hx = Math.round(62 + h * 0.16);
    const fn = h % 4 === 0 ? gilded : hiltWrap;
    g.box(hx - 2, hy, 47, hx + 2, hy, 53, fn);
  }
  g.ellipsoid(67, 137, 50, 4.5, 4.5, 5.5, gilded);

  // Faded scarlet sword-tassel cord trailing from guard wing down onto the mossy granite shoulder!
  strand(
    g,
    [
      [62, 108, 68],
      [66, 92, 70],
      [69, 74, 68],
      [70, 56, 65],
      [72, 43, 63],
    ],
    tassel,
    1.5
  );
  g.ellipsoid(72, 45, 63, 3.2, 4.5, 3.2, tassel);

  // Fine whetstone & two porcelain wine libation cups at front foot of boulder
  g.box(32, 5, 76, 48, 9, 84, darkGranite);
  lathe(g, 58, 80, [[5, 3.8], [11, 4.4]], cupPorcelain);
  lathe(g, 69, 79, [[5, 3.8], [11, 4.4]], cupPorcelain);

  return finish(id, g, ctx);
}

// 16. c9_clu_letter_tube_old_post — 藏有密信铜筒的驿道界桩
function buildLetterTubeOldPost(id, ctx) {
  const vs = 0.0072;
  const g = grid(102, 144, 96, vs);
  const milestone = paint('ashlar', 0x7c786e);
  const darkStone = paint('tile', 0x52555c);
  const moss = paint('tile', 0x486e40);
  const scarfRed = paint('silk', 0xb82e2b);
  const brass = paint('metal', 0xdba538);
  const copper = paint('metal', 0xb85e2e);
  const bamboo = paint('timber', 0xb59854);
  const waxEagle = paint('glaze', 0xb81d24);
  const chalk = coarsePaint('plaster', 0xf2f5f7, 2);

  buildTerraceBase(g, 6, 95, 6, 89, 5, darkStone, moss, milestone);

  // Stepped roadside boundary plinth (cx=48, cz=48, y=5..24)
  g.box(24, 5, 24, 72, 14, 72, darkStone);
  g.box(28, 14, 28, 68, 22, 68, milestone);
  g.box(24, 14, 24, 40, 15, 42, moss);

  // Half-broken weathered stone milestone shaft with oblique fractured crown (x=33..63, z=34..62, y=22..136)
  for (let y = 22; y <= 136; y += 1) {
    for (let z = 34; z <= 62; z += 1) {
      for (let x = 33; x <= 63; x += 1) {
        // Jagged oblique fracture plane cutting across top above y=114
        const breakCap = 116 + Math.round((63 - x) * 0.55 + Math.sin(z * 0.3) * 3);
        const chamfer =
          (x === 33 || x === 63) && (z === 34 || z === 62);
        if (y <= breakCap && !chamfer) {
          const mossy = y < 42 && (Math.floor(x / 4) + Math.floor(z / 4)) % 4 === 0;
          const fn = mossy ? moss : milestone;
          g.set(x, y, z, fn(x, y, z));
        }
      }
    }
  }

  // Carved milestone distance numerals / notches & fresh white chalk trail glyph on front face (+Z=62)
  for (const ny of [86, 92, 98]) {
    g.clearBox(41, ny, 60, 55, ny + 2, 63);
  }
  relief(g, 38, 82, 62, 20, 22, darkStone);
  // Fresh white chalk ranger cipher mark below numerals
  strand(g, [[43, 44, 62], [48, 54, 62], [53, 44, 62]], chalk, 0.9);
  strand(g, [[41, 49, 62], [55, 49, 62]], chalk, 0.9);

  // Faded crimson trail-scarf wrapped around upper milestone waist (y=104..112)
  g.box(32, 104, 33, 64, 112, 63, scarfRed);
  strand(g, [[33, 106, 56], [26, 94, 60], [23, 82, 62]], scarfRed, 1.8);

  // Secret recessed compartment on right flank (+X: x=50..63, y=54..76, z=40..56) with ajar sliding stone cover
  g.clearBox(51, 54, 40, 64, 76, 56);
  // Sliding stone cover pushed backward (-Z) leaving front compartment half-open
  g.box(61, 53, 30, 65, 77, 45, darkStone);

  // Protruding waterproof brass cipher scroll tube inside compartment stamped with red-wax eagle crest!
  for (let tx = 52; tx <= 74; tx += 1) {
    const isCap = tx >= 71 || (tx >= 60 && tx <= 62);
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        if (dy * dy + dz * dz <= 25) {
          const fn = isCap ? copper : brass;
          g.set(tx, 62 + dy, 50 + dz, fn(tx, 62 + dy, 50 + dz));
        }
      }
    }
  }
  // Red-wax eagle crest seal embossed on protruding front side of brass cipher tube
  g.ellipsoid(68, 63, 55, 3.8, 3.8, 1.8, waxEagle);
  strand(g, [[65, 64, 56], [68, 63, 56], [71, 65, 56]], brass, 0);

  // Auxiliary hanging aged-bamboo message tube lashed under scarf on left flank
  strand(g, [[32, 105, 48], [27, 94, 48]], copper, 1.0);
  lathe(g, 27, 48, [[74, 4.2], [94, 4.2]], bamboo);
  lathe(g, 27, 48, [[74, 4.5], [76, 4.5]], waxEagle);

  return finish(id, g, ctx);
}

// ============================================================================
// Group B: 2 Landform Wonders (flora_and_landforms)
// ============================================================================

// 17. c9_clu_glowing_fissure_stele — 地脉辉光裂隙古方尖碑地貌
function buildGlowingFissureStele(id, ctx) {
  const vs = 0.032;
  const g = grid(118, 134, 112, vs);
  const deepBasalt = paint('ashlar', 0x262b34);
  const midBasalt = paint('ashlar', 0x3a414f);
  const erosionSlate = paint('tile', 0x565f6e);
  const sedimentOchre = coarsePaint('plaster', 0x736858, 2);
  const highlandMoss = paint('tile', 0x456b3c);
  const frostRime = coarsePaint('plaster', 0xd6eef7, 2);
  const leyAzure = paint('glaze', 0x2299de);
  const leyCyan = paint('glaze', 0x45f5ff);
  const leyGold = paint('metal', 0xf2c244);

  // 1. Stratified bedrock plinth & 3 stepped fault-shifted erosion rock benches (y=0..30)
  buildTerraceBase(g, 4, 113, 4, 107, 6, deepBasalt, highlandMoss, sedimentOchre);
  // Fault-offset West tectonic block (raised +4 cells) vs East tectonic block
  buildOctTable(g, 46, 54, 6, 16, 36, midBasalt);
  buildOctTable(g, 72, 56, 6, 13, 34, erosionSlate);
  // Sedimentary mineral band & weathered step ledges
  buildOctTable(g, 47, 53, 16, 23, 27, sedimentOchre);
  buildOctTable(g, 70, 56, 13, 19, 25, midBasalt);
  buildOctTable(g, 58, 54, 19, 27, 21, deepBasalt);
  // Frost-burned rime crust & moss patches around lower terraces
  g.ellipsoid(26, 16, 66, 10, 2.5, 9, frostRime);
  g.ellipsoid(88, 13, 44, 9, 2.5, 10, highlandMoss);

  // 2. Longitudinal glowing leyline fissure vein slicing across the bedrock terraces (preserving y=0..4 solid floor!)
  for (let z = 14; z <= 96; z += 1) {
    const fx = Math.round(58 + Math.sin((z - 14) * 0.08) * 5);
    g.clearBox(fx - 3, 6, z, fx + 3, 29, z);
    g.box(fx - 3, 4, z, fx + 3, 8, z, z % 5 === 0 ? leyGold : leyCyan, 'emissive_glow');
    g.box(fx - 4, 8, z, fx - 3, 14, z, leyAzure);
    g.box(fx + 3, 8, z, fx + 4, 14, z, leyAzure);
  }

  // 3. Tilted, fractured rune-carved ancient obelisk monolith rising to y=128, split lengthwise by blazing leyline rift!
  for (let s = 0; s <= 102; s += 1) {
    const y = 24 + s;
    const t = s / 102;
    const leanX = Math.round(s * 0.11);
    const leanZ = Math.round(-s * 0.04);
    const halfX = Math.max(4, Math.round(16 * (1 - t * 0.55)));
    const halfZ = Math.max(4, Math.round(13 * (1 - t * 0.52)));
    const cx = 56 + leanX;
    const cz = 54 + leanZ;

    // West taller jagged monolith half & East sheared shorter half (East breaks off at s=82)
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        if (dx > 2 && s > 82 + Math.round(dz * 0.4)) continue;
        if (dx <= -2 && s > 96 + Math.round(dz * 0.5)) continue;
        const inRift = Math.abs(dx) <= 2;
        if (inRift) {
          // Recessed glowing leyline core column binding both halves solidly together!
          if (Math.abs(dz) <= halfZ - 2 && s <= 86) {
            const coreFn = s % 9 === 0 ? leyGold : leyCyan;
            g.set(cx + dx, y, cz + dz, coreFn(cx + dx, y, cz + dz), 'emissive_glow');
          }
        } else {
          // Carved horizontal rune grooves on front/back faces every 14 cells
          const runeBand =
            Math.abs(dz) === halfZ && s > 10 && s < 78 && s % 14 >= 0 && s % 14 <= 1 && Math.abs(dx) > 4;
          if (runeBand) {
            g.set(cx + dx, y, cz + dz, leyGold(cx + dx, y, cz + dz));
          } else {
            const stFn = s % 19 < 4 ? erosionSlate : deepBasalt;
            g.set(cx + dx, y, cz + dz, stFn(cx + dx, y, cz + dz));
          }
        }
      }
    }
  }

  // 4. Companion glowing azure-cyan crystal clusters erupting along the fault line + fallen rune stele shard
  const crystals = [
    [45, 22, 70, -0.22, 0.15, 32, 5.2, leyAzure, leyCyan],
    [71, 18, 66, 0.25, 0.14, 28, 4.8, leyCyan, leyGold],
    [43, 21, 36, -0.24, -0.18, 26, 4.5, leyAzure, leyCyan],
    [73, 17, 40, 0.22, -0.16, 24, 4.2, leyCyan, leyAzure],
  ];
  for (const [bx, by, bz, dx, dz, h, r0, cBase, cTip] of crystals) {
    for (let s = 0; s <= h; s += 1) {
      const t = s / h;
      const rad = Math.max(1, Math.round(r0 * (1 - t * 0.8)));
      buildOctTable(
        g,
        Math.round(bx + dx * s),
        Math.round(bz + dz * s),
        by + s,
        by + s,
        rad,
        t > 0.6 ? cTip : cBase
      );
    }
  }
  // Fallen chiselled obelisk crest block resting on front-right terrace
  g.box(78, 13, 68, 94, 22, 84, deepBasalt);
  relief(g, 80, 15, 84, 10, 5, leyGold);

  return finish(id, g, ctx);
}

// 18. c9_clu_upflow_frost_fount — 逆涌凝霜寒泉冰华地貌
function buildUpflowFrostFount(id, ctx) {
  const vs = 0.032;
  const g = grid(118, 130, 118, vs);
  const tundraShale = paint('ashlar', 0x38414d);
  const slateBench = paint('tile', 0x536070);
  const tundraMoss = paint('tile', 0x486e44);
  const snowRime = coarsePaint('plaster', 0xeef7fc, 2);
  const shoalPool = paint('glaze', 0x2c729c);
  const deepIce = paint('glaze', 0x57bfeb);
  const frostCrystal = paint('glaze', 0xa6ecff);
  const plumeGlow = paint('glaze', 0xdbfbff);
  const copperFlask = paint('metal', 0xc25e2e);
  const brass = paint('metal', 0xdba638);

  // 1. Frozen tundra shale bedrock & stepped concentric ice-erosion basin (cx=59, cz=59, y=0..26)
  buildTerraceBase(g, 4, 113, 4, 113, 6, tundraShale, tundraMoss, slateBench);
  buildOctTable(g, 59, 59, 6, 14, 42, slateBench);
  buildOctTable(g, 59, 59, 14, 22, 34, tundraShale);
  // Carve inner spring basin bowl down to y=10 and fill y=10..15 with chilled shoal water & frost shelves
  for (let dz = -26; dz <= 26; dz += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 25) {
        g.clearBox(59 + dx, 11, 59 + dz, 59 + dx, 23, 59 + dz);
        g.box(59 + dx, 10, 59 + dz, 59 + dx, 15, 59 + dz, d > 19 ? frostCrystal : shoalPool);
      }
    }
  }

  // 2. Snow-and-rime-draped outer rock shoulders around the 4 quadrants of the basin (y=14..38)
  const shoulders = [
    [28, 30, 13, 12, 34],
    [90, 30, 13, 12, 36],
    [26, 86, 12, 11, 31],
    [91, 87, 13, 12, 33],
  ];
  for (const [sx, sz, rx, rz, topY] of shoulders) {
    for (let y = 12; y <= topY; y += 1) {
      const t = (y - 12) / (topY - 12);
      const crx = Math.max(3, rx * (1 - t * 0.45));
      const crz = Math.max(3, rz * (1 - t * 0.45));
      const fn = y > topY - 7 ? snowRime : y % 6 < 2 ? slateBench : tundraShale;
      g.ellipsoid(sx, y, sz, crx, 1.5, crz, fn);
    }
  }

  // 3. Reverse-upflow crystalline ice-blue fount column & multi-tier frozen water-crown (y=14..124)
  lathe(
    g,
    59,
    59,
    [
      [14, 16],
      [24, 12],
      [44, 8.5],
      [68, 7.5],
      [92, 10.5],
      [106, 6.0],
      [120, 2.5],
    ],
    deepIce
  );
  // Glowing anti-gravity reverse-flow water core spine & suspended frozen crest droplets (joined solidly!)
  strand(g, [[59, 16, 59], [59, 76, 59], [59, 125, 59]], plumeGlow, 3.2, 'emissive_glow');

  // Three blooming tiers of upward-curving crystalline frost-water crown petals & hanging icicle tips!
  for (let tier = 0; tier < 3; tier += 1) {
    const baseY = 48 + tier * 24;
    const petals = 6;
    const reach = 21 - tier * 3;
    for (let p = 0; p < petals; p += 1) {
      const a = (p / petals) * Math.PI * 2 + tier * 0.52;
      const midX = 59 + Math.cos(a) * (reach * 0.6);
      const midZ = 59 + Math.sin(a) * (reach * 0.6);
      const tipX = 59 + Math.cos(a) * reach;
      const tipZ = 59 + Math.sin(a) * reach;
      strand(
        g,
        [
          [59, baseY, 59],
          [midX, baseY + 10, midZ],
          [tipX, baseY + 18, tipZ],
        ],
        tier === 2 ? plumeGlow : frostCrystal,
        2.3,
        tier >= 1 ? 'emissive_glow' : 1
      );
      // Hanging icicle stalactite dripping straight down from each frozen water-crown petal tip (connected at tip!)
      strand(
        g,
        [
          [tipX, baseY + 18, tipZ],
          [tipX, baseY + 7, tipZ],
        ],
        snowRime,
        1.2
      );
    }
  }

  // 4. Four sweeping ribbed ice-arch buttresses bridging outer rime rock shoulders into the soaring central column!
  for (const [sx, sz, topY] of [
    [28, 30, 32],
    [90, 30, 34],
    [26, 86, 29],
    [91, 87, 31],
  ]) {
    const mx = (sx + 59) * 0.5;
    const mz = (sz + 59) * 0.5;
    strand(
      g,
      [
        [sx, topY - 2, sz],
        [mx, topY + 22, mz],
        [59, topY + 34, 59],
      ],
      frostCrystal,
      2.4
    );
    // Pendent icicle ribs under the ice arch
    strand(g, [[mx, topY + 22, mz], [mx, topY + 11, mz]], snowRime, 1.2);
  }

  // 5. Frozen copper expedition canteen embedded in front-left ice rim shelf (cx=38, cz=82, y=20..32)
  g.ellipsoid(38, 22, 82, 8.0, 3.5, 7.5, snowRime);
  g.ellipsoid(38, 26, 82, 5.5, 5.5, 3.8, copperFlask);
  g.box(36, 31, 80, 40, 34, 84, brass);

  return finish(id, g, ctx);
}

export const PART1_CLUE_SCULPT_SPECS = Object.freeze({
  c9_clu_twin_shadow_sundial: Object.freeze({
    vs: 0.007,
    span: [103, 81, 99],
    build: buildTwinShadowSundial,
  }),
  c9_clu_violet_fume_rock_seam: Object.freeze({
    vs: 0.0072,
    span: [107, 78, 91],
    build: buildVioletFumeRockSeam,
  }),
  c9_clu_warm_unattended_hearth: Object.freeze({
    vs: 0.007,
    span: [107, 69, 95],
    build: buildWarmUnattendedHearth,
  }),
  c9_clu_arrow_riddled_signpost: Object.freeze({
    vs: 0.0072,
    span: [100, 139, 83],
    build: buildArrowRiddledSignpost,
  }),
  c9_clu_triple_locked_iron_chest: Object.freeze({
    vs: 0.007,
    span: [107, 57, 89],
    build: buildTripleLockedIronChest,
  }),
  c9_clu_red_cord_sealed_well: Object.freeze({
    vs: 0.0072,
    span: [101, 83, 98],
    build: buildRedCordSealedWell,
  }),
  c9_clu_salt_crusted_totem_pile: Object.freeze({
    vs: 0.0072,
    span: [99, 128, 84],
    build: buildSaltCrustedTotemPile,
  }),
  c9_clu_crystallized_cliff_hive: Object.freeze({
    vs: 0.0072,
    span: [101, 129, 84],
    build: buildCrystallizedCliffHive,
  }),
  c9_clu_steaming_unhatched_egg: Object.freeze({
    vs: 0.0072,
    span: [95, 99, 93],
    build: buildSteamingUnhatchedEgg,
  }),
  c9_clu_gold_plume_crag_eyrie: Object.freeze({
    vs: 0.0072,
    span: [99, 98, 94],
    build: buildGoldPlumeCragEyrie,
  }),
  c9_clu_star_engraved_stone_dial: Object.freeze({
    vs: 0.007,
    span: [111, 65, 112],
    build: buildStarEngravedStoneDial,
  }),
  c9_clu_dry_riverbed_trapdoor: Object.freeze({
    vs: 0.007,
    span: [111, 61, 102],
    build: buildDryRiverbedTrapdoor,
  }),
  c9_clu_boiling_alchemy_cauldron: Object.freeze({
    vs: 0.007,
    span: [105, 70, 99],
    build: buildBoilingAlchemyCauldron,
  }),
  c9_clu_wind_self_playing_harp: Object.freeze({
    vs: 0.0072,
    span: [103, 132, 79],
    build: buildWindSelfPlayingHarp,
  }),
  c9_clu_unrusted_stone_blade: Object.freeze({
    vs: 0.0072,
    span: [95, 142, 89],
    build: buildUnrustedStoneBlade,
  }),
  c9_clu_letter_tube_old_post: Object.freeze({
    vs: 0.0072,
    span: [90, 136, 83],
    build: buildLetterTubeOldPost,
  }),
  c9_clu_glowing_fissure_stele: Object.freeze({
    vs: 0.032,
    span: [109, 124, 104],
    build: buildGlowingFissureStele,
  }),
  c9_clu_upflow_frost_fount: Object.freeze({
    vs: 0.032,
    span: [109, 129, 110],
    build: buildUpflowFrostFount,
  }),
});

const _p1SpanCache = new Map();
function resolveP1Span(id, sculpt) {
  if (id !== 'c9_clu_triple_locked_iron_chest') return sculpt.span;
  if (_p1SpanCache.has(id)) return _p1SpanCache.get(id);
  const sample = sculpt.build(id, { lodLevel: 0 });
  const span = Object.freeze([
    Math.round((sample.bounds.max.x - sample.bounds.min.x) / sculpt.vs),
    Math.round((sample.bounds.max.y - sample.bounds.min.y) / sculpt.vs),
    Math.round((sample.bounds.max.z - sample.bounds.min.z) / sculpt.vs),
  ]);
  sample.dispose();
  _p1SpanCache.set(id, span);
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
  c9_clu_red_cord_sealed_well: Object.freeze({ mod: _wtHmMod0, vs: 0.008, span: Object.freeze([108, 114, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -0.432, y: 0, z: -0.432 }), max: Object.freeze({ x: 0.432, y: 0.912, z: 0.432 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "red_cord_well_shaft_pool", outlineXZ: Object.freeze([Object.freeze([-0.06835, -0.165]), Object.freeze([0.06835, -0.165]), Object.freeze([0.165, -0.06835]), Object.freeze([0.165, 0.06835]), Object.freeze([0.06835, 0.165]), Object.freeze([-0.06835, 0.165]), Object.freeze([-0.165, 0.06835]), Object.freeze([-0.165, -0.06835])]), bottomY: 0.056, levelY: 0.224, rimY: 0.512, waveM: 0.008 })]), flows: Object.freeze([]) }) }),
  c9_clu_warm_unattended_hearth: Object.freeze({ mod: _wtHmMod1, vs: 0.008, span: Object.freeze([111, 75, 97]), bounds: Object.freeze({ min: Object.freeze({ x: -0.444, y: 0, z: -0.388 }), max: Object.freeze({ x: 0.444, y: 0.6, z: 0.388 }) }) }),
});

export function upgradeCluePart1Entry(entry, rawSpec, buildInteractionSocketsFn) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const sculpt = PART1_CLUE_SCULPT_SPECS[entry.id];
  if (!sculpt) return entry;

  const span = resolveP1Span(entry.id, sculpt);
  const [w, h, d] = span.map((n) => +(n * sculpt.vs).toFixed(5));
  const nextBounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: h, z: d / 2 }),
  });
  const isArticulatedChest = entry.id === 'c9_clu_triple_locked_iron_chest';
  const nextSockets = isArticulatedChest
    ? TRIPLE_LOCKED_CHEST_SOCKETS
    : typeof buildInteractionSocketsFn === 'function' && rawSpec
      ? buildInteractionSocketsFn(rawSpec, nextBounds)
      : entry.interactionSockets;

  const extraOverrides = isArticulatedChest
    ? {
        articulatedParts: TRIPLE_LOCKED_CHEST_ARTICULATIONS,
        containerSpec: TRIPLE_LOCKED_CHEST_FURNISHING_META.containerSpec,
        furnishingMeta: Object.freeze({
          ...TRIPLE_LOCKED_CHEST_FURNISHING_META,
          heightM: h,
        }),
      }
    : {};

  return upgrade(entry, sculpt.build, sculpt.vs, span, {
    ...extraOverrides,
    interactionSockets: nextSockets,
    createInstance() {
      const inst = entry.createInstance();
      inst.interactionSockets = nextSockets;
      if (isArticulatedChest) {
        inst.furnishingMeta = extraOverrides.furnishingMeta;
      }
      return inst;
    },
  });
}

export { MASTER };
