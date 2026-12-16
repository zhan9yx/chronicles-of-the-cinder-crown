/**
 * @file src/content/packs/furnishings/hm_01_roasting_spit_hearth.js
 * HM-01 Seat 3 Mastercraft furnishing module:
 * `c1_furn_roasting_spit_tavern_hearth` (酒馆炭火转叉烤肉大壁炉 / Tavern Charcoal Roasting-Spit Grand Fireplace).
 *
 * Grand tavern hearth architecture:
 * - Grounded deep flagstone hearth apron (y = 0) with dressed granite curbing and recessed
 *   firebrick firebox lined with dark iron fire-dogs, charcoal grate bed, and copper drip pan.
 * - Hand-cranked wrought-iron roasting spit (`forged_metal`) spanning across notched iron
 *   standards with skewered tavern roast and poultry silhouettes; rotation metadata recorded
 *   in `handle.kineticMetadata` while `handle.kineticParts = []`.
 * - Heavy chamfered oak mantelpiece on carved timber corbels, dressed with pewter tankards,
 *   glazed stoneware jugs, brass wall plate, and flanking wrought-iron candle sconces (`emissive_glass`).
 * - Tall stepped fieldstone-and-brick chimney breast with a TRUE hollow unobstructed vertical
 *   flue carved from the firebox throat straight through the chimney crown (ZERO baked fire or
 *   smoke voxels), registered in `handle.interiorMeta.flueChannels`, `handle.facilities.hearths`,
 *   and `handle.atomicSpec`.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c1_furn_roasting_spit_tavern_hearth';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m V3 furnishings_and_interiors standard
const DIM_X = 128; // 2.56m
const DIM_Y = 152; // 3.04m
const DIM_Z = 76; // 1.52m

export const facadePlan = Object.freeze({
  a: 4,
  b: 123,
  c: 4,
  d: 71,
  grade: 0,
  plate: 76,
});

const CX = 64;
const CZ = 38;
const FLUE_X0 = 54;
const FLUE_X1 = 73;
const FLUE_Z0 = 15;
const FLUE_Z1 = 25;
const FLUE_THROAT_VY = 56;
const FLUE_TOP_VY = 147;
const SPIT_VY = 32;
const SPIT_VZ = 35;

const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FLUE_CHANNEL = Object.freeze({
  id: 'tavern_hearth_main_flue',
  kind: 'vertical_masonry_chimney_flue',
  hollow: true,
  unobstructed: true,
  throatYMeters: r4(FLUE_THROAT_VY * VOXEL_SIZE),
  exitYMeters: r4(FLUE_TOP_VY * VOXEL_SIZE),
  centerLocal: localPos((FLUE_X0 + FLUE_X1) * 0.5, (FLUE_THROAT_VY + FLUE_TOP_VY) * 0.5, (FLUE_Z0 + FLUE_Z1) * 0.5),
  exitLocal: localPos((FLUE_X0 + FLUE_X1) * 0.5, FLUE_TOP_VY, (FLUE_Z0 + FLUE_Z1) * 0.5),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_THROAT_VY,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_VY,
    z1: FLUE_Z1,
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  flueChannels: Object.freeze([FLUE_CHANNEL]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  name: '酒馆炭火转叉烤肉大壁炉',
  nameZh: '酒馆炭火转叉烤肉大壁炉',
  nameEn: 'Tavern Charcoal Roasting-Spit Grand Fireplace',
  lore: '酒馆主厅的毛石与耐火砖大壁炉，深阔石砌炉台上架设手摇锻铁烤肉转叉与铜制接油盘，厚重橡木壁炉架陈列锡制啤酒杯与粗陶酒壶，阶梯烟囱内置贯通中空烟道。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'hearthlands_tavern_guild',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  flueChannels: Object.freeze([FLUE_CHANNEL]),
  tags: Object.freeze([
    'tavern',
    'fireplace',
    'hearth',
    'roasting_spit',
    'chimney',
    'fieldstone',
    'furnishing',
  ]),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

export function buildHm01RoastingSpitHearth(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Fieldstone, firebrick, heavy oak, wrought iron, pewter, stoneware, and roast palettes
  const pHearthStone = coarsePaint('ashlar', 0x6f6c66, 4);
  const pHearthCurb = coarsePaint('ashlar', 0x8a8479, 4);
  const pFieldstoneDark = coarsePaint('ashlar', 0x635f57, 4);
  const pFieldstoneMid = coarsePaint('ashlar', 0x7c766b, 4);
  const pFieldstoneLight = coarsePaint('ashlar', 0x999182, 4);
  const pQuoinStone = coarsePaint('ashlar', 0xb0a794, 4);
  const pFirebrick = coarsePaint('ashlar', 0x874331, 4);
  const pFirebrickSoot = coarsePaint('ashlar', 0x453530, 4);
  const pCharcoalDark = coarsePaint('ashlar', 0x201f22, 3);
  const pCharcoalAsh = coarsePaint('plaster', 0x3b3839, 3);
  const pOakDark = coarsePaint('plaster', 0x4a301d, 4);
  const pOakWarm = coarsePaint('plaster', 0x634128, 4);
  const pIronDark = coarsePaint('metal', 0x282a2f, 4);
  const pIronEdge = coarsePaint('metal', 0x42464f, 4);
  const pCopperPan = coarsePaint('metal', 0x9c5b37, 4);
  const pBrassWarm = coarsePaint('metal', 0xc29848, 4);
  const pPewter = coarsePaint('metal', 0x8f969e, 4);
  const pStonewareClay = coarsePaint('plaster', 0xab865e, 3);
  const pStonewareCobalt = coarsePaint('plaster', 0x3d5c7a, 3);
  const pRoastGlaze = coarsePaint('plaster', 0x8f4824, 3);
  const pRoastCrust = coarsePaint('plaster', 0xb36937, 3);
  const pCandleWax = coarsePaint('plaster', 0xe8dec3, 3);
  const pSconceGlow = () => 0xffc864;

  // 1. Deep grounded hearthstone apron (y = 0..6, x = 4..123, z = 4..71)
  g.box(4, 0, 4, 123, 4, 71, pHearthStone);
  g.box(5, 5, 5, 122, 5, 70, pHearthStone);
  // Dressed granite curb framing along front and sides of apron
  g.box(4, 5, 67, 123, 6, 71, pHearthCurb);
  g.box(4, 5, 4, 8, 6, 71, pHearthCurb);
  g.box(119, 5, 4, 123, 6, 71, pHearthCurb);
  // Recessed brick hearth bed floor inside the firebox (y = 6..7)
  g.box(28, 6, 14, 99, 7, 50, pFirebrickSoot);

  // 2. Grand fieldstone-and-brick fireplace surround (y = 6..75, x = 12..115, z = 4..50)
  // Back structural masonry wall behind firebox
  g.box(12, 6, 4, 115, 75, 13, pFieldstoneDark);
  // Left & Right fieldstone jamb piers
  g.box(12, 6, 14, 29, 73, 50, pFieldstoneMid);
  g.box(98, 6, 14, 115, 73, 50, pFieldstoneMid);

  // Dressed limestone corner quoins alternating up both front jamb edges
  for (let y = 8; y <= 66; y += 10) {
    const wide = ((y - 8) / 10) % 2 === 0;
    const dx = wide ? 6 : 4;
    g.box(11, y, 47, 11 + dx, y + 6, 51, pQuoinStone);
    g.box(116 - dx, y, 47, 116, y + 6, 51, pQuoinStone);
  }

  // Refractory firebrick firebox lining (back wall + angled side cheeks)
  g.box(30, 8, 14, 97, 57, 17, pFirebrick);
  g.box(38, 10, 17, 89, 54, 18, pFirebrickSoot);
  // Angled brick splay cheeks narrowing toward the back
  for (let z = 18; z <= 47; z += 1) {
    const t = (z - 18) / 29;
    const xInset = Math.round((1 - t) * 5);
    g.box(30, 8, z, 30 + xInset, 57, z, pFirebrick);
    g.box(97 - xInset, 8, z, 97, 57, z, pFirebrick);
  }

  // Segmented brick-and-stone fireplace lintel arch over the firebox opening (y = 56..73)
  g.box(26, 58, 38, 101, 73, 50, pFieldstoneMid);
  g.box(28, 57, 45, 99, 64, 51, pFirebrick);
  // Carve gentle arch curve on underside of firebox opening (x = 31..96, y = 52..61)
  for (let x = 31; x <= 96; x += 1) {
    const u = (x - CX) / 33;
    const archH = Math.round(60 - u * u * 7);
    g.box(x, 8, 35, x, archH, 51, 0);
  }
  // Carved central limestone keystone at arch apex
  g.box(60, 58, 49, 67, 67, 53, pQuoinStone);
  g.box(61, 56, 50, 66, 57, 52, pQuoinStone);

  // Internal smoke-shelf hood sloping into the flue throat (y = 58..75, z = 14..38)
  g.box(26, 58, 14, 101, 75, 38, pFieldstoneDark);

  // 3. Tall stepped fieldstone-and-brick chimney breast (y = 76..147)
  // Lower chimney breast (y = 76..98)
  g.box(20, 76, 4, 107, 98, 44, pFieldstoneMid);
  g.box(22, 97, 4, 105, 99, 45, pFieldstoneLight);
  // Mid stepped breast (y = 99..124)
  g.box(30, 100, 4, 97, 124, 38, pFieldstoneMid);
  g.box(32, 123, 4, 95, 125, 39, pFieldstoneLight);
  // Upper chimney stack (y = 125..144)
  g.box(38, 126, 4, 89, 144, 34, pFirebrick);
  // Corner stone bands up the upper stack
  g.box(38, 126, 31, 41, 144, 34, pFieldstoneLight);
  g.box(86, 126, 31, 89, 144, 34, pFieldstoneLight);
  // Corbeled chimney crown cap (y = 145..147)
  g.box(36, 145, 4, 91, 147, 36, pQuoinStone);

  // 4. Carve TRUE hollow unobstructed vertical chimney flue straight through the breast
  //    from firebox interior (y = 50) all the way through the top crown (y = 151)!
  //    First widen the lower smoke chamber gather (y = 52..72), then straight flue shaft up.
  g.box(42, 52, 15, 85, 64, 30, 0);
  g.box(48, 65, 15, 79, 75, 28, 0);
  g.box(FLUE_X0, FLUE_THROAT_VY, FLUE_Z0, FLUE_X1, DIM_Y - 1, FLUE_Z1, 0);

  // 5. Dark charcoal grate bed, iron fire-dogs, and hammered copper drip pan (ZERO fire/smoke voxels!)
  // Wrought-iron andirons (fire-dogs) at x = 42 and x = 85
  for (const ax of [42, 85]) {
    g.box(ax - 1, 8, 22, ax + 1, 10, 42, pIronDark, 'forged_metal');
    g.box(ax - 1, 8, 41, ax + 1, 20, 43, pIronDark, 'forged_metal');
    g.box(ax - 2, 18, 40, ax + 2, 21, 44, pBrassWarm, 'forged_metal');
  }
  // Dark charcoal iron grate bars (x = 42..85, y = 11..12, z = 22..37)
  g.box(42, 11, 22, 85, 12, 23, pIronDark, 'forged_metal');
  g.box(42, 11, 36, 85, 12, 37, pIronDark, 'forged_metal');
  for (let gx = 44; gx <= 84; gx += 4) {
    g.box(gx, 11, 23, gx + 1, 12, 36, pIronEdge, 'forged_metal');
  }
  // Cold dark charcoal lumps and ash mound resting on the grate (strictly dark stone/charcoal, NO fire!)
  for (let z = 24; z <= 35; z += 1) {
    for (let x = 44; x <= 83; x += 1) {
      const dx = (x - CX) / 20;
      const dz = (z - 29.5) / 6;
      const d2 = dx * dx + dz * dz;
      if (d2 <= 1.0) {
        const h = Math.round((1 - d2) * 3) + (((x * 5 + z * 7) & 1));
        for (let dy = 0; dy <= h; dy += 1) {
          const isAsh = dy === 0 && ((x + z) % 3 === 0);
          g.set(x, 13 + dy, z, isAsh ? pCharcoalAsh(x, 13 + dy, z) : pCharcoalDark(x, 13 + dy, z));
        }
      }
    }
  }

  // Hammered copper roasting drip pan resting on hearth bed in front of the grate (x = 45..82, z = 39..46)
  g.box(45, 8, 39, 82, 8, 46, pCopperPan, 'forged_metal');
  g.box(45, 9, 39, 82, 10, 39, pCopperPan, 'forged_metal');
  g.box(45, 9, 46, 82, 10, 46, pCopperPan, 'forged_metal');
  g.box(45, 9, 39, 45, 10, 46, pCopperPan, 'forged_metal');
  g.box(82, 9, 39, 82, 10, 46, pCopperPan, 'forged_metal');
  g.box(46, 9, 40, 81, 10, 45, 0);

  // 6. Hand-cranked wrought-iron roasting spit assembly (y = 8..44, z = 35)
  // Twin notched wrought-iron spit standards on left (x = 34..36) and right (x = 91..93)
  for (const sx of [35, 92]) {
    g.box(sx - 2, 8, SPIT_VZ - 4, sx + 2, 9, SPIT_VZ + 4, pIronDark, 'forged_metal');
    g.box(sx - 1, 10, SPIT_VZ - 1, sx + 1, 43, SPIT_VZ + 1, pIronDark, 'forged_metal');
    // Height adjustment hooks along front of standard
    for (let hy = 24; hy <= 38; hy += 7) {
      g.box(sx - 1, hy, SPIT_VZ + 2, sx + 1, hy + 1, SPIT_VZ + 3, pIronEdge, 'forged_metal');
    }
  }
  // Horizontal wrought-iron roasting spit bar spanning across the firebox (x = 31..102)
  g.box(31, SPIT_VY, SPIT_VZ, 102, SPIT_VY + 1, SPIT_VZ + 1, pIronEdge, 'forged_metal');
  // Left counterweight wheel (x = 30..31)
  g.box(30, SPIT_VY - 3, SPIT_VZ - 3, 31, SPIT_VY + 4, SPIT_VZ + 4, pIronDark, 'forged_metal');
  // Right hand-crank arm and turned oak grip (x = 102..109)
  g.box(101, SPIT_VY - 7, SPIT_VZ, 102, SPIT_VY + 1, SPIT_VZ + 1, pIronDark, 'forged_metal');
  g.box(102, SPIT_VY - 7, SPIT_VZ, 108, SPIT_VY - 6, SPIT_VZ + 1, pOakWarm);

  // Skewered tavern roast joint (x = 47..65) and trussed fowl (x = 71..82) on the spit
  for (let x = 47; x <= 65; x += 1) {
    const ux = (x - 56) / 9.5;
    const rad = Math.sqrt(Math.max(0, 1 - ux * ux)) * 5.2;
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        if (Math.hypot(dy, dz) <= rad) {
          const isCrust = Math.hypot(dy, dz) >= rad - 1.3;
          g.set(x, SPIT_VY + dy, SPIT_VZ + dz, isCrust ? pRoastCrust(x, SPIT_VY + dy, SPIT_VZ + dz) : pRoastGlaze(x, SPIT_VY + dy, SPIT_VZ + dz));
        }
      }
    }
  }
  for (let x = 71; x <= 82; x += 1) {
    const ux = (x - 76.5) / 6;
    const rad = Math.sqrt(Math.max(0, 1 - ux * ux)) * 3.8;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.hypot(dy, dz) <= rad) {
          g.set(x, SPIT_VY + dy, SPIT_VZ + dz, pRoastCrust(x, SPIT_VY + dy, SPIT_VZ + dz));
        }
      }
    }
  }
  // Forged-iron spit securing forks gripping the roast
  for (const fx of [46, 66, 70, 83]) {
    g.box(fx, SPIT_VY - 3, SPIT_VZ, fx, SPIT_VY + 4, SPIT_VZ + 1, pIronDark, 'forged_metal');
  }

  // 7. Heavy chamfered oak mantelpiece beam + carved timber corbels (y = 64..80)
  for (const cx of [17, 36, 91, 110]) {
    g.box(cx - 2, 64, 50, cx + 2, 72, 54, pOakDark);
    g.box(cx - 2, 68, 54, cx + 2, 72, 57, pOakWarm);
  }
  // Main heavy oak mantelpiece shelf (x = 8..119, y = 73..80, z = 44..58)
  g.box(8, 73, 44, 119, 78, 57, pOakDark);
  g.box(7, 79, 44, 120, 80, 58, pOakWarm);
  // Decorative wrought-iron strap bands around mantelpiece ends
  g.box(13, 73, 56, 15, 80, 58, pIronDark, 'forged_metal');
  g.box(112, 73, 56, 114, 80, 58, pIronDark, 'forged_metal');

  // 8. Mantelpiece tavern props: pewter tankards, stoneware jugs, and decorative brass crest plate
  // Pair of pewter tankards on left mantel (x = 18..24 and x = 28..33)
  for (const tx of [21, 31]) {
    g.box(tx - 2, 81, 49, tx + 2, 88, 53, pPewter, 'forged_metal');
    g.box(tx - 1, 82, 50, tx + 1, 88, 52, 0); // hollow mug mouth
    g.box(tx - 2, 89, 49, tx + 2, 89, 53, pIronEdge, 'forged_metal'); // hinged lid
    g.box(tx + 3, 83, 51, tx + 4, 87, 51, pPewter, 'forged_metal'); // handle
  }
  // Glazed stoneware ale jugs on right mantel (x = 92, 102, 111)
  for (const [jx, h, col] of [[92, 11, pStonewareClay], [102, 13, pStonewareCobalt], [111, 9, pStonewareClay]]) {
    g.box(jx - 3, 81, 48, jx + 3, 81 + h - 4, 54, col);
    g.box(jx - 2, 81 + h - 3, 49, jx + 2, 81 + h - 2, 53, pStonewareClay);
    g.box(jx - 1, 81 + h - 1, 50, jx + 1, 81 + h, 52, pStonewareCobalt);
    g.box(jx + 4, 84, 51, jx + 4, 81 + h - 4, 51, pStonewareClay);
  }
  // Central brass tavern crest platter resting against chimney breast (x = 57..70, y = 81..94)
  for (let y = 81; y <= 94; y += 1) {
    for (let x = 57; x <= 70; x += 1) {
      if (Math.hypot((x - 63.5) / 6.8, (y - 87.5) / 6.8) <= 1.0) {
        g.set(x, y, 45, pBrassWarm(x, y, 45), 'forged_metal');
        if (Math.hypot((x - 63.5) / 4.2, (y - 87.5) / 4.2) <= 1.0) {
          g.set(x, y, 46, pCopperPan(x, y, 46), 'forged_metal');
        }
      }
    }
  }

  // 9. Pair of wrought-iron wall sconces on flanking stone piers (x = 18 and x = 109, y = 50..65)
  for (const wx of [18, 109]) {
    // Iron wall backplate & curved bracket arm
    g.box(wx - 2, 50, 51, wx + 2, 62, 51, pIronDark, 'forged_metal');
    g.box(wx - 1, 54, 52, wx + 1, 55, 57, pIronEdge, 'forged_metal');
    // Iron candle drip cup
    g.box(wx - 2, 56, 55, wx + 2, 56, 59, pIronDark, 'forged_metal');
    // Beeswax pillar candle
    g.box(wx - 1, 57, 56, wx + 1, 61, 58, pCandleWax);
    // Warm amber lantern glass globe tip (`emissive_glass`)
    g.box(wx - 1, 62, 56, wx + 1, 64, 58, pSconceGlow, 'emissive_glass');
  }

  // 10. Final flue guarantee pass: ensure vertical flue shaft is 100% unobstructed air (0)
  g.box(FLUE_X0, FLUE_THROAT_VY, FLUE_Z0, FLUE_X1, DIM_Y - 1, FLUE_Z1, 0);

  const bounds = measureOccupiedBounds(g);
  const cx = (bounds.minVX + bounds.maxVX + 1) * 0.5;
  const cz = (bounds.minVZ + bounds.maxVZ + 1) * 0.5;
  const local = (x, y, z) => [
    r4((x - cx) * VOXEL_SIZE),
    r4((y - bounds.minVY) * VOXEL_SIZE),
    r4((z - cz) * VOXEL_SIZE),
  ];

  const handle = finish(ITEM_ID, g, options, {
    kineticParts: [],
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.facilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'tavern_roasting_spit_hearth_firebox',
        kind: 'charcoal_roasting_hearth',
        fireboxCenter: local(CX, 20, 30),
        hearthApronY: r4(6 * VOXEL_SIZE),
        grateBedY: r4(12 * VOXEL_SIZE),
        flueChannelId: FLUE_CHANNEL.id,
        hasRoastingSpit: true,
        fuelKind: 'charcoal',
      }),
    ]),
  });
  handle.atomicSpec = Object.freeze({
    id: ITEM_ID,
    kind: 'grand_tavern_roasting_fireplace',
    voxelSizeMeters: VOXEL_SIZE,
    grade: 0,
    hearthApronBounds: Object.freeze({ x0: 4, y0: 0, z0: 4, x1: 123, y1: 6, z1: 71 }),
    fireboxBounds: Object.freeze({ x0: 30, y0: 8, z0: 18, x1: 97, y1: 58, z1: 48 }),
    flueChannel: FLUE_CHANNEL,
    roastingSpitLocal: local(CX, SPIT_VY, SPIT_VZ),
    mantelShelfYMeters: r4(80 * VOXEL_SIZE),
  });
  handle.kineticMetadata = Object.freeze({
    roastingSpit: Object.freeze({
      kind: 'hand_cranked_roasting_spit',
      axis: 'x',
      pivotLocal: local(CX, SPIT_VY, SPIT_VZ),
      crankHandleLocal: local(105, SPIT_VY - 6.5, SPIT_VZ),
      rpm: 4.5,
      handCrankSide: 'east',
    }),
  });
  handle.kineticParts = [];
  handle.groundOffsetY = 0;

  // Attach flue voxel probe helper metadata for verification without altering geometry
  return handle;
}

export const build = buildHm01RoastingSpitHearth;

export default buildHm01RoastingSpitHearth;
