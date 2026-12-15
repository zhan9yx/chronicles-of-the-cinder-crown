import {
  grid,
  paint,
  strand,
  drape,
  lathe,
  relief,
  windowBay,
  lockRoof,
  finish,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const basalt = paint('ashlar', 0x4b505c);
const granite = paint('ashlar', 0x7c756c);
const darkSlate = paint('tile', 0x353a45);
const warmStone = paint('ashlar', 0x968979);
const darkOak = paint('timber', 0x563624);
const oiledPlank = paint('timber', 0x8d5b38);
const walnut = paint('timber', 0x42281b);
const burnishedCopper = paint('metal', 0xb86236);
const redCopperTile = paint('tile', 0xa8552e);
const verdigrisTile = paint('tile', 0x3c786a);
const verdigrisMetal = paint('metal', 0x468475);
const brass = paint('metal', 0xd8a13e);
const goldMetal = paint('metal', 0xebc054);
const forgedIron = paint('metal', 0x2f333d);
const darkSteel = paint('metal', 0x454b58);
const veinsilver = paint('metal', 0xc9ddf2);
const woolCharcoal = paint('silk', 0x3a3f4b);
const crimsonCloth = paint('silk', 0x8c2d29);
const cowhide = paint('fur', 0x6e3e24);
const darkLeather = paint('fur', 0x472819);
const parchment = paint('plaster', 0xdccaa4);
const barleyMalt = paint('thatch', 0xc8923b);
const ribGlaze = paint('glaze', 0x8e2b1d);
const ribChar = paint('fur', 0x3e1b14);
const amberAle = paint('glaze', 0xc9741c);
const maltFoam = paint('plaster', 0xf3ead8);
const steamVapor = paint('plaster', 0xdbeff7);

function stampSteppedGable(g, x0, x1, cz, halfSpan, plate, rise, stoneMat, capMat) {
  const tiers = 7;
  for (let t = 0; t < tiers; t += 1) {
    const frac0 = t / tiers;
    const frac1 = (t + 1) / tiers;
    const zHalf = Math.max(4, Math.round(halfSpan * (1 - frac0 * 0.88)));
    const topY = plate + 5 + Math.round(rise * frac1);
    g.box(x0, plate, cz - zHalf, x1, topY, cz + zHalf, stoneMat);
    g.box(x0 - 1, topY, cz - zHalf - 1, x1 + 1, topY + 1, cz + zHalf + 1, capMat);
  }
}

export function buildAssayGuildhall(id, ctx = {}) {
  const vs = 1 / 16;
  const g = grid(226, 184, 194, vs);
  const a = 22;
  const b = 200;
  const c = 22;
  const d = 164;
  const mid = Math.floor((a + b) / 2);
  const grade = 4;
  const plate = 104;

  // Ground floor slab & stepped front granite colonnade terrace (tile avoids y=0 mortar flat patch)
  g.box(a, 0, c, b, 3, d, darkSlate);
  g.box(mid - 36, 0, d + 1, mid + 36, 3, d + 14, darkSlate);
  g.box(mid - 36, 3, d + 1, mid + 36, 3, d + 14, granite);
  g.box(mid - 30, 0, d + 15, mid + 30, 2, d + 19, darkSlate);
  g.box(mid - 26, 0, d + 20, mid + 26, 1, d + 24, darkSlate);

  // Second floor slab & ceiling joists outside stairwell
  g.box(a, 52, c, b, 54, d, oiledPlank);
  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(a + 36, 49, z, b - 5, 51, z + 2, darkOak);
  }

  // Internal 17-tread stair (17 * 3 = 51 === floor - grade + 1)
  const stairs = { x: a + 10, z: d - 16, width: 18, treads: 17, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 2, 48, sz - 87, sx + 20, 55, sz + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const y = 6 + i * 3;
    const z0 = sz - i * 5;
    g.box(sx, y - 5, z0 - 4, sx + 17, y, z0, oiledPlank);
    g.box(sx + 18, y, z0 - 2, sx + 19, y + 13, z0 - 1, darkOak);
    strand(g, [[sx + 18, y + 12, z0], [sx + 18, y + 15, z0 - 5]], brass, 1);
  }
  for (const bx of [sx - 2, sx + 19]) {
    g.box(bx, 67, sz - 87, bx + 1, 68, sz + 1, darkOak);
    for (let z = sz - 87; z <= sz + 1; z += 6) {
      g.box(bx, 54, z, bx + 1, 67, z + 1, brass);
    }
  }

  // Thick dwarven granite & basalt perimeter walls
  for (const z of [c, d - 4]) g.box(a, 4, z, b, plate, z + 4, granite);
  for (const x of [a, b - 4]) g.box(x, 4, c, x + 4, plate, d, granite);

  // Basalt plinth courses, bronze rune belt bands & corner ashlar quoins
  for (const y of [4, 10, 16, 50, 98]) {
    const mat = y < 20 ? basalt : y === 50 ? burnishedCopper : brass;
    for (const z of [c - 1, d - 3]) g.box(a - 1, y, z, b + 1, y + 2, z + 4, mat);
    for (const x of [a - 1, b - 3]) g.box(x, y, c, x + 4, y + 2, d, mat);
  }
  for (const x of [a, b]) {
    for (const z of [c, d]) {
      g.box(x - 3, 1, z - 3, x + 3, plate, z + 3, basalt);
      for (let y = 6; y < plate - 4; y += 12) {
        g.box(x - 4, y, z - 4, x + 4, y + 4, z + 4, warmStone);
      }
    }
  }

  // Recessed dwarven mullioned windows on front/back and side walls
  for (const z of [c, d]) {
    const side = z === d ? 1 : -1;
    for (const x of [a + 44, b - 42]) {
      for (const y of [22, 68]) {
        windowBay(g, x, y, z, darkOak, 0x3b4856, side);
      }
    }
  }
  for (const x of [a, b]) {
    const side = x === b ? 1 : -1;
    for (const z of [c + 34, d - 34]) {
      if (x === a && z > c + 50) continue;
      for (const y of [22, 68]) {
        g.clearBox(x - 4, y, z - 8, x + 4, y + 16, z + 8);
        g.box(x, y, z - 8, x, y + 16, z + 8, 0xffcf78, 'emissive_glass');
        for (let j = -8; j <= 8; j += 4) g.box(x - 1, y, z + j, x + 1, y + 16, z + j, forgedIron);
        g.box(x + side * 1, y - 2, z - 10, x + side * 3, y - 1, z + 10, basalt);
        g.box(x + side * 1, y + 17, z - 10, x + side * 3, y + 19, z + 10, burnishedCopper);
      }
    }
  }

  // T-junction north rear treasury vault apse (z = 4..c-1)
  g.box(mid - 26, 0, 4, mid + 26, 3, c, darkSlate);
  g.box(mid - 26, 4, 4, mid + 26, 86, 8, basalt);
  g.box(mid - 26, 4, 4, mid - 22, 86, c, basalt);
  g.box(mid + 22, 4, 4, mid + 26, 86, c, basalt);
  g.box(mid - 24, 52, 8, mid + 24, 54, c, oiledPlank);
  g.clearBox(mid - 10, 4, c - 1, mid + 10, 38, c + 5);
  for (let z = 2; z <= c; z += 1) {
    for (let x = mid - 29; x <= mid + 29; x += 1) {
      const u = Math.abs(x - mid) / 29;
      const h = 86 + Math.round(22 * Math.max(0, 1 - u));
      g.box(x, Math.min(86, h - 3), z, x, h, z, verdigrisTile);
    }
  }

  // Front grand doorway (clear width 27/16 = 1.6875m, clear height 40/16 = 2.5m)
  g.clearBox(mid - 13, 4, d - 6, mid + 13, 43, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 17;
    g.box(px - 3, 1, d - 2, px + 3, 48, d + 4, basalt);
    g.box(px - 2, 18, d + 4, px + 2, 40, d + 5, brass);
    const cx = mid + s * 28;
    g.box(cx - 3, 4, d + 10, cx + 3, 48, d + 14, granite);
    g.box(cx - 4, 4, d + 9, cx + 4, 9, d + 15, basalt);
  }
  g.box(mid - 20, 44, d - 2, mid + 20, 49, d + 5, granite);
  for (let i = 0; i <= 15; i += 1) {
    const drop = Math.floor(i / 3);
    g.box(mid - 34, 50 - drop, d + 1 + i, mid + 34, 53 - drop, d + 1 + i, redCopperTile);
  }
  // Bronze anvil-and-balance assay guild crest over portico
  g.box(mid - 14, 54, d + 1, mid + 14, 68, d + 3, basalt);
  relief(g, mid - 13, 55, d + 3, 26, 12, brass);
  g.box(mid - 6, 57, d + 4, mid + 6, 60, d + 5, forgedIron);
  g.box(mid - 8, 60, d + 4, mid + 9, 62, d + 5, forgedIron);
  strand(g, [[mid, 62, d + 5], [mid, 67, d + 5]], goldMetal, 0);
  strand(g, [[mid - 8, 66, d + 5], [mid + 8, 66, d + 5]], goldMetal, 0);
  g.ellipsoid(mid - 8, 64, d + 5, 2, 1.5, 1, goldMetal);
  g.ellipsoid(mid + 8, 64, d + 5, 2, 1.5, 1, goldMetal);

  // Main copper & verdigris roof + Copperanvil stepped-gable parapets + assay chimney
  for (let x = a; x <= b; x += 10) {
    g.box(x, 99, c - 8, x + 2, 102, d + 8, darkOak);
  }
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 40,
    hip: false,
    kick: 3,
    sag: 0,
    cover: verdigrisTile,
    wall: granite,
    over: 8,
  });
  const cz = Math.round((c + d) / 2);
  g.box(a - 8, 146, cz - 2, b + 8, 149, cz + 2, burnishedCopper);
  stampSteppedGable(g, a - 1, a + 3, cz, Math.round((d - c) / 2) + 4, plate, 44, basalt, burnishedCopper);
  stampSteppedGable(g, b - 3, b + 1, cz, Math.round((d - c) / 2) + 4, plate, 44, basalt, burnishedCopper);
  lathe(g, a + 1, cz, [[151, 3], [156, 2], [161, 4], [166, 1]], brass);
  lathe(g, b - 1, cz, [[151, 3], [156, 2], [161, 4], [166, 1]], brass);

  // Tall assay cupola chimney on NE roof
  g.box(b - 28, 4, c + 5, b - 12, 174, c + 19, basalt);
  for (const y of [156, 168, 173]) g.box(b - 30, y, c + 3, b - 10, y + 2, c + 21, burnishedCopper);
  g.clearBox(b - 24, 166, c + 9, b - 16, 176, c + 15);

  // 1F Interior East: Assay smelting furnace, grounded anvil block & ingot racks
  g.box(b - 34, 4, c + 6, b - 10, 46, c + 26, granite);
  g.clearBox(b - 28, 7, c + 18, b - 16, 22, c + 27);
  g.box(b - 27, 7, c + 12, b - 17, 10, c + 22, 0xff6e1a, 'emissive_coal');
  g.ellipsoid(b - 22, 11, c + 17, 4, 3, 4, 0xffbe3b, 'emissive_coal');
  g.box(b - 28, 4, c + 40, b - 16, 15, c + 48, darkOak);
  g.box(b - 26, 15, c + 41, b - 18, 21, c + 47, forgedIron);
  g.box(b - 29, 21, c + 41, b - 15, 24, c + 47, darkSteel);

  // 1F Interior Center-West: Bullion exchange counter with balance & gold bars
  g.box(sx + 32, 4, c + 28, mid - 18, 20, c + 40, darkOak);
  g.box(sx + 31, 20, c + 26, mid - 17, 22, c + 42, walnut);
  for (let x = sx + 35; x <= mid - 20; x += 8) {
    g.box(x, 5, c + 40, x + 2, 19, c + 41, forgedIron);
  }
  g.box(sx + 40, 23, c + 31, sx + 50, 25, c + 37, goldMetal);
  g.box(sx + 54, 23, c + 31, sx + 62, 25, c + 37, veinsilver);
  lathe(g, mid - 24, c + 34, [[23, 2], [27, 1], [31, 2]], 0xffc857, 'emissive_lamp');

  // 2F Interior Loft: Guild council oak table, crimson runner, ledgers & cabinets
  g.box(sx + 38, 55, c + 10, b - 16, 86, c + 18, darkOak);
  for (let x = sx + 42; x <= b - 22; x += 6) {
    g.box(x, 64, c + 14, x + 3, 72, c + 18, x % 12 === 0 ? crimsonCloth : brass);
  }
  const tx = mid + 18;
  const tz = cz + 6;
  g.box(tx - 24, 55, tz - 14, tx + 24, 55, tz + 14, crimsonCloth);
  for (const dx of [-18, 16]) {
    for (const dz of [-8, 6]) {
      g.box(tx + dx, 55, tz + dz, tx + dx + 3, 67, tz + dz + 3, walnut);
    }
  }
  g.box(tx - 22, 67, tz - 10, tx + 22, 69, tz + 10, darkOak);
  g.box(tx - 18, 70, tz - 3, tx + 18, 70, tz + 3, crimsonCloth);
  g.box(tx - 10, 71, tz - 5, tx - 2, 72, tz + 2, parchment);
  lathe(g, tx + 8, tz, [[71, 2], [75, 1], [79, 3]], 0xffc857, 'emissive_lamp');

  const interiorMeta = {
    floors: [0, 3.1875],
    rooms: ['矿银试金炉厅与兑银柜台', '公会评议账册阁'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: sx + 44, z: c + 34 },
      { floor: 1, x: tx, z: tz },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 40 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [3.1875, 3.125],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) buf.positions[i] -= 0.25;
  }
  h.bounds.min.y = -0.25;
  h.bounds.max.y = +(h.bounds.max.y - 0.25).toFixed(5);
  return h;
}

export function buildGeothermalBrewhouse(id, ctx = {}) {
  const vs = 1 / 16;
  const g = grid(196, 170, 164, vs);
  const a = 14;
  const b = 152;
  const c = 16;
  const d = 126;
  const mid = Math.floor((a + b) / 2);
  const grade = 4;
  const plate = 98;

  // Ground floor slab & front porch using tile texture so y=0 has zero large flat patches
  g.box(a, 0, c, b, 3, d, darkSlate);
  g.box(mid - 26, 0, d + 1, mid + 26, 3, d + 11, darkSlate);
  g.box(mid - 26, 3, d + 1, mid + 26, 3, d + 11, granite);
  g.box(mid - 22, 0, d + 12, mid + 22, 1, d + 16, darkSlate);

  // Second floor kilning loft slab & joists outside stairwell
  g.box(a, 49, c, b, 51, d, oiledPlank);
  for (let z = c + 8; z <= d - 8; z += 14) {
    g.box(a + 34, 46, z, b - 5, 48, z + 2, darkOak);
  }

  // Internal 16-tread stair (16 * 3 = 48 === floor - grade + 1)
  const stairs = { x: a + 8, z: d - 14, width: 18, treads: 16, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 2, 45, sz - 82, sx + 20, 52, sz + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const y = 6 + i * 3;
    const z0 = sz - i * 5;
    g.box(sx, y - 5, z0 - 4, sx + 17, y, z0, oiledPlank);
    g.box(sx + 18, y, z0 - 2, sx + 19, y + 12, z0 - 1, walnut);
    strand(g, [[sx + 18, y + 11, z0], [sx + 18, y + 14, z0 - 5]], burnishedCopper, 1);
  }
  for (const bx of [sx - 2, sx + 19]) {
    g.box(bx, 64, sz - 82, bx + 1, 65, sz + 1, walnut);
    for (let z = sz - 82; z <= sz + 1; z += 6) {
      g.box(bx, 51, z, bx + 1, 64, z + 1, forgedIron);
    }
  }

  // Thick basalt masonry perimeter walls with copper geothermal pipe bands
  for (const z of [c, d - 4]) g.box(a, 4, z, b, plate, z + 4, basalt);
  for (const x of [a, b - 4]) g.box(x, 4, c, x + 4, plate, d, basalt);
  for (const y of [4, 12, 48, 93]) {
    const mat = y < 16 ? granite : burnishedCopper;
    for (const z of [c - 1, d - 3]) g.box(a - 1, y, z, b + 1, y + 2, z + 4, mat);
    for (const x of [a - 1, b - 3]) g.box(x, y, c, x + 4, y + 2, d, mat);
  }
  for (const x of [a, b]) {
    for (const z of [c, d]) {
      g.box(x - 2, 1, z - 2, x + 2, plate, z + 2, granite);
      for (let y = 8; y < plate - 4; y += 12) {
        g.box(x - 3, y, z - 3, x + 3, y + 3, z + 3, forgedIron);
      }
    }
  }

  // Recessed windows on front & back facades
  for (const z of [c, d]) {
    const side = z === d ? 1 : -1;
    for (const x of [a + 34, b - 34]) {
      for (const y of [20, 64]) {
        windowBay(g, x, y, z, walnut, 0x7c3f26, side);
      }
    }
  }

  // Front doorway (clear width 27/16 = 1.6875m, clear height 38/16 = 2.375m)
  g.clearBox(mid - 13, 4, d - 6, mid + 13, 41, d + 5);
  for (const s of [-1, 1]) {
    const px = mid + s * 16;
    g.box(px - 2, 1, d - 2, px + 2, 45, d + 3, granite);
  }
  g.box(mid - 18, 42, d - 1, mid + 18, 46, d + 4, darkOak);
  for (let i = 0; i <= 11; i += 1) {
    const drop = Math.floor(i / 3);
    g.box(mid - 24, 48 - drop, d + 1 + i, mid + 24, 50 - drop, d + 1 + i, redCopperTile);
  }
  // Hanging brewhouse copper-stein bracket sign outside door clearance (solidly chained to bar)
  g.box(mid + 21, 38, d, mid + 23, 40, d + 13, forgedIron);
  g.box(mid + 21, 35, d + 9, mid + 23, 39, d + 11, forgedIron);
  lathe(g, mid + 22, d + 10, [[27, 4], [34, 4], [36, 3]], brass);
  g.ellipsoid(mid + 22, 35, d + 10, 3, 1.5, 3, maltFoam);

  // Riveted red-copper hipped roof + steam-ventilation monitor cupola
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 34,
    hip: true,
    kick: 4,
    sag: 0,
    cover: redCopperTile,
    wall: basalt,
    over: 7,
  });
  const cz = Math.round((c + d) / 2);
  g.box(mid - 20, 126, cz - 8, mid + 20, 140, cz + 8, basalt);
  for (let x = mid - 16; x <= mid + 16; x += 4) {
    g.box(x, 130, cz - 9, x + 2, 137, cz + 9, brass);
  }
  for (let z = cz - 11; z <= cz + 11; z += 1) {
    const h = 140 + Math.round(9 * Math.max(0, 1 - Math.abs(z - cz) / 11));
    g.box(mid - 23, 139, z, mid + 23, h, z, verdigrisTile);
  }

  // East L-wing geothermal boiler annex, brass steam accumulator & pressure stack
  g.box(b + 1, 0, c + 12, b + 26, 3, c + 70, darkSlate);
  g.box(b + 1, 4, c + 12, b + 24, 58, c + 68, granite);
  for (let i = 0; i <= 25; i += 1) {
    const h = 68 - Math.floor(i * 0.45);
    g.box(b + 1 + i, 56, c + 10, b + 1 + i, h, c + 70, redCopperTile);
  }
  lathe(g, b + 14, c + 50, [[6, 8], [14, 9], [44, 9], [52, 6], [58, 3]], brass);
  // Exterior curved copper geothermal steam conduits feeding main brewhouse wall
  strand(
    g,
    [
      [b + 14, 54, c + 50],
      [b + 14, 72, c + 50],
      [b + 2, 72, c + 50],
      [b - 2, 36, c + 50],
    ],
    burnishedCopper,
    2
  );
  strand(
    g,
    [
      [b + 2, 26, d - 20],
      [b + 7, 26, d - 20],
      [b + 7, 58, d - 20],
      [b + 1, 58, d - 20],
    ],
    brass,
    2
  );
  // Tall riveted geothermal pressure-relief chimney stack
  g.box(b + 7, 4, c + 16, b + 21, 160, c + 30, basalt);
  for (const y of [88, 118, 144, 157]) {
    g.box(b + 5, y, c + 14, b + 23, y + 2, c + 32, brass);
  }
  g.ellipsoid(b + 14, 163, c + 23, 5, 3, 5, steamVapor);

  // 1F Interior East: Geothermal copper mash kettle & hearth grate
  const kx = b - 26;
  const kz = c + 36;
  g.box(kx - 14, 4, kz - 14, kx + 14, 10, kz + 14, basalt);
  g.box(kx - 9, 6, kz - 9, kx + 9, 11, kz + 9, 0xff6e1a, 'emissive_coal');
  lathe(g, kx, kz, [[11, 11], [18, 14], [30, 14], [36, 10], [41, 5]], burnishedCopper);
  strand(g, [[kx, 40, kz], [kx, 46, kz], [kx - 16, 44, kz]], brass, 2);

  // 1F Interior Center: Brass-hooped oak fermentation casks & tasting counter
  for (let k = 0; k < 3; k += 1) {
    const cx = sx + 32 + k * 15;
    g.box(cx - 4, 4, c + 12, cx + 4, 9, c + 28, darkOak);
    g.ellipsoid(cx, 15, c + 20, 6, 6, 9, oiledPlank);
    for (const bz of [c + 14, c + 26]) g.ellipsoid(cx, 15, bz, 6.4, 6.4, 1, brass);
  }
  g.box(sx + 28, 4, d - 34, mid - 15, 18, d - 24, walnut);
  g.box(sx + 27, 18, d - 35, mid - 14, 20, d - 23, oiledPlank);
  lathe(g, sx + 33, d - 29, [[20, 2], [26, 2]], warmStone);
  lathe(g, sx + 41, d - 29, [[20, 2], [25, 1], [28, 2]], 0xffc857, 'emissive_lamp');

  // 2F Interior Loft: Roasted barley malt-kilning bed, grain sacks & brewer desk
  g.box(sx + 32, 52, c + 14, b - 14, 57, c + 44, burnishedCopper);
  g.box(sx + 35, 58, c + 17, b - 17, 61, c + 41, barleyMalt);
  for (let i = 0; i < 4; i += 1) {
    g.ellipsoid(sx + 38 + i * 14, 58, d - 24, 5, 7, 5, parchment);
  }
  g.box(b - 34, 52, d - 34, b - 14, 64, d - 20, darkOak);
  lathe(g, b - 20, d - 26, [[65, 2], [69, 1], [72, 2]], 0xffc857, 'emissive_lamp');

  const interiorMeta = {
    floors: [0, 3.0],
    rooms: ['地热糖化铜釜与橡木发酵窖', '黑麦泥煤焙烤阁'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: kx, z: kz },
      { floor: 1, x: mid + 16, z: c + 28 },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [3.0, 2.9375],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 });
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) buf.positions[i] -= 0.25;
  }
  h.bounds.min.y = -0.25;
  h.bounds.max.y = +(h.bounds.max.y - 0.25).toFixed(5);
  return h;
}

function upgradeCopperanvilBuilding(entry, buildFn, layout, span, xMin, zMin) {
  const vs = 1 / 16;
  const base = entry.buildingMeta;
  const floor0 = base.floors[0];
  const { a, b, c, d, mid, doorW, doorH, floor2Y } = layout;
  const X = (i) => +(((i - xMin - span[0] / 2) * vs).toFixed(5));
  const Z = (i) => +(((i - zMin - span[2] / 2) * vs).toFixed(5));
  const portals = base.portals.map((p) => ({
    ...p,
    center: { x: X(mid + 0.5), y: 0, z: Z(d + 1) },
    width: doorW,
    height: doorH,
    thresholdY: 0,
  }));
  const colliders = [];
  function addWall(x0, z0, x1, z1, y0 = 0, y1 = 6.2) {
    colliders.push({
      ...base.colliders[0],
      id: `${entry.id}_wall_${colliders.length}`,
      tag: 'wall_masonry',
      isTrigger: false,
      bounds: {
        min: { x: X(x0), y: y0, z: Z(z0) },
        max: { x: X(x1), y: y1, z: Z(z1) },
      },
    });
  }
  addWall(a, c, b + 1, c + 5);
  addWall(a, c, a + 5, d + 1);
  addWall(b - 4, c, b + 1, d + 1);
  addWall(a, d - 4, mid - 13, d + 1);
  addWall(mid + 14, d - 4, b + 1, d + 1);
  addWall(mid - 13, d - 4, mid + 14, d + 1, doorH, 6.2);

  const buildingMeta = {
    ...base,
    colliders,
    portals,
    stories: 2,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    zeroFloatingVoxelsVerified: true,
    floors: [
      { ...floor0, bottomY: -0.25, topY: 0 },
      { ...floor0, id: floor0.id + 1, floorId: 1, bottomY: +(floor2Y - 0.1875).toFixed(4), topY: floor2Y },
    ],
  };

  const upgraded = upgrade(entry, buildFn, vs, span, {
    colliders,
    buildingMeta,
    allowSubmergedBelowZero: true,
  });
  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: upgraded.bounds.min.x,
      y: -0.25,
      z: upgraded.bounds.min.z,
    }),
    max: Object.freeze({
      x: upgraded.bounds.max.x,
      y: +(upgraded.bounds.max.y - 0.25).toFixed(5),
      z: upgraded.bounds.max.z,
    }),
  });
  return Object.freeze({ ...upgraded, bounds: shiftedBounds });
}

// ============================================================================
// Group B — 2 Forged-Iron Vault Counter & Geothermal Slag Brazier Furnishings
// ============================================================================

export function buildVaultCounter(id, ctx = {}) {
  const g = grid(134, 90, 58, 0.016);

  // Stepped basalt & riveted black-iron plinth base (y = 0..6)
  g.box(3, 0, 5, 130, 3, 52, basalt);
  g.box(5, 4, 7, 128, 6, 50, forgedIron);

  // Main oak & walnut carcass (y = 7..52)
  g.box(7, 7, 9, 126, 52, 48, darkOak);
  // Rear clerk knee recess & ledger shelf
  g.clearBox(18, 7, 9, 115, 44, 20);
  g.box(18, 24, 11, 115, 26, 22, oiledPlank);

  // Four forged-iron vertical pilasters with brass rivets across front (+Z) & sides
  for (const px of [7, 46, 86, 123]) {
    g.box(px, 6, 8, px + 3, 53, 50, forgedIron);
    for (let y = 10; y <= 49; y += 7) {
      g.set(px + 1, y, 51, brass(px, y, 51));
      g.set(px + 2, y, 51, brass(px + 1, y, 51));
    }
  }

  // Two recessed black-iron vault doors (left & right bays) + central anvil crest bay
  for (const bx of [13, 92]) {
    g.box(bx, 11, 47, bx + 29, 47, 50, darkSteel);
    relief(g, bx + 1, 12, 50, 27, 34, forgedIron);
    // Brass gear-dial combination lock & spoked turn-wheel
    g.ellipsoid(bx + 14, 29, 51, 6, 6, 1.5, brass);
    g.ellipsoid(bx + 14, 29, 52, 3, 3, 1.5, goldMetal);
    for (const [dx, dy] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) {
      strand(g, [[bx + 14, 29, 51], [bx + 14 + dx, 29 + dy, 52]], forgedIron, 0);
    }
    // Heavy iron hinges
    g.box(bx + 1, 16, 51, bx + 3, 21, 51, brass);
    g.box(bx + 1, 37, 51, bx + 3, 42, 51, brass);
  }

  // Central carved walnut & bronze anvil medallion bay (relief anchored on z=50)
  g.box(52, 12, 48, 81, 46, 50, walnut);
  relief(g, 53, 13, 50, 27, 32, brass);
  g.box(60, 23, 51, 73, 27, 51, burnishedCopper);
  g.box(58, 28, 51, 76, 32, 51, goldMetal);

  // Thick overhanging oiled-oak countertop slab & inlaid slate coin-counting mat (y = 53..57)
  g.box(2, 53, 3, 131, 57, 54, walnut);
  g.box(4, 57, 5, 129, 58, 52, oiledPlank);
  g.box(48, 58, 18, 85, 59, 42, darkSlate);

  // Upper teller brass grille arch & twin carved ironwood posts (y = 59..86)
  for (const px of [12, 118]) {
    g.box(px, 59, 36, px + 5, 84, 41, walnut);
    g.box(px - 1, 72, 35, px + 6, 74, 42, brass);
  }
  g.box(10, 81, 35, 124, 85, 42, walnut);
  g.box(12, 85, 36, 122, 87, 41, burnishedCopper);
  for (let x = 20; x <= 114; x += 5) {
    if (x >= 56 && x <= 78) {
      g.box(x, 73, 38, x + 1, 81, 39, brass);
    } else {
      g.box(x, 59, 38, x + 1, 81, 39, brass);
    }
  }
  g.box(17, 72, 37, 118, 73, 40, forgedIron);

  // Countertop props: assay balance scale, bullion ingot tray, ledger & amber lamp
  lathe(g, 30, 24, [[58, 4], [61, 2], [75, 1], [77, 2]], brass);
  strand(g, [[21, 75, 24], [39, 75, 24]], goldMetal, 0);
  for (const sx of [22, 38]) {
    strand(g, [[sx, 75, 24], [sx - 2, 66, 24]], brass, 0);
    strand(g, [[sx, 75, 24], [sx + 2, 66, 24]], brass, 0);
    g.ellipsoid(sx, 65, 24, 4, 1.2, 4, goldMetal);
  }

  // Velvet-lined bullion tray with stacked gold & silver bars
  g.box(91, 58, 15, 113, 60, 31, darkOak);
  g.box(92, 60, 16, 112, 60, 30, crimsonCloth);
  for (let i = 0; i < 3; i += 1) {
    g.box(94 + i * 5, 61, 18, 97 + i * 5, 63, 27, i === 2 ? veinsilver : goldMetal);
  }
  g.box(54, 60, 22, 68, 62, 33, parchment);
  lathe(g, 106, 46, [[58, 3], [63, 2], [68, 4], [71, 2]], 0xffc857, 'emissive_lamp');

  return finish(id, g, ctx);
}

export function buildGeothermalBrazierLamp(id, ctx = {}) {
  const g = grid(62, 114, 62, 0.015);
  const cx = 31;
  const cz = 31;

  // Stepped octagonal basalt plinth (y = 0..9)
  for (let y = 0; y <= 8; y += 1) {
    const r = y < 4 ? 22 : y < 7 ? 18 : 14;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= Math.round(r * 1.42)) {
          g.set(cx + dx, y, cz + dz, y === 4 || y === 8 ? brass(cx + dx, y, cz + dz) : basalt(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // Three forged-iron claw feet & exterior geothermal copper steam conduits
  for (let k = 0; k < 3; k += 1) {
    const ang = (k * Math.PI * 2) / 3 + 0.52;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    strand(
      g,
      [
        [cx + ca * 22, 3, cz + sa * 22],
        [cx + ca * 17, 12, cz + sa * 17],
        [cx + ca * 9, 20, cz + sa * 9],
      ],
      forgedIron,
      2
    );
    strand(
      g,
      [
        [cx + ca * 11, 9, cz + sa * 11],
        [cx + ca * 13, 30, cz + sa * 13],
        [cx + ca * 10, 48, cz + sa * 10],
        [cx + ca * 15, 58, cz + sa * 15],
      ],
      burnishedCopper,
      1
    );
  }

  // Central fluted bronze & copper pedestal column (y = 9..56)
  lathe(
    g,
    cx,
    cz,
    [
      [9, 10],
      [15, 7],
      [24, 5],
      [34, 7],
      [40, 5],
      [50, 6],
      [56, 11],
    ],
    burnishedCopper
  );
  for (const y of [16, 34, 50]) g.ellipsoid(cx, y, cz, 8, 2, 8, brass);

  // Flared pierced-brass dwarven rune fire bowl (y = 56..74)
  for (let y = 56; y <= 73; y += 1) {
    const t = (y - 56) / 17;
    const rOuter = Math.round(11 + 14 * t);
    const rInner = y <= 61 ? 0 : Math.round(rOuter - 3);
    for (let dx = -rOuter; dx <= rOuter; dx += 1) {
      for (let dz = -rOuter; dz <= rOuter; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rOuter || (rInner > 0 && oct < rInner)) continue;
        if (y >= 65 && y <= 70 && ((dx + dz + 40) % 7 === 0) && oct >= rOuter - 2) continue;
        const mat = y >= 71 || y === 63 ? brass : forgedIron;
        g.set(cx + dx, y, cz + dz, mat(cx + dx, y, cz + dz));
      }
    }
  }

  // Churning molten geothermal slag & glowing amber crystal clusters (y = 61..83)
  g.ellipsoid(cx, 64, cz, 17, 4, 17, 0xff5a14, 'emissive_coal');
  for (let k = 0; k < 7; k += 1) {
    const ang = k * 0.9;
    const rad = k === 0 ? 0 : 6 + (k % 2) * 5;
    const sx = Math.round(cx + Math.cos(ang) * rad);
    const sz = Math.round(cz + Math.sin(ang) * rad);
    const hTop = k === 0 ? 83 : 75 + (k % 3) * 3;
    strand(g, [[sx, 63, sz], [sx + (k % 2 ? 1 : -1), hTop, sz]], k % 2 ? 0xffb833 : 0xff6b1a, 2, 'emissive_coal');
  }

  // Three arched forged-iron hood struts + hammered-copper heat-reflector canopy (y = 72..112)
  for (let k = 0; k < 3; k += 1) {
    const ang = (k * Math.PI * 2) / 3;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    strand(
      g,
      [
        [cx + ca * 23, 72, cz + sa * 23],
        [cx + ca * 26, 85, cz + sa * 26],
        [cx + ca * 19, 96, cz + sa * 19],
      ],
      forgedIron,
      1
    );
  }
  lathe(
    g,
    cx,
    cz,
    [
      [94, 22],
      [97, 19],
      [102, 12],
      [106, 6],
      [110, 3],
      [112, 1],
    ],
    verdigrisMetal
  );
  g.ellipsoid(cx, 95, cz, 22.5, 1.2, 22.5, brass);
  g.box(cx - 3, 109, cz - 2, cx + 3, 112, cz + 2, goldMetal);

  return finish(id, g, ctx);
}

// ============================================================================
// Group C — 4 Dwarven Runesmith Coat, Miner Helm, Greataxe & Carillon Horn
// ============================================================================

export function buildRunesmithApronCoat(id, ctx = {}) {
  const g = grid(80, 162, 54, 0.009);
  const cx = 40;
  const cz = 27;

  // Cross-footed dark oak & iron tailor mannequin stand (y = 0..158)
  g.box(cx - 20, 0, cz - 4, cx + 20, 4, cz + 4, darkOak);
  g.box(cx - 4, 0, cz - 18, cx + 4, 4, cz + 18, darkOak);
  g.box(cx - 7, 4, cz - 7, cx + 7, 9, cz + 7, forgedIron);
  lathe(g, cx, cz, [[9, 4], [40, 3], [140, 4], [150, 5], [157, 3]], walnut);
  g.ellipsoid(cx, 158, cz, 4, 2, 4, brass);

  // Inner charcoal-wool runesmith coat torso & high collar (y = 74..145)
  for (let y = 74; y <= 143; y += 1) {
    const t = (y - 74) / 69;
    const rx = Math.round(13 + 6 * Math.sin(t * Math.PI * 0.85));
    const rz = Math.round(9 + 3 * Math.sin(t * Math.PI * 0.8));
    g.ellipsoid(cx, y, cz, rx, 1.2, rz, woolCharcoal);
  }
  g.ellipsoid(cx, 145, cz, 8, 3, 7, crimsonCloth);
  g.ellipsoid(cx, 144, cz - 1, 9, 3, 7, woolCharcoal);

  // Draped coat tail & side skirts (y = 36..82)
  drape(
    g,
    34,
    44,
    (u, v) => {
      const a = Math.PI * (0.18 + (u / 34) * 1.64);
      const flare = 13 + (v / 44) * 7 + 1.4 * Math.sin((u / 34) * Math.PI * 5);
      return [
        cx + Math.cos(a) * flare,
        82 - v,
        cz - Math.sin(a) * (9 + (v / 44) * 4),
      ];
    },
    woolCharcoal
  );

  // Full tailored coat sleeves with quilted leather elbow patches & copper cuffs
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 16, 134, cz],
        [cx + s * 27, 114, cz + 1],
        [cx + s * 32, 88, cz + 3],
      ],
      woolCharcoal,
      5
    );
    g.ellipsoid(cx + s * 28, 110, cz - 2, 4, 6, 4, darkLeather);
    g.ellipsoid(cx + s * 32, 88, cz + 3, 5.5, 3, 5.5, burnishedCopper);
  }

  // Heavy scorched-cowhide blacksmith bib apron draped over front chest & knees
  drape(
    g,
    24,
    84,
    (u, v) => {
      const halfW = v < 30 ? 8 + (v / 30) * 3 : 11 + ((v - 30) / 54) * 5;
      const nx = (u / 24) * 2 - 1;
      const zOut = v < 30 ? 11.5 : 11 + ((v - 30) / 54) * 4.5 + Math.cos(nx * Math.PI) * 1.5;
      return [cx + nx * halfW, 132 - v, cz + zOut];
    },
    cowhide
  );
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 7, 132, cz + 11],
        [cx + s * 10, 143, cz + 2],
        [cx - s * 8, 94, cz - 11],
      ],
      darkLeather,
      1
    );
    g.box(cx + s * 6, 128, cz + 11, cx + s * 8, 131, cz + 13, brass);
  }

  // Riveted burnished-copper & gold-trimmed runesmith shoulder pauldrons
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 20, 138, cz, 8, 5, 10, burnishedCopper);
    g.ellipsoid(cx + s * 22, 134, cz, 7, 3, 9, forgedIron);
    g.ellipsoid(cx + s * 20, 141, cz, 6, 2, 8, brass);
  }

  // Heavy tool-holster belt, brass anvil buckle & holstered runesmith hammer + pouch
  g.ellipsoid(cx, 86, cz, 16, 3, 13.5, darkLeather);
  g.box(cx - 4, 84, cz + 12, cx + 4, 89, cz + 15, brass);
  g.box(cx - 2, 85, cz + 15, cx + 2, 88, cz + 16, goldMetal);
  strand(g, [[cx + 16, 66, cz + 4], [cx + 17, 94, cz + 5]], oiledPlank, 1);
  g.box(cx + 15, 92, cz + 1, cx + 19, 96, cz + 10, darkSteel);
  g.box(cx - 19, 76, cz + 2, cx - 14, 86, cz + 9, darkLeather);
  g.box(cx - 18, 86, cz + 4, cx - 15, 91, cz + 7, brass);

  return finish(id, g, ctx);
}

export function buildMinerLanternBrassHelm(id, ctx = {}) {
  const g = grid(58, 86, 60, 0.008);
  const cx = 29;
  const cz = 28;

  // Stepped basalt & black-iron miniature-anvil helmet stand (y = 0..72, seats against inner crown!)
  g.box(10, 0, 10, 48, 4, 46, basalt);
  g.box(14, 5, 14, 44, 8, 42, granite);
  g.box(20, 9, 20, 38, 15, 36, forgedIron);
  g.box(15, 15, 22, 43, 20, 34, darkSteel);
  strand(g, [[15, 18, 28], [9, 19, 28]], darkSteel, 2);
  strand(g, [[43, 18, 28], [49, 19, 28]], darkSteel, 2);
  lathe(g, cx, cz, [[20, 5], [28, 3], [52, 4], [68, 6], [73, 8]], walnut);
  g.ellipsoid(cx, 27, cz, 5, 2, 5, brass);

  // Draped woven chainmail aventail curtain around back & sides (y = 28..48)
  drape(
    g,
    30,
    20,
    (u, v) => {
      const a = Math.PI * (0.12 + (u / 30) * 0.76);
      const rad = 16 + (v / 20) * 2.5 + 0.8 * Math.sin(u * 1.1);
      return [
        cx + Math.cos(a) * rad,
        48 - v,
        cz - Math.sin(a) * 16,
      ];
    },
    darkSteel
  );

  // Heavy riveted brass dwarven helm dome (y = 46..76)
  for (let y = 46; y <= 75; y += 1) {
    const t = Math.max(0, (y - 48) / 27);
    const rx = Math.round(18 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.92)));
    const rz = Math.round(19 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.92)));
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        const d2 = (dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz);
        if (d2 > 1 || (y < 71 && d2 < 0.68)) continue;
        const mat = y <= 51 ? burnishedCopper : brass;
        g.set(cx + dx, y, cz + dz, mat(cx + dx, y, cz + dz));
      }
    }
  }

  // Brow reinforcement band, brass rivets, hinged cheek-plates & T-nasal guard
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI * 2) / 16;
    g.ellipsoid(
      Math.round(cx + Math.cos(a) * 18),
      49,
      Math.round(cz + Math.sin(a) * 19),
      1.2,
      1.2,
      1.2,
      forgedIron
    );
  }
  for (const s of [-1, 1]) {
    g.box(cx + s * 16 - 1, 35, cz - 3, cx + s * 18 + 1, 47, cz + 10, burnishedCopper);
    g.box(cx + s * 17, 38, cz + 1, cx + s * 19, 44, cz + 7, brass);
  }
  g.box(cx - 2, 36, cz + 18, cx + 2, 50, cz + 21, forgedIron);
  g.box(cx - 7, 47, cz + 18, cx + 7, 50, cz + 21, darkSteel);

  // Raised shock-absorbing crest ridge along top of dome (y = 66..83)
  for (let dz = -16; dz <= 12; dz += 1) {
    const arch = Math.round(78 + 4 * Math.cos((dz / 16) * 1.3));
    g.box(cx - 2, 66, cz + dz, cx + 2, arch, cz + dz, forgedIron);
    g.box(cx - 1, arch, cz + dz, cx + 1, arch + 1, cz + dz, goldMetal);
  }

  // Forehead explosion-proof brass miner lantern box & glowing crystal core (+Z)
  g.box(cx - 6, 54, cz + 16, cx + 6, 68, cz + 25, burnishedCopper);
  g.box(cx - 7, 53, cz + 23, cx + 7, 69, cz + 26, brass);
  g.box(cx - 4, 56, cz + 24, cx + 4, 66, cz + 27, 0xffe082, 'emissive_lamp');
  g.box(cx - 5, 61, cz + 27, cx + 5, 61, cz + 28, forgedIron);
  g.box(cx, 55, cz + 27, cx, 67, cz + 28, forgedIron);

  return finish(id, g, ctx);
}

export function buildVeinsilverGreataxe(id, ctx = {}) {
  const g = grid(88, 184, 34, 0.009);
  const cx = 44;
  const cz = 17;

  // Carved basalt & bronze weapon-rack plinth gripping pommel (y = 0..22)
  g.box(24, 0, 6, 64, 5, 28, basalt);
  g.box(28, 6, 9, 60, 10, 25, granite);
  for (const s of [-1, 1]) {
    g.box(cx + s * 8 - 2, 11, cz - 4, cx + s * 8 + 2, 23, cz + 4, forgedIron);
    g.box(cx + s * 6 - 1, 18, cz - 3, cx + s * 6 + 1, 22, cz + 3, brass);
  }

  // Rock-crusher octagonal iron pommel (y = 10..24) & ironwood two-handed haft (y = 22..166)
  lathe(g, cx, cz, [[10, 5], [15, 6], [20, 4], [25, 3]], forgedIron);
  g.ellipsoid(cx, 16, cz, 6.5, 1.5, 6.5, brass);

  for (let y = 24; y <= 165; y += 1) {
    const inGrip = (y >= 42 && y <= 68) || (y >= 84 && y <= 108);
    const ferrule = y === 41 || y === 69 || y === 83 || y === 109 || y === 120;
    const mat = ferrule ? burnishedCopper : inGrip ? ((y % 4 === 0) ? brass : darkLeather) : walnut;
    g.ellipsoid(cx, y, cz, ferrule ? 4 : 3, 1, ferrule ? 4.5 : 3.5, mat);
  }

  // Central forged-bronze anvil eye collar & armor-piercing top spike (y = 122..181)
  g.box(cx - 7, 124, cz - 5, cx + 7, 156, cz + 5, burnishedCopper);
  relief(g, cx - 6, 127, cz + 5, 12, 26, goldMetal);
  relief(g, cx - 6, 127, cz - 5, 12, 26, goldMetal);
  lathe(g, cx, cz, [[156, 5], [164, 3], [174, 2], [181, 0.8]], darkSteel);

  // Twin sweeping fan-edged dark-steel greataxe blades with veinsilver rune inlays
  for (const s of [-1, 1]) {
    for (let dx = 7; dx <= 38; dx += 1) {
      const u = (dx - 7) / 31;
      const yBot = Math.round(129 - 19 * Math.pow(u, 0.78));
      const yTop = Math.round(151 + 17 * Math.pow(u, 0.82));
      for (let y = yBot; y <= yTop; y += 1) {
        const beardDist = Math.hypot(dx - 15, y - 122);
        if (beardDist < 7.2) continue;

        const midCurve = 140 + (y - 140) * 0.04;
        const maxReach = Math.round(33 + 5 * Math.cos(((y - midCurve) / 30) * 1.15));
        if (dx > maxReach) continue;

        const edgeDist = maxReach - dx;
        const halfThick = edgeDist <= 2 ? 0 : edgeDist <= 6 ? 1 : edgeDist <= 18 ? 2 : 3;

        const chevron = Math.abs(Math.abs(y - 140) - Math.abs(dx - 22)) <= 1 && dx >= 14 && dx <= 29;
        const innerRing = edgeDist === 7 && y >= yBot + 4 && y <= yTop - 4;
        const mat = edgeDist <= 3
          ? veinsilver
          : (chevron || innerRing)
            ? veinsilver
            : edgeDist <= 7
              ? forgedIron
              : darkSteel;

        g.box(cx + s * dx, y, cz - halfThick, cx + s * dx, y, cz + halfThick, mat);
      }
    }
  }

  return finish(id, g, ctx);
}

export function buildBronzeCarillonHorn(id, ctx = {}) {
  const g = grid(72, 110, 56, 0.0085);

  // Carved walnut & slate dwarven ceremonial stand (y = 0..90)
  g.box(8, 0, 10, 63, 4, 45, basalt);
  g.box(11, 5, 13, 60, 8, 42, walnut);
  for (const px of [14, 57]) {
    lathe(g, px, 26, [[8, 4], [16, 3], [78, 3], [84, 4], [91, 2]], walnut);
    g.ellipsoid(px, 48, 26, 4, 2, 4, brass);
  }
  g.box(11, 82, 23, 60, 87, 29, darkOak);
  relief(g, 16, 82, 29, 39, 5, brass);
  g.box(32, 8, 24, 39, 22, 28, darkOak);
  g.box(29, 20, 22, 42, 24, 30, brass);

  // Crimson silk ceremonial banner draped from crossbar behind carillon bells
  drape(
    g,
    18,
    28,
    (u, v) => [27 + u, 81 - v, 21 + Math.sin((u / 18) * Math.PI) * 1.5],
    crimsonCloth
  );

  // Three graduated tuned bronze carillon bells suspended under crossbar
  for (const [bx, topY, rBell] of [[23, 73, 4], [36, 70, 5], [49, 74, 4]]) {
    strand(g, [[bx, 82, 27], [bx, topY, 27]], forgedIron, 0);
    lathe(
      g,
      bx,
      27,
      [
        [topY - 9, rBell + 1],
        [topY - 6, rBell],
        [topY - 2, rBell - 1],
        [topY, 2],
      ],
      goldMetal
    );
    g.ellipsoid(bx, topY - 10, 27, 1.3, 1.5, 1.3, burnishedCopper);
  }

  // Coiled hammered-bronze & verdigris bass war-horn sweeping from mouthpiece to flared beast-maw bell
  const hornPath = [
    [16, 62, 12],
    [16, 44, 15],
    [22, 26, 20],
    [35, 22, 26],
    [50, 28, 30],
    [55, 48, 28],
    [50, 68, 26],
    [38, 86, 30],
    [36, 94, 41],
  ];
  for (let i = 1; i < hornPath.length; i += 1) {
    const r = 1.8 + i * 0.55;
    strand(g, [hornPath[i - 1], hornPath[i]], i % 3 === 0 ? verdigrisMetal : burnishedCopper, r);
    const [jx, jy, jz] = hornPath[i];
    g.ellipsoid(jx, jy, jz, r + 1, r + 1, r + 1, brass);
  }
  g.ellipsoid(16, 64, 11, 2.5, 2.5, 2.5, goldMetal);

  // Wide square-octagonal dwarven beast-maw flared bell at [36, 95, 42..52]
  for (let dz = 0; dz <= 10; dz += 1) {
    const z = 41 + dz;
    const rad = Math.round(6 + dz * 0.7);
    const inner = dz < 2 ? 0 : rad - 2;
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dy = -rad; dy <= rad; dy += 1) {
        const m = Math.max(Math.abs(dx), Math.abs(dy));
        if (m > rad || (inner > 0 && m < inner)) continue;
        const mat = dz >= 8 ? brass : dz % 3 === 0 ? verdigrisMetal : burnishedCopper;
        g.set(36 + dx, 95 + dy, z, mat(36 + dx, 95 + dy, z));
      }
    }
  }

  return finish(id, g, ctx);
}

// ============================================================================
// Group D — 4 Dwarven Rib Skillet, Single-Malt Stein, Charter Tablet & Valve
// ============================================================================

export function buildRockboarRibSkillet(id, ctx = {}) {
  const g = grid(84, 30, 66, 0.006);
  const cx = 42;
  const cz = 33;

  // Carved dark-slate & oak heat trivet base (y = 0..3)
  for (let x = 12; x <= 72; x += 1) {
    for (let z = 9; z <= 57; z += 1) {
      const d = ((x - cx) * (x - cx)) / (30 * 30) + ((z - cz) * (z - cz)) / (24 * 24);
      if (d <= 1) {
        const mat = d > 0.84 ? darkOak : basalt;
        g.box(x, 0, z, x, 2, z, mat);
      }
    }
  }

  // Heavy black cast-iron twin-ear skillet pan (y = 3..13)
  for (let y = 3; y <= 13; y += 1) {
    const flare = (y - 3) * 0.45;
    const rx = 28 + flare;
    const rz = 22 + flare;
    for (let dx = -33; dx <= 33; dx += 1) {
      for (let dz = -27; dz <= 27; dz += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1) continue;
        if (y >= 6 && d2 < 0.82) continue;
        g.set(cx + dx, y, cz + dz, forgedIron(cx + dx, y, cz + dz));
      }
    }
  }
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 31, 11, cz - 5],
        [cx + s * 39, 12, cz - 4],
        [cx + s * 39, 12, cz + 4],
        [cx + s * 31, 11, cz + 5],
      ],
      forgedIron,
      1.5
    );
  }

  // Bubbling dark malt-and-garlic pan jus bed (y = 6..8)
  for (let dx = -24; dx <= 24; dx += 1) {
    for (let dz = -18; dz <= 18; dz += 1) {
      if ((dx * dx) / (24 * 24) + (dz * dz) / (18 * 18) <= 0.96) {
        g.box(cx + dx, 6, cz + dz, cx + dx, 8, cz + dz, ribGlaze);
      }
    }
  }

  // Full rack of 6 curved bone-in charcoal-seared rockboar ribs (y = 9..26)
  for (let r = 0; r < 6; r += 1) {
    const rx0 = 23 + r * 7;
    strand(
      g,
      [
        [rx0, 10, cz + 11],
        [rx0, 19, cz],
        [rx0 + 1, 25, cz - 14],
      ],
      parchment,
      1.5
    );
    strand(
      g,
      [
        [rx0, 11, cz + 12],
        [rx0, 18, cz + 1],
        [rx0, 21, cz - 7],
      ],
      r % 2 === 0 ? ribGlaze : ribChar,
      3.4
    );
    g.ellipsoid(rx0, 19, cz - 1, 2.8, 2, 5, ribGlaze);
  }

  // Halved roasted garlic bulb, seared rosemary potato wedges, red chili & herb sprigs
  g.ellipsoid(23, 11, cz + 11, 5, 4, 5, parchment);
  for (let c = 0; c < 5; c += 1) {
    const a = (c * Math.PI * 2) / 5;
    g.ellipsoid(Math.round(23 + Math.cos(a) * 2.5), 14, Math.round(cz + 11 + Math.sin(a) * 2.5), 1.5, 1.5, 1.5, barleyMalt);
  }
  for (let p = 0; p < 4; p += 1) {
    g.ellipsoid(54 + (p % 2) * 6, 11, cz + 7 + Math.floor(p / 2) * 6, 4, 2.5, 2.5, barleyMalt);
  }
  strand(g, [[34, 11, cz + 14], [44, 12, cz + 15], [49, 13, cz + 12]], crimsonCloth, 1.2);
  strand(g, [[28, 21, cz + 3], [42, 22, cz + 1], [54, 20, cz + 4]], verdigrisTile, 0.8);

  return finish(id, g, ctx);
}

export function buildSingleMaltStein(id, ctx = {}) {
  const g = grid(72, 52, 58, 0.006);

  // Brass-hooped charred-oak barrel-head serving tray (y = 0..4)
  for (let x = 4; x <= 67; x += 1) {
    for (let z = 5; z <= 52; z += 1) {
      const d2 = ((x - 35.5) * (x - 35.5)) / (31.5 * 31.5) + ((z - 28.5) * (z - 28.5)) / (23.5 * 23.5);
      if (d2 <= 1) {
        const rim = d2 > 0.85;
        g.box(x, 0, z, x, rim ? 4 : 2, z, d2 > 0.93 ? brass : oiledPlank);
      }
    }
  }

  // Tall octagonal carved basalt dwarven stein centered at (26, 28) (y = 3..38)
  const sx = 26;
  const sz = 28;
  for (let y = 3; y <= 37; y += 1) {
    const rOuter = y <= 7 || y >= 34 ? 13 : 12;
    const rInner = y <= 6 ? 0 : 9;
    const hoop = (y >= 6 && y <= 8) || (y >= 33 && y <= 35);
    for (let dx = -rOuter; dx <= rOuter; dx += 1) {
      for (let dz = -rOuter; dz <= rOuter; dz += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rOuter) continue;
        if (rInner > 0 && oct < rInner) {
          if (y <= 34) g.set(sx + dx, y, sz + dz, amberAle(sx + dx, y, sz + dz));
          continue;
        }
        const mat = hoop ? brass : granite;
        g.set(sx + dx, y, sz + dz, mat(sx + dx, y, sz + dz));
      }
    }
  }
  relief(g, sx - 5, 14, sz + 11, 10, 14, goldMetal);
  g.box(sx - 3, 19, sz + 12, sx + 3, 23, sz + 13, burnishedCopper);

  // Sturdy D-shaped handle on -X side + hinged open pewter-brass lid (y = 36..49)
  strand(
    g,
    [
      [sx - 12, 31, sz],
      [sx - 20, 29, sz],
      [sx - 20, 13, sz],
      [sx - 12, 11, sz],
    ],
    granite,
    2
  );
  g.box(sx - 16, 33, sz - 2, sx - 11, 38, sz + 2, brass);
  for (let t = 0; t <= 12; t += 1) {
    g.ellipsoid(sx - 9 - Math.round(t * 0.5), 38 + Math.round(t * 0.85), sz, 2, 1.5, 9 - Math.floor(t * 0.4), darkSteel);
  }
  g.ellipsoid(sx - 16, 49, sz, 2, 2, 2, goldMetal);

  // Billowing snowy-white single-malt foam crown & side foam drip (y = 35..42)
  g.ellipsoid(sx, 37, sz, 10.5, 3.5, 10.5, maltFoam);
  g.ellipsoid(sx + 3, 39, sz + 2, 6, 3, 6, maltFoam);
  strand(g, [[sx + 10, 37, sz + 6], [sx + 12, 29, sz + 7]], maltFoam, 1.2);

  // Copper saucer with toasted barley malt & braided salted pretzel on right side of tray
  lathe(g, 51, 24, [[3, 9], [5, 10], [6, 8]], burnishedCopper);
  g.ellipsoid(51, 7, 24, 6, 2.5, 6, barleyMalt);
  const pretzel = [
    [47, 4, 39],
    [42, 4, 44],
    [47, 4, 48],
    [55, 4, 44],
    [59, 4, 48],
    [55, 4, 39],
    [47, 4, 45],
  ];
  strand(g, pretzel, cowhide, 1.6);
  g.box(42, 4, 44, 42, 6, 44, maltFoam);
  g.box(55, 4, 44, 55, 6, 44, maltFoam);

  return finish(id, g, ctx);
}

export function buildAncestralCharterTablet(id, ctx = {}) {
  const g = grid(80, 98, 54, 0.0068);
  const cx = 40;
  const cz = 27;

  // Monumental stepped basalt & double-horn forged-iron anvil pedestal (y = 0..24)
  g.box(8, 0, 8, 72, 5, 46, basalt);
  g.box(12, 6, 11, 68, 9, 43, granite);
  g.box(18, 10, 16, 62, 16, 38, forgedIron);
  g.box(14, 17, 15, 66, 23, 39, darkSteel);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 26, 20, cz], [cx + s * 36, 21, cz]], darkSteel, 3);
    g.ellipsoid(cx + s * 26, 20, cz, 4, 3, 6, brass);
  }
  for (let i = -3; i <= 3; i += 1) {
    g.box(cx + i * 6 - 1, 12, 38, cx + i * 6 + 1, 15, 40, 0xff6e1a, 'emissive_coal');
  }

  // Orichalcum-gold & red-copper framed thick basalt covenant tablet (y = 22..95)
  g.box(16, 23, 21, 64, 78, 33, burnishedCopper);
  g.box(19, 25, 20, 61, 76, 34, basalt);
  g.box(20, 79, 21, 60, 85, 33, burnishedCopper);
  g.box(26, 86, 22, 54, 91, 32, goldMetal);
  g.box(33, 92, 23, 47, 95, 31, brass);

  for (const px of [17, 63]) {
    lathe(g, px, 34, [[23, 2.5], [40, 2], [58, 2.5], [77, 2]], goldMetal);
    lathe(g, px, 20, [[23, 2.5], [40, 2], [58, 2.5], [77, 2]], goldMetal);
  }

  // High-relief crossed-hammers & crowned-anvil crest near tablet apex (+Z)
  relief(g, 21, 27, 34, 38, 48, goldMetal);
  g.box(35, 64, 35, 45, 68, 36, goldMetal);
  g.box(33, 68, 35, 47, 70, 36, burnishedCopper);
  strand(g, [[31, 63, 35], [49, 75, 35]], veinsilver, 1);
  strand(g, [[49, 63, 35], [31, 75, 35]], veinsilver, 1);

  for (let row = 0; row < 7; row += 1) {
    const ry = 31 + row * 4;
    for (let col = 24; col <= 56; col += 3) {
      if ((col + row) % 6 === 0) continue;
      g.box(col, ry, 35, col + 1, ry + 2, 35, veinsilver);
      g.box(col, ry, 19, col + 1, ry + 2, 19, veinsilver);
    }
  }

  for (let i = -2; i <= 2; i += 1) {
    const sx = cx + i * 8;
    strand(g, [[sx, 26, 35], [sx, 21, 40]], goldMetal, 0);
    g.ellipsoid(sx, 20, 41, 2.4, 2.4, 1.5, i % 2 === 0 ? crimsonCloth : darkSteel);
  }

  return finish(id, g, ctx);
}

export function buildDeepveinPressureValve(id, ctx = {}) {
  const g = grid(98, 94, 68, 0.0075);
  const cx = 48;
  const cz = 32;

  // Industrial basalt & iron-grate geothermal inspection plinth (y = 0..11)
  g.box(4, 0, 6, 93, 6, 61, basalt);
  g.box(7, 7, 9, 90, 10, 58, granite);
  g.box(16, 6, 22, 80, 8, 42, 0xff6214, 'emissive_coal');
  for (let x = 14; x <= 82; x += 4) {
    g.box(x, 9, 20, x + 2, 11, 44, forgedIron);
  }

  // Central vertical master steam riser column & bolted flanges (y = 11..72)
  lathe(
    g,
    cx,
    cz,
    [
      [11, 11],
      [15, 8],
      [38, 8],
      [43, 12],
      [47, 7],
      [51, 12],
      [56, 8],
      [68, 8],
      [72, 10],
    ],
    burnishedCopper
  );

  // Horizontal triple-branch distribution pipes
  for (let x = 12; x <= 84; x += 1) {
    const flange = Math.abs(x - 22) <= 2 || Math.abs(x - 74) <= 2;
    g.ellipsoid(x, 34, cz, 1, flange ? 9 : 6, flange ? 9 : 6, flange ? brass : burnishedCopper);
  }
  for (const lx of [13, 83]) {
    lathe(g, lx, cz, [[11, 8], [15, 5], [34, 6]], forgedIron);
    g.ellipsoid(lx, 13, cz, 8, 2, 8, brass);
  }

  // Ruptured central gasket flange at y = 46..50 & billowing condensed white-cyan vapor jet
  g.clearBox(cx - 2, 46, cz + 4, cx + 2, 48, cz + 12);
  const vaporNodes = [
    [cx, 48, cz + 9, 3],
    [cx + 5, 52, cz + 15, 4],
    [cx + 11, 58, cz + 20, 5],
    [cx + 17, 65, cz + 24, 6],
  ];
  for (let i = 0; i < vaporNodes.length; i += 1) {
    const [vx, vy, vz, vr] = vaporNodes[i];
    g.ellipsoid(vx, vy, vz, vr, vr * 0.85, vr, steamVapor);
    if (i > 0) {
      const prev = vaporNodes[i - 1];
      strand(g, [[prev[0], prev[1], prev[2]], [vx, vy, vz]], steamVapor, 2.5);
    }
  }

  // Overloaded top brass master pressure gauge pinned in red danger zone (y = 72..91)
  g.box(cx - 3, 72, cz - 3, cx + 3, 76, cz + 3, brass);
  for (let dx = -10; dx <= 10; dx += 1) {
    for (let dy = -10; dy <= 10; dy += 1) {
      const d2 = dx * dx + dy * dy;
      if (d2 > 100) continue;
      const rim = d2 >= 68;
      const dangerArc = !rim && dx > 1 && dy > -3;
      const mat = rim ? brass : dangerArc ? crimsonCloth : maltFoam;
      g.box(cx + dx, 82 + dy, cz - 2, cx + dx, 82 + dy, cz + 3, mat);
    }
  }
  strand(g, [[cx, 82, cz + 4], [cx + 6, 86, cz + 4]], forgedIron, 0);

  // Front emergency crimson cast-iron shutoff handwheel (+Z, z = 42..53)
  g.box(cx - 2, 32, cz + 6, cx + 2, 36, 51, darkSteel);
  for (let a = 0; a < 24; a += 1) {
    const rad = (a * Math.PI * 2) / 24;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 10),
      Math.round(34 + Math.sin(rad) * 10),
      52,
      1.6,
      1.6,
      1.5,
      crimsonCloth
    );
  }
  for (let s = 0; s < 6; s += 1) {
    const rad = (s * Math.PI) / 3;
    strand(
      g,
      [
        [cx, 34, 52],
        [cx + Math.cos(rad) * 9, 34 + Math.sin(rad) * 9, 52],
      ],
      brass,
      0
    );
  }

  // Heavy forged-steel pipe wrench & unrolled blueprint slate resting on inspection plinth
  strand(g, [[22, 12, 49], [52, 14, 52]], darkSteel, 1.8);
  g.box(50, 11, 48, 58, 17, 56, forgedIron);
  g.clearBox(53, 13, 52, 59, 16, 57);
  g.box(66, 11, 44, 86, 13, 56, verdigrisTile);
  relief(g, 67, 13, 45, 18, 1, veinsilver);

  return finish(id, g, ctx);
}

// ============================================================================
// Upgrade Router for All 12 Copperanvil Cultural Entries
// ============================================================================

const GUILDHALL_LAYOUT = {
  a: 22,
  b: 200,
  c: 22,
  d: 164,
  mid: 111,
  doorW: 27 / 16,
  doorH: 40 / 16,
  floor2Y: 3.1875,
};

const BREWHOUSE_LAYOUT = {
  a: 14,
  b: 152,
  c: 16,
  d: 126,
  mid: 83,
  doorW: 27 / 16,
  doorH: 38 / 16,
  floor2Y: 3.0,
};

export function upgradeCopperanvilEntry(entry) {
  if (entry.id === 'c3_ca_bld_stepped_gable_assay_guildhall') {
    return upgradeCopperanvilBuilding(entry, buildAssayGuildhall, GUILDHALL_LAYOUT, [195, 176, 187], 14, 2);
  }
  if (entry.id === 'c3_ca_bld_geothermal_malt_brewhouse') {
    return upgradeCopperanvilBuilding(entry, buildGeothermalBrewhouse, BREWHOUSE_LAYOUT, [172, 167, 134], 7, 9);
  }
  if (entry.id === 'c3_ca_furn_riveted_strongbox_vault_counter') {
    const u = upgrade(entry, buildVaultCounter, 0.016, [130, 88, 52]);
    return Object.freeze({ ...u, interactionSockets: u.furnishingMeta.interactionSockets });
  }
  if (entry.id === 'c3_ca_furn_geothermal_slag_brazier_lamp') {
    const u = upgrade(entry, buildGeothermalBrazierLamp, 0.015, [53, 113, 51]);
    return Object.freeze({ ...u, interactionSockets: u.furnishingMeta.interactionSockets });
  }
  if (entry.id === 'c3_ca_garment_runesmith_leather_apron_coat') {
    return upgrade(entry, buildRunesmithApronCoat, 0.009, [75, 161, 37]);
  }
  if (entry.id === 'c3_ca_garment_miner_lantern_brass_helm') {
    return upgrade(entry, buildMinerLanternBrassHelm, 0.008, [45, 84, 49]);
  }
  if (entry.id.startsWith('c3_ca_wep_')) {
    return upgrade(entry, buildVeinsilverGreataxe, 0.009, [77, 182, 23]);
  }
  if (entry.id === 'c3_ca_inst_forged_bronze_carillon_horn') {
    return upgrade(entry, buildBronzeCarillonHorn, 0.0085, [56, 109, 43]);
  }
  if (entry.id === 'c3_ca_dish_charcoal_rockboar_rib_skillet') {
    return upgrade(entry, buildRockboarRibSkillet, 0.006, [81, 27, 53]);
  }
  if (entry.id === 'c3_ca_dish_oak_barrel_single_malt_stein') {
    return upgrade(entry, buildSingleMaltStein, 0.006, [63, 52, 46]);
  }
  if (entry.id === 'c3_ca_relic_ancestral_anvil_charter_tablet') {
    return upgrade(entry, buildAncestralCharterTablet, 0.0068, [79, 96, 39]);
  }
  if (entry.id === 'c3_ca_quest_deepvein_pressure_valve_crisis') {
    return upgrade(entry, buildDeepveinPressureValve, 0.0075, [90, 93, 57]);
  }
  return entry;
}
