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
import * as _wtHmMod0 from './wt_02_old_well_rumble.js';

function coarsePaint(kind, hex, step = 2) {
  const baseFn = paint(kind, hex);
  return (x, y, z) =>
    baseFn(
      Math.floor(x / step) * step,
      Math.floor(y / step) * step,
      Math.floor(z / step) * step
    );
}

function buildCobbleBase(g, x0, x1, z0, z1, topY, stoneFn, mossFn, dirtFn) {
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
      const lobe = 0.08 * Math.sin(x * 0.14 + z * 0.1) + 0.05 * Math.cos(x * 0.09 - z * 0.16);
      const d2 = nx * nx + nz * nz;
      if (d2 <= 1.0 + lobe) {
        const edge = d2 > 0.78 + lobe;
        const slabRaise = !edge && (tx * 7 + tz * 11) % 5 === 0 ? 1 : 0;
        const h = edge ? Math.max(1, topY - 1) : topY + slabRaise;
        const fn =
          (tx * 3 + tz * 5) % 11 < 2 && mossFn
            ? mossFn
            : edge && dirtFn
              ? dirtFn
              : stoneFn;
        g.box(x, 0, z, x, h, z, fn);
      }
    }
  }
}

// 1. c6_enc_spilled_ale_barrels — 倾覆流淌的麦酒桶堆
function buildSpilledAleBarrels(id, ctx) {
  const vs = 0.007;
  const g = grid(114, 76, 94, vs);
  const cobble = paint('ashlar', 0x67625b);
  const dirt = coarsePaint('plaster', 0x544334, 2);
  const moss = paint('tile', 0x48663f);
  const oak = paint('timber', 0x7d4e29);
  const darkOak = paint('timber', 0x59351a);
  const endWood = paint('endgrain', 0xa67848);
  const iron = paint('metal', 0x414750);
  const pewter = paint('metal', 0x9aa3ad);
  const ale = paint('glaze', 0xc97b1a);
  const froth = coarsePaint('plaster', 0xf2e3c2, 2);
  const rope = coarsePaint('thatch', 0xb5955c, 2);

  buildCobbleBase(g, 4, 109, 5, 88, 3, cobble, moss, dirt);

  // Flowing amber ale puddle & white foam collar across front-center flagstones
  for (let z = 22; z <= 82; z += 1) {
    for (let x = 22; x <= 98; x += 1) {
      const dx = (x - 62) / 34;
      const dz = (z - 54) / 26;
      const ripple = 0.14 * Math.sin(x * 0.21) + 0.12 * Math.cos(z * 0.24);
      const r2 = dx * dx + dz * dz;
      if (r2 <= 0.92 + ripple) {
        const isFoam =
          r2 > 0.72 + ripple ||
          ((Math.floor(x / 3) * 3 + Math.floor(z / 3) * 5) % 13 === 0 && r2 < 0.45);
        g.box(x, 3, z, x, isFoam ? 5 : 4, z, isFoam ? froth : ale);
      }
    }
  }

  // Upright intact oak cask on rear-left (x=31, z=36)
  lathe(
    g,
    31,
    36,
    [
      [3, 14],
      [10, 16],
      [24, 18],
      [39, 18],
      [53, 16],
      [60, 14],
    ],
    oak
  );
  lathe(g, 31, 36, [[59, 12], [60, 12]], endWood);
  for (const hy of [9, 21, 42, 54]) {
    lathe(g, 31, 36, [[hy, 16.8], [hy + 2, 16.8]], iron);
  }
  g.box(29, 60, 34, 33, 63, 38, darkOak);
  g.box(30, 16, 53, 32, 19, 58, darkOak);
  g.box(30, 18, 56, 32, 23, 57, pewter);

  // Shattered tipped oak barrel lying horizontally (x=50..92, cy=18, cz=41) with breached front belly
  for (let x = 50; x <= 91; x += 1) {
    const t = (x - 50) / 41;
    const outR = 13.5 + 3.2 * Math.sin(t * Math.PI);
    const inR = x <= 53 ? 0 : outR - 2.6;
    const isHoop = (x >= 56 && x <= 58) || (x >= 80 && x <= 82);
    for (let dy = -17; dy <= 17; dy += 1) {
      for (let dz = -17; dz <= 17; dz += 1) {
        const d = Math.hypot(dy, dz);
        const py = 18 + dy;
        const pz = 41 + dz;
        if (py < 4) continue;
        // Jagged shattered breach on front-right face (x > 73, dz > 2, dy > -6)
        const breached = x > 73 + ((dy + 20) % 5) * 2 && dz > 2 && dy > -6;
        if (!breached && d <= outR && d >= inR) {
          const staveSeam = Math.round((Math.atan2(dy, dz) + Math.PI) * 5) % 3 === 0;
          const fn = isHoop ? iron : x <= 52 ? endWood : staveSeam ? darkOak : oak;
          if (!(isHoop && x >= 80 && dz > 6 && dy > -2)) {
            g.set(x, py, pz, fn(x, py, pz));
          }
        }
      }
    }
  }
  // Snapped curling iron hoop tail & gushing amber ale cascade out of breached barrel
  strand(g, [[81, 17, 56], [87, 11, 63], [92, 5, 66]], iron, 1.3);
  strand(g, [[73, 15, 43], [78, 12, 49], [83, 8, 54], [86, 4, 59]], ale, 3.4);
  strand(g, [[81, 6, 56], [86, 5, 61], [91, 5, 57]], froth, 2.0);
  // Loose splintered barrel stave resting on puddle
  strand(g, [[66, 5, 67], [78, 6, 71], [90, 5, 74]], oak, 1.5);

  // Upright & tipped pewter tankards in front-left
  lathe(g, 34, 68, [[4, 5.5], [10, 5.2], [17, 4.8], [18, 5.4]], pewter);
  g.clearBox(32, 11, 66, 36, 18, 70);
  g.box(32, 11, 66, 36, 15, 70, ale);
  strand(g, [[28, 15, 68], [25, 13, 68], [25, 8, 68], [29, 7, 68]], pewter, 1.0);

  strand(g, [[49, 7, 71], [58, 7, 68]], pewter, 3.5);
  strand(g, [[51, 11, 71], [54, 13, 70], [56, 10, 69]], pewter, 0.9);

  // Snapped hemp lashing rope coiled across base & barrel neck
  strand(
    g,
    [
      [16, 4, 52],
      [21, 5, 58],
      [27, 5, 56],
      [23, 6, 49],
      [31, 12, 51],
      [42, 14, 48],
      [50, 11, 51],
    ],
    rope,
    1.2
  );

  return finish(id, g, ctx);
}

// 2. c6_enc_clear_beast_den — 野兽盘踞的骸骨巢穴堆
function buildClearBeastDen(id, ctx) {
  const vs = 0.007;
  const g = grid(114, 78, 98, vs);
  const rock = paint('ashlar', 0x585b55);
  const darkRock = coarsePaint('plaster', 0x3d3f3b, 2);
  const moss = paint('tile', 0x456b3a);
  const twigs = coarsePaint('thatch', 0x6b4e31, 2);
  const darkWood = paint('timber', 0x4a3420);
  const bone = paint('endgrain', 0xe3d9c3);
  const horn = paint('timber', 0x8f7c60);
  const leather = coarsePaint('plaster', 0x5e3822, 2);
  const brass = paint('metal', 0xc89a3e);
  const clawMark = paint('glaze', 0x7a2622);

  buildCobbleBase(g, 4, 109, 4, 93, 4, rock, moss, darkRock);

  // Woven deadwood & mossy twig nest ring (center x=54, z=48)
  for (let i = 0; i < 22; i += 1) {
    const a0 = (i / 22) * Math.PI * 2;
    const a1 = a0 + 0.62;
    const r0 = 24 + (i % 3) * 2.5;
    const r1 = 22 + ((i + 1) % 3) * 2.5;
    const y0 = 5 + (i % 3) * 2;
    const y1 = 8 + ((i + 1) % 3) * 2;
    strand(
      g,
      [
        [54 + Math.cos(a0) * r0, y0, 48 + Math.sin(a0) * r0],
        [
          54 + Math.cos((a0 + a1) * 0.5) * (r0 + 1.5),
          y0 + 2,
          48 + Math.sin((a0 + a1) * 0.5) * (r0 + 1.5),
        ],
        [54 + Math.cos(a1) * r1, y1, 48 + Math.sin(a1) * r1],
      ],
      i % 3 === 0 ? darkWood : twigs,
      1.7
    );
  }
  // Nest interior bedding of dry thatch & moss
  for (let z = 30; z <= 66; z += 1) {
    for (let x = 34; x <= 74; x += 1) {
      const d2 = ((x - 54) / 20) ** 2 + ((z - 48) / 18) ** 2;
      if (d2 <= 1.0) {
        g.box(
          x,
          3,
          z,
          x,
          5 + Math.floor(d2 * 3),
          z,
          (Math.floor(x / 3) + Math.floor(z / 3)) % 4 === 0 ? moss : twigs
        );
      }
    }
  }

  // Slanted mossy den boulder at rear-right with 4 deep parallel beast claw gouges
  for (let y = 4; y <= 48; y += 1) {
    const shrink = Math.floor((y - 4) * 0.35);
    const x0 = 64 + Math.floor(shrink * 0.5);
    const x1 = 102 - shrink;
    const z0 = 14 + Math.floor(shrink * 0.4);
    const z1 = 50 - Math.floor(shrink * 0.55);
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, y, z0, x1, y, z1, y > 35 && y % 3 === 0 ? moss : rock);
    }
  }
  for (let c = 0; c < 4; c += 1) {
    const sx = 70 + c * 5;
    for (let s = 0; s <= 16; s += 1) {
      const gx = sx + Math.round(s * 0.45);
      const gy = 36 - s;
      const gz = 45 - Math.floor((36 - gy) * 0.2);
      g.clearBox(gx, gy, gz, gx + 1, gy + 1, gz + 3);
      g.set(gx, gy, gz - 1, clawMark);
      g.set(gx + 1, gy, gz - 1, darkRock);
    }
  }

  // Gnawed beast ribcage spine & curving rib arches in nest bowl
  strand(g, [[34, 7, 44], [46, 9, 43], [58, 8, 45], [67, 6, 48]], bone, 2.0);
  for (let r = 0; r < 4; r += 1) {
    const rx = 39 + r * 6;
    const h = 24 - r * 2;
    strand(g, [[rx, 8, 43], [rx - 1, 16, 34], [rx + 1, h, 38]], bone, 1.3);
    strand(g, [[rx, 8, 44], [rx + 1, 17, 54], [rx, h + 1, 50]], bone, 1.3);
  }

  // Horned beast skull resting on front-left nest rim (x=29, z=54)
  g.ellipsoid(29, 13, 54, 8, 6, 7, bone);
  g.ellipsoid(23, 10, 60, 5, 3.5, 6, bone);
  g.clearBox(25, 12, 58, 27, 15, 60);
  g.clearBox(31, 12, 58, 33, 15, 60);
  strand(g, [[26, 16, 51], [19, 26, 45], [15, 38, 48], [18, 48, 54]], horn, 2.1);
  strand(g, [[33, 16, 51], [39, 27, 44], [43, 40, 47], [40, 50, 53]], horn, 2.1);

  // Torn hunter's leather boot with brass buckle lying on front-right
  g.box(64, 5, 62, 82, 8, 71, darkRock);
  g.ellipsoid(76, 10, 66, 8, 4.5, 4.8, leather);
  lathe(g, 68, 66, [[8, 5.2], [16, 4.8], [24, 5.6]], leather);
  g.clearBox(65, 22, 68, 68, 25, 72);
  g.box(64, 13, 61, 73, 15, 72, darkWood);
  g.box(71, 13, 71, 74, 16, 72, brass);

  return finish(id, g, ctx);
}

// 3. c6_enc_bridge_toll_post — 路霸拦桥收费木桩箱
function buildBridgeTollPost(id, ctx) {
  const vs = 0.0072;
  const g = grid(118, 134, 88, vs);
  const stone = paint('ashlar', 0x6c6b66);
  const moss = paint('tile', 0x48663d);
  const plank = paint('timber', 0x6f4a2c);
  const postWood = paint('timber', 0x573820);
  const signWood = paint('timber', 0x9c7344);
  const endWood = paint('endgrain', 0xa67f50);
  const iron = paint('metal', 0x434a54);
  const steel = paint('metal', 0xaab4bf);
  const brass = paint('metal', 0xc99638);
  const redPaint = paint('glaze', 0xb82e28);

  buildCobbleBase(g, 4, 113, 6, 82, 4, stone, moss, plank);
  g.box(12, 4, 24, 105, 6, 64, plank);
  for (let x = 18; x <= 100; x += 14) {
    g.box(x, 6, 24, x + 1, 7, 64, postWood);
  }

  // Tall main chamfered toll bollard post on left
  for (let y = 6; y <= 122; y += 1) {
    const r = y > 116 ? 8 - Math.floor((y - 116) * 0.9) : 8;
    g.box(32 - r, y, 44 - r, 32 + r, y, 44 + r, y > 115 ? endWood : postWood);
  }
  g.box(23, 18, 35, 41, 22, 53, iron);
  g.box(23, 76, 35, 41, 80, 53, iron);
  g.box(41, 76, 42, 45, 80, 46, iron);

  // Secondary short chain-anchor bollard on right
  for (let y = 6; y <= 66; y += 1) {
    const r = y > 61 ? 6 - Math.floor((y - 61) * 0.9) : 6;
    g.box(94 - r, y, 44 - r, 94 + r, y, 44 + r, y > 60 ? endWood : postWood);
  }
  g.box(87, 50, 37, 101, 54, 51, iron);

  // Heavy sagging forged-iron toll barrier chain slung between posts
  const chainPts = [];
  for (let s = 0; s <= 14; s += 1) {
    const t = s / 14;
    const cx = 43 + (88 - 43) * t;
    const sag = Math.sin(t * Math.PI) * 20;
    const cy = 77 - (77 - 52) * t - sag;
    chainPts.push([cx, cy, 44]);
  }
  strand(g, chainPts, iron, 1.8);
  for (let s = 1; s < 14; s += 2) {
    const [lx, ly, lz] = chainPts[s];
    g.box(
      Math.round(lx) - 1,
      Math.round(ly) - 2,
      Math.round(lz) - 2,
      Math.round(lx) + 1,
      Math.round(ly) + 2,
      Math.round(lz) + 2,
      iron
    );
  }

  // Crooked arrogant wooden toll signboard nailed obliquely across main post
  for (let u = -22; u <= 24; u += 1) {
    const sy = 96 + Math.round(u * 0.14);
    const sx = 34 + u;
    g.box(sx, sy - 11, 53, sx, sy + 11, 56, signWood);
    if (u === -22 || u === 24) {
      g.box(sx, sy - 11, 53, sx, sy + 11, 57, postWood);
    }
  }
  strand(g, [[17, 101, 57], [34, 96, 57], [51, 92, 57]], redPaint, 1.3);
  strand(g, [[20, 91, 57], [38, 103, 57]], redPaint, 1.1);
  g.box(31, 99, 56, 34, 102, 58, iron);
  g.box(31, 90, 56, 34, 93, 58, iron);

  // Iron-locked toll strongbox sitting in front-center
  g.box(46, 6, 50, 74, 24, 70, postWood);
  g.box(45, 22, 49, 75, 27, 71, plank);
  for (const bx of [46, 59, 72]) {
    g.box(bx, 6, 49, bx + 2, 27, 71, iron);
  }
  g.box(56, 27, 58, 64, 28, 61, iron);
  g.box(58, 14, 71, 62, 23, 73, iron);
  g.box(57, 11, 71, 63, 17, 74, brass);

  // Chopping block & diagonally embedded bandit hand-axe on right-front
  lathe(g, 88, 63, [[6, 9], [18, 8.5], [19, 8.2]], plank);
  lathe(g, 88, 63, [[19, 7.5], [20, 7.5]], endWood);
  for (let b = 0; b <= 11; b += 1) {
    const ax = 85 + Math.floor(b * 0.3);
    const ay = 19 + b;
    const halfW = 3 + Math.floor((11 - b) * 0.45);
    g.box(ax - 1, ay, 63 - halfW, ax + 1, ay, 63 + halfW, b < 4 ? steel : iron);
  }
  strand(g, [[87, 27, 63], [96, 42, 67], [104, 55, 71]], signWood, 1.7);

  return finish(id, g, ctx);
}

// 4. c6_enc_smuggler_camp — 走私客匆忙遗留的暗袋火堆
function buildSmugglerCamp(id, ctx) {
  const vs = 0.007;
  const g = grid(112, 74, 96, vs);
  const earth = coarsePaint('plaster', 0x4b4036, 2);
  const stone = paint('ashlar', 0x676560);
  const moss = paint('tile', 0x45633e);
  const ash = coarsePaint('plaster', 0x262428, 2);
  const charWood = paint('timber', 0x2b221e);
  const crateWood = paint('timber', 0x7c5634);
  const darkCrate = paint('timber', 0x543820);
  const waxRed = paint('glaze', 0xc4292e);
  const tarp = paint('silk', 0x262b34);
  const brass = paint('metal', 0xc4953c);
  const iron = paint('metal', 0x3b414a);
  const wineskin = coarsePaint('plaster', 0x6e3d25, 2);
  const ember = paint('glaze', 0xf25c1d);
  const cyanSignal = paint('glaze', 0x55e6c8);

  buildCobbleBase(g, 4, 107, 5, 90, 4, earth, moss, stone);

  // Stone-ringed smuggler firepit on front-left
  for (let i = 0; i < 11; i += 1) {
    const a = (i / 11) * Math.PI * 2;
    const sx = Math.round(35 + Math.cos(a) * 16);
    const sz = Math.round(54 + Math.sin(a) * 15);
    g.ellipsoid(sx, 7, sz, 4.8, 3.8, 4.5, stone);
  }
  g.ellipsoid(35, 5, 54, 13, 2.8, 12, ash);
  strand(g, [[25, 7, 49], [44, 10, 58]], charWood, 1.8);
  strand(g, [[27, 9, 61], [43, 7, 47]], charWood, 1.7);
  g.ellipsoid(35, 7, 54, 6.5, 2.5, 6.0, ember, 'emissive_glow');

  // Contraband wooden crate with red wax seal on rear-right
  g.box(54, 4, 22, 92, 36, 56, crateWood);
  for (const x of [54, 89]) g.box(x, 4, 21, x + 3, 36, 57, darkCrate);
  for (const z of [22, 53]) g.box(53, 4, z, 93, 36, z + 3, darkCrate);
  strand(g, [[56, 7, 56], [89, 33, 56]], darkCrate, 1.3);
  g.box(58, 18, 56, 68, 28, 57, 0xe8d9b8);
  g.ellipsoid(65, 20, 58, 3.2, 3.2, 1.5, waxRed);

  // Shuttered brass signal lantern sitting atop exposed left crate corner
  lathe(g, 63, 38, [[36, 6.5], [39, 6.0], [52, 6.0], [56, 7.5], [61, 3.0]], brass);
  g.box(59, 40, 42, 67, 50, 44, cyanSignal, 'emissive_glow');
  for (const mx of [58, 63, 68]) {
    g.box(mx, 39, 43, mx, 52, 44, iron);
  }
  strand(g, [[59, 61, 38], [63, 66, 38], [67, 61, 38]], iron, 0.9);

  // Plump leather wineskin & cord dropped hastily in front-right
  g.ellipsoid(75, 9, 69, 9.5, 5.2, 6.5, wineskin);
  strand(g, [[66, 10, 69], [61, 13, 68]], darkCrate, 2.0);
  g.box(60, 12, 67, 62, 15, 69, waxRed);
  strand(g, [[64, 11, 70], [70, 6, 76], [79, 5, 77]], brass, 0.9);

  // Hastily thrown black oilcloth tarp draped over right half of crate cascading down to ground
  drape(
    g,
    26,
    30,
    (u, v) => {
      const tu = u / 26;
      const tv = v / 30;
      const px = 69 + tu * 28;
      const pz = 18 + tv * 42;
      const overTop = px <= 93 && pz >= 21 && pz <= 57;
      const fold = 1.6 * Math.sin(tu * Math.PI * 3 + tv * 2.0);
      let py = 38 + fold;
      if (!overTop) {
        const dropX = Math.max(0, (px - 93) / 6);
        const dropZ = pz < 21 ? (21 - pz) / 4 : Math.max(0, (pz - 57) / 5);
        const drop = Math.min(1, Math.max(dropX, dropZ));
        py = 37 * (1 - drop) + 5 + fold * (1 - drop * 0.6);
      }
      return [
        Math.max(2, Math.min(109, px)),
        Math.max(4, Math.min(70, py)),
        Math.max(2, Math.min(93, pz)),
      ];
    },
    tarp
  );

  return finish(id, g, ctx);
}

// 5. c6_enc_stolen_tax_chest - 被撬开的官府税银铁箱（A: 绕箱体后沿背轴铰链开合箱盖 + 中空内腔税银锭）
function measureTaxGridOffsets(g) {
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
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function meshTaxSubGridInFullFrame(subGrid, fullOffsets) {
  const subOffsets = measureTaxGridOffsets(subGrid);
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

function stampTaxCobbleGround(g, x0, x1, z0, z1, topY, stoneFn, mossFn, dirtFn) {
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
      const lobe = 0.08 * Math.sin(x * 0.14 + z * 0.1) + 0.05 * Math.cos(x * 0.09 - z * 0.16);
      const d2 = nx * nx + nz * nz;
      if (d2 <= 1.0 + lobe) {
        const edge = d2 > 0.78 + lobe;
        const slabRaise = !edge && (tx * 7 + tz * 11) % 5 === 0 ? 1 : 0;
        const h = edge ? Math.max(1, topY - 1) : topY + slabRaise;
        const fn =
          (tx * 3 + tz * 5) % 11 < 2 && mossFn
            ? mossFn
            : edge && dirtFn
              ? dirtFn
              : stoneFn;
        for (let y = 0; y <= h; y += 1) {
          g.set(x, y, z, fn(x, y, z));
        }
      }
    }
  }
}

export const STOLEN_TAX_CHEST_ARTICULATIONS = Object.freeze([
  Object.freeze({
    node: 'tax_chest_lid',
    type: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 0.221, -0.1666]),
    angle: -1.48,
    damping: 11,
  }),
]);

export const STOLEN_TAX_CHEST_FURNISHING_META = Object.freeze({
  role: 'storage',
  functionalSlotType: 'storage_chest',
  interactionType: 'store',
  motionClearanceM: 0.14,
  articulations: STOLEN_TAX_CHEST_ARTICULATIONS,
  storageProfile: Object.freeze({
    kind: 'chest',
    slots: 8,
    lockable: true,
    locked: false,
    lootTags: Object.freeze(['tax_silver', 'ingot', 'royal_ledger']),
  }),
  containerSpec: Object.freeze({
    kind: 'chest',
    slots: 8,
    lockable: true,
    defaultState: 'closed',
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'tax_chest_lid',
      part: 'tax_chest_lid',
      actionId: 'store',
      actorAnchor: 'feet',
      labelZh: '掀开税银铁箱',
      exitLabelZh: '合上税银铁箱',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.72 }),
        yaw: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yaw: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.84 }),
        yaw: Math.PI,
      }),
    }),
  ]),
});

function buildStolenTaxChest(id, ctx = {}) {
  const vs = 0.0068;
  const bodyGrid = grid(110, 56, 92, vs);
  const lidGrid = grid(110, 56, 92, vs);
  const stone = paint('ashlar', 0x62605b);
  const moss = paint('tile', 0x45633e);
  const mud = coarsePaint('plaster', 0x4c3d30, 2);
  const oak = paint('timber', 0x5c3720);
  const darkOak = paint('timber', 0x3e2414);
  const velvet = paint('silk', 0x731d28);
  const iron = paint('metal', 0x434a54);
  const crowbarSteel = paint('metal', 0x6c7582);
  const silver = paint('metal', 0xd6dfe8);
  const goldCrest = paint('metal', 0xdca53a);
  const pouchHide = coarsePaint('plaster', 0x8a643f, 2);
  const parchment = coarsePaint('plaster', 0xeadbc0, 2);
  const waxRed = paint('glaze', 0xc2272d);

  // Part A: Roadside cobble base, hollow velvet-lined coffer body, silver tax ingots & crime-scene clues
  stampTaxCobbleGround(bodyGrid, 4, 105, 5, 86, 4, stone, moss, mud);

  // Outer oak strongbox walls & floor (x = 22..84, z = 22..56, y = 4..31)
  bodyGrid.box(22, 4, 22, 84, 31, 56, oak);
  for (const sx of [22, 39, 65, 81]) {
    bodyGrid.box(sx, 4, 21, sx + 3, 31, 57, iron);
  }
  bodyGrid.box(21, 4, 21, 85, 8, 57, iron);
  bodyGrid.box(21, 29, 21, 85, 31, 57, iron);

  // Carve authentic deep hollow interior cavity (x = 26..80, z = 26..52, y = 9..31) & crimson velvet lining
  bodyGrid.clearBox(26, 9, 26, 80, 32, 52);
  bodyGrid.box(26, 9, 26, 80, 11, 52, velvet);
  bodyGrid.box(26, 11, 26, 26, 29, 52, velvet);
  bodyGrid.box(80, 11, 26, 80, 29, 52, velvet);
  bodyGrid.box(27, 11, 26, 79, 29, 26, velvet);
  bodyGrid.box(27, 11, 52, 79, 29, 52, velvet);

  // Rear forged-iron lower hinge knuckles aligned at y = 28..32, z = 20..22
  for (const hx of [28, 75]) {
    bodyGrid.box(hx, 28, 20, hx + 4, 32, 22, iron);
  }

  // Front royal treasury crest escutcheon, pried lower lock plate & side iron carry handles
  relief(bodyGrid, 46, 11, 57, 14, 14, goldCrest);
  bodyGrid.box(50, 23, 57, 56, 30, 59, iron);
  bodyGrid.box(52, 25, 58, 54, 28, 60, goldCrest);
  strand(bodyGrid, [[20, 20, 35], [17, 15, 39], [20, 20, 43]], iron, 1.1);
  strand(bodyGrid, [[86, 20, 35], [89, 15, 39], [86, 20, 43]], iron, 1.1);

  // Stamped royal silver tax ingots & silver coins resting on the hollow interior velvet floor (y = 12..18)
  for (let row = 0; row < 4; row += 1) {
    const ix0 = 30 + row * 12;
    bodyGrid.box(ix0, 12, 30, ix0 + 8, 15, 41, silver);
    bodyGrid.box(ix0 + 1, 16, 31, ix0 + 7, 17, 40, silver);
    bodyGrid.box(ix0 + 3, 17, 34, ix0 + 5, 18, 37, goldCrest);
  }
  for (const [bx, bz] of [[35, 44], [49, 45], [63, 44]]) {
    bodyGrid.box(bx, 12, bz, bx + 7, 15, bz + 5, silver);
    bodyGrid.set(bx + 3, 16, bz + 2, goldCrest(bx, 16, bz));
  }
  for (let c = 0; c < 10; c += 1) {
    const cx = 31 + ((c * 11) % 44);
    const cz = 29 + ((c * 7) % 20);
    bodyGrid.ellipsoid(cx, 13 + (c % 2), cz, 2.6, 1.1, 2.6, c % 4 === 0 ? goldCrest : silver);
  }

  // Twisted broken iron padlock & hooked steel pry-crowbar on cobbles in front of chest
  bodyGrid.box(52, 5, 62, 58, 9, 67, iron);
  strand(bodyGrid, [[53, 9, 64], [55, 13, 65], [59, 11, 63]], iron, 0.9);
  strand(
    bodyGrid,
    [
      [60, 10, 59],
      [68, 8, 64],
      [81, 6, 72],
      [89, 6, 73],
      [92, 7, 69],
    ],
    crowbarSteel,
    1.5
  );

  // Spilled leather coin pouch & scattered silver coins on front-left cobbles
  bodyGrid.ellipsoid(31, 9, 66, 6.5, 4.8, 5.5, pouchHide);
  strand(bodyGrid, [[35, 10, 66], [39, 8, 67]], goldCrest, 1.2);
  for (const [cx, cz] of [[40, 68], [44, 71], [47, 66], [38, 74], [49, 73]]) {
    bodyGrid.ellipsoid(cx, 5, cz, 2.8, 1.1, 2.8, silver);
  }

  // Unrolled royal tax assessment scroll with broken crimson wax seal on front-right cobbles
  bodyGrid.box(61, 5, 63, 65, 8, 77, parchment);
  bodyGrid.ellipsoid(63, 7, 70, 2.4, 2.0, 7.2, parchment);
  bodyGrid.box(64, 4, 64, 85, 6, 76, parchment);
  bodyGrid.box(84, 5, 63, 88, 9, 77, parchment);
  for (let lx = 68; lx <= 80; lx += 3) {
    strand(bodyGrid, [[lx, 6, 66], [lx, 6, 73]], iron, 0);
  }
  bodyGrid.ellipsoid(76, 6, 73, 2.8, 1.2, 2.8, waxRed);

  // Part B: Independent arched hinged coffer lid (tax_chest_lid, pivots around rear rim)
  for (let z = 22; z <= 56; z += 1) {
    const t = (z - 22) / 34;
    const arch = Math.round(Math.sin(t * Math.PI) * 8);
    const yTop = 35 + arch;
    const plankCol = (z % 6 === 0) ? darkOak : oak;
    for (let x = 22; x <= 84; x += 1) {
      for (let y = 32; y <= yTop; y += 1) {
        lidGrid.set(x, y, z, plankCol(x, y, z));
      }
    }
    if (z >= 26 && z <= 52 && arch >= 2) {
      lidGrid.clearBox(26, 32, z, 80, 31 + arch, z);
      for (let x = 26; x <= 80; x += 1) {
        lidGrid.set(x, 32 + arch, z, velvet(x, 32 + arch, z));
      }
    }
  }
  // Forged-iron lid perimeter band, 4 arched iron rib straps, rear hinge knuckles, crown plaque & front hasp
  lidGrid.box(21, 32, 21, 85, 33, 25, iron);
  lidGrid.box(21, 32, 53, 85, 33, 57, iron);
  lidGrid.box(21, 32, 25, 25, 33, 53, iron);
  lidGrid.box(81, 32, 25, 85, 33, 53, iron);
  for (let z = 21; z <= 57; z += 1) {
    const t = Math.max(0, Math.min(1, (z - 22) / 34));
    const arch = Math.round(Math.sin(t * Math.PI) * 8);
    const yTop = 36 + arch;
    for (const sx of [22, 39, 65, 81]) {
      for (let x = sx; x <= sx + 3; x += 1) {
        for (let y = 32; y <= yTop; y += 1) {
          lidGrid.set(x, y, z, iron(x, y, z));
        }
      }
    }
  }
  for (const hx of [28, 75]) {
    lidGrid.box(hx, 32, 20, hx + 4, 35, 22, iron);
  }
  lidGrid.box(47, 42, 35, 59, 44, 43, goldCrest);
  lidGrid.box(51, 30, 57, 55, 34, 59, iron);

  bodyGrid.pruneFloatingVoxels({ policy: 'ground' });

  const fullGrid = grid(110, 56, 92, vs);
  for (let i = 0; i < bodyGrid.cells.length; i += 1) {
    if (bodyGrid.cells[i]) fullGrid.cells[i] = bodyGrid.cells[i];
    if (lidGrid.cells[i]) fullGrid.cells[i] = lidGrid.cells[i];
  }
  const pr = fullGrid.pruneFloatingVoxels({ policy: 'ground' });
  const fullHandle = finish(id, fullGrid, ctx, {
    articulatedParts: STOLEN_TAX_CHEST_ARTICULATIONS,
  });
  fullHandle.object3D.prunedFloatingVoxelCount = pr.pruned;

  if ('lodLevel' in ctx) {
    return fullHandle;
  }

  const fullOffsets = measureTaxGridOffsets(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshTaxSubGridInFullFrame(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: { roughness: 0.82, metalness: 0.16 },
    },
    {
      name: 'tax_chest_lid',
      geometry: meshTaxSubGridInFullFrame(lidGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: { roughness: 0.72, metalness: 0.28 },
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
    articulatedParts: STOLEN_TAX_CHEST_ARTICULATIONS,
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

// 6. c6_enc_bard_campfire — 游吟诗人篝火歇脚席
function buildBardCampfire(id, ctx) {
  const vs = 0.007;
  const g = grid(116, 82, 98, vs);
  const grassStone = paint('ashlar', 0x5c6354);
  const moss = paint('tile', 0x4b6e3f);
  const earth = coarsePaint('plaster', 0x544536, 2);
  const rug = paint('silk', 0x8a3038);
  const rugTrim = paint('silk', 0xd6a240);
  const logBark = paint('timber', 0x5c3e26);
  const logCore = paint('endgrain', 0xb58d59);
  const luteBowl = paint('timber', 0xa8642c);
  const luteTop = paint('endgrain', 0xe2bc7e);
  const ebony = paint('timber', 0x2b2220);
  const hatVelvet = paint('silk', 0x284e6e);
  const plume = paint('feather', 0xf2e6d0);
  const parchment = coarsePaint('plaster', 0xefe2c4, 2);
  const glazeJug = paint('glaze', 0x3b7366);
  const ember = paint('glaze', 0xff6b24);

  buildCobbleBase(g, 4, 111, 5, 92, 4, grassStone, moss, earth);

  // Bard's woven sitting mat on right half
  g.box(48, 4, 32, 100, 5, 80, rugTrim);
  g.box(51, 5, 35, 97, 6, 77, rug);

  // Warm stone campfire ring on front-left
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    g.ellipsoid(30 + Math.cos(a) * 14, 6, 56 + Math.sin(a) * 13, 4.2, 3.2, 4.0, grassStone);
  }
  strand(g, [[21, 6, 51], [38, 11, 60]], logBark, 1.8);
  strand(g, [[23, 10, 62], [39, 6, 50]], logBark, 1.8);
  g.ellipsoid(30, 8, 56, 6.5, 4.0, 6.0, ember, 'emissive_glow');
  strand(g, [[29, 10, 56], [31, 18, 55], [30, 24, 56]], ember, 2.2, 'emissive_glow');
  strand(g, [[33, 9, 58], [35, 15, 57]], 0xffc44d, 1.5, 'emissive_glow');

  // Split oak sitting log bench across rear-right
  for (let x = 50; x <= 98; x += 1) {
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        if (dy * dy + dz * dz <= 52) {
          const isEnd = x <= 51 || x >= 97;
          g.set(
            x,
            12 + dy,
            33 + dz,
            isEnd ? logCore(x, 12 + dy, 33 + dz) : logBark(x, 12 + dy, 33 + dz)
          );
        }
      }
    }
  }

  // Pear-bodied wooden lute leaning obliquely against the log bench
  for (let s = 0; s <= 24; s += 1) {
    const t = s / 24;
    const lx = 66 - t * 5;
    const ly = 8 + t * 27;
    const lz = 51 - t * 12;
    const rx = 10.5 * Math.sin(t * Math.PI * 0.92 + 0.15);
    const ry = 3.5;
    const rz = 6.2 * Math.sin(t * Math.PI * 0.92 + 0.15);
    if (rx >= 1.5) {
      g.ellipsoid(lx, ly, lz, rx, ry, rz, luteBowl);
      g.ellipsoid(lx, ly + 1, lz + 1.5, rx * 0.85, 1.4, rz * 0.7, luteTop);
    }
  }
  g.box(61, 18, 52, 67, 20, 54, ebony);
  g.clearBox(62, 24, 48, 65, 27, 51);
  g.box(64, 6, 48, 68, 10, 53, luteBowl);
  strand(g, [[61, 34, 39], [57, 62, 33]], ebony, 2.2);
  strand(g, [[57, 62, 33], [55, 71, 27]], luteBowl, 1.8);
  strand(g, [[63, 16, 52], [58, 61, 34]], rugTrim, 0);

  // Feathered bard cap perched atop right end of sitting log
  lathe(g, 89, 33, [[19, 9.5], [21, 8.0], [26, 6.2], [29, 3.5]], hatVelvet);
  strand(g, [[92, 23, 37], [98, 32, 41], [103, 43, 39], [101, 50, 35]], plume, 1.5);

  // Open songbook parchment & glazed ceramic wine flagon on sitting mat
  g.box(66, 6, 58, 86, 8, 73, parchment);
  g.box(75, 8, 58, 77, 9, 73, logBark);
  for (let lz = 61; lz <= 70; lz += 3) {
    strand(g, [[68, 8, lz], [74, 8, lz]], ebony, 0);
    strand(g, [[78, 8, lz], [84, 8, lz]], ebony, 0);
  }
  lathe(g, 92, 62, [[6, 5.5], [12, 7.2], [18, 6.2], [23, 3.0], [27, 3.6]], glazeJug);
  strand(g, [[97, 22, 62], [101, 18, 62], [100, 12, 62], [97, 11, 62]], glazeJug, 1.0);

  return finish(id, g, ctx);
}

// 7. c6_enc_dice_peddler_mat — 路边骰子行商花毯摊
function buildDicePeddlerMat(id, ctx) {
  const vs = 0.0068;
  const g = grid(118, 60, 98, vs);
  const stone = paint('ashlar', 0x69655e);
  const dirt = coarsePaint('plaster', 0x524436, 2);
  const rugCrimson = paint('silk', 0x8f222b);
  const rugIndigo = paint('silk', 0x23385c);
  const rugGold = paint('silk', 0xdba63b);
  const fringe = paint('thatch', 0xe5d4ad);
  const boneCup = paint('endgrain', 0xf0e4cb);
  const brass = paint('metal', 0xd19b34);
  const copper = paint('metal', 0xb86835);
  const boxWood = paint('timber', 0x52311f);
  const emeraldGlass = paint('glaze', 0x2ca86d);
  const rubyGlass = paint('glaze', 0xd93248);
  const cobaltGlass = paint('glaze', 0x326fd9);
  const amberGlass = paint('glaze', 0xe69d28);

  buildCobbleBase(g, 4, 113, 5, 92, 3, stone, null, dirt);

  // Woven Persian peddler carpet with diamond medallion & braided end fringes
  for (let z = 16; z <= 82; z += 1) {
    for (let x = 18; x <= 99; x += 1) {
      const bx = Math.min(x - 18, 99 - x);
      const bz = Math.min(z - 16, 82 - z);
      const border = Math.min(bx, bz);
      const md = Math.abs(x - 58) + Math.abs(z - 49);
      let col = rugCrimson;
      if (border < 4 || (border >= 7 && border <= 8)) col = rugIndigo;
      else if (border >= 4 && border < 7) col = rugGold;
      else if (Math.abs(md - 18) <= 2 || md <= 6) col = md <= 3 ? rugIndigo : rugGold;
      g.box(x, 3, z, x, 5, z, col);
    }
  }
  for (let z = 18; z <= 80; z += 3) {
    g.box(12, 3, z, 17, 4, z + 1, fringe);
    g.box(100, 3, z, 105, 4, z + 1, fringe);
  }

  // Carved bone-and-brass dice shaker cup on left-center
  lathe(
    g,
    38,
    46,
    [
      [5, 8.5],
      [9, 8.0],
      [18, 7.2],
      [27, 8.8],
      [30, 9.2],
    ],
    boneCup
  );
  lathe(g, 38, 46, [[15, 7.8], [17, 7.8]], brass);
  lathe(g, 38, 46, [[28, 9.4], [30, 9.4]], brass);
  g.clearBox(33, 21, 41, 43, 31, 51);

  // Three carved bone dice with dark pip indentations rolled across carpet center
  const diceSpecs = [
    [53, 52, 6],
    [62, 56, 5],
    [57, 63, 6],
  ];
  for (const [dx, dz, sz] of diceSpecs) {
    g.box(dx, 5, dz, dx + sz, 5 + sz, dz + sz, boneCup);
    g.set(dx + Math.floor(sz / 2), 5 + sz, dz + Math.floor(sz / 2), 0x221b18);
    g.set(dx + 1, 5 + sz, dz + 1, 0x221b18);
    g.set(dx + sz - 1, 5 + sz, dz + sz - 1, 0x221b18);
    g.set(dx + Math.floor(sz / 2), 5 + Math.floor(sz / 2), dz + sz, 0xd93248);
  }

  // Stacked lucky brass & copper coin towers
  const coinStacks = [
    [35, 65, 16, brass],
    [44, 68, 11, copper],
    [41, 60, 13, brass],
    [30, 59, 9, copper],
  ];
  for (const [cx, cz, topY, metalFn] of coinStacks) {
    lathe(g, cx, cz, [[5, 3.8], [topY, 3.8]], metalFn);
  }

  // Compartmentalized wooden apothecary curio casket with hinged lid & 4 colorful potion phials
  g.box(66, 5, 24, 94, 18, 52, boxWood);
  g.clearBox(69, 9, 27, 91, 19, 49);
  g.box(79, 9, 27, 81, 16, 49, boxWood);
  g.box(69, 9, 37, 91, 16, 39, boxWood);
  g.box(66, 18, 22, 94, 46, 25, boxWood);
  relief(g, 71, 23, 25, 18, 18, brass);
  g.box(78, 44, 25, 82, 48, 27, brass);

  const phials = [
    [74, 32, emeraldGlass],
    [86, 32, rubyGlass],
    [74, 44, cobaltGlass],
    [86, 44, amberGlass],
  ];
  for (const [px, pz, glassFn] of phials) {
    lathe(g, px, pz, [[9, 3.6], [19, 4.2], [24, 2.0], [27, 2.5]], glassFn, 'emissive_glow');
    g.box(px - 1, 27, pz - 1, px + 1, 30, pz + 1, fringe);
  }

  return finish(id, g, ctx);
}

// 8. c6_enc_wandering_smith — 游方铁匠便携风箱砧台
function buildWanderingSmith(id, ctx) {
  const vs = 0.007;
  const g = grid(120, 84, 94, vs);
  const stone = paint('ashlar', 0x5c5d61);
  const scorched = coarsePaint('plaster', 0x36302c, 2);
  const stumpWood = paint('timber', 0x69462b);
  const stumpTop = paint('endgrain', 0x9e7449);
  const anvilIron = paint('metal', 0x4b525c);
  const brightSteel = paint('metal', 0xb6c0cc);
  const brass = paint('metal', 0xc9963b);
  const bellowsHide = coarsePaint('plaster', 0x78442a, 2);
  const coals = paint('glaze', 0xf5631f);

  buildCobbleBase(g, 4, 115, 5, 88, 4, stone, null, scorched);

  // Oak anvil block stump with forged iron binding hoops
  lathe(g, 38, 46, [[4, 15.5], [16, 14.5], [33, 14.2]], stumpWood);
  lathe(g, 38, 46, [[33, 13.5], [34, 13.5]], stumpTop);
  lathe(g, 38, 46, [[10, 15.3], [12, 15.3]], anvilIron);
  lathe(g, 38, 46, [[27, 14.8], [29, 14.8]], anvilIron);

  // Classic horned blacksmith anvil mounted atop oak stump
  g.box(27, 34, 38, 49, 39, 54, anvilIron);
  g.box(31, 39, 41, 45, 47, 51, anvilIron);
  g.box(24, 47, 39, 50, 54, 53, anvilIron);
  g.box(24, 54, 39, 50, 55, 53, brightSteel);
  g.clearBox(28, 52, 45, 30, 56, 47);
  for (let hx = 50; hx <= 64; hx += 1) {
    const t = (hx - 50) / 14;
    const r = Math.max(1.2, 5.5 * (1 - t * 0.78));
    g.ellipsoid(hx, 51 + t * 2, 46, 1.2, r * 0.75, r, hx > 58 ? brightSteel : anvilIron);
  }

  // Portable tripod iron forge brazier heaped with white-orange coals
  for (const [lx, lz] of [[73, 27], [95, 27], [84, 48]]) {
    strand(
      g,
      [[lx, 4, lz], [84 + (lx - 84) * 0.55, 22, 36 + (lz - 36) * 0.55]],
      anvilIron,
      1.6
    );
  }
  lathe(g, 84, 36, [[20, 11], [25, 16], [31, 17.5], [33, 18.5]], anvilIron);
  g.ellipsoid(84, 33, 36, 14, 5.5, 14, scorched);
  g.ellipsoid(84, 36, 36, 10.5, 4.5, 10.5, coals, 'emissive_glow');

  // Hand-pumped teardrop leather bellows feeding brass tuyere nozzle into brazier
  g.box(74, 4, 58, 94, 8, 72, stumpWood);
  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const bz = 75 - t * 22;
    const halfW = Math.round(11 * Math.sin(t * Math.PI * 0.75 + 0.25));
    const pleat = s % 3 === 0 ? -1 : 0;
    const topY = Math.round(22 - t * 4);
    g.box(84 - halfW, 8, Math.round(bz), 84 + halfW, 10, Math.round(bz) + 1, stumpWood);
    g.box(
      84 - halfW - pleat,
      10,
      Math.round(bz),
      84 + halfW + pleat,
      topY - 2,
      Math.round(bz) + 1,
      bellowsHide
    );
    g.box(84 - halfW, topY - 2, Math.round(bz), 84 + halfW, topY, Math.round(bz) + 1, stumpWood);
  }
  strand(g, [[81, 9, 75], [80, 8, 83]], stumpWood, 1.5);
  strand(g, [[87, 21, 75], [88, 25, 83]], stumpWood, 1.5);
  strand(g, [[84, 16, 52], [84, 27, 45]], brass, 1.8);

  // Cross-peen blacksmith hammer resting atop anvil & long iron tongs beside stump
  strand(g, [[36, 56, 48], [46, 57, 64]], stumpWood, 1.3);
  g.box(32, 55, 44, 40, 60, 49, anvilIron);
  strand(g, [[52, 5, 58], [62, 12, 46], [68, 20, 39]], anvilIron, 1.0);
  strand(g, [[55, 5, 61], [62, 12, 46], [66, 20, 42]], anvilIron, 1.0);

  // Notched broken steel broadsword leaning against front of anvil stump awaiting repair
  g.box(17, 4, 62, 27, 7, 68, brass);
  g.box(20, 7, 64, 24, 16, 66, bellowsHide);
  g.box(15, 16, 63, 29, 18, 67, brass);
  for (let by = 18; by <= 46; by += 1) {
    const bx = 22 + Math.floor((by - 18) * 0.25);
    const bz = 65 - Math.floor((by - 18) * 0.35);
    if (!(by >= 33 && by <= 35)) {
      g.box(bx - 2, by, bz, bx + 2, by, bz + 1, brightSteel);
    } else {
      g.box(bx - 2, by, bz, bx, by, bz + 1, brightSteel);
    }
  }

  return finish(id, g, ctx);
}

// 9. c6_enc_river_gold_pan — 河滩淘金客木盆筛具
function buildRiverGoldPan(id, ctx) {
  const vs = 0.0068;
  const g = grid(116, 64, 96, vs);
  const pebble = paint('ashlar', 0x6e6a61);
  const wetSand = coarsePaint('plaster', 0x7d674a, 2);
  const moss = paint('tile', 0x456e4b);
  const riverWater = paint('glaze', 0x36768c);
  const foam = coarsePaint('plaster', 0xd7edf2, 2);
  const panWood = paint('timber', 0x7a512d);
  const blackSand = coarsePaint('plaster', 0x262529, 2);
  const goldDust = paint('metal', 0xf5c838);
  const iron = paint('metal', 0x4c545e);
  const stakeWood = paint('timber', 0x5c3c22);
  const clearGlass = paint('glaze', 0x99d9e6);

  buildCobbleBase(g, 4, 111, 5, 90, 4, pebble, moss, wetSand);

  // Shallow riffled river water channel & rounded river boulders
  for (let z = 16; z <= 80; z += 1) {
    for (let x = 14; x <= 102; x += 1) {
      const band = Math.sin(x * 0.14 + z * 0.19);
      if (band > -0.35) {
        g.box(x, 3, z, x, 4, z, band > 0.72 ? foam : riverWater);
      }
    }
  }
  for (const [rx, rz, rr] of [[22, 26, 8], [90, 25, 9], [25, 70, 7], [92, 68, 8]]) {
    g.ellipsoid(rx, 7, rz, rr, 4.8, rr * 0.85, pebble);
  }

  // Wide turned wooden gold-panning batea dish with concentric riffle steps
  for (let y = 5; y <= 20; y += 1) {
    const t = (y - 5) / 15;
    const outerR = 12 + t * 14;
    const innerR = y <= 8 ? 0 : 9 + (y - 8) * 1.18 + (y % 3 === 0 ? -0.8 : 0);
    for (let dz = -27; dz <= 27; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= outerR && d >= innerR) {
          g.set(50 + dx, y, 48 + dz, panWood(50 + dx, y, 48 + dz));
        }
      }
    }
  }
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 10.5 && dx + dz * 0.4 <= 4) {
        const isGold =
          (dx < -3 && Math.abs(dz) < 5 && (dx + dz) % 2 === 0) ||
          (dx === -6 && dz === 1) ||
          (dx === -4 && dz === -2);
        g.box(
          50 + dx,
          8,
          48 + dz,
          50 + dx,
          isGold ? 10 : 9,
          48 + dz,
          isGold ? goldDust : blackSand
        );
      }
    }
  }

  // Driven wooden claim boundary stake with red cord on rear-left
  for (let y = 4; y <= 46; y += 1) {
    const r = y > 40 ? Math.max(1, 5 - (y - 40)) : 5;
    g.box(30 - r, y, 26 - r, 30 + r, y, 26 + r, stakeWood);
  }
  g.box(25, 34, 21, 35, 37, 31, 0xc4312b);

  // Short-handled iron prospector scoop shovel leaning from gravel across pan rim
  g.box(74, 5, 56, 88, 9, 70, iron);
  g.clearBox(76, 8, 58, 86, 10, 68);
  g.box(77, 7, 60, 84, 8, 66, wetSand);
  g.ellipsoid(80, 9, 63, 2.2, 1.2, 1.8, goldDust);
  strand(g, [[75, 8, 57], [66, 17, 45], [58, 25, 34]], stakeWood, 1.6);
  strand(g, [[56, 25, 32], [60, 25, 36]], stakeWood, 1.5);

  // Cork-stoppered glass sample vial half-filled with bright gold dust
  g.box(78, 4, 30, 94, 11, 46, pebble);
  lathe(g, 86, 38, [[11, 5.2], [19, 5.5], [27, 5.5], [31, 3.0], [34, 3.6]], clearGlass);
  lathe(g, 86, 38, [[12, 4.0], [20, 4.2]], goldDust, 'emissive_glow');
  lathe(g, 86, 38, [[34, 2.8], [38, 3.2]], stakeWood);

  return finish(id, g, ctx);
}

// 10. c6_enc_blight_fissure — 枯萎瘴气地裂晶隙
function buildBlightFissure(id, ctx) {
  const vs = 0.0072;
  const g = grid(118, 92, 96, vs);
  const scorchedRock = paint('ashlar', 0x332d3a);
  const ashCrust = coarsePaint('plaster', 0x484250, 2);
  const deadRoot = paint('timber', 0x292126);
  const violetCrystal = paint('glaze', 0x8f38c4);
  const brightAmethyst = paint('glaze', 0xc97aff);
  const miasmaGreen = paint('glaze', 0x45b872);
  const wardStone = paint('ashlar', 0xb8b4a8);

  buildCobbleBase(g, 4, 113, 5, 90, 12, scorchedRock, null, ashCrust);
  for (let z = 18; z <= 78; z += 1) {
    for (let x = 18; x <= 100; x += 1) {
      const ridge = Math.max(0, 8 - Math.floor(Math.hypot((x - 59) * 0.7, z - 48) * 0.22));
      if (ridge > 0) {
        g.box(
          x,
          10,
          z,
          x,
          12 + ridge,
          z,
          (Math.floor(x / 4) + Math.floor(z / 4)) % 3 === 0 ? ashCrust : scorchedRock
        );
      }
    }
  }

  // Carve diagonal jagged fissure trench down to y=4 (preserving y=0..3 solid floor)
  for (let x = 22; x <= 96; x += 1) {
    const cz = Math.round(48 + Math.sin((x - 22) * 0.11) * 10 + (x - 59) * 0.22);
    const halfW = 4 + Math.round(2.5 * Math.sin((x - 20) * 0.09));
    g.clearBox(x, 4, cz - halfW, x, 24, cz + halfW);
    g.box(
      x,
      3,
      cz - halfW,
      x,
      5,
      cz + halfW,
      Math.floor(x / 3) % 2 === 0 ? miasmaGreen : violetCrystal,
      'emissive_glow'
    );
  }

  // Erupting multi-faceted purple & miasma-green crystal spires
  const spires = [
    { bx: 56, bz: 47, dx: 0.12, dz: -0.08, h: 68, r: 7.5, col: violetCrystal, tip: brightAmethyst },
    { bx: 44, bz: 44, dx: -0.26, dz: -0.18, h: 52, r: 6.0, col: miasmaGreen, tip: brightAmethyst },
    { bx: 69, bz: 52, dx: 0.28, dz: 0.16, h: 56, r: 6.2, col: violetCrystal, tip: miasmaGreen },
    { bx: 34, bz: 40, dx: -0.32, dz: 0.22, h: 38, r: 4.8, col: brightAmethyst, tip: miasmaGreen },
    { bx: 81, bz: 56, dx: 0.34, dz: -0.22, h: 40, r: 5.0, col: miasmaGreen, tip: violetCrystal },
    { bx: 52, bz: 53, dx: -0.14, dz: 0.3, h: 44, r: 5.2, col: violetCrystal, tip: brightAmethyst },
  ];
  for (const sp of spires) {
    for (let s = 0; s <= sp.h; s += 1) {
      const t = s / sp.h;
      const cx = Math.round(sp.bx + sp.dx * s);
      const cy = 5 + s;
      const cz = Math.round(sp.bz + sp.dz * s);
      const rad = Math.max(1, Math.round(sp.r * (1 - t * 0.82)));
      const fn = t > 0.68 ? sp.tip : sp.col;
      for (let dz = -rad; dz <= rad; dz += 1) {
        for (let dx = -rad; dx <= rad; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) <= Math.ceil(rad * 1.35)) {
            g.set(cx + dx, cy, cz + dz, fn(cx + dx, cy, cz + dz), t > 0.55 ? 'emissive_glow' : 1);
          }
        }
      }
    }
  }

  // Twisted dead blighted shrub roots & gnarled branches curling from fissure rim
  const rootPaths = [
    [[24, 12, 58], [18, 22, 64], [15, 34, 60], [20, 42, 54]],
    [[18, 22, 64], [12, 29, 71]],
    [[88, 12, 36], [95, 24, 30], [99, 36, 35], [93, 45, 40]],
    [[95, 24, 30], [103, 31, 25]],
    [[48, 13, 66], [45, 23, 74], [51, 31, 78]],
  ];
  for (const pts of rootPaths) {
    strand(g, pts, deadRoot, 1.7);
  }

  // Pale limestone warding boundary marker stake driven on front-left rim
  for (let y = 10; y <= 36; y += 1) {
    const r = y > 31 ? Math.max(1, 4 - (y - 31)) : 4;
    g.box(32 - r, y, 68 - r, 32 + r, y, 68 + r, wardStone);
  }
  g.box(29, 24, 64, 35, 28, 72, miasmaGreen, 'emissive_glow');

  return finish(id, g, ctx);
}

// 11. c6_enc_lightning_charred_tree — 雷击焦裂流光残树桩
function buildLightningCharredTree(id, ctx) {
  const vs = 0.0072;
  const g = grid(114, 116, 102, vs);
  const stone = paint('ashlar', 0x5d5b56);
  const moss = paint('tile', 0x476b3b);
  const charBark = coarsePaint('timber', 0x26211e, 2);
  const scorchedHeart = coarsePaint('endgrain', 0x4a3525, 2);
  const emberCrack = paint('glaze', 0xe0631f);
  const stormGlass = paint('glaze', 0x42bcf5);
  const stormCore = paint('glaze', 0xa6f0ff);
  const fulminiteAmber = paint('glaze', 0xf0a829);
  const freshSprout = paint('tile', 0x62b846);

  buildCobbleBase(g, 5, 108, 6, 95, 5, stone, moss, charBark);

  // Flared ancient oak buttress roots gripping highland boulders
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    strand(
      g,
      [
        [57 + Math.cos(a) * 15, 18, 51 + Math.sin(a) * 15],
        [57 + Math.cos(a) * 27, 10, 51 + Math.sin(a) * 25],
        [57 + Math.cos(a) * 38, 5, 51 + Math.sin(a) * 35],
      ],
      charBark,
      3.2
    );
  }

  // Lower solid trunk collar (y=5..28)
  for (let y = 5; y <= 28; y += 1) {
    const r = 23 - Math.floor((y - 5) * 0.2);
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const fluting = Math.round(1.5 * Math.sin(Math.atan2(dz, dx) * 5));
        const d = Math.hypot(dx, dz);
        if (d <= r + fluting) {
          const fn = d < r - 4 ? scorchedHeart : charBark;
          g.set(57 + dx, y, 51 + dz, fn(57 + dx, y, 51 + dz));
        }
      }
    }
  }

  // Split twin jagged charred spires rising on left (-X) and right (+X) up to y=106
  for (let y = 26; y <= 106; y += 1) {
    const yStep = Math.floor(y / 2) * 2;
    const t = (yStep - 26) / 80;
    const gapHalf = 3 + t * 15;
    const outerR = 19 * (1 - t * 0.42);
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -25; dx <= 25; dx += 1) {
        const shiftX = dx < 0 ? dx + t * 5 : dx - t * 5;
        const d = Math.hypot(shiftX, dz);
        const jagL = 97 + Math.round(7 * Math.sin(Math.floor(dz / 2) * 0.7));
        const jagR = 103 + Math.round(5 * Math.cos(Math.floor(dz / 2) * 0.8));
        const maxH = dx < 0 ? jagL : jagR;
        if (y <= maxH && Math.abs(dx) >= gapHalf && d <= outerR) {
          const innerWall = Math.abs(dx) <= gapHalf + 2.2;
          const fn = innerWall
            ? (Math.floor(y / 3) + Math.floor(dz / 3)) % 5 === 0
              ? emberCrack
              : scorchedHeart
            : charBark;
          g.set(57 + dx, y, 51 + dz, fn(57 + dx, y, 51 + dz));
        }
      }
    }
  }

  // Cerulean & amber fulminite lightning glass crystal heart inside split trunk cradle
  g.ellipsoid(57, 34, 51, 8.5, 7.5, 8.5, fulminiteAmber, 'emissive_glow');
  const crystalBolts = [
    [[57, 27, 51], [55, 46, 50], [58, 66, 52]],
    [[54, 30, 49], [47, 45, 46], [43, 56, 48]],
    [[60, 30, 53], [67, 47, 55], [71, 60, 52]],
    [[57, 32, 47], [56, 48, 41]],
    [[57, 32, 55], [59, 49, 61]],
  ];
  for (const [idx, pts] of crystalBolts.entries()) {
    strand(g, pts, idx === 0 ? stormCore : stormGlass, idx === 0 ? 3.2 : 2.2, 'emissive_glow');
  }
  strand(g, [[46, 38, 51], [41, 58, 53], [38, 76, 50]], stormCore, 1.1, 'emissive_glow');
  strand(g, [[68, 40, 51], [73, 62, 49], [75, 82, 52]], stormCore, 1.1, 'emissive_glow');

  // Fresh green sapling shoot with 3 tender leaves sprouting from right moss root
  strand(g, [[82, 9, 62], [87, 19, 64], [90, 29, 63]], freshSprout, 1.4);
  strand(g, [[88, 21, 64], [94, 22, 65]], freshSprout, 1.1);
  strand(g, [[89, 25, 64], [85, 25, 67]], freshSprout, 1.1);
  strand(g, [[90, 29, 63], [93, 31, 62]], freshSprout, 1.1);
  g.ellipsoid(94, 22, 65, 4.2, 1.5, 2.4, freshSprout);
  g.ellipsoid(85, 25, 67, 3.8, 1.4, 2.2, freshSprout);
  g.ellipsoid(93, 31, 62, 4.0, 1.5, 2.4, freshSprout);

  return finish(id, g, ctx);
}

// 12. c6_enc_collapsed_mine — 坍塌矿洞口断梁矿镐堆
function buildCollapsedMine(id, ctx) {
  const vs = 0.0072;
  const g = grid(122, 96, 96, vs);
  const quarryRock = paint('ashlar', 0x5f646e);
  const boulder = coarsePaint('plaster', 0x4b5059, 2);
  const moss = paint('tile', 0x4a6342);
  const beam = paint('timber', 0x6e4b2e);
  const splinter = paint('endgrain', 0xa67c50);
  const iron = paint('metal', 0x454c54);
  const steel = paint('metal', 0x9aa4b0);
  const brass = paint('metal', 0xc9963a);
  const lampGlow = paint('glaze', 0xffcf59);

  buildCobbleBase(g, 4, 117, 5, 90, 4, quarryRock, moss, boulder);

  // Half-buried narrow-gauge mine sleepers & iron rails emerging forward
  for (let z = 38; z <= 80; z += 10) {
    g.box(38, 4, z, 78, 6, z + 3, beam);
  }
  g.box(44, 6, 32, 46, 8, 83, iron);
  g.box(70, 6, 32, 72, 8, 83, iron);

  // Angular stepped quarry boulders choking the collapsed adit mouth (crisp block-stepped faces!)
  const rockBlocks = [
    [34, 4, 16, 82, 34, 44, quarryRock],
    [42, 34, 20, 74, 52, 42, boulder],
    [26, 4, 24, 44, 24, 48, boulder],
    [74, 4, 22, 92, 26, 47, quarryRock],
    [48, 4, 42, 70, 17, 55, boulder],
    [52, 50, 26, 66, 60, 43, quarryRock],
  ];
  for (const [x0, y0, z0, x1, y1, z1, fn] of rockBlocks) {
    g.box(x0, y0, z0, x1, y1, z1, fn);
    // Chamfer top corners slightly for angular rock silhouette
    g.clearBox(x0, y1 - 2, z0, x0 + 2, y1, z0 + 2);
    g.clearBox(x1 - 2, y1 - 2, z1 - 2, x1, y1, z1);
  }

  // Buckled mine adit timber shoring posts & snapped V-fractured crossbeam lintel
  for (let s = 0; s <= 74; s += 2) {
    const px = Math.round(24 + s * 0.1);
    const py = 4 + s;
    g.box(px, py, 36, px + 9, py + 1, 45, beam);
  }
  for (let s = 0; s <= 68; s += 2) {
    const px = Math.round(92 - s * 0.13);
    const py = 4 + s;
    g.box(px - 9, py, 37, px, py + 1, 46, beam);
  }
  // Snapped header beam halves resting directly into central keystone boulder (y=50..60)
  strand(g, [[29, 77, 40], [45, 67, 41], [54, 58, 41]], beam, 4.2);
  strand(g, [[53, 58, 41], [56, 56, 41]], splinter, 3.0);
  strand(g, [[85, 71, 41], [71, 62, 41], [62, 56, 41]], beam, 4.2);
  strand(g, [[63, 56, 41], [60, 54, 41]], splinter, 3.0);

  // Half-buried spoked cast-iron ore-cart wheel protruding on right-center
  for (let i = 0; i < 32; i += 1) {
    const a = (i / 32) * Math.PI * 2;
    const wy = Math.round(21 + Math.sin(a) * 14);
    const wz = Math.round(56 + Math.cos(a) * 14);
    if (wy >= 5) {
      g.box(87, wy - 1, wz - 1, 91, wy + 1, wz + 1, iron);
    }
  }
  g.box(85, 18, 53, 93, 24, 59, iron);
  for (let sp = 0; sp < 6; sp += 1) {
    const a = (sp / 6) * Math.PI * 2 + 0.3;
    const ey = Math.max(6, Math.round(21 + Math.sin(a) * 13));
    const ez = Math.round(56 + Math.cos(a) * 13);
    strand(g, [[89, 21, 56], [89, ey, ez]], iron, 1.0);
  }

  // Upright still-burning brass miner safety lamp on front-center sleeper
  lathe(g, 58, 68, [[6, 6.2], [11, 5.8], [22, 5.2], [26, 6.2], [31, 3.2]], brass);
  lathe(g, 58, 68, [[12, 4.6], [21, 4.6]], lampGlow, 'emissive_glow');
  for (const [dx, dz] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) {
    g.box(58 + dx, 11, 68 + dz, 58 + dx, 22, 68 + dz, iron);
  }
  strand(g, [[55, 31, 68], [58, 36, 68], [61, 31, 68]], iron, 0.8);

  // Heavy double-pointed miner's pickaxe wedged across left rubble & rail
  strand(g, [[22, 7, 72], [35, 16, 61], [47, 25, 51]], splinter, 1.7);
  strand(g, [[37, 31, 45], [45, 24, 52], [53, 15, 58]], steel, 2.0);
  g.box(43, 22, 50, 47, 26, 54, iron);

  return finish(id, g, ctx);
}

// 13. c6_enc_old_well_rumble — 异响古井口铁链封石
function buildOldWellRumble(id, ctx) {
  const vs = 0.0072;
  const g = grid(112, 92, 106, vs);
  const bluestone = paint('ashlar', 0x5c6664);
  const flagstone = paint('tile', 0x4b5452);
  const moss = paint('tile', 0x3b6e49);
  const sealSlab = paint('ashlar', 0x76807d);
  const oldWood = paint('timber', 0x594230);
  const ironChain = paint('metal', 0x3d434a);
  const rope = coarsePaint('thatch', 0xa88c58, 2);
  const eerieGlow = paint('glaze', 0x66ebd0);

  buildCobbleBase(g, 5, 106, 6, 99, 5, flagstone, moss, bluestone);

  // Circular mossy bluestone wellhead curb
  for (let y = 5; y <= 36; y += 1) {
    const isCoping = y >= 31;
    const outR = isCoping ? 32.5 : 30.5;
    const inR = 19.5;
    for (let dz = -34; dz <= 34; dz += 1) {
      for (let dx = -34; dx <= 34; dx += 1) {
        const d = Math.hypot(dx, dz);
        const chipped = y >= 33 && dx > 16 && dz > 12;
        if (!chipped && d <= outR && d >= inR) {
          const mossy =
            (Math.floor(dx / 3) * 5 + Math.floor(y / 3) * 3 + Math.floor(dz / 3) * 7) % 11 === 0 ||
            (y < 11 && (Math.floor(dx / 2) + Math.floor(dz / 2)) % 3 === 0);
          const fn = mossy ? moss : bluestone;
          g.set(56 + dx, y, 53 + dz, fn(56 + dx, y, 53 + dz));
        }
      }
    }
  }
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      if (dx * dx + dz * dz <= 380) {
        g.box(56 + dx, 5, 53 + dz, 56 + dx, 7, 53 + dz, eerieGlow, 'emissive_glow');
      }
    }
  }

  // Shifted rune-carved octagonal suppression stone slab leaving glowing gap on front-right
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const cx = 51 + dx;
      const cz = 49 + dz;
      if (Math.abs(dx) <= 23 && Math.abs(dz) <= 23 && Math.abs(dx) + Math.abs(dz) <= 33) {
        g.box(cx, 37, cz, cx, 43, cz, sealSlab);
      }
    }
  }
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    g.box(
      Math.round(51 + Math.cos(a) * 12),
      43,
      Math.round(49 + Math.sin(a) * 12),
      Math.round(51 + Math.cos(a) * 12) + 1,
      44,
      Math.round(49 + Math.sin(a) * 12) + 1,
      eerieGlow,
      'emissive_glow'
    );
  }
  strand(g, [[39, 44, 49], [63, 44, 49]], eerieGlow, 0, 'emissive_glow');
  strand(g, [[51, 44, 37], [51, 44, 61]], eerieGlow, 0, 'emissive_glow');
  for (let a = -0.2; a <= 1.5; a += 0.08) {
    const gx = Math.round(56 + Math.cos(a) * 19);
    const gz = Math.round(53 + Math.sin(a) * 19);
    g.box(gx, 34, gz, gx + 1, 36, gz + 1, eerieGlow, 'emissive_glow');
  }

  // Heavy crisscrossing wrought-iron chains binding the shifted stone slab
  const chains = [
    [[25, 16, 53], [27, 38, 51], [51, 46, 49], [75, 42, 48], [86, 22, 53]],
    [[51, 16, 22], [51, 39, 25], [51, 47, 49], [53, 43, 73], [56, 18, 84]],
  ];
  for (const pts of chains) {
    strand(g, pts, ironChain, 2.0);
  }
  g.box(48, 45, 46, 55, 50, 52, ironChain);

  // Decayed wooden windlass posts & broken crank roller + snapped hemp rope
  g.box(21, 5, 48, 27, 76, 56, oldWood);
  g.box(85, 5, 48, 91, 54, 56, oldWood);
  strand(g, [[26, 68, 52], [54, 64, 52]], oldWood, 3.2);
  strand(g, [[24, 68, 52], [16, 68, 52], [16, 58, 60]], ironChain, 1.4);
  strand(
    g,
    [
      [40, 66, 52],
      [44, 66, 55],
      [48, 52, 60],
      [62, 37, 70],
      [71, 20, 82],
      [76, 6, 88],
    ],
    rope,
    1.4
  );

  return finish(id, g, ctx);
}

// 14. c6_enc_abandoned_watchtower — 废弃哨位残破号角火盆座
function buildAbandonedWatchtower(id, ctx) {
  const vs = 0.0072;
  const g = grid(116, 114, 96, vs);
  const wallStone = paint('ashlar', 0x6a6f78);
  const darkStone = paint('tile', 0x50545c);
  const moss = paint('tile', 0x48693e);
  const rustIron = paint('metal', 0x594238);
  const ash = coarsePaint('plaster', 0x2a2729, 2);
  const bronze = paint('metal', 0xb3833e);
  const verdigris = paint('tile', 0x4a8274);
  const lanceWood = paint('timber', 0x5c3e26);
  const bannerCloth = paint('silk', 0x8f2e28);
  const bannerTrim = paint('silk', 0xd4a142);

  buildCobbleBase(g, 4, 111, 5, 90, 5, darkStone, moss, wallStone);

  // Crumbled corner parapet pedestal & broken merlon crenellations
  g.box(14, 5, 14, 82, 24, 54, wallStone);
  g.box(12, 22, 12, 84, 26, 56, darkStone);
  g.box(14, 26, 14, 78, 44, 26, wallStone);
  g.box(14, 26, 26, 28, 44, 54, wallStone);
  g.box(14, 44, 14, 34, 62, 26, wallStone);
  g.box(14, 44, 26, 26, 58, 42, wallStone);
  g.box(50, 44, 14, 68, 55, 26, wallStone);
  g.clearBox(62, 50, 13, 70, 57, 27);
  g.box(20, 26, 27, 46, 27, 42, moss);
  g.box(84, 5, 36, 97, 15, 50, wallStone);
  g.box(74, 5, 56, 87, 13, 69, darkStone);

  // Tilted rusted wrought-iron signal brazier
  strand(g, [[54, 26, 44], [64, 33, 50]], rustIron, 1.8);
  strand(g, [[74, 13, 58], [68, 27, 53]], rustIron, 1.8);
  strand(g, [[58, 6, 62], [65, 26, 55]], rustIron, 1.8);
  for (let r = 0; r < 10; r += 1) {
    const a = (r / 10) * Math.PI * 2;
    const bx = 65 + Math.cos(a) * 12;
    const bz = 52 + Math.sin(a) * 12;
    const tiltY = 36 - (bx - 65) * 0.25 - (bz - 52) * 0.25;
    strand(g, [[65, 25, 52], [bx, tiltY, bz]], rustIron, 1.3);
  }
  g.ellipsoid(65, 29, 52, 8.5, 4.0, 8.5, ash);

  // Cracked curved bronze alarm war-horn lying across parapet apron
  for (let s = 0; s <= 16; s += 1) {
    const t = s / 16;
    const hx = 28 + t * 28;
    const hz = 46 - Math.sin(t * Math.PI) * 10;
    const hy = 29 + t * 4;
    const rad = 1.4 + Math.pow(t, 1.7) * 6.2;
    const fn = s === 6 || s === 12 ? verdigris : bronze;
    g.ellipsoid(hx, hy, hz, 1.8, rad, rad, fn);
  }
  g.clearBox(54, 30, 43, 59, 36, 49);
  g.clearBox(50, 35, 44, 60, 43, 48);

  // Splintered wooden banner pike wedged upright at rear corner
  for (let y = 26; y <= 108; y += 1) {
    g.box(29, y, 19, 32, y, 22, lanceWood);
  }
  g.box(28, 104, 18, 33, 110, 23, rustIron);
  g.box(31, 100, 19, 62, 102, 21, lanceWood);

  // Tattered garrison pennant banner hanging from crossbar
  drape(
    g,
    24,
    38,
    (u, v) => {
      const tu = u / 24;
      const tv = v / 38;
      const tailCut = Math.abs(tu - 0.5) * 10;
      const py = 100 - tv * (46 - tailCut);
      const px = 33 + tu * 27 + Math.sin(tv * 4.2) * 2.5 * tv;
      const pz = 20 + Math.sin(tu * 3.5 + tv * 3.0) * 3.2 * tv;
      return [
        Math.max(2, Math.min(113, px)),
        Math.max(44, Math.min(102, py)),
        Math.max(2, Math.min(93, pz)),
      ];
    },
    (x, y, z) => (y > 96 || x < 36 ? bannerTrim(x, y, z) : bannerCloth(x, y, z))
  );

  return finish(id, g, ctx);
}

// 15. c6_enc_fog_guide_lantern — 迷雾引路青铜长明灯柱
function buildFogGuideLantern(id, ctx) {
  const vs = 0.0072;
  const g = grid(104, 146, 92, vs);
  const marshStone = paint('ashlar', 0x55635e);
  const darkPlinth = paint('tile', 0x3e4a46);
  const moss = paint('tile', 0x386e49);
  const wroughtIron = paint('metal', 0x323b39);
  const bronze = paint('metal', 0xa68544);
  const verdigris = paint('tile', 0x458078);
  const signWood = paint('timber', 0x7d5a38);
  const warmFlame = paint('glaze', 0xffc454);
  const mistCyan = paint('glaze', 0x7ef2d4);

  buildCobbleBase(g, 6, 97, 6, 85, 5, darkPlinth, moss, marshStone);

  // Stepped moss-draped marsh waystone pedestal
  g.box(20, 5, 26, 60, 14, 66, marshStone);
  g.box(24, 14, 30, 56, 22, 62, darkPlinth);
  g.box(28, 22, 34, 52, 52, 58, marshStone);
  g.box(26, 52, 32, 54, 56, 60, verdigris);
  g.box(20, 14, 26, 36, 15, 44, moss);
  g.box(42, 22, 58, 52, 36, 59, moss);
  relief(g, 33, 28, 58, 14, 16, mistCyan);

  // Forged wrought-iron waypost column rising into gooseneck bracket
  for (let y = 56; y <= 116; y += 1) {
    const r = y < 64 ? 5 : 3;
    g.box(40 - r, y, 46 - r, 40 + r, y, 46 + r, y % 16 < 3 ? bronze : wroughtIron);
  }
  const archPts = [];
  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const ax = 40 + t * 34;
    const ay = 116 + Math.sin(t * Math.PI * 0.82) * 23;
    archPts.push([ax, ay, 46]);
  }
  strand(g, archPts, wroughtIron, 2.2);
  strand(
    g,
    [
      [42, 96, 46],
      [52, 104, 46],
      [57, 116, 46],
      [53, 124, 46],
      [60, 129, 46],
    ],
    bronze,
    1.3
  );

  // Weathered wooden directional fingerpost sign arrow
  for (let u = 0; u <= 34; u += 1) {
    const taper = u > 26 ? Math.max(0, 7 - (u - 26)) : 7;
    const sx = 36 - u;
    const sz = 46 + Math.round(u * 0.25);
    if (taper > 0) {
      g.box(sx, 84 - taper, sz - 1, sx, 84 + taper, sz + 1, signWood);
    }
  }
  g.box(37, 81, 42, 43, 87, 50, bronze);

  // Suspended hexagonal bronze storm-proof wayfinder lantern
  strand(g, [[74, 129, 46], [74, 110, 46]], wroughtIron, 1.4);
  lathe(
    g,
    74,
    46,
    [
      [98, 12.5],
      [102, 9.5],
      [108, 5.5],
      [113, 2.5],
    ],
    verdigris
  );
  lathe(g, 74, 46, [[96, 13.0], [98, 13.0]], bronze);
  lathe(g, 74, 46, [[80, 7.8], [88, 8.2]], warmFlame, 'emissive_glow');
  lathe(g, 74, 46, [[88, 8.2], [96, 7.8]], mistCyan, 'emissive_glow');
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    const rx = Math.round(74 + Math.cos(a) * 9);
    const rz = Math.round(46 + Math.sin(a) * 9);
    strand(g, [[rx, 78, rz], [rx, 97, rz]], bronze, 1.0);
  }
  lathe(g, 74, 46, [[71, 2.0], [75, 5.5], [79, 9.8]], bronze);

  return finish(id, g, ctx);
}

// 16. c6_enc_lost_wayfarer — 迷途旅人遗落的行囊手杖
function buildLostWayfarer(id, ctx) {
  const vs = 0.007;
  const g = grid(116, 84, 96, vs);
  const trailStone = paint('ashlar', 0x63615a);
  const moss = paint('tile', 0x456b3f);
  const soil = coarsePaint('plaster', 0x524233, 2);
  const packLeather = coarsePaint('plaster', 0x6e4326, 2);
  const darkStrap = paint('timber', 0x3d2415);
  const bedroll = paint('silk', 0x35536b);
  const brass = paint('metal', 0xd19c38);
  const canteenSteel = paint('metal', 0x7c8794);
  const parchment = coarsePaint('plaster', 0xeadab8, 2);
  const staffWood = paint('timber', 0x785230);
  const gripWrap = paint('silk', 0x8c2f2b);
  const compassDial = coarsePaint('plaster', 0xf5efe2, 2);

  buildCobbleBase(g, 4, 111, 5, 90, 4, trailStone, moss, soil);

  // Bulging weathered leather mountaineering rucksack
  for (let y = 4; y <= 50; y += 1) {
    const t = (y - 4) / 46;
    const bulgeX = Math.round(2.5 * Math.sin(t * Math.PI));
    const bulgeZ = Math.round(2.0 * Math.sin(t * Math.PI));
    g.box(23 - bulgeX, y, 25 - bulgeZ, 55 + bulgeX, y, 51 + bulgeZ, packLeather);
  }
  g.box(17, 7, 30, 22, 27, 46, packLeather);
  g.box(56, 7, 30, 61, 27, 46, packLeather);
  g.box(16, 23, 29, 22, 28, 47, darkStrap);
  g.box(56, 23, 29, 62, 28, 47, darkStrap);
  for (let y = 44; y <= 55; y += 1) {
    const drop = Math.max(0, 55 - y);
    g.box(22, y, 25, 56, y, Math.min(54, 48 + Math.floor(drop * 0.7)), darkStrap);
  }
  for (const sx of [30, 46]) {
    g.box(sx, 12, 52, sx + 3, 52, 54, darkStrap);
    g.box(sx - 1, 28, 53, sx + 4, 33, 55, brass);
  }

  // Rolled wool bedroll lashed horizontally atop the rucksack crown
  for (let x = 19; x <= 59; x += 1) {
    const isStrap = Math.abs(x - 28) <= 1 || Math.abs(x - 50) <= 1;
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        if (dy * dy + dz * dz <= 50) {
          const spiral = Math.abs(Math.hypot(dy, dz) - 4.2) < 0.8 && (x === 19 || x === 59);
          const fn = isStrap ? darkStrap : spiral ? brass : bedroll;
          g.set(x, 60 + dy, 37 + dz, fn(x, 60 + dy, 37 + dz));
        }
      }
    }
  }

  // Round leather-wrapped travel canteen leaning against right side of rucksack
  g.ellipsoid(68, 14, 46, 8.5, 9.5, 5.2, canteenSteel);
  g.box(61, 11, 41, 75, 16, 51, packLeather);
  lathe(g, 68, 46, [[23, 2.6], [27, 3.0]], brass);
  strand(g, [[66, 25, 46], [60, 18, 53], [56, 8, 56]], darkStrap, 1.0);

  // Unrolled torn parchment trail map spread across front-right flagstones
  g.box(50, 4, 56, 95, 6, 81, parchment);
  g.clearBox(88, 5, 75, 96, 7, 82);
  g.box(49, 5, 55, 53, 9, 82, parchment);
  strand(g, [[56, 6, 62], [66, 6, 68], [76, 6, 64], [87, 6, 70]], bedroll, 0);
  strand(g, [[60, 6, 75], [70, 6, 71], [81, 6, 76]], gripWrap, 0);

  // Open hinged brass pocket compass weighing down the parchment map
  lathe(g, 76, 67, [[6, 7.5], [10, 7.8]], brass);
  lathe(g, 76, 67, [[10, 6.0], [11, 6.0]], compassDial);
  strand(g, [[76, 11, 67], [79, 11, 63]], gripWrap, 0);
  strand(g, [[76, 11, 67], [73, 11, 71]], canteenSteel, 0);
  for (let s = 0; s <= 10; s += 1) {
    const ly = 10 + s;
    const lz = 60 - Math.floor(s * 0.4);
    g.box(71, ly, lz, 81, ly + 1, lz + 1, brass);
  }

  // Gnarled wooden wayfarer walking staff resting diagonally across base
  strand(
    g,
    [
      [14, 6, 74],
      [34, 11, 63],
      [60, 19, 46],
      [86, 28, 30],
      [100, 35, 22],
      [103, 39, 25],
    ],
    staffWood,
    2.1
  );
  strand(g, [[12, 5, 75], [17, 7, 72]], canteenSteel, 2.2);
  strand(g, [[81, 26, 33], [91, 30, 27]], gripWrap, 2.4);

  return finish(id, g, ctx);
}

export const PART1_ENCOUNTER_SCULPT_SPECS = Object.freeze({
  c6_enc_spilled_ale_barrels: Object.freeze({
    vs: 0.007,
    span: [105, 64, 83],
    build: buildSpilledAleBarrels,
  }),
  c6_enc_clear_beast_den: Object.freeze({
    vs: 0.007,
    span: [105, 53, 89],
    build: buildClearBeastDen,
  }),
  c6_enc_bridge_toll_post: Object.freeze({
    vs: 0.0072,
    span: [109, 123, 76],
    build: buildBridgeTollPost,
  }),
  c6_enc_smuggler_camp: Object.freeze({
    vs: 0.007,
    span: [103, 67, 85],
    build: buildSmugglerCamp,
  }),
  c6_enc_stolen_tax_chest: Object.freeze({
    vs: 0.0068,
    span: [101, 45, 81],
    build: buildStolenTaxChest,
  }),
  c6_enc_bard_campfire: Object.freeze({
    vs: 0.007,
    span: [107, 73, 87],
    build: buildBardCampfire,
  }),
  c6_enc_dice_peddler_mat: Object.freeze({
    vs: 0.0068,
    span: [109, 49, 87],
    build: buildDicePeddlerMat,
  }),
  c6_enc_wandering_smith: Object.freeze({
    vs: 0.007,
    span: [111, 61, 83],
    build: buildWanderingSmith,
  }),
  c6_enc_river_gold_pan: Object.freeze({
    vs: 0.0068,
    span: [107, 47, 85],
    build: buildRiverGoldPan,
  }),
  c6_enc_blight_fissure: Object.freeze({
    vs: 0.0072,
    span: [109, 74, 85],
    build: buildBlightFissure,
  }),
  c6_enc_lightning_charred_tree: Object.freeze({
    vs: 0.0072,
    span: [103, 96, 89],
    build: buildLightningCharredTree,
  }),
  c6_enc_collapsed_mine: Object.freeze({
    vs: 0.0072,
    span: [113, 82, 85],
    build: buildCollapsedMine,
  }),
  c6_enc_old_well_rumble: Object.freeze({
    vs: 0.0072,
    span: [101, 77, 93],
    build: buildOldWellRumble,
  }),
  c6_enc_abandoned_watchtower: Object.freeze({
    vs: 0.0072,
    span: [107, 111, 85],
    build: buildAbandonedWatchtower,
  }),
  c6_enc_fog_guide_lantern: Object.freeze({
    vs: 0.0072,
    span: [94, 142, 79],
    build: buildFogGuideLantern,
  }),
  c6_enc_lost_wayfarer: Object.freeze({
    vs: 0.007,
    span: [107, 68, 85],
    build: buildLostWayfarer,
  }),
});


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
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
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
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c6_enc_old_well_rumble: Object.freeze({ mod: _wtHmMod0, vs: 0.008, span: Object.freeze([103, 118, 102]), bounds: Object.freeze({ min: Object.freeze({ x: -0.412, y: 0, z: -0.408 }), max: Object.freeze({ x: 0.412, y: 0.944, z: 0.408 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "old_well_shaft_pool", outlineXZ: Object.freeze([Object.freeze([-0.06365, -0.152]), Object.freeze([0.05565, -0.152]), Object.freeze([0.14, -0.06765]), Object.freeze([0.14, 0.05165]), Object.freeze([0.05565, 0.136]), Object.freeze([-0.06365, 0.136]), Object.freeze([-0.148, 0.05165]), Object.freeze([-0.148, -0.06765])]), bottomY: 0.048, levelY: 0.144, rimY: 0.352, waveM: 0.012 })]), flows: Object.freeze([]) }) }),
});

export function upgradeEncounterPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const spec = PART1_ENCOUNTER_SCULPT_SPECS[entry.id];
  if (!spec) return entry;
  const overrides =
    entry.id === 'c6_enc_stolen_tax_chest'
      ? {
          articulatedParts: STOLEN_TAX_CHEST_ARTICULATIONS,
          furnishingMeta: Object.freeze({
            ...STOLEN_TAX_CHEST_FURNISHING_META,
            heightM: +(spec.span[1] * spec.vs).toFixed(5),
          }),
          containerSpec: STOLEN_TAX_CHEST_FURNISHING_META.containerSpec,
          interactionSockets: STOLEN_TAX_CHEST_FURNISHING_META.interactionSockets,
        }
      : {};
  return upgrade(entry, spec.build, spec.vs, spec.span, overrides);
}

export { MASTER };
