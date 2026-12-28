/**
 * @file src/content/packs/props_wilds/traveling_merchants_and_camps/trv_apothecary_herb_wagon.js
 * Traveling Merchant Station 1/4: `trv_apothecary_herb_wagon`
 * (Mistfen Herbalist Apothecary Wagon / 雾泽药师草药篷车)
 *
 * Covered four-wheel Mistfen/Emerald herbalist carriage (~4.8m x 2.6m x 3.2m)
 * sculpted at 0.03125m micro-voxel precision:
 * - Four spoked forged-iron-rimmed walnut wheels grounded cleanly at y = 0..1
 *   (larger rear cargo wheels + steerable front wheels) with brass linchpins,
 *   solid axles, bolster turntable, undercarriage reach, and twin hitch shafts
 *   resting on a grounded A-frame timber prop stand.
 * - Painted Mistfen moss-emerald slatted coachwork trimmed with dark walnut,
 *   brass corner brackets, driver bench with quilted sage cushion, rear oak
 *   harvest basket & dry stave barrel, and shuttered front coach window.
 * - Six curved bent-wood rib-hoops carrying sage-cream oiled canvas with
 *   subtle scalloped sag, leather ridge-strap, emerald-and-gold border skirt,
 *   and neatly rolled +X showcase flap with leather buckle straps.
 * - Hinged exterior timber drop-shelf stocked with glazed colored tincture
 *   bottles (emerald, ruby, cobalt, amber, violet), brass mortar & pestle, and
 *   open herbal grimoire, backed by interior apothecary shelving.
 * - Bundled drying lavender, sage, chamomile, and yarrow herb sprigs hung by
 *   6-connected twine along both eaves.
 * - Gleaming copper-brass alembic distillation pot-still & gooseneck vent pipe
 *   with verdigris collar, condenser coil rings, and perforated flue cap.
 * - Hanging wrought-iron scrollwork bracket lantern glowing Mistfen emerald
 *   on the +X showcase corner, paired with a warm amber driver lamp on -X.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluids.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'trv_apothecary_herb_wagon';

const VS = 0.03125;
const DIM_X = 96;
const DIM_Y = 112;
const DIM_Z = 166;
const CX = 48;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'fabric',
  'silk',
  'fur',
  'thatch',
  'iron',
  'brass',
  'glaze',
  'glass',
  'foliage',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '雾泽药师草药篷车',
  nameEn: 'Mistfen Apothecary Herb Wagon',
  lore: '穿梭于雾泽与翠林驿道的四轮草药商篷车，檐下垂挂熏干薰衣草与鼠尾草束，翻板药架陈列各色釉彩药剂瓶，车尾伸出黄铜蒸馏鹅颈烟管并悬亮翡翠风灯。',
  category: 'furnishing',
  baseClass: 'PlaceableInteriorFurnishingBase',
  functionalSlotType: 'counter',
  polityId: 'neutral_mistfen_apothecary_coven',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'willow_reed_marsh',
    'emerald_druid_grove',
    'windward_meadows',
    'ancient_dense_pinewood',
    'mistfen_post_road',
  ]),
  tags: Object.freeze([
    'traveling_merchant',
    'apothecary',
    'herb_wagon',
    'mistfen',
    'emerald',
    'roadside_encounter',
    'furnishing',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_apothecary_counter',
    role: 'shop_counter',
    position: Object.freeze({ x: 1.32, y: 1.35, z: -0.35 }),
    normal: Object.freeze({ x: 1, y: 0, z: 0 }),
  }),
  Object.freeze({
    id: 'sock_apothecary_driver_seat',
    role: 'seat',
    position: Object.freeze({ x: 0, y: 1.48, z: 1.25 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 2.6,
  depthM: 4.8,
  storeyHeightsM: Object.freeze([3.2]),
  streetNormal: Object.freeze([1, 0, 0]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_apothecary_counter', offsetM: Object.freeze([1.32, 1.35, -0.35]), widthM: 1.7, heightM: 1.1 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-1.3, -2.4]),
    Object.freeze([1.3, -2.4]),
    Object.freeze([1.3, 2.4]),
    Object.freeze([-1.3, 2.4]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'chassis', materialKey: 'timber' }),
    Object.freeze({ zone: 'canopy', materialKey: 'fabric' }),
    Object.freeze({ zone: 'alembic', materialKey: 'brass' }),
    Object.freeze({ zone: 'tinctures', materialKey: 'glaze' }),
    Object.freeze({ zone: 'herbs', materialKey: 'foliage' }),
  ]),
  fixtureSockets: Object.freeze([]),
  awningClearanceM: 2.0,
});

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function hash3(x, y, z, s = 13) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/** Strictly 6-connected tapered beam. */
function drawBeam6(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.8));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.45) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    if (r <= 0.55) {
      if (g.inBounds(cx, cy, cz)) g.set(cx, cy, cz, evalCol(colFn, cx, cy, cz), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.15 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  return {
    walnut: paint('timber', 0x523724, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    walnutDark: paint('timber', 0x352317, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakShelf: paint('timber', 0x875d38, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.09 }),
    mossPaint: paint('timber', 0x2a5442, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.09 }),
    mossDark: paint('timber', 0x1e3c30, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.08 }),
    goldTrim: paint('timber', 0xc7993c, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb38a5a, { variance: 0.09 }),
    canvas: paint('plaster', 0xdbd4ba, { plane: 'zy', variance: 0.07 }),
    canvasShade: paint('plaster', 0xbeb799, { plane: 'zy', variance: 0.08 }),
    canvasMoss: paint('plaster', 0x9fa98c, { plane: 'zy', variance: 0.08 }),
    emeraldCloth: paint('silk', 0x1f6b51, { variance: 0.08 }),
    goldCloth: paint('silk', 0xcba13e, { variance: 0.08 }),
    plumCloth: paint('silk', 0x5d2e5c, { variance: 0.08 }),
    sageCloth: paint('silk', 0x567a62, { variance: 0.08 }),
    ivoryCloth: paint('silk', 0xdcd4be, { variance: 0.06 }),
    leather: paint('plaster', 0x4e301e, { plane: 'xy', variance: 0.09 }),
    cork: paint('endgrain', 0xa67c52, { variance: 0.1 }),
    twine: paint('thatch', 0xad915d, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    wicker: paint('thatch', 0x997442, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.1 }),
    iron: paint('metal', 0x353b42, { variance: 0.08 }),
    brass: paint('metal', 0xd1a33d, { variance: 0.06 }),
    copper: paint('metal', 0xc96d3f, { variance: 0.07 }),
    copperDark: paint('metal', 0x8c4727, { variance: 0.08 }),
    verdigris: paint('metal', 0x4f9681, { variance: 0.09 }),
    glassClear: paint('glaze', 0xc8e4df, { variance: 0.05 }),
    potionEmerald: paint('glaze', 0x26b576, { variance: 0.08 }),
    potionRuby: paint('glaze', 0xb82e41, { variance: 0.08 }),
    potionCobalt: paint('glaze', 0x2c6eb8, { variance: 0.08 }),
    potionAmber: paint('glaze', 0xd48e2a, { variance: 0.08 }),
    potionViolet: paint('glaze', 0x8244b3, { variance: 0.08 }),
    ceramicCream: paint('glaze', 0xd8d0be, { variance: 0.06 }),
    herbLavender: paint('fur', 0x7b56a6, { variance: 0.12 }),
    herbSage: paint('fur', 0x6f9476, { variance: 0.11 }),
    herbChamomile: paint('fur', 0xd4b644, { variance: 0.1 }),
    herbStem: paint('fur', 0x466139, { variance: 0.1 }),
    herbYarrow: paint('fur', 0xcfd1bd, { variance: 0.09 }),
    greenLantern: (x, y, z) => ((((x + y) & 1) === 0) ? 0x3ee88f : 0x8efcd0),
    amberLantern: (x, y, z) => ((((x + y) & 1) === 0) ? 0xffae3d : 0xffe08a),
    stillEmber: (x, y, z) => ((((x + z) & 1) === 0) ? 0xff6e21 : 0xffbd4f),
  };
}

/** Spoked forged-iron-rimmed wheel grounded solidly at y = 0..1. */
function buildWheel(g, wx, wz, radius, width, pal) {
  const cy = radius;
  const halfW = Math.floor(width / 2);
  const rimIn = radius - 3.3;
  const rimMid = radius - 1.3;

  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r < rimIn || r > radius + 0.18) continue;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const isTire = r >= rimMid;
        const angleIdx = Math.abs(Math.atan2(dy, dz) * 12);
        const isRivet = isTire && (angleIdx % 2) < 0.28 && dx === 0;
        const col = isRivet ? pal.brass : isTire ? pal.iron : pal.walnut;
        const mat = isRivet ? 'brass' : isTire ? 'iron' : 'timber';
        g.set(wx + dx, cy + dy, wz + dz, col(wx + dx, cy + dy, wz + dz), mat);
      }
    }
  }
  // Ensure flat 2-voxel-thick grounded contact pad at y = 0..1 for LOD1 stability
  g.box(wx - halfW, 0, wz - 2, wx + halfW, 1, wz + 2, pal.iron, 'iron');

  // 10 radial spokes thick enough to survive LOD1 pooling cleanly
  const spokes = 10;
  for (let i = 0; i < spokes; i += 1) {
    const a = (i / spokes) * Math.PI * 2;
    drawBeam6(
      g,
      [wx, cy + Math.sin(a) * 3.0, wz + Math.cos(a) * 3.0],
      [wx, cy + Math.sin(a) * (rimIn + 1.0), wz + Math.cos(a) * (rimIn + 1.0)],
      0.95,
      0.78,
      pal.walnutDark,
      'timber'
    );
  }

  // Turned nave hub with brass grease collars & endgrain core
  for (let dx = -halfW - 2; dx <= halfW + 2; dx += 1) {
    const hr = Math.abs(dx) > halfW ? 2.6 : 4.0;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.hypot(dy, dz) <= hr) {
          const isBand = Math.abs(dx) === halfW || Math.abs(dx) === halfW + 2;
          const isFace = Math.abs(dx) === halfW + 2 && Math.hypot(dy, dz) <= 1.5;
          const mat = isFace ? 'endgrain' : isBand ? 'brass' : 'timber';
          const col = isFace ? pal.endgrain : isBand ? pal.brass : pal.walnutDark;
          g.set(wx + dx, cy + dy, wz + dz, col(wx + dx, cy + dy, wz + dz), mat);
        }
      }
    }
  }
}

/** 6-connected drying herb bundle anchored cleanly at (ax, ay, az) down to tip. */
function drawHerbBundle(g, ax, ay, az, kind, dropLen, pal, seed = 1) {
  const tipCol = kind === 'lavender'
    ? pal.herbLavender
    : kind === 'chamomile'
      ? pal.herbChamomile
      : kind === 'yarrow'
        ? pal.herbYarrow
        : pal.herbSage;

  // Twine hanger stem descending straight from eave/rail anchor
  const knotY = ay - 3;
  for (let y = ay; y >= knotY; y -= 1) {
    g.set(ax, y, az, pal.twine(ax, y, az), 'thatch');
  }
  // Tied twine collar
  g.box(ax - 1, knotY - 1, az - 1, ax + 1, knotY, az + 1, pal.twine, 'thatch');

  // Thick inverted herb bouquet below knot so stems + blossoms survive LOD1
  for (let dy = 1; dy <= dropLen; dy += 1) {
    const y = knotY - 1 - dy;
    const t = dy / Math.max(1, dropLen);
    const rad = t < 0.35 ? 1.2 + t * 2.5 : 2.1 + (1 - Math.abs(t - 0.72)) * 0.9;
    const ir = Math.ceil(rad);
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad + (hash3(ax + dx, y, az + dz, seed) - 0.5) * 0.65) continue;
        const isBlossom = t > 0.42 && (d >= rad - 1.15 || t > 0.72);
        const col = isBlossom ? tipCol : pal.herbStem;
        g.set(ax + dx, y, az + dz, col(ax + dx, y, az + dz), 'foliage');
      }
    }
  }
  // Guarantee core stem spine stays 6-connected down to tip
  for (let dy = 0; dy <= dropLen; dy += 1) {
    const y = knotY - 1 - dy;
    g.set(ax, y, az, dy > dropLen * 0.5 ? tipCol(ax, y, az) : pal.herbStem(ax, y, az), 'foliage');
  }
}

/** Glazed colored apothecary tincture bottle seated flush at yBase. */
function drawBottle(g, bx, yBase, bz, height, radius, colFn, pal, roundBelly = true) {
  const neckY = yBase + Math.max(3, height - 3);
  for (let dy = 0; dy < height; dy += 1) {
    const y = yBase + dy;
    let r = radius;
    if (dy >= height - 1) r = 0.8;
    else if (dy >= height - 3) r = Math.max(0.8, radius * 0.55);
    else if (roundBelly && dy === 0) r = Math.max(1.0, radius * 0.85);

    const ir = Math.ceil(r + 0.2);
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dx, dz) <= r + 0.15) {
          if (y >= neckY && dy < height - 1) {
            g.set(bx + dx, y, bz + dz, pal.glassClear(bx + dx, y, bz + dz), 'glass');
          } else if (dy === height - 1) {
            g.set(bx + dx, y, bz + dz, pal.cork(bx + dx, y, bz + dz), 'endgrain');
          } else {
            g.set(bx + dx, y, bz + dz, colFn(bx + dx, y, bz + dz), 'glaze');
          }
        }
      }
    }
  }
  // Tiny front parchment label band
  if (height >= 6 && radius >= 1.5) {
    const ly = yBase + 2;
    g.box(bx + Math.round(radius), ly, bz - 1, bx + Math.round(radius), ly + 1, bz + 1, pal.ivoryCloth, 'fabric');
  }
}

/** Gleaming copper alembic still inside carriage + gooseneck vent pipe rising through roof. */
function buildCopperAlembic(g, sx, yBase, sz, pal) {
  // Cast-iron brazier pedestal & warm firebox glow
  g.box(sx - 6, yBase, sz - 6, sx + 6, yBase + 2, sz + 6, pal.iron, 'iron');
  g.box(sx - 4, yBase + 3, sz - 4, sx + 4, yBase + 6, sz + 4, pal.iron, 'iron');
  g.box(sx + 4, yBase + 3, sz - 2, sx + 4, yBase + 5, sz + 2, pal.stillEmber, 'emissive_rune');

  // Copper pot-still bulbous body (yBase + 7..yBase + 24)
  const profile = [
    [7, 4.2], [9, 5.6], [12, 6.2], [15, 6.0], [18, 5.1], [20, 3.8], [22, 4.6], [24, 3.2], [26, 2.5],
  ];
  for (let i = 0; i < profile.length - 1; i += 1) {
    const [y0, r0] = profile[i];
    const [y1, r1] = profile[i + 1];
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const r = r0 + (r1 - r0) * t;
      const ir = Math.ceil(r + 0.3);
      for (let dx = -ir; dx <= ir; dx += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          if (Math.hypot(dx, dz) <= r + 0.15) {
            const isBand = y === 12 || y === 22;
            g.set(sx + dx, yBase + y, sz + dz, isBand ? pal.brass(sx, y, sz) : pal.copper(sx + dx, yBase + y, sz + dz), 'brass');
          }
        }
      }
    }
  }
  // Copper condenser coil side loop connected cleanly
  drawBeam6(g, [sx - 4, yBase + 22, sz], [sx - 8, yBase + 20, sz], 1.1, 1.1, pal.copperDark, 'brass');
  drawBeam6(g, [sx - 8, yBase + 20, sz], [sx - 8, yBase + 10, sz], 1.0, 1.0, pal.copper, 'brass');
  drawBeam6(g, [sx - 8, yBase + 10, sz], [sx - 5, yBase + 10, sz], 1.0, 1.0, pal.copperDark, 'brass');

  // Rising copper alembic vent chimney exiting left-rear roof shoulder (-X)
  const pipeX = CX - 18;
  const pipeZ = 28;
  drawBeam6(g, [sx, yBase + 26, sz], [pipeX, yBase + 38, pipeZ], 2.2, 2.2, pal.copper, 'brass');
  // Verdigris roof collar flange right where pipe pierces canopy roof
  for (let dy = 0; dy <= 5; dy += 1) {
    const ry = 82 + dy;
    const rad = dy === 0 ? 4.8 : dy <= 2 ? 4.0 : 3.2;
    const ir = Math.ceil(rad);
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          g.set(pipeX + dx, ry, pipeZ + dz, dy <= 2 ? pal.verdigris(pipeX + dx, ry, pipeZ + dz) : pal.copper(pipeX + dx, ry, pipeZ + dz), 'brass');
        }
      }
    }
  }
  // Vertical flue shaft rising to bold gooseneck bend (y = 85..103)
  for (let y = 85; y <= 103; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.hypot(dx, dz) <= 2.4) {
          const isBand = y === 91 || y === 97 || y === 101;
          g.set(pipeX + dx, y, pipeZ + dz, isBand ? pal.brass(pipeX, y, pipeZ) : pal.copper(pipeX + dx, y, pipeZ + dz), 'brass');
        }
      }
    }
  }
  // Curved gooseneck condenser pipe turning rearward (-Z) with flared brass rain-cap
  drawBeam6(g, [pipeX, 103, pipeZ], [pipeX - 2, 106, pipeZ - 4], 2.2, 1.95, pal.copper, 'brass');
  drawBeam6(g, [pipeX - 2, 106, pipeZ - 4], [pipeX - 2, 101, pipeZ - 9], 1.85, 1.65, pal.copperDark, 'brass');
  g.box(pipeX - 5, 99, pipeZ - 12, pipeX + 1, 100, pipeZ - 6, pal.brass, 'brass');
  g.box(pipeX - 4, 101, pipeZ - 11, pipeX, 101, pipeZ - 7, pal.copper, 'brass');
}

/** Draped woven botanical sage-and-plum cloth over -X sideboard rail. */
function buildBotanicalDrape(g, rx, z0, z1, yTop, dropLen, pal) {
  const zLen = z1 - z0;
  for (let dy = 0; dy <= dropLen; dy += 1) {
    const y = yTop - dy;
    const swayX = dy >= dropLen - 4 ? -1 : 0;
    for (let z = z0; z <= z1; z += 1) {
      if (dy === dropLen) {
        if ((z & 1) === 0) g.set(rx + swayX, y, z, pal.goldCloth(rx, y, z), 'silk');
        continue;
      }
      const tz = (z - z0) / Math.max(1, zLen);
      const ty = dy / Math.max(1, dropLen);
      const isBorder = dy <= 2 || dy >= dropLen - 3 || z <= z0 + 2 || z >= z1 - 2;
      const diag = Math.abs(tz - 0.5) * 2 + Math.abs(ty - 0.5) * 2;
      let col = pal.sageCloth;
      let mat = 'fabric';
      if (isBorder) {
        col = (z + dy) % 4 < 2 ? pal.goldCloth : pal.ivoryCloth;
        mat = 'silk';
      } else if (diag < 0.36) {
        col = pal.goldCloth;
        mat = 'silk';
      } else if (diag < 0.68) {
        col = pal.plumCloth;
        mat = 'silk';
      } else if (Math.abs(tz - 0.5) < 0.08 || Math.abs(ty - 0.5) < 0.09) {
        col = pal.emeraldCloth;
        mat = 'silk';
      }
      g.set(rx + swayX, y, z, col(rx + swayX, y, z), mat);
      // Bridge the -1 X sway transition cleanly so upper and lower drape sheets stay 6-connected
      if (dy === dropLen - 4) g.set(rx, y, z, col(rx, y, z), mat);
      if (dy === 0) g.set(rx + 1, y + 1, z, col(rx + 1, y + 1, z), mat);
    }
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Four spoked wheels grounded cleanly at y = 0..1
  const rearZ = 34;
  const frontZ = 94;
  buildWheel(g, CX - 34, rearZ, 17, 5, pal);
  buildWheel(g, CX + 34, rearZ, 17, 5, pal);
  buildWheel(g, CX - 33, frontZ, 13, 5, pal);
  buildWheel(g, CX + 33, frontZ, 13, 5, pal);

  // Carved axles, risers, bolster & undercarriage reach beam
  g.box(CX - 32, 15, rearZ - 2, CX + 32, 19, rearZ + 2, pal.walnutDark, 'timber');
  g.box(CX - 31, 11, frontZ - 2, CX + 31, 15, frontZ + 2, pal.walnutDark, 'timber');
  g.box(CX - 22, 19, rearZ - 3, CX - 18, 31, rearZ + 3, pal.walnutDark, 'timber');
  g.box(CX + 18, 19, rearZ - 3, CX + 22, 31, rearZ + 3, pal.walnutDark, 'timber');
  g.box(CX - 19, 15, frontZ - 3, CX + 19, 31, frontZ + 3, pal.walnutDark, 'timber');
  g.box(CX - 3, 19, rearZ, CX + 3, 22, frontZ, pal.walnut, 'timber');

  // 2. Heavy timber coach bed, Mistfen moss-emerald slatted sideboards
  const bedX0 = CX - 26;
  const bedX1 = CX + 26;
  const bedZ0 = 14;
  const bedZ1 = 104;
  g.box(bedX0, 31, bedZ0, bedX1, 34, bedZ1, pal.walnut, 'timber');

  for (let z = bedZ0; z <= bedZ1; z += 1) {
    const isPost = z <= bedZ0 + 2 || z >= bedZ1 - 2 || z % 18 === 0;
    for (let y = 34; y <= 54; y += 1) {
      const isRail = y >= 52 || y === 35;
      const col = isRail ? pal.goldTrim : isPost ? pal.walnutDark : (z % 6 < 3 ? pal.mossPaint : pal.mossDark);
      // -X sideboard fully closed
      g.set(bedX0, y, z, col(bedX0, y, z), 'timber');
      g.set(bedX0 + 1, y, z, pal.walnut(bedX0 + 1, y, z), 'timber');
      // +X showcase bay drops to waist height y = 46 between z = 34..84
      const isOpenCounter = z >= 34 && z <= 84 && y >= 47;
      if (!isOpenCounter) {
        g.set(bedX1, y, z, col(bedX1, y, z), 'timber');
        g.set(bedX1 - 1, y, z, pal.walnut(bedX1 - 1, y, z), 'timber');
      }
    }
  }
  // Brass corner gusset brackets on coachwork corners
  for (const x of [bedX0, bedX1]) {
    for (const z of [bedZ0, bedZ1]) {
      g.box(x, 34, z, x, 54, z, pal.brass, 'brass');
    }
  }

  // Rear tailgate, dry oak herb barrel & woven wicker harvest basket
  g.box(bedX0, 34, bedZ0, bedX1, 54, bedZ0 + 2, pal.mossPaint, 'timber');
  g.box(bedX0, 52, bedZ0, bedX1, 54, bedZ0 + 2, pal.goldTrim, 'timber');
  g.box(CX - 18, 29, bedZ0 - 9, CX + 18, 31, bedZ0, pal.walnutDark, 'timber');
  g.box(CX - 15, 31, bedZ0 - 1, CX - 13, 39, bedZ0 + 1, pal.iron, 'iron');
  g.box(CX + 13, 31, bedZ0 - 1, CX + 15, 39, bedZ0 + 1, pal.iron, 'iron');
  // Small horizontal dry oak stave cask (closed shell)
  for (let x = CX - 14; x <= CX + 1; x += 1) {
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        if (Math.hypot(dy, dz) <= 5.0) {
          const isHoop = x === CX - 11 || x === CX - 2;
          g.set(x, 37 + dy, bedZ0 - 5 + dz, isHoop ? pal.iron(x, 37, 8) : pal.oakShelf(x, 37, 8), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  // Wicker herb basket beside cask bursting with drying lavender & sage
  g.box(CX + 5, 32, bedZ0 - 8, CX + 15, 41, bedZ0 - 1, pal.wicker, 'thatch');
  g.clearBox(CX + 6, 39, bedZ0 - 7, CX + 14, 41, bedZ0 - 2);
  g.ellipsoid(CX + 8, 42, bedZ0 - 4, 3.0, 2.2, 2.5, pal.herbLavender, 'foliage');
  g.ellipsoid(CX + 12, 41, bedZ0 - 5, 2.8, 2.0, 2.3, pal.herbSage, 'foliage');

  // Front bulkhead, arched driver bench & sage-green quilted cushion
  g.box(bedX0, 34, bedZ1 - 2, bedX1, 56, bedZ1, pal.mossPaint, 'timber');
  g.box(CX - 24, 41, bedZ1, CX + 24, 44, bedZ1 + 11, pal.walnut, 'timber');
  g.box(CX - 22, 45, bedZ1 + 1, CX + 22, 47, bedZ1 + 10, pal.emeraldCloth, 'fabric');
  g.box(CX - 22, 32, bedZ1, CX + 22, 34, bedZ1 + 15, pal.walnutDark, 'timber');
  drawBeam6(g, [CX - 20, 34, bedZ1 + 13], [CX - 20, 41, bedZ1 + 9], 1.1, 1.1, pal.iron, 'iron');
  drawBeam6(g, [CX + 20, 34, bedZ1 + 13], [CX + 20, 41, bedZ1 + 9], 1.1, 1.1, pal.iron, 'iron');

  // 3. Forward hitch shafts resting cleanly on a grounded A-frame prop stand
  const yEnd = 158;
  for (const s of [-1, 1]) {
    const sx0 = CX + s * 15;
    const sx1 = CX + s * 12;
    drawBeam6(g, [sx0, 21, frontZ + 2], [sx1, 20, yEnd], 1.5, 1.25, pal.walnut, 'timber');
    g.box(sx1 - 1, 19, yEnd - 3, sx1 + 1, 21, yEnd, pal.iron, 'iron');
  }
  for (let dx = -16; dx <= 16; dx += 1) {
    const bow = Math.round(Math.cos((dx / 16) * Math.PI * 0.5) * 3.0);
    g.box(CX + dx, 20, 144 + bow, CX + dx, 23, 147 + bow, pal.walnutDark, 'timber');
  }
  g.box(CX - 13, 18, 145, CX - 11, 20, 146, pal.brass, 'brass');
  g.box(CX + 11, 18, 145, CX + 13, 20, 146, pal.brass, 'brass');
  // Grounded A-frame prop stand (2-vox grounded base bar at y = 0..1)
  drawBeam6(g, [CX - 14, 0, 138], [CX - 13, 20, 138], 1.25, 1.1, pal.walnutDark, 'timber');
  drawBeam6(g, [CX + 14, 0, 138], [CX + 13, 20, 138], 1.25, 1.1, pal.walnutDark, 'timber');
  g.box(CX - 15, 0, 137, CX + 15, 1, 139, pal.walnutDark, 'timber');

  // 4. Curved bent-wood rib-hoops & sage-cream oiled canvas canopy
  const hoopZs = [16, 33, 50, 67, 84, 102];
  const archTop = 94;
  const archBase = 52;
  const archHW = 28;
  const archH = archTop - archBase;

  for (let z = bedZ0; z <= bedZ1; z += 1) {
    let minD = 99;
    for (const hz of hoopZs) minD = Math.min(minD, Math.abs(z - hz));
    const sag = Math.min(1.4, minD * 0.14);
    const isHoop = minD <= 1;

    for (let deg = 0; deg <= 180; deg += 2) {
      const a = (deg * Math.PI) / 180;
      const fx = Math.cos(a) * archHW;
      const fy = archBase + Math.sin(a) * archH - sag;
      const px = Math.round(CX + fx);
      const py = Math.round(fy);

      // Rolled-up +X showcase flap opening revealing apothecary shelves & bottles
      const isOpenFlap = px >= CX + 15 && py >= 53 && py <= 79 && z >= 34 && z <= 84;
      if (isOpenFlap) continue;

      const isSkirt = py <= 60 && !isHoop;
      const isRidge = Math.abs(fx) <= 2.6;
      const isStripe = Math.floor((z - bedZ0) / 17) % 2 === 1 && py > 60 && !isHoop;
      const col = isHoop
        ? pal.walnut
        : isRidge
          ? pal.leather
          : isSkirt
            ? (py <= 55 ? pal.goldCloth : pal.emeraldCloth)
            : isStripe
              ? pal.canvasMoss
              : (z % 16 === 8 ? pal.canvasShade : pal.canvas);
      const mat = isHoop ? 'timber' : isRidge ? 'fur' : isSkirt ? 'silk' : 'fabric';
      g.set(px, py, z, col(px, py, z), mat);
      if (py + 1 < DIM_Y) g.set(px, py + 1, z, col(px, py + 1, z), mat);
      if (isHoop && Math.abs(fx) > 3) {
        g.set(px + (fx > 0 ? -1 : 1), py, z, pal.walnutDark(px, py, z), 'timber');
      }
    }
  }
  // Leather ridge strap & brass studs
  for (let z = bedZ0; z <= bedZ1; z += 10) {
    g.set(CX, archTop + 1, z, pal.brass(CX, archTop + 1, z), 'brass');
  }
  // Rolled canvas bundle strapped along left-top roof shoulder
  for (let z = 38; z <= 84; z += 1) {
    const isStrap = z === 48 || z === 72;
    for (let dy = 0; dy <= 5; dy += 1) {
      for (let dx = 0; dx <= 5; dx += 1) {
        if (Math.hypot(dx - 2.5, dy - 2.5) <= 2.8) {
          g.set(CX + 2 + dx, archTop - 2 + dy, z, isStrap ? pal.leather(CX, 95, z) : pal.emeraldCloth(CX, 95, z), isStrap ? 'fur' : 'fabric');
        }
      }
    }
  }

  // Front & rear canvas end-curtains with emerald gable border, timber arch trim & rolled tie-ups
  for (const [cz, isRear] of [[bedZ0 + 1, true], [bedZ1 - 1, false]]) {
    const openHW = isRear ? 9 : 8;
    const openTop = isRear ? 75 : 70;
    const openBot = isRear ? 54 : 57;
    const dir = isRear ? -1 : 1;
    for (let y = 54; y <= archTop; y += 1) {
      const ny = (y - archBase) / archH;
      const hw = Math.floor(Math.sqrt(Math.max(0, 1 - ny * ny)) * (archHW - 1));
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) <= openHW && y <= openTop && y >= openBot) continue;
        const isArchBorder = Math.abs(dx) >= hw - 2 || y >= archTop - 2;
        const isLowerBand = y <= 57;
        const col = isArchBorder ? pal.emeraldCloth : isLowerBand ? pal.goldCloth : (Math.abs(dx) % 8 === 0 ? pal.canvasShade : pal.canvas);
        const mat = isArchBorder || isLowerBand ? 'silk' : 'fabric';
        g.set(CX + dx, y, cz, col(CX + dx, y, cz), mat);
      }
    }
    g.box(CX - openHW - 1, openBot, cz, CX - openHW - 1, openTop + 1, cz + dir, pal.walnutDark, 'timber');
    g.box(CX + openHW + 1, openBot, cz, CX + openHW + 1, openTop + 1, cz + dir, pal.walnutDark, 'timber');
    g.box(CX - openHW - 1, openBot, cz, CX + openHW + 1, openBot, cz + dir, pal.walnutDark, 'timber');
    g.box(CX - openHW - 1, openTop + 1, cz + dir, CX + openHW + 1, openTop + 4, cz + dir * 2, pal.emeraldCloth, 'fabric');
    g.box(CX - openHW + 2, openTop + 1, cz + dir * 2, CX - openHW + 2, openTop + 4, cz + dir * 2, pal.leather, 'fur');
    g.box(CX + openHW - 2, openTop + 1, cz + dir * 2, CX + openHW - 2, openTop + 4, cz + dir * 2, pal.leather, 'fur');
    // Herbalist wreath crest emblem centered on front & rear gable peaks
    const wy = isRear ? 83 : 80;
    for (let deg = 0; deg < 360; deg += 20) {
      const a = (deg * Math.PI) / 180;
      const wx = Math.round(CX + Math.cos(a) * 4.2);
      const wzY = Math.round(wy + Math.sin(a) * 4.2);
      g.set(wx, wzY, cz + dir, pal.herbSage(wx, wzY, cz), 'foliage');
    }
    g.box(CX - 2, wy - 2, cz + dir, CX + 2, wy + 1, cz + dir, pal.brass, 'brass');
  }

  // 5. Neatly rolled +X showcase flap & buckled leather straps
  for (let z = 32; z <= 86; z += 1) {
    const isStrap = z === 42 || z === 59 || z === 76;
    for (let dy = 0; dy <= 5; dy += 1) {
      for (let dx = 0; dx <= 5; dx += 1) {
        if (Math.hypot(dx - 2.5, dy - 2.5) <= 2.9) {
          g.set(
            CX + 20 + dx,
            78 + dy,
            z,
            isStrap ? pal.leather(CX + 20, 78, z) : pal.canvas(CX + 20 + dx, 78 + dy, z),
            isStrap ? 'fur' : 'fabric'
          );
        }
      }
    }
  }
  // Eave support beam above rolled flap so herb bundles & awning rail weld solidly
  g.box(bedX1, 76, 32, bedX1 + 2, 78, 86, pal.walnutDark, 'timber');
  g.box(bedX1 - 2, 76, 33, bedX1, 78, 35, pal.walnutDark, 'timber');
  g.box(bedX1 - 2, 76, 83, bedX1, 78, 85, pal.walnutDark, 'timber');

  // 6. Hinged exterior wooden tincture drop-shelf on +X
  g.box(bedX1, 46, 36, bedX1 + 11, 48, 82, pal.oakShelf, 'timber');
  g.box(bedX1 + 10, 45, 36, bedX1 + 11, 48, 82, pal.goldTrim, 'timber');
  for (const sz of [40, 59, 78]) {
    drawBeam6(g, [bedX1, 35, sz], [bedX1 + 9, 46, sz], 0.9, 0.9, pal.iron, 'iron');
  }
  // Hinged shelf wares: vibrant glazed colored tincture bottles, brass mortar & grimoire
  drawBottle(g, bedX1 + 6, 49, 41, 8, 2.0, pal.potionEmerald, pal, true);
  drawBottle(g, bedX1 + 5, 49, 47, 10, 1.8, pal.potionRuby, pal, false);
  drawBottle(g, bedX1 + 7, 49, 53, 7, 2.2, pal.potionCobalt, pal, true);
  drawBottle(g, bedX1 + 5, 49, 58, 9, 1.7, pal.potionAmber, pal, false);
  drawBottle(g, bedX1 + 7, 49, 64, 8, 2.0, pal.potionViolet, pal, true);
  // Brass mortar & pestle + ceramic salve jar
  g.box(bedX1 + 4, 49, 70, bedX1 + 8, 52, 74, pal.brass, 'brass');
  g.clearBox(bedX1 + 5, 51, 71, bedX1 + 7, 52, 73);
  drawBeam6(g, [bedX1 + 6, 51, 72], [bedX1 + 8, 56, 73], 0.7, 0.6, pal.ivoryCloth, 'glaze');
  g.box(bedX1 + 4, 49, 76, bedX1 + 8, 53, 80, pal.ceramicCream, 'glaze');
  g.box(bedX1 + 4, 53, 76, bedX1 + 8, 54, 80, pal.emeraldCloth, 'silk');

  // 7. Interior apothecary bottle shelves + copper alembic still!
  buildCopperAlembic(g, CX - 10, 35, 30, pal);

  // Rear-interior walnut cabinet visible directly through +X open flap
  g.box(CX - 18, 35, 48, CX - 4, 72, 86, pal.walnutDark, 'timber');
  g.clearBox(CX - 13, 37, 50, CX - 4, 52, 84);
  g.clearBox(CX - 13, 55, 50, CX - 4, 69, 84);
  // Mid shelf lip + row of taller apothecary jars inside
  g.box(CX - 13, 52, 50, CX - 3, 54, 84, pal.oakShelf, 'timber');
  const innerJars = [
    [54, 9, pal.potionViolet],
    [61, 11, pal.potionEmerald],
    [68, 8, pal.potionAmber],
    [74, 10, pal.potionCobalt],
    [80, 9, pal.potionRuby],
  ];
  for (const [jz, jh, colFn] of innerJars) {
    drawBottle(g, CX - 7, 55, jz, jh, 2.0, colFn, pal, true);
  }
  // Lower foreground herb crate & open grimoire desk inside doorway
  g.box(CX + 2, 35, 52, CX + 17, 46, 80, pal.oakShelf, 'timber');
  g.box(CX + 1, 35, 52, CX + 17, 46, 53, pal.walnutDark, 'timber');
  g.box(CX + 1, 35, 79, CX + 17, 46, 80, pal.walnutDark, 'timber');
  drawBottle(g, CX + 11, 47, 58, 9, 2.0, pal.potionEmerald, pal, true);
  drawBottle(g, CX + 10, 47, 65, 7, 1.8, pal.potionAmber, pal, false);
  // Open herbal grimoire book with green pressed leaf mark
  g.box(CX + 6, 47, 70, CX + 14, 48, 78, pal.leather, 'fur');
  g.box(CX + 7, 49, 71, CX + 13, 49, 77, pal.ivoryCloth, 'fabric');
  g.box(CX + 8, 49, 73, CX + 11, 49, 75, pal.herbSage, 'foliage');

  // 8. Hanging bundled drying lavender, sage, chamomile & yarrow sprigs along BOTH eaves
  const rightHerbs = [
    [35, 'lavender', 10, 1],
    [43, 'sage', 11, 2],
    [51, 'chamomile', 9, 3],
    [61, 'lavender', 12, 4],
    [70, 'yarrow', 10, 5],
    [80, 'sage', 11, 6],
  ];
  for (const [hz, kind, len, seed] of rightHerbs) {
    drawHerbBundle(g, bedX1 + 2, 76, hz, kind, len, pal, seed);
  }
  // Left -X eave drying herb row (anchored into overhanging canopy skirt rail)
  g.box(bedX0 - 2, 60, 26, bedX0, 62, 92, pal.walnutDark, 'timber');
  const leftHerbs = [
    [30, 'sage', 10, 11],
    [41, 'lavender', 12, 12],
    [52, 'chamomile', 9, 13],
    [64, 'sage', 11, 14],
    [75, 'yarrow', 10, 15],
    [87, 'lavender', 11, 16],
  ];
  for (const [hz, kind, len, seed] of leftHerbs) {
    drawHerbBundle(g, bedX0 - 2, 60, hz, kind, len, pal, seed);
  }

  // 9. Draped botanical woven cloth along -X lower sideboard
  buildBotanicalDrape(g, bedX0 - 2, 32, 82, 54, 21, pal);

  // 10. Hanging Mistfen green apothecary lantern on +X front scrollwork bracket!
  const glX = bedX1 + 10;
  const glZ = 91;
  drawBeam6(g, [bedX1 - 1, 68, 89], [glX, 68, glZ], 0.9, 0.85, pal.iron, 'iron');
  drawBeam6(g, [bedX1 - 1, 61, 89], [bedX1 + 6, 68, 90], 0.75, 0.75, pal.iron, 'iron');
  // 6-connected chain drop
  strand(g, [[glX, 68, glZ], [glX, 61, glZ]], pal.iron, 0, 'iron');
  // Lantern wrought-iron peaked cap, cage corners, bright green emissive core, solid base
  g.box(glX - 3, 59, glZ - 3, glX + 3, 60, glZ + 3, pal.iron, 'iron');
  g.box(glX - 2, 61, glZ - 2, glX + 2, 61, glZ + 2, pal.brass, 'brass');
  g.box(glX - 2, 52, glZ - 2, glX + 2, 58, glZ + 2, pal.greenLantern, 'emissive_rune');
  // Corner cage bars
  for (const ox of [-2, 2]) {
    for (const oz of [-2, 2]) {
      g.box(glX + ox, 52, glZ + oz, glX + ox, 58, glZ + oz, pal.iron, 'iron');
    }
  }
  g.box(glX - 3, 51, glZ - 3, glX + 3, 51, glZ + 3, pal.iron, 'iron');
  g.set(glX, 50, glZ, pal.brass(glX, 50, glZ), 'brass');

  // Warm amber driver coach lantern on -X front corner for cool/warm balance
  const alX = bedX0 - 4;
  const alZ = bedZ1 + 3;
  drawBeam6(g, [bedX0 + 1, 60, bedZ1 - 1], [alX, 60, alZ], 0.85, 0.8, pal.iron, 'iron');
  g.box(alX - 2, 58, alZ - 2, alX + 2, 59, alZ + 2, pal.iron, 'iron');
  g.box(alX - 1, 52, alZ - 1, alX + 1, 57, alZ + 1, pal.amberLantern, 'emissive_rune');
  g.box(alX - 2, 51, alZ - 2, alX + 2, 51, alZ + 2, pal.iron, 'iron');

  // Interior warm amber hanging lamp above apothecary counter
  drawBeam6(g, [CX + 6, 92, 62], [CX + 6, 75, 62], 0.7, 0.7, pal.iron, 'iron');
  g.box(CX + 4, 74, 60, CX + 8, 75, 64, pal.brass, 'brass');
  g.box(CX + 5, 69, 61, CX + 7, 73, 63, pal.greenLantern, 'emissive_rune');
  g.box(CX + 4, 68, 60, CX + 8, 68, 64, pal.brass, 'brass');

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    pruneStats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
    pruneStats,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = (innerCtx = ctx) => buildAtomicBuffers(innerCtx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  frontageSpec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
