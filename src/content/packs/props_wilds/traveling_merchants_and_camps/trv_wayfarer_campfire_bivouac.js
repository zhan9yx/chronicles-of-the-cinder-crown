/**
 * @file src/content/packs/props_wilds/traveling_merchants_and_camps/trv_wayfarer_campfire_bivouac.js
 * Traveling Camp Station 3/4: `trv_wayfarer_campfire_bivouac`
 * (Wayfarer Campfire Bivouac / 旅人荒野篝火营地)
 *
 * Cozy Breath-of-the-Wild style roadside adventurer rest camp (~4.2m x 3.8m x 2.1m)
 * sculpted at 0.03125m micro-voxel precision:
 * - Organic grounded trampled-earth & mossy-turf camp clearing apron seated flat
 *   at y = 0..1 with scattered river pebbles & moss-edged flat flagstones.
 * - Beveled 12-stone fire-ring enclosing grey ash, crisscrossed charred oak logs,
 *   glowing orange-crimson coals, and twisting flame tongues (`emissive_rune`).
 * - Three sturdy forged-iron tripod poles planted into the camp apron converging
 *   overhead (`~1.95m`) with hanging 6-connected chain suspending a plump
 *   cast-iron stew-kettle bubbling with rich savory carrot-herb broth (no static
 *   `water` voxels!) and a resting wooden stirring ladle.
 * - Twin rolled wool bedrolls (crimson-cream & cobalt-ochre) with leather buckle
 *   straps and plump linen pillows arranged over a slatted weathered-timber
 *   groundsheet pallet + oiled canvas mat.
 * - Propped russet leather adventurer backpack with brass buckles, coiled rope
 *   loop, bedroll tie, and tucked parchment scroll tube.
 * - Weathered timber crate field-table draped with a partially unrolled map
 *   scroll (ink contours, compass rose, red X marker), brass inkwell, bread loaf
 *   & cheese wedge, ceramic mug, and a warm brass trail lantern.
 * - Split-log seating bench on stone chocks with leaned iron-hilted broadsword
 *   & firewood stack beside a rustic trailside lantern-post marker (~2.1m).
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluids.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'trv_wayfarer_campfire_bivouac';

const VS = 0.03125;
const DIM_X = 144;
const DIM_Y = 76;
const DIM_Z = 132;
const CX = 72;
const CZ = 66;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'foliage',
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'fabric',
  'silk',
  'fur',
  'iron',
  'brass',
  'glaze',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '旅人荒野篝火营地',
  nameEn: 'Wayfarer Campfire Bivouac',
  lore: '林间大道旁温馨的旅人歇脚营地：圆石火塘燃着赤金炭火，铁三脚架吊挂热气腾腾的炖菜铁锅，木板地席上铺设双色卷毛毡睡袋，一旁靠放革制冒险背囊与摊开海图卷轴的旧木箱茶几。',
  category: 'furnishing',
  baseClass: 'PlaceableInteriorFurnishingBase',
  functionalSlotType: 'cooking_hearth',
  polityId: 'kingdom_morningstar',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'windward_meadows',
    'steppe_grassland',
    'ancient_dense_pinewood',
    'emerald_druid_grove',
    'highland_windswept_larch',
    'windmill_terraced_fields',
  ]),
  tags: Object.freeze([
    'wayfarer_camp',
    'campfire',
    'bivouac',
    'adventurer',
    'rest_site',
    'roadside_encounter',
    'furnishing',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_bivouac_hearth',
    role: 'campfire',
    position: Object.freeze({ x: 0, y: 0.65, z: 0 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
  Object.freeze({
    id: 'sock_bivouac_bedroll_a',
    role: 'bed_rest',
    position: Object.freeze({ x: -1.15, y: 0.25, z: -0.55 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
  Object.freeze({
    id: 'sock_bivouac_map_table',
    role: 'inspect',
    position: Object.freeze({ x: 1.25, y: 0.62, z: -0.65 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 4.2,
  depthM: 3.8,
  storeyHeightsM: Object.freeze([2.1]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_bivouac_hearth', offsetM: Object.freeze([0, 0.65, 0]), widthM: 1.6, heightM: 1.4 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-2.1, -1.9]),
    Object.freeze([2.1, -1.9]),
    Object.freeze([2.1, 1.9]),
    Object.freeze([-2.1, 1.9]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'apron', materialKey: 'soil' }),
    Object.freeze({ zone: 'fire_ring', materialKey: 'stone' }),
    Object.freeze({ zone: 'tripod', materialKey: 'iron' }),
    Object.freeze({ zone: 'bedrolls', materialKey: 'fabric' }),
    Object.freeze({ zone: 'backpack', materialKey: 'fur' }),
  ]),
  fixtureSockets: Object.freeze([]),
  awningClearanceM: 2.0,
});

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function hash2(x, z, s = 29) {
  let n = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(s, 1442695041);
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
    dirt: paint('plaster', 0x5c4734, { plane: 'xz', variance: 0.11 }),
    dirtWarm: paint('plaster', 0x71583f, { plane: 'xz', variance: 0.1 }),
    ashBed: paint('plaster', 0x484442, { plane: 'xz', variance: 0.1 }),
    moss: paint('fur', 0x456b38, { variance: 0.12 }),
    mossLight: paint('fur', 0x5e8a45, { variance: 0.11 }),
    stone: paint('ashlar', 0x6f7378, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.1 }),
    stoneMoss: paint('ashlar', 0x5d6e58, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.1 }),
    stoneSoot: paint('ashlar', 0x3b3838, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.09 }),
    timber: paint('timber', 0x6e4a2b, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.1 }),
    timberDark: paint('timber', 0x422a18, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.1 }),
    bark: paint('timber', 0x4b3320, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.11 }),
    charLog: paint('timber', 0x261f1d, { plane: 'xz', plankW: 2, plankLen: 10, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb8905c, { variance: 0.1 }),
    rope: paint('thatch', 0xb3945d, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    oilcloth: paint('plaster', 0x6e654e, { plane: 'xz', variance: 0.08 }),
    bedCrimson: paint('silk', 0x912826, { variance: 0.08 }),
    bedCream: paint('silk', 0xdcd2ba, { variance: 0.06 }),
    bedCobalt: paint('silk', 0x2b4e82, { variance: 0.08 }),
    bedOchre: paint('silk', 0xc9942c, { variance: 0.08 }),
    mapParchment: paint('plaster', 0xe2d3ad, { plane: 'xz', variance: 0.06 }),
    mapInk: paint('plaster', 0x4a3524, { plane: 'xz', variance: 0.05 }),
    mapRed: paint('silk', 0xa82a2a, { variance: 0.05 }),
    leather: paint('plaster', 0x6b3d22, { plane: 'xy', variance: 0.09 }),
    leatherDark: paint('plaster', 0x452615, { plane: 'xy', variance: 0.09 }),
    iron: paint('metal', 0x333942, { variance: 0.08 }),
    steel: paint('metal', 0x8b95a3, { variance: 0.07 }),
    brass: paint('metal', 0xd4a43c, { variance: 0.06 }),
    ceramic: paint('glaze', 0xcfc4ae, { variance: 0.07 }),
    stewBroth: paint('glaze', 0xb86824, { variance: 0.1 }),
    stewCarrot: paint('glaze', 0xd65b22, { variance: 0.08 }),
    stewHerb: paint('fur', 0x45853b, { variance: 0.09 }),
    bread: paint('endgrain', 0xb57a3a, { variance: 0.09 }),
    cheese: paint('glaze', 0xdcb448, { variance: 0.08 }),
    coalGlow: (x, y, z) => ((((x + z) & 1) === 0) ? 0xff4d14 : 0xff9424),
    flameCore: (x, y, z) => ((((x + y) & 1) === 0) ? 0xffb32e : 0xffe478),
    lanternGlow: (x, y, z) => ((((x + y) & 1) === 0) ? 0xffba49 : 0xffe69c),
  };
}

/** Organic scalloped camp clearing apron seated flush at y = 0..1. */
function buildCampApron(g, pal) {
  const rx = 67;
  const rz = 61;
  for (let z = CZ - rz; z <= CZ + rz; z += 1) {
    for (let x = CX - rx; x <= CX + rx; x += 1) {
      const ang = Math.atan2(z - CZ, x - CX);
      const wobble = 1.0 + Math.sin(ang * 5.0) * 0.055 + Math.cos(ang * 3.0 + 1.1) * 0.045;
      const nd = Math.hypot((x - CX) / (rx * wobble), (z - CZ) / (rz * wobble));
      if (nd > 1.0) continue;

      const isEdgeMoss = nd > 0.78 || hash2(x, z, 7) > 0.88 && nd > 0.56;
      const col = isEdgeMoss
        ? (hash2(x, z, 11) > 0.5 ? pal.mossLight : pal.moss)
        : (nd < 0.34 ? pal.dirtWarm : pal.dirt);
      const mat = isEdgeMoss ? 'foliage' : 'soil';
      g.set(x, 0, z, col(x, 0, z), mat);
      // 2-voxel-thick grounded camp floor pad inside core so LOD1 stays crisp at minY = 0
      g.set(x, 1, z, col(x, 1, z), mat);

      // Subtle grass tuft clusters & meadow wildflowers along outer mossy rim
      if (isEdgeMoss && nd > 0.82 && hash2(x, z, 23) > 0.94) {
        g.set(x, 2, z, pal.mossLight(x, 2, z), 'foliage');
        if (hash2(x, z, 31) > 0.55) {
          const isFlower = hash2(x, z, 59) > 0.82;
          const fCol = isFlower ? (hash2(x, z, 67) > 0.5 ? 0xe0bd4c : 0xa5b9e8) : pal.mossLight(x, 3, z);
          g.set(x, 3, z, fCol, 'foliage');
        }
      }
      // Small smooth scattered path pebbles
      if (!isEdgeMoss && nd > 0.42 && hash2(x, z, 43) > 0.985) {
        g.set(x, 2, z, pal.stone(x, 2, z), 'stone');
      }
    }
  }
}

/** 12-stone beveled fire-ring, charred logs, glowing embers & flame tongues. */
function buildFireRingAndTripod(g, cx, cz, pal) {
  // Ash depression inside ring
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      if (Math.hypot(dx, dz) <= 10.5) {
        g.set(cx + dx, 1, cz + dz, pal.ashBed(cx + dx, 1, cz + dz), 'soil');
        if (Math.hypot(dx, dz) <= 7.8) {
          g.set(cx + dx, 2, cz + dz, pal.coalGlow(cx + dx, 2, cz + dz), 'emissive_rune');
        }
      }
    }
  }
  // Ring of 12 beveled varied boulders (y = 1..6)
  const stones = 12;
  for (let i = 0; i < stones; i += 1) {
    const a = (i / stones) * Math.PI * 2;
    const sx = Math.round(cx + Math.cos(a) * 12.2);
    const sz = Math.round(cz + Math.sin(a) * 12.2);
    const h = 3.2 + (i % 3) * 0.65;
    const rw = 3.2 + ((i + 1) % 2) * 0.5;
    for (let dy = 1; dy <= Math.ceil(h + 1); dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const norm = Math.hypot(dx / rw, (dy - 2.0) / h, dz / rw);
          if (norm <= 1.0) {
            const inner = Math.hypot(sx + dx - cx, sz + dz - cz) < 11.2;
            const col = inner ? pal.stoneSoot : (dy <= 2 && i % 2 === 0 ? pal.stoneMoss : pal.stone);
            g.set(sx + dx, dy, sz + dz, col(sx + dx, dy, sz + dz), 'stone');
          }
        }
      }
    }
  }
  // Crisscrossed charred firewood logs seated firmly across coals
  drawBeam6(g, [cx - 8, 2, cz - 4], [cx + 7, 5, cz + 5], 1.35, 1.15, pal.charLog, 'timber');
  drawBeam6(g, [cx + 8, 2, cz - 5], [cx - 6, 5, cz + 6], 1.3, 1.15, pal.charLog, 'timber');
  drawBeam6(g, [cx - 2, 2, cz + 9], [cx + 2, 5, cz - 8], 1.2, 1.1, pal.bark, 'timber');

  // Sculpted glowing flame tongues welded cleanly to coal bed (y = 2..13)
  const tongues = [
    [0, 0, 11, 2.5],
    [-2.5, 1.5, 8, 1.7],
    [2.5, -1.5, 7, 1.6],
    [1.0, 2.5, 6, 1.4],
  ];
  for (let k = 0; k < tongues.length; k += 1) {
    const [ox, oz, fh, r0] = tongues[k];
    const pts = [];
    for (let y = 0; y <= fh; y += 1) {
      const t = y / Math.max(1, fh);
      pts.push([
        Math.round(cx + ox * (1 - t * 0.4) + Math.sin(t * 4.5 + k * 1.9) * 1.0),
        3 + y,
        Math.round(cz + oz * (1 - t * 0.4) + Math.cos(t * 4.1 + k * 1.3) * 0.9),
      ]);
    }
    for (let i = 0; i < pts.length; i += 1) {
      const [px, py, pz] = pts[i];
      const t = i / Math.max(1, pts.length - 1);
      const r = Math.max(0.65, r0 * (1 - t * 0.72));
      const cf = t < 0.42 ? pal.coalGlow : pal.flameCore;
      if (i > 0) strand(g, [pts[i - 1], pts[i]], cf, 0, 'emissive_rune');
      if (r >= 0.95) g.ellipsoid(px, py, pz, r, 0.9, r, cf, 'emissive_rune');
      else g.set(px, py, pz, cf(px, py, pz), 'emissive_rune');
    }
  }

  // Iron tripod poles planted solidly at y = 0..1 converging at apex y = 61 (~1.91m)
  const apexY = 61;
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.45;
    const fx = Math.round(cx + Math.cos(a) * 20);
    const fz = Math.round(cz + Math.sin(a) * 20);
    drawBeam6(g, [fx, 0, fz], [cx, apexY, cz], 1.35, 1.05, pal.iron, 'iron');
    // Ground stake foot pad
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, pal.iron, 'iron');
    // Extended flared iron spike above lashing collar
    drawBeam6(g, [cx, apexY, cz], [Math.round(cx - Math.cos(a) * 3.5), apexY + 6, Math.round(cz - Math.sin(a) * 3.5)], 0.95, 0.75, pal.iron, 'iron');
  }
  // Forged iron & brass apex collar ring
  g.ellipsoid(cx, apexY - 1, cz, 2.8, 2.0, 2.8, pal.brass, 'brass');
  g.ellipsoid(cx, apexY - 3, cz, 2.2, 1.2, 2.2, pal.iron, 'iron');

  // 6-connected chain drop from tripod collar down to cast-iron stew kettle!
  strand(g, [[cx, apexY - 3, cz], [cx, 31, cz]], pal.iron, 0, 'iron');
  // Thickened iron bail arch welded solidly to kettle ears
  drawBeam6(g, [cx, 31, cz], [cx - 8, 26, cz], 0.9, 0.85, pal.iron, 'iron');
  drawBeam6(g, [cx, 31, cz], [cx + 8, 26, cz], 0.9, 0.85, pal.iron, 'iron');

  // Plump cast-iron stew kettle (y = 14..26) with savory simmering vegetable broth
  const potProfile = [
    [14, 4.5], [15, 6.2], [17, 7.6], [20, 8.2], [23, 7.8], [25, 6.8], [26, 7.6],
  ];
  for (let i = 0; i < potProfile.length - 1; i += 1) {
    const [y0, r0] = potProfile[i];
    const [y1, r1] = potProfile[i + 1];
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const r = r0 + (r1 - r0) * t;
      const ir = Math.ceil(r + 0.3);
      for (let dx = -ir; dx <= ir; dx += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= r + 0.15) {
            if (y >= 24 && d < r - 1.3) {
              // Savory stew glaze surface (NO static water voxel!)
              const fleck = hash2(cx + dx, cz + dz, 71);
              const sCol = fleck > 0.82 ? pal.stewCarrot : fleck > 0.65 ? pal.stewHerb : pal.stewBroth;
              g.set(cx + dx, y, cz + dz, sCol(cx + dx, y, cz + dz), fleck > 0.65 && fleck <= 0.82 ? 'foliage' : 'glaze');
            } else {
              g.set(cx + dx, y, cz + dz, pal.iron(cx + dx, y, cz + dz), 'iron');
            }
          }
        }
      }
    }
  }
  // Wooden stirring ladle handle resting obliquely inside stew pot
  drawBeam6(g, [cx + 2, 24, cz - 1], [cx + 9, 31, cz + 4], 0.85, 0.7, pal.endgrain, 'endgrain');
}

/** Rolled wool bedroll on timber groundsheet pallet with leather straps & pillow. */
function drawBedroll(g, x0, z0, length, width, isCrimson, pal) {
  const matCol = isCrimson ? pal.bedCrimson : pal.bedCobalt;
  const stripeCol = isCrimson ? pal.bedCream : pal.bedOchre;

  // Main unrolled padded sleeping quilt (y = 4..6)
  for (let dz = 0; dz < length; dz += 1) {
    const isStripe = dz % 9 < 2;
    for (let dx = 0; dx < width; dx += 1) {
      const col = isStripe || dx === 0 || dx === width - 1 ? stripeCol : matCol;
      g.box(x0 + dx, 4, z0 + dz, x0 + dx, 6, z0 + dz, col, 'fabric');
      // Folded turned-back cuff near pillow
      if (dz >= 8 && dz <= 12) {
        g.set(x0 + dx, 7, z0 + dz, pal.bedCream(x0 + dx, 7, z0 + dz), 'silk');
      }
    }
  }
  // Plump linen pillow seated near z0 + 1..6
  g.ellipsoid(x0 + width * 0.5, 8.2, z0 + 4.5, width * 0.42, 2.2, 3.6, pal.bedCream, 'fabric');
  // Thick coiled wool bolster roll at foot end (z0 + length - 4) with leather straps!
  const rollZ = z0 + length - 3;
  for (let dx = 0; dx < width; dx += 1) {
    const isStrap = dx === 4 || dx === width - 5;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.hypot(dy, dz) <= 3.6) {
          const col = isStrap ? pal.leather : (Math.abs(dy + dz) % 4 < 1 ? stripeCol : matCol);
          g.set(x0 + dx, 7 + dy, rollZ + dz, col(x0 + dx, 7 + dy, rollZ + dz), isStrap ? 'fur' : 'fabric');
        }
      }
    }
  }
}

/** Propped russet leather adventurer backpack with buckles, coil rope & scroll tube. */
function buildAdventurerBackpack(g, bx, yBase, bz, pal) {
  // Chunky tapered leather pack leaning gently toward -Z
  for (let dy = 0; dy <= 16; dy += 1) {
    const tilt = Math.round(dy * 0.14);
    const hw = dy > 12 ? 6 : 7;
    const hd = dy > 12 ? 4 : 5;
    g.box(bx - hw, yBase + dy, bz - hd - tilt, bx + hw, yBase + dy, bz + hd - tilt, pal.leather, 'fur');
  }
  // Top buckled flap & brass strap clasps facing fire (+Z)
  g.box(bx - 7, yBase + 13, bz - 5, bx + 7, yBase + 17, bz + 3, pal.leatherDark, 'fur');
  g.box(bx - 4, yBase + 9, bz + 4, bx - 3, yBase + 16, bz + 5, pal.leatherDark, 'fur');
  g.box(bx + 3, yBase + 9, bz + 4, bx + 4, yBase + 16, bz + 5, pal.leatherDark, 'fur');
  g.box(bx - 4, yBase + 10, bz + 5, bx - 3, yBase + 11, bz + 5, pal.brass, 'brass');
  g.box(bx + 3, yBase + 10, bz + 5, bx + 4, yBase + 11, bz + 5, pal.brass, 'brass');
  // Coiled hemp rope strapped atop flap
  for (let aDeg = 0; aDeg < 360; aDeg += 10) {
    const a = (aDeg * Math.PI) / 180;
    const rx = Math.round(bx + Math.cos(a) * 3.8);
    const rz = Math.round(bz - 2 + Math.sin(a) * 2.5);
    g.box(rx, yBase + 18, rz, rx, yBase + 19, rz, pal.rope, 'thatch');
  }
  // Side leather pouch + tucked ivory parchment scroll tube
  g.box(bx + 7, yBase + 2, bz - 3, bx + 10, yBase + 11, bz + 2, pal.leatherDark, 'fur');
  drawBeam6(g, [bx - 8, yBase + 4, bz], [bx - 10, yBase + 18, bz - 2], 1.5, 1.5, pal.mapParchment, 'fabric');
  g.set(bx - 10, yBase + 19, bz - 2, pal.mapRed(bx - 10, yBase + 19, bz - 2), 'silk');
}

/** Weathered supply-crate field table with open map scroll, inkwell, bread & lantern. */
function buildCrateMapTable(g, x0, yBase, z0, pal) {
  const x1 = x0 + 29;
  const z1 = z0 + 22;
  const yTop = yBase + 15;
  // Slatted weathered timber crate body
  g.box(x0, yBase, z0, x1, yTop, z1, pal.timber, 'timber');
  // Recessed side plank bays framed by corner battens + diagonal rustic X-braces
  g.box(x0 + 1, yBase + 2, z0, x1 - 1, yTop - 2, z0, pal.timberDark, 'timber');
  g.box(x0 + 1, yBase + 2, z1, x1 - 1, yTop - 2, z1, pal.timberDark, 'timber');
  g.box(x0, yBase + 2, z0 + 1, x0, yTop - 2, z1 - 1, pal.timberDark, 'timber');
  g.box(x1, yBase + 2, z0 + 1, x1, yTop - 2, z1 - 1, pal.timberDark, 'timber');
  drawBeam6(g, [x0 + 2, yBase + 2, z1], [x1 - 2, yTop - 2, z1], 0.75, 0.75, pal.timber, 'timber');
  drawBeam6(g, [x1 - 2, yBase + 2, z1], [x0 + 2, yTop - 2, z1], 0.75, 0.75, pal.timber, 'timber');
  drawBeam6(g, [x1, yBase + 2, z0 + 2], [x1, yTop - 2, z1 - 2], 0.75, 0.75, pal.timber, 'timber');
  drawBeam6(g, [x1, yBase + 2, z1 - 2], [x1, yTop - 2, z0 + 2], 0.75, 0.75, pal.timber, 'timber');
  // Iron corner straps
  for (const x of [x0, x1]) {
    for (const z of [z0, z1]) {
      g.box(x, yBase, z, x, yTop, z, pal.iron, 'iron');
    }
  }
  // Slightly overhanging tabletop plank rim
  g.box(x0 - 1, yTop - 1, z0 - 1, x1 + 1, yTop, z1 + 1, pal.timber, 'timber');

  // Open partially unrolled parchment map scroll draped across table top!
  const mx0 = x0 + 3;
  const mx1 = x0 + 20;
  const mz0 = z0 + 4;
  const mz1 = z0 + 18;
  g.box(mx0, yTop + 1, mz0, mx1, yTop + 1, mz1, pal.mapParchment, 'fabric');
  // Map ink contour lines, compass cross & red X destination mark!
  for (let x = mx0 + 2; x <= mx1 - 2; x += 1) {
    const mz = mz0 + 5 + Math.round(Math.sin(x * 0.45) * 1.6);
    g.set(x, yTop + 1, mz, pal.mapInk(x, yTop + 1, mz), 'fabric');
  }
  g.box(mx0 + 4, yTop + 1, mz0 + 10, mx0 + 8, yTop + 1, mz0 + 10, pal.mapInk, 'fabric');
  g.box(mx0 + 6, yTop + 1, mz0 + 8, mx0 + 6, yTop + 1, mz0 + 12, pal.mapInk, 'fabric');
  // Red X waypoint mark
  g.set(mx1 - 5, yTop + 1, mz0 + 9, pal.mapRed(mx1, yTop, mz0), 'silk');
  g.set(mx1 - 3, yTop + 1, mz0 + 9, pal.mapRed(mx1, yTop, mz0), 'silk');
  g.set(mx1 - 4, yTop + 1, mz0 + 10, pal.mapRed(mx1, yTop, mz0), 'silk');
  g.set(mx1 - 5, yTop + 1, mz0 + 11, pal.mapRed(mx1, yTop, mz0), 'silk');
  g.set(mx1 - 3, yTop + 1, mz0 + 11, pal.mapRed(mx1, yTop, mz0), 'silk');
  // Rolled scroll ends weighting parchment flat
  g.box(mx0 - 1, yTop + 1, mz0, mx0, yTop + 2, mz1, pal.mapParchment, 'fabric');
  g.box(mx1, yTop + 1, mz0, mx1 + 1, yTop + 2, mz1, pal.mapParchment, 'fabric');

  // Brass inkwell + quill + crusty bread loaf & cheese wedge
  g.box(x0 + 23, yTop + 1, z0 + 3, x0 + 26, yTop + 3, z0 + 6, pal.brass, 'brass');
  drawBeam6(g, [x0 + 25, yTop + 3, z0 + 4], [x0 + 27, yTop + 8, z0 + 2], 0.55, 0.55, pal.bedCream, 'silk');
  g.ellipsoid(x0 + 24, yTop + 2.2, z0 + 14, 3.6, 2.0, 2.6, pal.bread, 'endgrain');
  g.box(x0 + 19, yTop + 1, z0 + 19, x0 + 23, yTop + 3, z0 + 21, pal.cheese, 'glaze');

  // Cozy warm brass trail lantern seated cleanly on far-left rear crate corner
  const lx = x0 + 4;
  const lz = z0 + 2;
  g.box(lx - 2, yTop + 1, lz - 2, lx + 2, yTop + 2, lz + 2, pal.brass, 'brass');
  g.box(lx - 1, yTop + 3, lz - 1, lx + 1, yTop + 8, lz + 1, pal.lanternGlow, 'emissive_rune');
  g.box(lx - 2, yTop + 9, lz - 2, lx + 2, yTop + 10, lz + 2, pal.iron, 'iron');
  g.set(lx, yTop + 11, lz, pal.brass(lx, yTop + 11, lz), 'brass');
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Grounded organic mossy clearing apron (y = 0..1)
  buildCampApron(g, pal);

  // 2. Central stone fire-ring, glowing coals, iron tripod & stew-kettle
  buildFireRingAndTripod(g, CX, CZ, pal);

  // 3. Slatted weathered-timber groundsheet pallet + oiled canvas + TWIN rolled bedrolls!
  const px0 = 18;
  const pz0 = 28;
  // Low sleepers resting firmly on y = 1
  for (let x = px0; x <= px0 + 38; x += 12) {
    g.box(x, 1, pz0, x + 2, 2, pz0 + 40, pal.timberDark, 'timber');
  }
  // Slatted deck planks + oiled canvas mat
  for (let z = pz0; z <= pz0 + 40; z += 4) {
    g.box(px0 - 1, 3, z, px0 + 39, 3, z + 2, pal.timber, 'timber');
  }
  g.box(px0, 3, pz0 + 1, px0 + 38, 3, pz0 + 39, pal.oilcloth, 'fabric');

  // Twin wool bedrolls: crimson-cream & cobalt-ochre
  drawBedroll(g, px0 + 2, pz0 + 3, 35, 16, true, pal);
  drawBedroll(g, px0 + 21, pz0 + 5, 34, 15, false, pal);

  // Propped russet leather adventurer backpack resting against pallet corner
  buildAdventurerBackpack(g, px0 + 6, 2, pz0 + 44, pal);

  // 4. Weathered timber crate field table with unrolled map scroll & trail lantern!
  buildCrateMapTable(g, 89, 2, 34, pal);

  // 5. Split-log bench on stone chocks opposite fire (south-east side) + sword & mug
  for (const lx of [58, 92]) {
    g.box(lx - 3, 1, 90, lx + 3, 5, 98, pal.stone, 'stone');
  }
  // Bark-on split log seat with bright endgrain cut faces
  for (let x = 52; x <= 98; x += 1) {
    const isEnd = x <= 53 || x >= 97;
    for (let dy = 0; dy <= 5; dy += 1) {
      for (let dz = 0; dz <= 9; dz += 1) {
        if (dy >= 4 || Math.hypot((dy - 4) * 1.4, dz - 4.5) <= 4.7) {
          g.set(x, 6 + dy, 89 + dz, isEnd ? pal.endgrain(x, 6 + dy, 89 + dz) : pal.bark(x, 6 + dy, 89 + dz), isEnd ? 'endgrain' : 'timber');
        }
      }
    }
  }
  // Small glazed travel mug on bench
  g.box(86, 11, 92, 88, 14, 94, pal.ceramic, 'glaze');
  g.set(89, 12, 93, pal.ceramic(89, 12, 93), 'glaze');
  // Iron-hilted adventurer broadsword leaned securely against log end!
  drawBeam6(g, [101, 1, 91], [96, 22, 94], 0.9, 0.85, pal.steel, 'iron');
  g.box(94, 21, 92, 99, 22, 96, pal.brass, 'brass');
  drawBeam6(g, [96, 22, 94], [95, 29, 95], 0.85, 0.8, pal.leather, 'fur');
  g.set(95, 30, 95, pal.brass(95, 30, 95), 'brass');

  // 6. Neatly stacked split firewood pile near fire-ring (-X/+Z quadrant)
  for (let row = 0; row < 3; row += 1) {
    const count = 4 - row;
    for (let i = 0; i < count; i += 1) {
      const lx = 34 + i * 5 + row * 2;
      const ly = 3 + row * 3;
      for (let z = 82; z <= 96; z += 1) {
        const isEnd = z === 82 || z === 96;
        g.ellipsoid(lx, ly, z, 2.0, 1.8, 0.5, isEnd ? pal.endgrain : pal.bark, isEnd ? 'endgrain' : 'timber');
      }
    }
  }

  // 7. Rustic trailside lantern post marker framing camp silhouette at y = 67 (~2.09m!)
  const mpX = 114;
  const mpZ = 76;
  g.box(mpX - 4, 0, mpZ - 4, mpX + 4, 4, mpZ + 4, pal.stoneMoss, 'stone');
  g.box(mpX - 2, 0, mpZ - 2, mpX + 2, 65, mpZ + 2, pal.timberDark, 'timber');
  g.box(mpX - 3, 65, mpZ - 3, mpX + 3, 67, mpZ + 3, pal.brass, 'brass');
  // Crossarm & pointed arrow trail-signboard with cream band + hanging brass camp lantern
  g.box(mpX - 18, 56, mpZ - 1, mpX + 2, 58, mpZ + 1, pal.timber, 'timber');
  g.box(mpX + 2, 48, mpZ - 1, mpX + 12, 53, mpZ + 1, pal.timber, 'timber');
  g.box(mpX + 13, 49, mpZ - 1, mpX + 14, 52, mpZ + 1, pal.timber, 'timber');
  g.box(mpX + 15, 50, mpZ, mpX + 16, 51, mpZ, pal.timber, 'timber');
  g.box(mpX + 4, 50, mpZ + 1, mpX + 11, 51, mpZ + 1, pal.bedCream, 'fabric');
  drawBeam6(g, [mpX - 12, 46, mpZ], [mpX - 2, 56, mpZ], 0.9, 0.9, pal.timberDark, 'timber');
  strand(g, [[mpX - 16, 56, mpZ], [mpX - 16, 50, mpZ]], pal.iron, 0, 'iron');
  g.box(mpX - 18, 48, mpZ - 2, mpX - 14, 49, mpZ + 2, pal.iron, 'iron');
  g.box(mpX - 17, 42, mpZ - 1, mpX - 15, 47, mpZ + 1, pal.lanternGlow, 'emissive_rune');
  g.box(mpX - 18, 41, mpZ - 2, mpX - 14, 41, mpZ + 2, pal.iron, 'iron');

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
