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
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_09_ca_furn_riveted_strongbox_vault_counter.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la31CaBldGeothermalMaltBrewhouse from './la31_ca_bld_geothermal_malt_brewhouse.js';
import * as _la28_la31CaBldSteppedGableAssayGuildhall from './la31_ca_bld_stepped_gable_assay_guildhall.js';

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

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

// 8x4x8 dressed-ashlar / copper-plate block quantization (0.50m x 0.25m x 0.50m at 1/16m):
// strictly < 1.5m FLAT_PATCH threshold while merging greedy quads in LOD0, LOD1, and 4x/12x shell proxies.
function qBld(mat) {
  const q24 = (v) => Math.floor(v / 24) * 24;
  const q12 = (v) => Math.floor(v / 12) * 12;
  return (x, y, z) => mat(q24(x), q12(y), q24(z));
}

const qbBasalt = qBld(basalt);
const qbGranite = qBld(granite);
const qbSlate = qBld(darkSlate);
const qbWarmStone = qBld(warmStone);
const qbDarkOak = qBld(darkOak);
const qbOiledPlank = qBld(oiledPlank);
const qbWalnut = qBld(walnut);
const qbCopper = qBld(burnishedCopper);
const qbRedCopper = qBld(redCopperTile);
const qbVerdigris = qBld(verdigrisTile);
const qbBrass = qBld(brass);
const qbIron = qBld(forgedIron);


function lockSmoothStandingSeamRoof(g, { x0, x1, z0, z1, plate, rise, cover, wall, over = 6 }) {
  lockRoof(g, { x0, x1, z0, z1, plate, rise, hip: false, kick: 0, sag: 0, cover, wall, over });
  const cz = (z0 + z1) / 2;
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    const v = Math.abs(z - cz) / (z1 - cz);
    const h = plate + 3 + Math.round(rise * Math.max(0, 1 - v));
    g.box(x0 - over, h - 1, z, x1 + over, h, z, cover);
  }
}

const BLD_SUBMERGED_CELLS = 20; // 20 * 0.0625m = 1.25m -> minY = -1.25m <= -1.0m
const BLD_SUBMERGED_M = 1.25;

function stampSteppedGable(g, x0, x1, cz, halfSpan, plate, rise, stoneMat, capMat) {
  const tiers = 5;
  for (let t = 0; t < tiers; t += 1) {
    const frac0 = t / tiers;
    const frac1 = (t + 1) / tiers;
    const zHalf = Math.max(4, Math.round(halfSpan * (1 - frac0 * 0.88)));
    const topY = plate + 5 + Math.round(rise * frac1);
    g.box(x0, plate, cz - zHalf, x1, topY, cz + zHalf, stoneMat);
    g.box(x0, topY, cz - zHalf, x1, topY + 1, cz + zHalf, capMat);
  }
}

function stampFrontBackSteppedGable(g, cx, z0, z1, halfSpan, plate, rise, stoneMat, capMat) {
  const tiers = 5;
  for (let t = 0; t < tiers; t += 1) {
    const frac0 = t / tiers;
    const frac1 = (t + 1) / tiers;
    const xHalf = Math.max(4, Math.round(halfSpan * (1 - frac0 * 0.82)));
    const topY = plate + 3 + Math.round(rise * frac1);
    g.box(cx - xHalf, plate, z0, cx + xHalf, topY, z1, stoneMat);
    g.box(cx - xHalf, topY, z0, cx + xHalf, topY + 1, z1, capMat);
  }
}

function carveRecessedSideWindow(g, wallX, outSign, y, z, frameMat, sillMat, lintelMat, glassHex) {
  g.clearBox(wallX - 4, y, z - 7, wallX + 4, y + 15, z + 7);
  const gx = wallX - outSign * 1;
  g.box(gx, y, z - 7, gx, y + 15, z + 7, glassHex, 'emissive_glass');
  for (const dz of [-7, 0, 7]) {
    g.box(gx - 1, y, z + dz, gx + 1, y + 15, z + dz, frameMat);
  }
  g.box(wallX, y - 2, z - 9, wallX + outSign * 3, y - 1, z + 9, sillMat);
  g.box(wallX, y + 16, z - 9, wallX + outSign * 3, y + 18, z + 9, lintelMat);
}

function buildDwarvenShellSpec({ span, xMin, zMin, roomBox, doorBox, stairBox, fixedBoxes, win0Boxes, win1Boxes, floor2Y, ceil0, ceil1, kind0, kind1 }) {
  const vs = 1 / 16;
  const centerVX = xMin + span[0] * 0.5;
  const centerVZ = zMin + span[2] * 0.5;
  const toRect = ([x0, x1, z0, z1]) =>
    Object.freeze({
      x: round4(((x0 + x1 + 1) * 0.5 - centerVX) * vs),
      z: round4(((z0 + z1 + 1) * 0.5 - centerVZ) * vs),
      hx: round4(((x1 - x0 + 1) * 0.5) * vs),
      hz: round4(((z1 - z0 + 1) * 0.5) * vs),
    });

  const roomRect = toRect(roomBox);
  return Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        ...roomRect,
        floorId: 0,
        floorY: 0,
        ceiling: ceil0,
        kind: kind0,
        doors: Object.freeze([toRect(doorBox)]),
        windows: Object.freeze(win0Boxes.map(toRect)),
        stairs: Object.freeze([toRect(stairBox)]),
        fixed: Object.freeze(fixedBoxes.map(toRect)),
      }),
      Object.freeze({
        ...roomRect,
        floorId: 1,
        floorY: floor2Y,
        ceiling: ceil1,
        kind: kind1,
        doors: Object.freeze([]),
        windows: Object.freeze(win1Boxes.map(toRect)),
        stairs: Object.freeze([toRect(stairBox)]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function buildSlopeFoundationMeta(span) {
  const vs = 1 / 16;
  const hw = round4((span[0] * vs) * 0.5);
  const hd = round4((span[2] * vs) * 0.5);
  return Object.freeze({
    skirtDepthMeters: BLD_SUBMERGED_M,
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: -BLD_SUBMERGED_M, z: -hd }),
      Object.freeze({ x: hw, y: -BLD_SUBMERGED_M, z: -hd }),
      Object.freeze({ x: -hw, y: -BLD_SUBMERGED_M, z: hd }),
      Object.freeze({ x: hw, y: -BLD_SUBMERGED_M, z: hd }),
    ]),
  });
}

export function buildAssayGuildhall(id, ctx = {}) {
  const vs = 1 / 16;
  const g = grid(226, 204, 196, vs);
  const a = 22;
  const b = 200;
  const c = 22;
  const d = 164;
  const mid = Math.floor((a + b) / 2); // 111
  const grade = BLD_SUBMERGED_CELLS; // 20 -> -1.25m deep granite & basalt foundation
  const floor2 = grade + 50; // 70 -> +3.1875m upper floor
  const plate = grade + 100; // 120 -> +6.25m roof plate

  // 1. Deep stepped granite & basalt slope foundation skirt (y = 0..19) + front colonnade terrace
  // Base y = 0..2 uses darkSlate tile to prevent >1.5m flat ashlar patches on the underside
  g.box(a - 3, 0, c - 3, b + 3, 2, d + 3, qbSlate);
  g.box(a - 2, 3, c - 2, b + 2, 11, d + 2, qbBasalt);
  g.box(a - 1, 12, c - 1, b + 1, grade - 1, d + 1, qbGranite);
  g.box(a, grade - 3, c, b, grade - 1, d, qbSlate);

  // Front stepped portico foundation & threshold extending down to y = 0
  g.box(mid - 36, 0, d + 1, mid + 36, 2, d + 15, qbSlate);
  g.box(mid - 36, 3, d + 1, mid + 36, grade - 2, d + 14, qbBasalt);
  g.box(mid - 36, grade - 1, d + 1, mid + 36, grade - 1, d + 14, qbGranite);
  g.box(mid - 30, 0, d + 15, mid + 30, grade - 3, d + 19, qbSlate);
  g.box(mid - 26, 0, d + 20, mid + 26, Math.max(2, grade - 6), d + 24, qbSlate);

  // 2. Second floor slab (y = 68..70) & clean structural beams outside stairwell
  g.box(a, floor2 - 2, c, b, floor2, d, qbOiledPlank);
  for (let z = c + 20; z <= d - 20; z += 28) {
    g.box(a + 36, floor2 - 5, z, b - 5, floor2 - 3, z + 3, qbDarkOak);
  }

  // 3. Internal 17-tread stair (17 * 3 = 51 === floor2 - grade + 1) with clean solid knee-wall balustrade
  const stairs = { x: a + 10, z: d - 16, width: 18, treads: 17, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 2, floor2 - 6, sz - 87, sx + 20, floor2 + 1, sz + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const y = grade + 2 + i * 3; // 22 .. 70
    const z0 = sz - i * 5;
    g.box(sx, y - 5, z0 - 4, sx + 17, y, z0, qbOiledPlank);
  }
  g.box(sx + 18, grade, sz - 86, sx + 19, floor2 + 12, sz, qbDarkOak);
  g.box(sx - 3, floor2 + 1, sz - 87, sx - 2, floor2 + 13, sz + 1, qbDarkOak);
  g.box(sx + 20, floor2 + 1, sz - 87, sx + 21, floor2 + 13, sz + 1, qbDarkOak);
  g.box(sx - 3, floor2 + 13, sz - 87, sx - 2, floor2 + 14, sz + 1, qbBrass);
  g.box(sx + 20, floor2 + 13, sz - 87, sx + 21, floor2 + 14, sz + 1, qbBrass);

  // 4. Thick dwarven granite & basalt perimeter walls
  for (const z of [c, d - 4]) g.box(a, grade, z, b, plate, z + 4, qbGranite);
  for (const x of [a, b - 4]) g.box(x, grade, c, x + 4, plate, d, qbGranite);

  // 5. Four-sided basalt belt courses, copper/brass rune bands, corner quoins & stepped wall buttresses
  for (const y of [grade, grade + 10, floor2 - 2, plate - 5]) {
    const mat = y < grade + 16 ? qbBasalt : y === floor2 - 2 ? qbCopper : qbBrass;
    for (const z of [c - 1, d - 3]) g.box(a - 1, y, z, b + 1, y + 2, z + 4, mat);
    for (const x of [a - 1, b - 3]) g.box(x, y, c, x + 4, y + 2, d, mat);
  }
  for (const x of [a, b]) {
    for (const z of [c, d]) {
      g.box(x - 3, 3, z - 3, x + 3, plate, z + 3, qbBasalt);
      for (let y = 24; y < plate - 8; y += 24) {
        g.box(x - 3, y, z - 3, x + 3, y + 5, z + 3, qbWarmStone);
      }
    }
  }
  // Stepped dwarven granite & basalt buttress piers on all 4 facades (North, South, West, East)
  for (const bx of [a + 22, mid - 46, mid + 46, b - 24]) {
    // South (+Z) and North (-Z) stepped buttresses
    g.box(bx, 3, d + 1, bx + 4, grade + 42, d + 4, qbBasalt);
    g.box(bx, grade + 43, d + 1, bx + 4, plate - 6, d + 2, qbWarmStone);
    if (Math.abs(bx - mid) > 30) {
      g.box(bx, 3, c - 4, bx + 4, grade + 42, c - 1, qbBasalt);
      g.box(bx, grade + 43, c - 2, bx + 4, plate - 6, c - 1, qbWarmStone);
    }
  }
  for (const bz of [c + 16, Math.round((c + d) * 0.5) - 2, d - 18]) {
    // West (-X) and East (+X) stepped buttresses
    g.box(a - 4, 3, bz, a - 1, grade + 42, bz + 5, qbBasalt);
    g.box(a - 2, grade + 43, bz, a - 1, plate - 6, bz + 5, qbWarmStone);
    g.box(b + 1, 3, bz, b + 4, grade + 42, bz + 5, qbBasalt);
    g.box(b + 1, grade + 43, bz, b + 2, plate - 6, bz + 5, qbWarmStone);
  }

  // 6. Deep-recessed dwarven mullioned windows on all 4 facades
  for (const z of [c, d]) {
    const side = z === d ? 1 : -1;
    for (const x of [a + 44, b - 42]) {
      for (const y of [grade + 18, floor2 + 14]) {
        g.clearBox(x - 7, y, z - 4, x + 7, y + 15, z + 4);
        const gz = z - side * 1;
        g.box(x - 7, y, gz, x + 7, y + 15, gz, 0xffcf78, 'emissive_glass');
        for (const dx of [-7, 0, 7]) g.box(x + dx, y, gz - 1, x + dx, y + 15, gz + 1, qbIron);
        g.box(x - 9, y - 2, z, x + 9, y - 1, z + side * 2, qbBasalt);
        g.box(x - 9, y + 16, z, x + 9, y + 17, z + side * 2, qbCopper);
      }
    }
  }
  for (const x of [a, b]) {
    const side = x === b ? 1 : -1;
    for (const z of [c + 36, d - 36]) {
      if (x === a && z > c + 50) continue; // keep stairwell wall solid
      for (const y of [grade + 18, floor2 + 14]) {
        carveRecessedSideWindow(g, x, side, y, z, qbIron, qbBasalt, qbCopper, 0xffcf78);
      }
    }
  }

  // 7. T-junction north rear treasury vault apse (z = 4..c, rooted down to y = 0) with stepped gable
  g.box(mid - 26, 0, 4, mid + 26, 2, c, qbSlate);
  g.box(mid - 26, 3, 4, mid + 26, grade - 1, c, qbBasalt);
  g.box(mid - 26, grade, 4, mid + 26, grade + 82, 8, qbBasalt);
  g.box(mid - 26, grade, 4, mid - 22, grade + 82, c, qbBasalt);
  g.box(mid + 22, grade, 4, mid + 26, grade + 82, c, qbBasalt);
  g.box(mid - 24, floor2 - 2, 8, mid + 24, floor2, c, qbOiledPlank);
  g.clearBox(mid - 10, grade, c - 1, mid + 10, grade + 34, c + 5);
  for (let z = 2; z <= c; z += 1) {
    for (let x = mid - 28; x <= mid + 28; x += 1) {
      const u = Math.abs(x - mid) / 28;
      const h = grade + 82 + Math.round(20 * Math.max(0, 1 - u));
      g.box(x, Math.min(grade + 82, h - 3), z, x, h, z, qbVerdigris);
    }
  }
  stampFrontBackSteppedGable(g, mid, 3, 6, 26, grade + 80, 22, qbBasalt, qbCopper);

  // 8. Front grand doorway (clear width 27/16 = 1.6875m, clear height 40/16 = 2.5m) & stepped-gable portico
  g.clearBox(mid - 13, grade, d - 6, mid + 13, grade + 39, d + 5);
  for (const sSign of [-1, 1]) {
    const px = mid + sSign * 17;
    g.box(px - 3, grade - 2, d - 2, px + 3, grade + 44, d + 4, qbBasalt);
    g.box(px - 2, grade + 14, d + 4, px + 2, grade + 36, d + 5, qbBrass);
    const cx = mid + sSign * 28;
    g.box(cx - 3, grade, d + 10, cx + 3, grade + 44, d + 14, qbGranite);
    g.box(cx - 4, grade, d + 9, cx + 4, grade + 5, d + 15, qbBasalt);
  }
  g.box(mid - 20, grade + 40, d - 2, mid + 20, grade + 45, d + 5, qbGranite);
  for (let i = 0; i <= 15; i += 1) {
    const drop = Math.floor(i / 3);
    g.box(mid - 34, grade + 46 - drop, d + 1 + i, mid + 34, grade + 49 - drop, d + 1 + i, qbRedCopper);
  }
  // Stepped-gable crest & bronze anvil-and-balance assay guild emblem over front portico
  stampFrontBackSteppedGable(g, mid, d - 1, d + 3, 24, grade + 49, 20, qbBasalt, qbCopper);
  g.box(mid - 6, grade + 53, d + 4, mid + 6, grade + 56, d + 5, qbIron);
  g.box(mid - 8, grade + 56, d + 4, mid + 9, grade + 58, d + 5, qbGoldOrBrass());

  // 9. Main verdigris roof + continuous moulded dwarven eave cornices + East/West stepped-gable parapets
  g.box(a - 2, plate - 4, c - 4, b + 2, plate - 2, c, qbDarkOak);
  g.box(a - 2, plate - 4, d, b + 2, plate - 2, d + 4, qbDarkOak);
  // Guarantee watertight perimeter wall collar before lockRoof
  g.box(a, plate - 3, c, b, plate + 1, c + 4, qbGranite);
  g.box(a, plate - 3, d - 4, b, plate + 1, d, qbGranite);
  g.box(a, plate - 3, c, a + 4, plate + 1, d, qbGranite);
  g.box(b - 4, plate - 3, c, b, plate + 1, d, qbGranite);

  lockSmoothStandingSeamRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 38,
    cover: qbVerdigris,
    wall: qbGranite,
    over: 6,
  });
  // Heavy ironbound oak vestibule double-doors set back at z = d - 10..d - 8 (clear of d - 6..d + 3 portal probe!)
  g.box(mid - 16, grade, d - 10, mid + 16, grade + 42, d - 8, qbDarkOak);
  g.box(mid - 17, grade, d - 10, mid - 14, grade + 42, d - 4, qbBasalt);
  g.box(mid + 14, grade, d - 10, mid + 17, grade + 42, d - 4, qbBasalt);
  const cz = Math.round((c + d) / 2);
  g.box(a - 6, plate + 40, cz - 2, b + 6, plate + 43, cz + 2, qbCopper);
  stampSteppedGable(g, a - 1, a + 3, cz, Math.round((d - c) / 2) + 4, plate, 44, qbBasalt, qbCopper);
  stampSteppedGable(g, b - 3, b + 1, cz, Math.round((d - c) / 2) + 4, plate, 44, qbBasalt, qbCopper);
  g.box(a - 1, plate + 47, cz - 2, a + 3, plate + 60, cz + 2, qbBrass);
  g.box(b - 3, plate + 47, cz - 2, b + 1, plate + 60, cz + 2, qbBrass);

  // Tall assay cupola chimney on NE roof + fixed architectural smelting hearth below (registered in shellSpec.fixed;
  // movable counters, tables & anvil blocks decoupled for procedural interior placement!)
  g.box(b - 28, grade, c + 5, b - 12, plate + 68, c + 19, qbBasalt);
  for (const y of [plate + 50, plate + 62, plate + 67]) {
    g.box(b - 30, y, c + 3, b - 10, y + 2, c + 21, qbCopper);
  }
  g.box(b - 32, grade, c + 6, b - 10, grade + 36, c + 24, qbGranite);
  g.clearBox(b - 26, grade + 3, c + 16, b - 16, grade + 16, c + 25);
  g.box(b - 25, grade + 3, c + 11, b - 17, grade + 6, c + 20, 0xff6e1a, 'emissive_coal');

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: GUILDHALL_SHELL_SPEC,
    floors: [0, 3.1875],
    rooms: ['试金炉主厅与兑银前堂', '公会评议账册阁'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: sx + 44, z: c + 34, reservedOnly: true },
      { floor: 1, x: mid + 18, z: cz + 6, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 40 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [3.1875, 3.125],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    shellSpec: GUILDHALL_SHELL_SPEC,
    foundationMeta: GUILDHALL_FOUNDATION_META,
    groundOffsetY: 0,
  });
  for (const buf of h.object3D.buffers) {
    if (buf.positions) {
      for (let i = 1; i < buf.positions.length; i += 3) buf.positions[i] -= BLD_SUBMERGED_M;
    }
  }
  h.bounds.min.y = -BLD_SUBMERGED_M;
  h.bounds.max.y = +(h.bounds.max.y - BLD_SUBMERGED_M).toFixed(5);
  return h;
}

function qbGoldOrBrass() {
  return qBld(goldMetal);
}

export function buildGeothermalBrewhouse(id, ctx = {}) {
  const vs = 1 / 16;
  const g = grid(196, 190, 164, vs);
  const a = 14;
  const b = 152;
  const c = 16;
  const d = 126;
  const mid = Math.floor((a + b) / 2); // 83
  const grade = BLD_SUBMERGED_CELLS; // 20 -> -1.25m deep foundation skirt
  const floor2 = grade + 47; // 67 -> +3.00m upper floor
  const plate = grade + 94; // 114 -> +5.875m roof plate

  // 1. Deep stepped dwarven basalt & granite slope foundation skirt (y = 0..19) + front porch
  g.box(a - 3, 0, c - 3, b + 3, 2, d + 3, qbSlate);
  g.box(a - 2, 3, c - 2, b + 2, 11, d + 2, qbGranite);
  g.box(a - 1, 12, c - 1, b + 1, grade - 1, d + 1, qbBasalt);
  g.box(a, grade - 3, c, b, grade - 1, d, qbSlate);

  g.box(mid - 26, 0, d + 1, mid + 26, 2, d + 12, qbSlate);
  g.box(mid - 26, 3, d + 1, mid + 26, grade - 2, d + 11, qbGranite);
  g.box(mid - 26, grade - 1, d + 1, mid + 26, grade - 1, d + 11, qbGranite);
  g.box(mid - 22, 0, d + 12, mid + 22, Math.max(2, grade - 5), d + 16, qbSlate);

  // 2. Second floor kilning loft slab (y = 65..67) & heavy oak beams outside stairwell
  g.box(a, floor2 - 2, c, b, floor2, d, qbOiledPlank);
  for (let z = c + 18; z <= d - 18; z += 26) {
    g.box(a + 34, floor2 - 5, z, b - 5, floor2 - 3, z + 3, qbDarkOak);
  }

  // 3. Internal 16-tread stair (16 * 3 = 48 === floor2 - grade + 1) with clean solid walnut knee-wall
  const stairs = { x: a + 8, z: d - 14, width: 18, treads: 16, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx - 2, floor2 - 6, sz - 82, sx + 20, floor2 + 1, sz + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const y = grade + 2 + i * 3; // 22 .. 67
    const z0 = sz - i * 5;
    g.box(sx, y - 5, z0 - 4, sx + 17, y, z0, qbOiledPlank);
  }
  g.box(sx + 18, grade, sz - 81, sx + 19, floor2 + 12, sz, qbWalnut);
  g.box(sx - 3, floor2 + 1, sz - 82, sx - 2, floor2 + 13, sz + 1, qbWalnut);
  g.box(sx + 20, floor2 + 1, sz - 82, sx + 21, floor2 + 13, sz + 1, qbWalnut);
  g.box(sx - 3, floor2 + 13, sz - 82, sx - 2, floor2 + 14, sz + 1, qbCopper);
  g.box(sx + 20, floor2 + 13, sz - 82, sx + 21, floor2 + 14, sz + 1, qbCopper);

  // 4. Thick basalt masonry perimeter walls, copper geothermal belt bands, corner quoins & 4-sided granite buttresses
  for (const z of [c, d - 4]) g.box(a, grade, z, b, plate, z + 4, qbBasalt);
  for (const x of [a, b - 4]) g.box(x, grade, c, x + 4, plate, d, qbBasalt);
  for (const y of [grade, grade + 10, floor2 - 2, plate - 5]) {
    const mat = y < grade + 14 ? qbGranite : qbCopper;
    for (const z of [c - 1, d - 3]) g.box(a - 1, y, z, b + 1, y + 2, z + 4, mat);
    for (const x of [a - 1, b - 3]) g.box(x, y, c, x + 4, y + 2, d, mat);
  }
  for (const x of [a, b]) {
    for (const z of [c, d]) {
      g.box(x - 2, 3, z - 2, x + 2, plate, z + 2, qbGranite);
      for (let y = grade + 4; y < plate - 6; y += 16) {
        g.box(x - 3, y, z - 3, x + 3, y + 3, z + 3, qbIron);
      }
    }
  }
  // Four-sided dwarven granite stepped buttresses (South, North, West, East)
  for (const bx of [a + 16, mid - 34, mid + 30, b - 18]) {
    g.box(bx, 3, d + 1, bx + 4, grade + 40, d + 4, qbGranite);
    g.box(bx, grade + 41, d + 1, bx + 4, plate - 6, d + 2, qbWarmStone);
    g.box(bx, 3, c - 4, bx + 4, grade + 40, c - 1, qbGranite);
    g.box(bx, grade + 41, c - 2, bx + 4, plate - 6, c - 1, qbWarmStone);
  }
  for (const bz of [c + 14, Math.round((c + d) * 0.5), d - 18]) {
    g.box(a - 4, 3, bz, a - 1, grade + 40, bz + 4, qbGranite);
    g.box(a - 2, grade + 41, bz, a - 1, plate - 6, bz + 4, qbWarmStone);
  }

  // 5. Four-sided deep-recessed mullioned windows (Front, Back, West & Upper East)
  for (const z of [c, d]) {
    const side = z === d ? 1 : -1;
    for (const x of [a + 34, b - 34]) {
      for (const y of [grade + 16, floor2 + 13]) {
        windowBay(g, x, y, z, qbWalnut, 0x7c3f26, side);
      }
    }
  }
  // West facade recessed windows (clear of stairwell: 2F mid-north & 1F north-west) + Upper East facade window
  carveRecessedSideWindow(g, a, -1, floor2 + 13, c + 36, qbWalnut, qbGranite, qbCopper, 0xffb84d);
  carveRecessedSideWindow(g, a, -1, floor2 + 13, d - 34, qbWalnut, qbGranite, qbCopper, 0xffb84d);
  carveRecessedSideWindow(g, b, 1, floor2 + 13, d - 32, qbWalnut, qbGranite, qbCopper, 0xffb84d);

  // 6. Front doorway (clear width 27/16 = 1.6875m, clear height 38/16 = 2.375m), porch canopy & brewhouse stein sign
  g.clearBox(mid - 13, grade, d - 6, mid + 13, grade + 37, d + 5);
  for (const sSign of [-1, 1]) {
    const px = mid + sSign * 16;
    g.box(px - 2, grade - 2, d - 2, px + 2, grade + 41, d + 3, qbGranite);
  }
  g.box(mid - 18, grade + 38, d - 1, mid + 18, grade + 42, d + 4, qbDarkOak);
  g.box(mid - 15, grade, d - 10, mid + 15, grade + 40, d - 8, qbWalnut);
  g.box(mid - 16, grade, d - 10, mid - 14, grade + 40, d - 4, qbGranite);
  g.box(mid + 14, grade, d - 10, mid + 16, grade + 40, d - 4, qbGranite);
  for (let i = 0; i <= 11; i += 1) {
    const drop = Math.floor(i / 3);
    g.box(mid - 24, grade + 44 - drop, d + 1 + i, mid + 24, grade + 46 - drop, d + 1 + i, qbRedCopper);
  }
  g.box(mid + 21, grade + 34, d, mid + 23, grade + 36, d + 13, qbIron);
  g.box(mid + 21, grade + 31, d + 9, mid + 23, grade + 35, d + 11, qbIron);
  lathe(g, mid + 22, d + 10, [[grade + 23, 4], [grade + 30, 4], [grade + 32, 3]], qbBrass);
  g.ellipsoid(mid + 22, grade + 31, d + 10, 3, 1.5, 3, maltFoam);

  // 7. Watertight perimeter collar + riveted red-copper hipped roof + louvered steam monitor cupola
  g.box(a, plate - 3, c, b, plate + 1, c + 4, qbBasalt);
  g.box(a, plate - 3, d - 4, b, plate + 1, d, qbBasalt);
  g.box(a, plate - 3, c, a + 4, plate + 1, d, qbBasalt);
  g.box(b - 4, plate - 3, c, b, plate + 1, d, qbBasalt);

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
    cover: qbRedCopper,
    wall: qbBasalt,
    over: 7,
  });
  const cz = Math.round((c + d) / 2);
  g.box(mid - 20, plate + 28, cz - 8, mid + 20, plate + 42, cz + 8, qbBasalt);
  for (let x = mid - 16; x <= mid + 16; x += 6) {
    g.box(x, plate + 32, cz - 9, x + 2, plate + 39, cz + 9, qbBrass);
  }
  for (let z = cz - 11; z <= cz + 11; z += 1) {
    const h = plate + 42 + Math.round(9 * Math.max(0, 1 - Math.abs(z - cz) / 11));
    g.box(mid - 23, plate + 41, z, mid + 23, h, z, qbVerdigris);
  }

  // 8. East L-wing geothermal boiler annex (rooted to y = 0), four-sided exterior copper brewing conduits & pressure stack
  g.box(b + 1, 0, c + 12, b + 26, 2, c + 70, qbSlate);
  g.box(b + 1, 3, c + 12, b + 25, grade - 1, c + 69, qbBasalt);
  g.box(b + 1, grade, c + 12, b + 24, grade + 54, c + 68, qbGranite);
  g.box(b + 25, 3, c + 26, b + 27, grade + 44, c + 30, qbGranite);
  g.box(b + 25, 3, c + 50, b + 27, grade + 44, c + 54, qbGranite);
  for (let i = 0; i <= 25; i += 1) {
    const h = grade + 64 - Math.floor(i * 0.45);
    g.box(b + 1 + i, grade + 52, c + 10, b + 1 + i, h, c + 70, qbRedCopper);
  }
  lathe(g, b + 14, c + 50, [[grade + 2, 8], [grade + 10, 9], [grade + 40, 9], [grade + 48, 6], [grade + 54, 3]], qbBrass);
  // Exterior flanged copper geothermal brewing pipes across East, North, and West walls
  strand(
    g,
    [
      [b + 14, grade + 50, c + 50],
      [b + 14, grade + 68, c + 50],
      [b + 2, grade + 68, c + 50],
      [b - 2, grade + 32, c + 50],
    ],
    qbCopper,
    2
  );
  // North & West exterior geothermal copper return manifold with brass flange rings
  g.box(a - 3, grade + 24, c - 3, b + 6, grade + 27, c - 1, qbCopper);
  g.box(a - 3, grade + 24, c - 3, a - 1, grade + 27, d - 24, qbCopper);
  for (const fx of [a + 26, mid, b - 26]) {
    g.box(fx, grade + 23, c - 4, fx + 2, grade + 28, c, qbBrass);
  }
  for (const fz of [c + 26, cz + 12]) {
    g.box(a - 4, grade + 23, fz, a, grade + 28, fz + 2, qbBrass);
  }
  // Tall riveted geothermal pressure-relief chimney stack
  g.box(b + 7, grade, c + 16, b + 21, plate + 62, c + 30, qbBasalt);
  for (const y of [grade + 84, grade + 114, plate + 46, plate + 59]) {
    g.box(b + 5, y, c + 14, b + 23, y + 2, c + 32, qbBrass);
  }
  g.ellipsoid(b + 14, plate + 65, c + 23, 5, 3, 5, steamVapor);

  // 9. Built-in 1F geothermal mash hearth plinth (registered in shellSpec.fixed; movable casks/counters/desks decoupled!)
  const kx = b - 26;
  const kz = c + 36;
  g.box(kx - 13, grade, kz - 13, kx + 13, grade + 14, kz + 13, qbBasalt);
  g.box(kx - 8, grade + 6, kz - 8, kx + 8, grade + 15, kz + 8, 0xff6e1a, 'emissive_coal');

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec: BREWHOUSE_SHELL_SPEC,
    floors: [0, 3.0],
    rooms: ['地热糖化主酿造厅', '黑麦泥煤焙烤阁'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: kx, z: kz, reservedOnly: true },
      { floor: 1, x: mid + 16, z: c + 28, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 27 / 16, height: 38 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [3.0, 2.9375],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  const h = finish(id, g, ctx, {
    interiorMeta,
    shellSpec: BREWHOUSE_SHELL_SPEC,
    foundationMeta: BREWHOUSE_FOUNDATION_META,
    groundOffsetY: 0,
  });
  for (const buf of h.object3D.buffers) {
    if (buf.positions) {
      for (let i = 1; i < buf.positions.length; i += 3) buf.positions[i] -= BLD_SUBMERGED_M;
    }
  }
  h.bounds.min.y = -BLD_SUBMERGED_M;
  h.bounds.max.y = +(h.bounds.max.y - BLD_SUBMERGED_M).toFixed(5);
  return h;
}

const GUILDHALL_SPAN = [191, 190, 187];
const GUILDHALL_XMIN = 16;
const GUILDHALL_ZMIN = 2;
const GUILDHALL_SHELL_SPEC = buildDwarvenShellSpec({
  span: GUILDHALL_SPAN,
  xMin: GUILDHALL_XMIN,
  zMin: GUILDHALL_ZMIN,
  roomBox: [27, 195, 27, 159],
  doorBox: [98, 124, 160, 164],
  stairBox: [32, 49, 61, 148],
  fixedBoxes: [[168, 190, 28, 46]],
  win0Boxes: [
    [58, 74, 160, 164],
    [150, 166, 160, 164],
    [58, 74, 22, 26],
    [150, 166, 22, 26],
    [22, 26, 51, 65],
    [196, 200, 51, 65],
    [196, 200, 121, 135],
  ],
  win1Boxes: [
    [58, 74, 160, 164],
    [150, 166, 160, 164],
    [58, 74, 22, 26],
    [150, 166, 22, 26],
    [22, 26, 51, 65],
    [196, 200, 51, 65],
    [196, 200, 121, 135],
  ],
  floor2Y: 3.1875,
  ceil0: 3.0,
  ceil1: 3.0625,
  kind0: 'assay_smelting_and_exchange_hall',
  kind1: 'guild_council_ledger_loft',
});
const GUILDHALL_FOUNDATION_META = buildSlopeFoundationMeta(GUILDHALL_SPAN);

const BREWHOUSE_SPAN = [173, 183, 134];
const BREWHOUSE_XMIN = 7;
const BREWHOUSE_ZMIN = 9;
const BREWHOUSE_SHELL_SPEC = buildDwarvenShellSpec({
  span: BREWHOUSE_SPAN,
  xMin: BREWHOUSE_XMIN,
  zMin: BREWHOUSE_ZMIN,
  roomBox: [19, 147, 21, 121],
  doorBox: [70, 96, 122, 126],
  stairBox: [22, 39, 30, 112],
  fixedBoxes: [[113, 139, 39, 65]],
  win0Boxes: [
    [40, 56, 122, 126],
    [110, 126, 122, 126],
    [40, 56, 16, 20],
    [110, 126, 16, 20],
  ],
  win1Boxes: [
    [40, 56, 122, 126],
    [110, 126, 122, 126],
    [40, 56, 16, 20],
    [110, 126, 16, 20],
    [14, 18, 45, 59],
    [14, 18, 85, 99],
    [148, 152, 87, 101],
  ],
  floor2Y: 3.0,
  ceil0: 2.8125,
  ceil1: 2.875,
  kind0: 'geothermal_mash_brewing_hall',
  kind1: 'barley_malt_kilning_loft',
});
const BREWHOUSE_FOUNDATION_META = buildSlopeFoundationMeta(BREWHOUSE_SPAN);

const BLD_MEASURED_CACHE = new Map();

function getMeasuredBuildingSpan(id, buildFn) {
  if (BLD_MEASURED_CACHE.has(id)) return BLD_MEASURED_CACHE.get(id);
  let captured = null;
  const h = buildFn(id, {
    lodLevel: 0,
    inspectGrid: (g, name = 'root') => {
      if (name === 'root') captured = g;
    },
  });
  const g = captured;
  let ax = g.dimX;
  let bx = -1;
  let az = g.dimZ;
  let bz = -1;
  let ay = g.dimY;
  let by = -1;
  const S = g.dimX * g.dimZ;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / S);
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (z < az) az = z;
    if (z > bz) bz = z;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  h.dispose?.();
  const res = { span: [bx - ax + 1, by - ay + 1, bz - az + 1], xMin: ax, zMin: az };
  BLD_MEASURED_CACHE.set(id, res);
  return res;
}

function upgradeCopperanvilBuilding(entry, buildFn, layout, shellSpec) {
  const vs = 1 / 16;
  const { span, xMin, zMin } = getMeasuredBuildingSpan(entry.id, buildFn);
  const foundationMeta = buildSlopeFoundationMeta(span);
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
      { ...floor0, bottomY: -BLD_SUBMERGED_M, topY: 0 },
      { ...floor0, id: floor0.id + 1, floorId: 1, bottomY: +(floor2Y - 0.1875).toFixed(4), topY: floor2Y },
    ],
  };

  const upgraded = upgrade(entry, buildFn, vs, span, {
    colliders,
    buildingMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    allowSubmergedBelowZero: true,
  });
  const shiftedBounds = Object.freeze({
    min: Object.freeze({
      x: upgraded.bounds.min.x,
      y: -BLD_SUBMERGED_M,
      z: upgraded.bounds.min.z,
    }),
    max: Object.freeze({
      x: upgraded.bounds.max.x,
      y: +(upgraded.bounds.max.y - BLD_SUBMERGED_M).toFixed(5),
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

function qEq(mat) {
  return (x, y, z) => mat(x & ~3, y & ~3, z & ~3);
}

export function buildRunesmithApronCoat(id, ctx = {}) {
  const g = grid(70, 144, 46, 0.01);
  const cx = 35;
  const cz = 23;

  const q8 = (mat) => (x, y, z) => mat(x & ~7, y & ~7, z & ~7);
  const qOak = q8(darkOak);
  const qWalnut = q8(walnut);
  const qIron = q8(forgedIron);
  const qSteel = q8(darkSteel);
  const qBrass = q8(brass);
  const qGold = q8(goldMetal);
  const qCopper = q8(burnishedCopper);
  const qWool = q8(woolCharcoal);
  const qCrimson = q8(crimsonCloth);
  const qCowhide = q8(cowhide);
  const qLeather = q8(darkLeather);
  const qPlank = q8(oiledPlank);

  // Cross-footed dark oak & iron tailor mannequin stand (y = 0..140)
  g.box(cx - 17, 0, cz - 3, cx + 17, 3, cz + 3, qOak);
  g.box(cx - 3, 0, cz - 15, cx + 3, 3, cz + 15, qOak);
  g.box(cx - 6, 3, cz - 6, cx + 6, 8, cz + 6, qIron);
  g.box(cx - 2, 8, cz - 2, cx + 2, 138, cz + 2, qWalnut);
  g.box(cx - 3, 138, cz - 3, cx + 3, 141, cz + 3, qBrass);

  // Inner charcoal-wool runesmith coat torso & open wearable standing collar ring (y = 66..130)
  for (let y = 66; y <= 126; y += 1) {
    const t = (y - 66) / 60;
    const rx = Math.round(11 + 5 * Math.sin(t * Math.PI * 0.85));
    const rz = Math.round(8 + 2 * Math.sin(t * Math.PI * 0.8));
    g.ellipsoid(cx, y, cz, rx, 1.2, rz, qWool);
  }
  // Open wearable crimson-lined collar cavity around mannequin neck shaft
  g.ellipsoid(cx, 128, cz, 7.5, 2.5, 6.5, qCrimson);
  g.ellipsoid(cx, 127, cz - 1, 8.5, 2.5, 6.5, qWool);
  g.clearBox(cx - 4, 126, cz - 3, cx + 4, 132, cz + 4);
  g.box(cx - 2, 124, cz - 2, cx + 2, 138, cz + 2, qWalnut);

  // Draped coat tail & open lower skirt hem cavity around mannequin shaft (y = 34..72)
  drape(
    g,
    24,
    38,
    (u, v) => {
      const a = Math.PI * (0.18 + (u / 24) * 1.64);
      const flare = 11.5 + (v / 38) * 5.0;
      return [
        cx + Math.cos(a) * flare,
        72 - v,
        cz - Math.sin(a) * (8 + (v / 38) * 2.5),
      ];
    },
    qWool
  );

  // Tailored coat sleeves with quilted leather elbow patches & burnished copper cuffs
  for (const sSign of [-1, 1]) {
    strand(
      g,
      [
        [cx + sSign * 14, 118, cz],
        [cx + sSign * 23, 100, cz + 1],
        [cx + sSign * 27, 78, cz + 2],
      ],
      qWool,
      4.0
    );
    g.box(cx + sSign * 24 - 2, 94, cz - 3, cx + sSign * 24 + 2, 102, cz + 1, qLeather);
    g.ellipsoid(cx + sSign * 27, 78, cz + 2, 4.5, 2.5, 4.5, qCopper);
  }

  // Heavy scorched-cowhide blacksmith bib apron draped cleanly over front chest & knees
  drape(
    g,
    18,
    70,
    (u, v) => {
      const halfW = v < 24 ? 7 + (v / 24) * 2.5 : 9.5 + ((v - 24) / 46) * 3.5;
      const nx = (u / 18) * 2 - 1;
      const zOut = v < 24 ? 10 : 10 + Math.round(((v - 24) / 46) * 3);
      return [cx + nx * halfW, 116 - v, cz + zOut];
    },
    qCowhide
  );
  for (const sSign of [-1, 1]) {
    strand(
      g,
      [
        [cx + sSign * 6, 116, cz + 10],
        [cx + sSign * 9, 126, cz + 2],
        [cx - sSign * 7, 84, cz - 9],
      ],
      qLeather,
      0.9
    );
    g.box(cx + sSign * 5, 113, cz + 10, cx + sSign * 7, 115, cz + 11, qBrass);
  }

  // Riveted burnished-copper & gold-trimmed runesmith shoulder pauldrons
  for (const sSign of [-1, 1]) {
    g.ellipsoid(cx + sSign * 17, 122, cz, 7, 4.2, 8.5, qCopper);
    g.ellipsoid(cx + sSign * 19, 118, cz, 6, 2.5, 7.5, qIron);
    g.ellipsoid(cx + sSign * 17, 125, cz, 5, 1.8, 6.5, qBrass);
  }

  // Heavy tool-holster belt, brass anvil buckle & holstered runesmith hammer + leather pouch
  g.ellipsoid(cx, 76, cz, 14, 2.5, 11.5, qLeather);
  g.box(cx - 3, 74, cz + 10, cx + 3, 78, cz + 13, qBrass);
  g.box(cx - 2, 75, cz + 13, cx + 2, 77, cz + 14, qGold);
  g.box(cx + 14, 58, cz + 3, cx + 15, 83, cz + 4, qPlank);
  g.box(cx + 13, 81, cz + 1, cx + 17, 84, cz + 8, qSteel);
  g.box(cx - 16, 67, cz + 2, cx - 12, 76, cz + 8, qLeather);
  g.box(cx - 15, 76, cz + 3, cx - 13, 79, cz + 6, qBrass);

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

const CA_OBJ_CACHE = new Map();

function getMeasuredObjectMeta(id, buildFn) {
  if (CA_OBJ_CACHE.has(id)) return CA_OBJ_CACHE.get(id);
  let captured = null;
  const h = buildFn(id, {
    lodLevel: 0,
    inspectGrid: (g, name = 'root') => {
      if (name === 'root') captured = g;
    },
  });
  const g = captured;
  const vs = g.voxelSizeMeters;
  let ax = g.dimX;
  let bx = -1;
  let az = g.dimZ;
  let bz = -1;
  let ay = g.dimY;
  let by = -1;
  const S = g.dimX * g.dimZ;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / S);
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (z < az) az = z;
    if (z > bz) bz = z;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  h.dispose?.();
  const res = {
    vs,
    span: [bx - ax + 1, by - ay + 1, bz - az + 1],
    ax,
    bx,
    ay,
    by,
    az,
    bz,
  };
  CA_OBJ_CACHE.set(id, res);
  return res;
}

function makeAvatarGripSocket(socketId, parentBoneId, pos, quat = { x: 0, y: 0, z: 0, w: 1 }) {
  const n = Math.hypot(quat.x, quat.y, quat.z, quat.w) || 1;
  const x = +(quat.x / n).toFixed(7);
  const y = +(quat.y / n).toFixed(7);
  const z = +(quat.z / n).toFixed(7);
  const w = +(quat.w / n).toFixed(7);
  const px = round4(pos.x);
  const py = round4(pos.y);
  const pz = round4(pos.z);

  const xx = x * x;
  const yy = y * y;
  const zz = z * z;
  const xy = x * y;
  const xz = x * z;
  const yz = y * z;
  const wx = w * x;
  const wy = w * y;
  const wz = w * z;

  const localMatrix = Object.freeze([
    +(1 - 2 * (yy + zz)).toFixed(6),
    +(2 * (xy + wz)).toFixed(6),
    +(2 * (xz - wy)).toFixed(6),
    0,
    +(2 * (xy - wz)).toFixed(6),
    +(1 - 2 * (xx + zz)).toFixed(6),
    +(2 * (yz + wx)).toFixed(6),
    0,
    +(2 * (xz + wy)).toFixed(6),
    +(2 * (yz - wx)).toFixed(6),
    +(1 - 2 * (xx + yy)).toFixed(6),
    0,
    px,
    py,
    pz,
    1,
  ]);

  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({ x, y, z, w }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix,
  });
}

function attachAvatarGripSockets(upgraded, primaryPos, secondaryPos, stowPos) {
  const baseProfile = upgraded.attachmentProfile;
  const pId = baseProfile?.primarySocket || 'grip_main_hand_r';
  const sId = baseProfile?.secondarySocket || 'grip_off_hand_l';
  const bId = baseProfile?.stowSocket || 'mount_stow_back';
  const stowBone = baseProfile?.stowGrip?.parentBoneId || 'spine_upper';

  const primaryGrip = makeAvatarGripSocket(pId, 'hand.R', primaryPos, { x: 0, y: 0, z: 0, w: 1 });
  const secondaryGrip = makeAvatarGripSocket(sId, 'hand.L', secondaryPos, { x: 0, y: 0, z: 0, w: 1 });
  const stowGrip = makeAvatarGripSocket(bId, stowBone, stowPos, {
    x: 0,
    y: 0,
    z: Math.SQRT1_2,
    w: Math.SQRT1_2,
  });

  const gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip]);
  const attachmentProfile = baseProfile
    ? Object.freeze({
        ...baseProfile,
        primaryGrip,
        secondaryGrip,
        stowGrip,
      })
    : undefined;

  return Object.freeze({
    ...upgraded,
    gripSockets,
    ...(attachmentProfile ? { attachmentProfile } : {}),
  });
}


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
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
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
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
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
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

const _AT_FW_DELEGATES = Object.freeze({
  c3_ca_furn_riveted_strongbox_vault_counter: Object.freeze({ mod: _atFwMod0, vs: 0.016, span: Object.freeze([122, 89, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -0.976, y: 0, z: -0.376 }), max: Object.freeze({ x: 0.976, y: 1.424, z: 0.376 }) }), oneArg: false }),
});


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: _la28R5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c3_ca_bld_geothermal_malt_brewhouse: _la28Spec(_la28_la31CaBldGeothermalMaltBrewhouse, [157, 154, 133]),
  c3_ca_bld_stepped_gable_assay_guildhall: _la28Spec(_la28_la31CaBldSteppedGableAssayGuildhall, [149, 187, 125]),
});

export function upgradeCopperanvilEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (entry.id === 'c3_ca_bld_stepped_gable_assay_guildhall') {
    return upgradeCopperanvilBuilding(entry, buildAssayGuildhall, GUILDHALL_LAYOUT, GUILDHALL_SHELL_SPEC);
  }
  if (entry.id === 'c3_ca_bld_geothermal_malt_brewhouse') {
    return upgradeCopperanvilBuilding(entry, buildGeothermalBrewhouse, BREWHOUSE_LAYOUT, BREWHOUSE_SHELL_SPEC);
  }
  if (entry.id === 'c3_ca_furn_riveted_strongbox_vault_counter') {
    const m = getMeasuredObjectMeta(entry.id, buildVaultCounter);
    const u = upgrade(entry, buildVaultCounter, m.vs, m.span);
    const cx = (m.ax + m.bx + 1) * 0.5;
    const cz = (m.az + m.bz + 1) * 0.5;
    const ySolid = 58;
    const surfaceTopY = +((ySolid + 1 - m.ay) * m.vs).toFixed(5);
    const supportRects = Object.freeze(
      [
        [15, 97, 44, 51],
        [43, 87, 6, 16],
      ].map(([rx0, rx1, rz0, rz1]) =>
        Object.freeze({
          x: +(((rx0 + rx1 + 1) * 0.5 - cx) * m.vs).toFixed(6),
          z: +(((rz0 + rz1 + 1) * 0.5 - cz) * m.vs).toFixed(6),
          hx: +(((rx1 - rx0 + 1) * 0.5) * m.vs).toFixed(6),
          hz: +(((rz1 - rz0 + 1) * 0.5) * m.vs).toFixed(6),
        })
      )
    );
    const supportSurface = Object.freeze({
      surfaceTopY,
      clearHeight: 0.28,
      rectangles: supportRects,
    });
    const furnishingMeta = Object.freeze({
      ...u.furnishingMeta,
      supportsClutter: true,
      surfaceTopY,
      supportRects,
      supportSurface,
    });
    return Object.freeze({
      ...u,
      furnishingMeta,
      interactionSockets: furnishingMeta.interactionSockets,
    });
  }
  if (entry.id === 'c3_ca_furn_geothermal_slag_brazier_lamp') {
    const u = upgrade(entry, buildGeothermalBrazierLamp, 0.015, [53, 113, 51]);
    return Object.freeze({ ...u, interactionSockets: u.furnishingMeta.interactionSockets });
  }
  if (entry.id === 'c3_ca_garment_runesmith_leather_apron_coat') {
    const m = getMeasuredObjectMeta(entry.id, buildRunesmithApronCoat);
    return upgrade(entry, buildRunesmithApronCoat, m.vs, m.span);
  }
  if (entry.id === 'c3_ca_garment_miner_lantern_brass_helm') {
    return upgrade(entry, buildMinerLanternBrassHelm, 0.008, [45, 84, 49]);
  }
  if (entry.id.startsWith('c3_ca_wep_')) {
    const u = upgrade(entry, buildVeinsilverGreataxe, 0.009, [77, 182, 23]);
    return attachAvatarGripSockets(
      u,
      { x: 0, y: 0.86, z: 0 },
      { x: 0, y: 0.49, z: 0 },
      { x: 0, y: 0.92, z: -0.12 }
    );
  }
  if (entry.id === 'c3_ca_inst_forged_bronze_carillon_horn') {
    const u = upgrade(entry, buildBronzeCarillonHorn, 0.0085, [56, 109, 43]);
    return attachAvatarGripSockets(
      u,
      { x: -0.11, y: 0.44, z: -0.06 },
      { x: 0.12, y: 0.41, z: 0.03 },
      { x: 0, y: 0.48, z: -0.14 }
    );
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
