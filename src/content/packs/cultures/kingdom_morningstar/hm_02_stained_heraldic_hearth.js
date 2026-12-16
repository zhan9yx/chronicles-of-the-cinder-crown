/**
 * @file src/content/packs/cultures/kingdom_morningstar/hm_02_stained_heraldic_hearth.js
 * Skill 15 Mastercraft standalone furnishing module for HM-02 Seat 6:
 * `c3_ms_furn_stained_heraldic_hearth`
 * (狮鹫彩窗切石暖炉壁炉 / Griffin Heraldic Dressed-Stone Hearth).
 *
 * Kingdom of Morningstar noble dressed-limestone fireplace:
 * - Grounded at y = 0 on a checkered limestone-and-slate hearthstone apron bordered by a
 *   pierced brass fender curb, wrought-iron fire-tools stand, and oak firewood cradle.
 * - Dressed-limestone gothic pointed firebox arch with clustered colonnette jambs, gilded
 *   Morningstar keystone, forged-iron fire basket grate, and twin brass-topped andirons
 *   (zero static fire or smoke voxels).
 * - Corbelled Gothic mantel shelf supporting twin 3-branch brass candelabra, crowned by a
 *   carved gilded griffin heraldic heater-shield medallion and flanking leaded stained-glass
 *   heraldic lancet frames (`glassPanes`).
 * - Tall tapered ashlar chimney breast housing a TRUE hollow unobstructed vertical chimney
 *   flue straight from the firebox throat through the crenellated crown
 *   (`interiorMeta.flueChannels`, `facilities.hearths`).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const ITEM_ID = 'c3_ms_furn_stained_heraldic_hearth';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 20mm furnishings_and_interiors standard
const DIM_X = 104; // 2.08m
const DIM_Y = 148; // 2.96m
const DIM_Z = 56; // 1.12m

const CX = 52;
const CZ = 28;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const facadePlan = Object.freeze({
  a: 8,
  b: 95,
  c: 6,
  d: 44,
  grade: 0,
  plate: 144,
});

const FLUE_CHANNEL = Object.freeze({
  id: 'morningstar_heraldic_hearth_flue',
  hearthBoundsVoxels: Object.freeze({ x0: 28, x1: 75, y0: 7, y1: 48, z0: 14, z1: 36 }),
  boundsVoxels: Object.freeze({ x0: 46, x1: 57, y0: 26, y1: 144, z0: 16, z1: 23 }),
  hollow: true,
  hearthFloors: Object.freeze([0]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(144 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'morningstar_griffin_heraldic_hearth',
      kind: 'noble_stone_fireplace',
      flueChannelId: FLUE_CHANNEL.id,
      fireboxBoundsVoxels: FLUE_CHANNEL.hearthBoundsVoxels,
      flueBoundsVoxels: FLUE_CHANNEL.boundsVoxels,
      hearthPos: localNominal(CX, 12, 24),
      flueTopPos: localNominal(CX, 144, 19),
      mantelHeightM: r4(61 * VOXEL_SIZE),
      fuelType: 'seasoned_oak',
    }),
  ]),
});

const FRONT_HEARTH_SOCKET = Object.freeze({
  id: 'front_hearth_apron',
  actionId: 'light',
  actorAnchor: 'feet',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 1.05 }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 0.72 }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: 1.12 }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([FRONT_HEARTH_SOCKET]),
});

export const atomicSpec = Object.freeze(
  hostSpec(
    Object.freeze({
      id: 'hearth_light_control',
      kind: 'light',
      socket: 'front_hearth_apron',
      at: localNominal(CX, 14, 30),
    }),
    Object.freeze({
      id: 'hearth_firewood_fuel',
      kind: 'fuel',
      socket: 'front_hearth_apron',
      at: localNominal(CX, 14, 26),
      slots: 6,
      accepts: Object.freeze(['firewood', 'oak_log', 'fuel']),
    }),
    Object.freeze({
      id: 'heraldic_shield_inspect',
      kind: 'clue',
      socket: 'front_hearth_apron',
      at: localNominal(CX, 85, 36),
    })
  )
);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '狮鹫彩窗切石暖炉壁炉',
  nameZh: '狮鹫彩窗切石暖炉壁炉',
  nameEn: 'Griffin Heraldic Dressed-Stone Hearth',
  lore: '晨星王国贵族厅堂切石暖炉壁炉，哥特尖券炉膛内设锻铁柴架与铜顶火撑，壁炉架陈列双座三枝黄铜烛台，上方嵌浮雕鎏金狮鹫纹章盾徽，两侧配铅条镶嵌纹章彩绘尖窗与高耸通天切石烟道。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'kingdom_morningstar',
  grade: 0,
  footprintW: r3(96 * VOXEL_SIZE),
  footprintD: r3(48 * VOXEL_SIZE),
  totalHeightM: r3(145 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['morningstar', 'hearth', 'fireplace', 'heraldic', 'stained_glass', 'furnishing']),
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addBrassCandelabrum(g, cx, yBase, cz, P) {
  // Stepped circular brass foot & turned central stem
  clampBox(g, cx - 3, yBase, cz - 3, cx + 3, yBase + 1, cz + 3, P.brassMid, 'forged_metal');
  clampBox(g, cx - 2, yBase + 2, cz - 2, cx + 2, yBase + 2, cz + 2, P.goldBright, 'forged_metal');
  clampBox(g, cx - 1, yBase + 3, cz - 1, cx + 1, yBase + 10, cz + 1, P.brassMid, 'forged_metal');
  // Twin curved S-arms flanking central branch
  clampBox(g, cx - 5, yBase + 7, cz, cx + 5, yBase + 8, cz, P.brassMid, 'forged_metal');
  for (const dx of [-5, 0, 5]) {
    const cupY = dx === 0 ? yBase + 11 : yBase + 9;
    clampBox(g, cx + dx - 1, cupY, cz - 1, cx + dx + 1, cupY, cz + 1, P.goldBright, 'forged_metal');
    // Ivory wax taper candle + subtle glowing wick tip
    clampBox(g, cx + dx, cupY + 1, cz, cx + dx, cupY + 5, cz, P.candleIvory);
    clampBox(g, cx + dx, cupY + 6, cz, cx + dx, cupY + 6, cz, P.candleGlow, 'emissive_glass');
  }
}

function addStainedGlassLancet(g, cx, y0, yTop, zFront, P, glassSpecs) {
  // Pointed stone lancet housing flanking the overmantel breast (width 18, height 42)
  const halfW = 7;
  const springY = yTop - 10;
  // Stone frame piers & sill
  clampBox(g, cx - 9, y0 - 2, zFront - 12, cx + 9, y0, zFront + 1, P.limestoneTrim);
  clampBox(g, cx - 9, y0, zFront - 12, cx - 7, yTop + 4, zFront, P.limestoneBody);
  clampBox(g, cx + 7, y0, zFront - 12, cx + 9, yTop + 4, zFront, P.limestoneBody);
  // Dark stone backing behind the stained-glass box
  clampBox(g, cx - 7, y0, zFront - 12, cx + 7, yTop + 2, zFront - 9, P.slateDark);

  // Carve pointed lancet aperture and fill recessed stained-glass mosaic + lead cames
  for (let y = y0 + 1; y <= yTop; y += 1) {
    const w =
      y <= springY
        ? halfW - 1
        : Math.max(1, Math.round((halfW - 1) * (1 - (y - springY) / (yTop - springY + 1))));
    g.clearBox(cx - w, y, zFront - 8, cx + w, y, zFront + 1);
    for (let x = cx - w; x <= cx + w; x += 1) {
      const dx = x - cx;
      const isLead = dx === 0 || (y - y0) % 8 === 0 || Math.abs(dx) === w;
      if (isLead) {
        clampBox(g, x, y, zFront - 3, x, y, zFront - 2, P.leadCame, 'forged_metal');
      } else {
        // Diamond heraldic stained-glass mosaic (cobalt, crimson, gold amber, emerald)
        const pattern = Math.abs(dx) + Math.abs(((y - y0) % 8) - 4);
        let glassCol = P.glassCobalt;
        if (pattern <= 2) glassCol = P.glassGold;
        else if (pattern === 3 || pattern === 4) glassCol = P.glassCrimson;
        else if (y > springY) glassCol = P.glassEmerald;
        clampBox(g, x, y, zFront - 4, x, y, zFront - 4, glassCol, 'emissive_glass');
      }
    }
    // Pointed stone hood-mould flanking upper lancet arch
    if (y > springY) {
      clampBox(g, cx - w - 2, y, zFront - 2, cx - w - 1, y, zFront + 1, P.limestoneTrim);
      clampBox(g, cx + w + 1, y, zFront - 2, cx + w + 2, y, zFront + 1, P.limestoneTrim);
    }
  }
  // Gothic crocketed gablet & finial spire crowning the lancet frame
  for (let s = 0; s <= 9; s += 1) {
    const w = Math.max(1, 9 - s);
    clampBox(g, cx - w, yTop + 1 + s, zFront - 8, cx + w, yTop + 1 + s, zFront, P.limestoneTrim);
  }
  clampBox(g, cx - 1, yTop + 11, zFront - 5, cx + 1, yTop + 13, zFront - 3, P.goldBright, 'forged_metal');

  glassSpecs.push({
    cx,
    cy: Math.round((y0 + yTop) * 0.5),
    cz: zFront - 1.5,
    w: r3(12 * VOXEL_SIZE),
    h: r3((yTop - y0 - 4) * VOXEL_SIZE),
    tint: 0xd8e6ff,
  });
}

function addGriffinHeraldicShield(g, cx, cy, zFace, P) {
  // Gothic heater-shield escutcheon (width 24: cx-12..cx+12, height 28: cy-14..cy+14)
  for (let dy = -14; dy <= 14; dy += 1) {
    // Taper smoothly toward bottom heater point
    const halfW =
      dy >= -2
        ? 12
        : Math.max(1, Math.round(12 * Math.sqrt(Math.max(0, 1 - Math.pow((-2 - dy) / 13, 1.7)))));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isRim = Math.abs(dx) >= halfW - 1 || dy >= 13 || dy <= -13;
      const quarterCol =
        (dx < 0 && dy >= 0) || (dx >= 0 && dy < 0) ? P.heraldicCobalt : P.heraldicCrimson;
      clampBox(
        g,
        cx + dx,
        cy + dy,
        zFace,
        cx + dx,
        cy + dy,
        isRim ? zFace + 2 : zFace + 1,
        isRim ? P.goldBright : quarterCol,
        isRim ? 'forged_metal' : 1
      );
    }
  }

  // Sculpted raised gilded rampant griffin relief inside the shield (z = zFace+2..zFace+3)
  const griffinPixels = [
    // Eagle head, crest & beak (upper-left)
    [-3, 9, 1, 11],
    [-6, 9, -4, 10],
    // Winged back & arched feathers (upper-right)
    [2, 5, 7, 10],
    [4, 2, 9, 7],
    [6, 8, 9, 11],
    // Lion chest, torso & narrow waist
    [-3, 2, 3, 8],
    [-2, -3, 2, 2],
    // Raised foreclaws reaching left
    [-8, 5, -4, 6],
    [-7, 1, -3, 3],
    // Hind legs & rampant tail
    [-4, -9, -1, -4],
    [1, -10, 4, -4],
    [4, -5, 7, -1],
    [6, -1, 8, 2],
  ];
  for (const [x0, y0, x1, y1] of griffinPixels) {
    clampBox(g, cx + x0, cy + y0, zFace + 2, cx + x1, cy + y1, zFace + 3, P.goldBright, 'forged_metal');
  }
  // Morningstar coronet crowning the top of the heraldic shield (y = cy+15..cy+19)
  clampBox(g, cx - 7, cy + 15, zFace + 1, cx + 7, cy + 16, zFace + 3, P.brassMid, 'forged_metal');
  for (const px of [-6, -2, 2, 6]) {
    clampBox(g, cx + px, cy + 17, zFace + 1, cx + px + 1, cy + 19, zFace + 3, P.goldBright, 'forged_metal');
  }
}

export function buildHm02StainedHeraldicHearth(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    limestoneDark: coarsePaint('ashlar', 0xa89f8e, 4),
    limestoneBody: coarsePaint('ashlar', 0xc9c0ae, 4),
    limestoneTrim: 0xded6c5,
    limestoneHighlight: 0xede7da,
    slateDark: coarsePaint('ashlar', 0x454b52, 4),
    slateLight: 0x626970,
    firebackSoot: 0x292729,
    ironForged: 0x2c3036,
    ironHighlight: 0x4b5159,
    brassMid: coarsePaint('metal', 0xb8903c, 4),
    goldBright: 0xebd068,
    heraldicCobalt: 0x244682,
    heraldicCrimson: 0x992b2e,
    leadCame: 0x282c32,
    glassCobalt: 0x3b76cc,
    glassCrimson: 0xd14348,
    glassGold: 0xf4c852,
    glassEmerald: 0x3ba86b,
    candleIvory: 0xf0eadc,
    candleGlow: 0xffe28a,
    oakBark: coarsePaint('timber', 0x5c3e26, 4),
    oakEnd: 0xa6835a,
  };

  const glassSpecs = [];

  // =========================================================================
  // 1. GROUNDED HEARTHSTONE APRON & PIERCED BRASS FENDER CURB (y = 0..10)
  // =========================================================================
  // Grounded limestone & slate base slab at y = 0..4 (x = 4..99, z = 4..51)
  clampBox(g, 4, 0, 4, 99, 4, 51, P.slateDark);
  // Molded limestone apron border kerb (y = 5..6)
  clampBox(g, 5, 5, 4, 98, 6, 50, P.limestoneTrim);
  // Checkered hearthstone inlay pavers on front apron (z = 36..48, y = 6)
  for (let z = 36; z <= 48; z += 4) {
    for (let x = 10; x <= 90; x += 4) {
      const dark = ((x >> 2) + (z >> 2)) % 2 === 0;
      clampBox(g, x, 6, z, x + 3, 6, z + 3, dark ? P.slateLight : P.limestoneHighlight);
    }
  }
  // Pierced brass fender curb framing the front hearth apron (y = 7..10)
  clampBox(g, 20, 7, 48, 83, 8, 49, P.brassMid, 'forged_metal');
  clampBox(g, 20, 7, 38, 21, 8, 49, P.brassMid, 'forged_metal');
  clampBox(g, 82, 7, 38, 83, 8, 49, P.brassMid, 'forged_metal');
  clampBox(g, 20, 10, 48, 83, 10, 49, P.goldBright, 'forged_metal');
  for (let fx = 24; fx <= 80; fx += 4) {
    clampBox(g, fx, 8, 48, fx, 10, 49, P.brassMid, 'forged_metal');
  }
  for (const [fx, fz] of [
    [20, 48],
    [83, 48],
    [20, 38],
    [83, 38],
  ]) {
    clampBox(g, fx - 1, 10, fz - 1, fx + 1, 12, fz + 1, P.goldBright, 'forged_metal');
  }

  // =========================================================================
  // 2. DRESSED-LIMESTONE FIREPLACE & GOTHIC POINTED FIREBOX ARCH (y = 7..55)
  // =========================================================================
  // Main ashlar limestone surround mass (x = 12..91, z = 6..38, y = 7..54)
  clampBox(g, 12, 7, 6, 91, 54, 38, P.limestoneBody);
  // Corner rusticated ashlar quoins on outer fireplace piers
  for (let qy = 9; qy <= 49; qy += 8) {
    clampBox(g, 11, qy, 35, 16, qy + 3, 39, P.limestoneTrim);
    clampBox(g, 87, qy, 35, 92, qy + 3, 39, P.limestoneTrim);
  }
  // Clustered Gothic colonnette jambs flanking the firebox opening
  for (const jx of [25, 78]) {
    clampBox(g, jx - 3, 7, 36, jx + 3, 11, 41, P.limestoneDark);
    clampBox(g, jx - 2, 12, 37, jx + 2, 32, 40, P.limestoneTrim);
    clampBox(g, jx - 3, 33, 36, jx + 3, 36, 41, P.limestoneHighlight);
  }

  // Carve hollow firebox chamber & Gothic pointed lancet firebox opening
  g.clearBox(29, 7, 14, 74, 42, 36);
  // Charred basalt firebox floor & backplate (ZERO static fire or smoke!)
  clampBox(g, 28, 6, 13, 75, 6, 36, P.firebackSoot);
  clampBox(g, 28, 7, 12, 75, 48, 14, P.firebackSoot);

  // Two-centered Gothic pointed arch opening on front face (z = 34..40, x = 30..73, spring y = 28, apex y = 46)
  const ARCH_HALF = 22;
  const SPRING_Y = 28;
  const APEX_H = 18;
  for (let x = CX - ARCH_HALF; x <= CX + ARCH_HALF; x += 1) {
    const t = Math.abs(x - CX) / ARCH_HALF;
    const archY = SPRING_Y + Math.round(APEX_H * Math.pow(Math.max(0, 1 - t), 0.72));
    g.clearBox(x, 7, 32, x, archY, 41);
    // Projecting stepped Gothic stone archivolt molding
    clampBox(g, x, archY + 1, 36, x, archY + 3, 40, P.limestoneTrim);
    clampBox(g, x, archY + 4, 37, x, archY + 5, 39, P.limestoneHighlight);
  }
  // Gilded Morningstar heraldic keystone at pointed arch apex (y = 46..51)
  clampBox(g, CX - 2, 46, 38, CX + 2, 51, 41, P.goldBright, 'forged_metal');

  // Tapered internal smoke-throat hood funneling cleanly up into vertical chimney flue (y = 43..56)
  for (let y = 43; y <= 55; y += 1) {
    const t = (y - 43) / 12;
    const x0 = Math.round(29 + t * 17);
    const x1 = Math.round(74 - t * 17);
    const z1 = Math.round(35 - t * 12);
    g.clearBox(x0, y, 16, x1, y, z1);
  }

  // Forged iron fire-basket grate & twin heraldic brass-topped andirons inside firebox (ZERO fire!)
  clampBox(g, 38, 10, 18, 65, 11, 20, P.ironForged, 'forged_metal');
  clampBox(g, 38, 10, 29, 65, 11, 31, P.ironForged, 'forged_metal');
  for (let gx = 40; gx <= 64; gx += 4) {
    clampBox(g, gx, 11, 18, gx + 1, 12, 31, P.ironForged, 'forged_metal');
  }
  // Twin scrolled forged-iron andirons at x = 35 and x = 68
  for (const ax of [35, 68]) {
    clampBox(g, ax - 1, 7, 19, ax + 1, 9, 34, P.ironForged, 'forged_metal');
    clampBox(g, ax - 1, 10, 32, ax + 1, 20, 34, P.ironForged, 'forged_metal');
    clampBox(g, ax - 2, 21, 31, ax + 2, 24, 35, P.goldBright, 'forged_metal');
  }

  // Left apron: wrought-iron fire-tools stand (poker & shovel)
  clampBox(g, 11, 7, 40, 17, 8, 46, P.ironForged, 'forged_metal');
  clampBox(g, 14, 9, 43, 14, 33, 43, P.ironForged, 'forged_metal');
  clampBox(g, 12, 29, 43, 16, 30, 43, P.ironHighlight, 'forged_metal');
  clampBox(g, 12, 10, 42, 12, 29, 42, P.ironHighlight, 'forged_metal');
  clampBox(g, 16, 10, 44, 16, 29, 44, P.ironHighlight, 'forged_metal');
  clampBox(g, 14, 34, 43, 14, 35, 43, P.goldBright, 'forged_metal');

  // Right apron: brass-hooped oak firewood cradle with seasoned split logs
  clampBox(g, 85, 7, 40, 95, 8, 46, P.ironForged, 'forged_metal');
  clampBox(g, 85, 9, 40, 86, 17, 46, P.brassMid, 'forged_metal');
  clampBox(g, 94, 9, 40, 95, 17, 46, P.brassMid, 'forged_metal');
  for (const [lx, ly] of [
    [87, 9],
    [91, 9],
    [89, 13],
  ]) {
    clampBox(g, lx, ly, 39, lx + 2, ly + 2, 47, P.oakBark);
    clampBox(g, lx, ly + 1, 47, lx + 2, ly + 1, 47, P.oakEnd);
  }

  // =========================================================================
  // 3. CORBELLED GOTHIC MANTEL SHELF & TWIN BRASS CANDELABRA (y = 50..78)
  // =========================================================================
  // Six carved stone console corbels supporting the deep mantel projection
  for (const kx of [14, 28, 42, 61, 75, 89]) {
    clampBox(g, kx - 2, 50, 38, kx + 2, 54, 41, P.limestoneDark);
    clampBox(g, kx - 2, 53, 38, kx + 2, 55, 43, P.limestoneTrim);
  }
  // Stepped molded mantel frieze & thick projecting shelf slab (y = 55..61)
  clampBox(g, 9, 55, 6, 94, 58, 41, P.limestoneBody);
  clampBox(g, 6, 59, 6, 97, 61, 44, P.limestoneHighlight);
  // Gilded frieze dentil accents along mantel front
  for (let dx = 14; dx <= 88; dx += 6) {
    clampBox(g, dx, 56, 42, dx + 2, 57, 42, P.goldBright, 'forged_metal');
  }

  // Twin 3-branch brass candelabra resting on left & right mantel shelf ends
  addBrassCandelabrum(g, 16, 62, 39, P);
  addBrassCandelabrum(g, 87, 62, 39, P);

  // =========================================================================
  // 4. OVERMANTEL, GILDED GRIFFIN SHIELD & STAINED-GLASS LANCETS (y = 62..118)
  // =========================================================================
  // Central projecting dressed-limestone overmantel breast (x = 30..73, z = 8..34, y = 62..110)
  clampBox(g, 30, 62, 8, 73, 110, 34, P.limestoneBody);
  // Flanking Gothic pilasters & recessed pointed overmantel hood frame
  clampBox(g, 30, 62, 33, 34, 110, 36, P.limestoneTrim);
  clampBox(g, 69, 62, 33, 73, 110, 36, P.limestoneTrim);
  clampBox(g, 29, 108, 8, 74, 111, 37, P.limestoneHighlight);

  // Carved gilded griffin heraldic shield medallion centered on overmantel
  addGriffinHeraldicShield(g, CX, 85, 34, P);

  // Flanking leaded stained-glass heraldic lancet frames (West x=19, East x=84)
  addStainedGlassLancet(g, 19, 64, 105, 32, P, glassSpecs);
  addStainedGlassLancet(g, 84, 64, 105, 32, P, glassSpecs);

  // =========================================================================
  // 5. TALL TAPERED ASHLAR CHIMNEY BREAST & CRENELLATED CROWN (y = 111..144)
  // =========================================================================
  for (let y = 111; y <= 138; y += 1) {
    const t = (y - 111) / 27;
    const x0 = Math.round(31 + t * 5);
    const x1 = Math.round(72 - t * 5);
    const z1 = Math.round(33 - t * 5);
    clampBox(g, x0, y, 8, x1, y, z1, P.limestoneBody);
  }
  // Horizontal molded limestone stringcourse at y = 125..126
  clampBox(g, 32, 125, 7, 71, 126, 32, P.limestoneHighlight);
  // Crenellated Gothic ashlar chimney crown cornice (y = 138..144)
  clampBox(g, 34, 138, 7, 69, 140, 30, P.limestoneTrim);
  clampBox(g, 33, 141, 6, 70, 142, 31, P.limestoneHighlight);
  // Corner stone merlons framing the open chimney flue top
  for (const mx of [34, 44, 58, 66]) {
    clampBox(g, mx, 143, 7, mx + 3, 144, 10, P.limestoneTrim);
    clampBox(g, mx, 143, 27, mx + 3, 144, 30, P.limestoneTrim);
  }

  // =========================================================================
  // 6. FINAL TRUE HOLLOW VERTICAL CHIMNEY FLUE CARVE (UNOBSTRUCTED TO SKY)
  // =========================================================================
  // Matches interiorMeta.flueChannels[0]: x = 46..57, y = 26..144+, z = 16..23
  g.clearBox(46, 26, 16, 57, DIM_Y - 1, 23);

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR STANDARD ARRAY-VECTOR `glassPanes`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: local(gs.cx, gs.cy, gs.cz),
        size: Object.freeze([gs.w, gs.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: gs.tint,
      })
    )
  );

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    facilities,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default buildHm02StainedHeraldicHearth;

export const build = buildHm02StainedHeraldicHearth;
