/**
 * @file src/content/packs/buildings_rural/regional_steppe_nomad/reg_stp_khan_ger_pavilion.js
 * Steppe Nomad Regional Landmark 1/4: `reg_stp_khan_ger_pavilion`
 * (Khanate Royal Ger Pavilion / 汗廷毛毡金顶穹帐)
 *
 * Grand Steppe Nomad Khanate felt-and-lattice royal ger/yurt pavilion
 * (~7.2m x 7.2m x 5.2m tall) sculpted at 0.0625m micro-voxel precision:
 * - Stepped circular river-cobble and timber dais plinth grounded cleanly at y = 0.
 * - Cylindrical painted willow khana lattice wall wrapped in heavy wool felt panels,
 *   dark oiled leather splash apron, braided horsehair tension girth bands, and an
 *   embroidered crimson, ochre, and cobalt endless-knot decorative frieze.
 * - Exposed vermilion-lacquered uni rafter tails supporting a subtly domed sloped
 *   felt roof with decorative shoulder cloud-collar gores, folded smoke-flap (orkh),
 *   and heavy diagonal braided rope cross-straps (ooch).
 * - Open carved wooden toono smoke-crown wheel with crossed arched spokes, brass
 *   khan flame finial, interior twin bagana pillars, and glowing hearth embers.
 * - Ornate arched wooden portico entrance door (haalga) with recessed double
 *   vermilion panels, brass boss studs, glowing lattice transom, stone threshold
 *   stair, and woven crimson-cobalt geometric threshold rug.
 * - Flanking twin yak-tail horsehair tuk standards mounted on stone socket plinths
 *   with brass bell-disks, silver-white cascading horsehair tufts, silk ribbons,
 *   and gilded spear-flame finials.
 * - Grounded ceremonial tripod fire brazier and brass-hooped airag milk cask.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_stp_khan_ger_pavilion';

const VS = 0.0625;
const DIM_X = 132;
const DIM_Y = 92;
const DIM_Z = 132;
const CX = 66;
const CZ = 64;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'thatch',
  'fabric',
  'silk',
  'fur',
  'brass',
  'iron',
  'emissive_rune',
]);

export const facadePlan = Object.freeze({
  a: 10,
  b: 122,
  c: 9,
  d: 122,
  grade: 5,
  plate: 35,
  crownTopY: 82,
});

export const spec = Object.freeze({
  id: entryId,
  name: '汗廷毛毡金顶穹帐',
  nameEn: 'Khanate Royal Ger Pavilion',
  lore: '草原汗廷至高王帐，阶梯圆石台基上环立朱漆柳编栅墙与刺绣赤赭长卷带，白毡穹顶覆以云纹围幔与交叉马鬃绳缆，顶开朱轮套脑烟窗并立双柄牦尾苏勒德旌旗。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 1,
  footprintW: 6.9375,
  footprintD: 7.375,
  wallHeightM: 2.1875,
  totalHeightM: 5.1875,
  roofStyle: 'domed_felt_ger_toono_crown',
  massingTopology: 'cylindrical_dais_dome_portico_twin_standards',
  signatureFeature: 'carved_toono_wheel_embroidered_frieze_and_yak_tail_tuk_standards',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'steppe_grassland',
    'windscar_prairie',
    'wind_grassland',
    'windward_meadows',
  ]),
  tags: Object.freeze([
    'regional',
    'steppe',
    'nomad',
    'khanate',
    'ger',
    'yurt',
    'pavilion',
    'landmark',
    'buildings_rural',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ger_entrance',
    role: 'door_entry',
    position: Object.freeze({ x: 0, y: 0.3125, z: 3.125 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_ger_brazier',
    role: 'hearth',
    position: Object.freeze({ x: 1.5, y: 0.875, z: 3.125 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 7.1875,
  depthM: 7.1875,
  storeyHeightsM: Object.freeze([3.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_ger_entrance', offsetM: Object.freeze([0, 0.3125, 3.125]), widthM: 1.25, heightM: 1.5 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-3.59, -3.59]),
    Object.freeze([3.59, -3.59]),
    Object.freeze([3.59, 3.59]),
    Object.freeze([-3.59, 3.59]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'dais', materialKey: 'ashlar' }),
    Object.freeze({ zone: 'felt_wall', materialKey: 'fabric' }),
    Object.freeze({ zone: 'frieze', materialKey: 'silk' }),
    Object.freeze({ zone: 'lattice', materialKey: 'timber' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'sock_ger_brazier', kind: 'brazier', offsetM: Object.freeze([1.5, 0.875, 3.125]) }),
  ]),
  awningClearanceM: 2.0,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam guaranteeing zero diagonal breaks under ground pruning. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.6));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.2) {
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
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.12 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function drawDisk(g, cx, y, cz, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15 && g.inBounds(cx + dx, y, cz + dz)) {
        g.set(cx + dx, y, cz + dz, evalCol(colFn, cx + dx, y, cz + dz), matKey);
      }
    }
  }
}

function createPalettes() {
  return {
    cobbleXZ: paint('ashlar', 0x77736a, { plane: 'xz', blockW: 6, blockD: 5, variance: 0.12 }),
    stoneStep: paint('ashlar', 0x898377, { plane: 'xy', courseH: 3, blockW: 8, variance: 0.09 }),
    stoneDark: paint('ashlar', 0x5c5851, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.10 }),
    deckTimber: paint('timber', 0x8c633b, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.09 }),
    feltCream: paint('plaster', 0xe2d8c5, { plane: 'xz', variance: 0.06 }),
    feltWarm: paint('plaster', 0xd7c9b0, { plane: 'xy', variance: 0.07 }),
    feltShadow: paint('plaster', 0xc4b498, { plane: 'xy', variance: 0.07 }),
    vermilion: paint('timber', 0xa62c22, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 }),
    vermilionDark: paint('timber', 0x781c16, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.08 }),
    crimsonFelt: paint('silk', 0x8f2222, { variance: 0.08 }),
    ochreGold: paint('silk', 0xcf942c, { variance: 0.08 }),
    cobaltSilk: paint('silk', 0x244e88, { variance: 0.08 }),
    turquoiseTrim: paint('silk', 0x2b7e82, { variance: 0.08 }),
    darkLeather: paint('plaster', 0x4b3324, { plane: 'xy', variance: 0.09 }),
    horsehairRope: paint('thatch', 0x3b312a, { plane: 'xy', courseH: 2, blockW: 5, variance: 0.10 }),
    tanRope: paint('thatch', 0xa88a58, { plane: 'xy', courseH: 2, blockW: 5, variance: 0.09 }),
    yakCream: paint('fur', 0xddd4c2, { variance: 0.09 }),
    yakTip: paint('fur', 0x524942, { variance: 0.10 }),
    oakDark: paint('timber', 0x533822, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb68a58, { variance: 0.09 }),
    brass: paint('metal', 0xc89a3d, { variance: 0.07 }),
    brassDark: paint('metal', 0x936e28, { variance: 0.08 }),
    iron: paint('metal', 0x3e424a, { variance: 0.08 }),
    ember: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xff9b2f : 0xffd268),
    lanternGlow: (x, y, z) => (((x + y) & 1) === 0 ? 0xffb347 : 0xffe08a),
  };
}

/** Draw the circular embroidered steppe endless-knot frieze pattern. */
function friezePattern(u, v) {
  // v in 0..7 (8 voxels tall)
  if (v === 0 || v === 7) return 'gold';
  if (v === 1 || v === 6) return 'cobalt';
  const m = ((u % 10) + 10) % 10;
  const vr = v - 1; // 1..4 inside
  // Stepped diamond meander motif
  if ((vr === 1 || vr === 4) && m >= 1 && m <= 7) return 'ochre';
  if ((vr === 2 || vr === 3) && (m === 1 || m === 7)) return 'ochre';
  if ((vr === 2 || vr === 3) && (m === 3 || m === 5)) return 'cream';
  if ((vr === 2 || vr === 3) && m === 4) return 'turquoise';
  return 'crimson';
}

/** Build a yak-tail horsehair tuk standard cleanly grounded on a stepped stone plinth. */
function buildTukStandard(g, px, pz, pal, windDir = 1) {
  // Stepped stone socket base (y = 0..6)
  for (let y = 0; y <= 1; y += 1) drawDisk(g, px, y, pz, 4.2, pal.cobbleXZ, 'stone');
  for (let y = 2; y <= 4; y += 1) drawDisk(g, px, y, pz, 3.0, pal.stoneStep, 'ashlar');
  drawDisk(g, px, 5, pz, 2.0, pal.stoneDark, 'ashlar');
  drawDisk(g, px, 6, pz, 1.5, pal.brassDark, 'brass');

  // Iron-banded lacquered hardwood lance pole (y = 0..71)
  for (let y = 0; y <= 70; y += 1) {
    const isBand = y === 14 || y === 28 || y === 42 || y === 55;
    const mat = isBand ? 'iron' : 'timber';
    const col = isBand ? pal.iron : pal.vermilionDark;
    g.set(px, y, pz, evalCol(col, px, y, pz), mat);
    if (y <= 46) {
      g.set(px + 1, y, pz, evalCol(col, px + 1, y, pz), mat);
      g.set(px, y, pz + 1, evalCol(col, px, y, pz + 1), mat);
    }
  }

  // Flared brass umbrella bell-disk & horsehair socket collar (y = 58..64)
  drawDisk(g, px, 60, pz, 2.0, pal.brassDark, 'brass');
  drawDisk(g, px, 61, pz, 3.2, pal.brass, 'brass');
  drawDisk(g, px, 62, pz, 4.3, pal.brass, 'brass');
  drawDisk(g, px, 63, pz, 3.1, pal.brass, 'brass');
  drawDisk(g, px, 64, pz, 1.8, pal.brassDark, 'brass');

  // Cascading silver-white yak-tail horsehair tufts welded directly underneath bell-disk
  const strands = 14;
  for (let i = 0; i < strands; i += 1) {
    const a = (i / strands) * Math.PI * 2;
    const rTop = i % 2 === 0 ? 3.5 : 2.2;
    const len = i % 3 === 0 ? 18 : 14;
    const swayEnd = windDir * (i % 2 === 0 ? 2.6 : 1.6);
    const sx = Math.round(px + Math.cos(a) * rTop);
    const sz = Math.round(pz + Math.sin(a) * rTop);
    // Anchor cell into solid bell-disk at y=62
    g.set(sx, 62, sz, evalCol(pal.brass, sx, 62, sz), 'brass');
    drawBeam(
      g,
      [sx, 61, sz],
      [Math.round(sx + swayEnd), 61 - len, Math.round(sz + 1.0)],
      0.7,
      0.5,
      (x, y, z) => (y < 61 - len + 4 ? pal.yakTip(x, y, z) : pal.yakCream(x, y, z)),
      'fur'
    );
  }

  // Upper collar & twin fluttering cobalt/crimson silk ribbons
  drawDisk(g, px, 56, pz, 1.7, pal.cobaltSilk, 'silk');
  drawBeam(g, [px + windDir, 56, pz], [px + windDir * 10, 48, pz + 2], 0.55, 0.45, pal.cobaltSilk, 'silk');
  drawBeam(g, [px + windDir, 55, pz], [px + windDir * 10, 47, pz + 2], 0.55, 0.45, pal.crimsonFelt, 'silk');
  drawBeam(g, [px + windDir, 57, pz + 1], [px + windDir * 8, 52, pz + 3], 0.5, 0.4, pal.ochreGold, 'silk');

  // Brass crescent & flame spear finial (y = 65..76)
  for (let y = 65; y <= 76; y += 1) {
    const r = y < 68 ? 1.0 : y < 72 ? 1.3 : y < 75 ? 0.7 : 0.4;
    drawDisk(g, px, y, pz, r, pal.brass, 'brass');
  }
  // Crescent horns flanking y = 67..71
  for (const s of [-1, 1]) {
    drawBeam(g, [px, 67, pz], [px + s * 3, 69, pz], 0.55, 0.5, pal.brass, 'brass');
    drawBeam(g, [px + s * 3, 69, pz], [px + s * 2, 72, pz], 0.5, 0.45, pal.brass, 'brass');
  }
}

/** Ceremonial iron tripod fire brazier beside the front entry step. */
function buildCeremonialBrazier(g, bx, bz, pal) {
  const bowlY = 11;
  // Grounded splayed tripod legs
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    drawBeam(
      g,
      [bx + Math.cos(a) * 4.5, 0, bz + Math.sin(a) * 4.5],
      [bx + Math.cos(a) * 2.2, bowlY, bz + Math.sin(a) * 2.2],
      0.7,
      0.65,
      pal.iron,
      'iron'
    );
  }
  // Cross ring brace
  for (let s = 0; s < 16; s += 1) {
    const a0 = (s / 16) * Math.PI * 2;
    const a1 = ((s + 1) / 16) * Math.PI * 2;
    drawBeam(
      g,
      [bx + Math.cos(a0) * 3.1, 6, bz + Math.sin(a0) * 3.1],
      [bx + Math.cos(a1) * 3.1, 6, bz + Math.sin(a1) * 3.1],
      0.5,
      0.5,
      pal.iron,
      'iron'
    );
  }
  // Solid iron fire bowl + brass decorative rim (strict 6-connected flare)
  drawDisk(g, bx, bowlY - 1, bz, 2.8, pal.iron, 'iron');
  drawDisk(g, bx, bowlY, bz, 3.8, pal.iron, 'iron');
  drawDisk(g, bx, bowlY + 1, bz, 3.9, pal.iron, 'iron');
  for (let y = bowlY + 1; y <= bowlY + 3; y += 1) {
    const rr = 3.6 + (y - bowlY - 1) * 0.22;
    for (let s = 0; s < 32; s += 1) {
      const a0 = (s / 32) * Math.PI * 2;
      const a1 = ((s + 1) / 32) * Math.PI * 2;
      drawBeam(
        g,
        [Math.round(bx + Math.cos(a0) * rr), y, Math.round(bz + Math.sin(a0) * rr)],
        [Math.round(bx + Math.cos(a1) * rr), y, Math.round(bz + Math.sin(a1) * rr)],
        0.55,
        0.55,
        y === bowlY + 3 ? pal.brass : pal.iron,
        y === bowlY + 3 ? 'brass' : 'iron'
      );
    }
  }
  // Glowing ember mound seated solidly inside the bowl
  for (let y = bowlY + 1; y <= bowlY + 5; y += 1) {
    const er = Math.max(0.8, 3.0 - (y - bowlY - 1) * 0.55);
    drawDisk(g, bx, y, bz, er, pal.ember, 'emissive_rune');
  }
}

/** Staved mare's milk (airag) cask on stone chocks. */
function buildAiragCask(g, cx, cz, pal) {
  // Grounded stone chocks
  g.box(cx - 4, 0, cz - 2, cx - 2, 1, cz + 2, pal.stoneDark, 'stone');
  g.box(cx + 2, 0, cz - 2, cx + 4, 1, cz + 2, pal.stoneDark, 'stone');
  // Barrel staves
  for (let dy = 0; dy <= 11; dy += 1) {
    const t = dy / 11;
    const r = 3.3 + Math.sin(t * Math.PI) * 0.7;
    const isHoop = dy === 1 || dy === 5 || dy === 9;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.1) {
          const rim = d >= r - 0.85;
          if (dy === 11 && !rim) {
            g.set(cx + dx, 1 + dy - 1, cz + dz, evalCol(pal.endgrain, cx + dx, dy, cz + dz), 'endgrain');
          } else if (isHoop && rim) {
            g.set(cx + dx, 1 + dy, cz + dz, evalCol(pal.brassDark, cx + dx, dy, cz + dz), 'brass');
          } else {
            g.set(cx + dx, 1 + dy, cz + dz, evalCol(pal.oakDark, cx + dx, dy, cz + dz), 'timber');
          }
        }
      }
    }
  }
  // Wooden bung handle cap
  g.box(cx - 1, 11, cz - 1, cx + 1, 12, cz + 1, pal.brass, 'brass');
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Stepped circular river-cobble dais & timber floor deck (y = 0..4)
  for (let dz = -56; dz <= 56; dz += 1) {
    for (let dx = -56; dx <= 56; dx += 1) {
      const r = Math.hypot(dx, dz);
      const px = CX + dx;
      const pz = CZ + dz;
      if (r <= 53.5) {
        g.set(px, 0, pz, pal.cobbleXZ(px, 0, pz), 'stone');
      } else if (r <= 55.2 && hash2(dx >> 1, dz >> 1, 7) > 0.35) {
        g.set(px, 0, pz, pal.stoneDark(px, 0, pz), 'stone');
      }
      if (r <= 51.5) {
        g.set(px, 1, pz, pal.stoneStep(px, 1, pz), 'ashlar');
        g.set(px, 2, pz, pal.stoneStep(px, 2, pz), 'ashlar');
      }
      if (r <= 49.0) {
        g.set(px, 3, pz, pal.stoneDark(px, 3, pz), 'ashlar');
        g.set(px, 4, pz, pal.deckTimber(px, 4, pz), 'timber');
      }
    }
  }

  // Interior dark shadow hearth pad + circular iron hearth stove + glowing embers
  drawDisk(g, CX, 5, CZ - 2, 9.5, pal.stoneDark, 'ashlar');
  drawDisk(g, CX, 6, CZ - 2, 6.2, pal.iron, 'iron');
  drawDisk(g, CX, 7, CZ - 2, 4.8, pal.ember, 'emissive_rune');
  drawDisk(g, CX, 8, CZ - 2, 3.0, pal.ember, 'emissive_rune');

  // 2. Cylindrical painted lattice wall (khana) & heavy felt wrap (y = 5..34)
  for (let y = 5; y <= 34; y += 1) {
    for (let dz = -49; dz <= 49; dz += 1) {
      for (let dx = -49; dx <= 49; dx += 1) {
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx); // +PI/2 is +Z front door
        const px = CX + dx;
        const pz = CZ + dz;
        const deg = (angle * 180) / Math.PI;
        const u = Math.round(((angle + Math.PI) / (Math.PI * 2)) * 280);

        // Inner solid felt wall shell (r = 43.2..46.8)
        if (r >= 43.2 && r <= 46.8) {
          // Leave gallery lattice recess bays exposed every 60 degrees (skip front door arc)
          const sectorPos = ((deg + 360 + 20) % 60) - 30;
          const isFrontDoorArc = Math.abs(deg - 90) < 22;
          const isLatticeBay = !isFrontDoorArc && y >= 13 && y <= 22 && Math.abs(sectorPos) < 11;

          if (isLatticeBay && r >= 45.4) {
            // Criss-cross vermilion willow khana latticework solidly backed by feltShadow
            const d1 = ((u + y) % 5 + 5) % 5;
            const d2 = ((u - y) % 5 + 5) % 5;
            if (d1 === 0 || d2 === 0 || y === 13 || y === 22) {
              g.set(px, y, pz, pal.vermilion(px, y, pz), 'timber');
            } else if (r < 46.1) {
              g.set(px, y, pz, pal.feltShadow(px, y, pz), 'fabric');
            }
          } else if (y <= 9) {
            // Dark oiled leather splash apron guarding wall base
            g.set(px, y, pz, pal.darkLeather(px, y, pz), 'fur');
          } else if (y >= 25 && y <= 32) {
            // Embroidered crimson, ochre, cobalt & cream decorative band
            const pat = friezePattern(u, y - 25);
            if (pat === 'gold') g.set(px, y, pz, pal.brass(px, y, pz), 'brass');
            else if (pat === 'cobalt') g.set(px, y, pz, pal.cobaltSilk(px, y, pz), 'silk');
            else if (pat === 'ochre') g.set(px, y, pz, pal.ochreGold(px, y, pz), 'silk');
            else if (pat === 'cream') g.set(px, y, pz, pal.feltCream(px, y, pz), 'fabric');
            else if (pat === 'turquoise') g.set(px, y, pz, pal.turquoiseTrim(px, y, pz), 'silk');
            else g.set(px, y, pz, pal.crimsonFelt(px, y, pz), 'fabric');
          } else if (isLatticeBay) {
            // Deep recessed felt behind lattice slats
            g.set(px, y, pz, pal.feltShadow(px, y, pz), 'fabric');
          } else {
            // Main heavy sunlit cream wool felt wall panels with vertical seam ribs
            const isSeam = u % 28 === 0;
            const col = isSeam ? pal.feltShadow(px, y, pz) : pal.feltWarm(px, y, pz);
            g.set(px, y, pz, col, 'fabric');
          }
        }

        // Raised outer decorative relief rings: braided girth cables (bus) + frieze beads
        if (r > 46.8 && r <= 48.0) {
          const isFrontDoorArc = Math.abs(deg - 90) < 18;
          if (!isFrontDoorArc) {
            if (y === 10 || y === 24) {
              // Dark braided horsehair rope band with rhythmic ochre clasp studs
              const isClasp = u % 20 === 0;
              g.set(px, y, pz, isClasp ? pal.brass(px, y, pz) : pal.horsehairRope(px, y, pz), isClasp ? 'brass' : 'thatch');
            } else if (y === 33) {
              // Upper eave girth cable in braided ochre-tan rope
              g.set(px, y, pz, pal.tanRope(px, y, pz), 'thatch');
            } else if (y === 25 || y === 32) {
              // Brass bead molding framing the embroidered band
              if (u % 3 !== 0) g.set(px, y, pz, pal.brassDark(px, y, pz), 'brass');
            }
          }
        }

        // Carved wooden eave plate collar & exposed rafter ring (y = 33..35)
        if (y === 34 && r >= 44.5 && r <= 49.0) {
          const isRafter = u % 8 <= 2;
          g.set(px, y, pz, isRafter ? pal.vermilion(px, y, pz) : pal.feltShadow(px, y, pz), isRafter ? 'timber' : 'fabric');
        }
      }
    }
  }

  // 3. Exposed radiating painted uni roof poles + twin interior bagana pillars
  for (const sx of [-10, 10]) {
    const bx = CX + sx;
    const bz = CZ - 2;
    drawDisk(g, bx, 5, bz, 2.2, pal.stoneStep, 'ashlar');
    drawBeam(g, [bx, 5, bz], [bx, 68, bz], 1.5, 1.35, pal.vermilion, 'timber');
    drawDisk(g, bx, 12, bz, 1.9, pal.brass, 'brass');
    drawDisk(g, bx, 64, bz, 1.9, pal.brass, 'brass');
  }

  const uniCount = 24;
  for (let i = 0; i < uniCount; i += 1) {
    const a = (i / uniCount) * Math.PI * 2;
    drawBeam(
      g,
      [CX + Math.cos(a) * 48.2, 33.8, CZ + Math.sin(a) * 48.2],
      [CX + Math.cos(a) * 12.8, 66.0, CZ + Math.sin(a) * 12.8],
      0.7,
      0.65,
      pal.vermilion,
      'timber'
    );
  }

  // 4. Domed sloped felt roof (r = 12..50.5, y = 34..69)
  const roofCurve = (r) => {
    const t = clamp((r - 12.5) / 38.0, 0, 1);
    return 35.0 + 32.0 * Math.pow(1 - t, 0.88);
  };

  for (let dz = -52; dz <= 52; dz += 1) {
    for (let dx = -52; dx <= 52; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 12.2 || r > 50.8) continue;
      const angle = Math.atan2(dz, dx);
      const u = Math.round(((angle + Math.PI) / (Math.PI * 2)) * 280);
      const yTop = Math.round(roofCurve(r));
      const yBot = yTop - 2;
      const px = CX + dx;
      const pz = CZ + dz;
      const isGoreSeam = u % 23 === 0;
      const isFrontOver = Math.abs((angle * 180) / Math.PI - 90) < 16;

      for (let y = yBot; y <= yTop; y += 1) {
        if (y === yTop) {
          // Outer domed felt + ornate shoulder cloud-collar & scalloped eave valance
          if (r >= 45.2 && !isFrontOver) {
            const scallop = Math.sin(angle * 24) * 0.9;
            if (r >= 48.8 + scallop) g.set(px, y, pz, pal.ochreGold(px, y, pz), 'silk');
            else if (r >= 46.8) g.set(px, y, pz, pal.crimsonFelt(px, y, pz), 'fabric');
            else g.set(px, y, pz, pal.cobaltSilk(px, y, pz), 'silk');
          } else if (r >= 17.5 && r <= 27.5) {
            // Iconic Mongolian ulzy / cloud-collar deever ring around the upper crown
            const lotus = Math.abs(Math.sin(angle * 6)) * 3.8;
            if (r <= 21.8 + lotus && r >= 18.0) {
              const band = r > 20.6 + lotus ? 'gold' : r > 19.6 + lotus ? 'cobalt' : 'crimson';
              if (band === 'gold') g.set(px, y, pz, pal.ochreGold(px, y, pz), 'silk');
              else if (band === 'cobalt') g.set(px, y, pz, pal.cobaltSilk(px, y, pz), 'silk');
              else g.set(px, y, pz, pal.crimsonFelt(px, y, pz), 'fabric');
            } else {
              g.set(px, y, pz, isGoreSeam ? pal.feltShadow(px, y, pz) : pal.feltCream(px, y, pz), 'fabric');
            }
          } else {
            g.set(px, y, pz, isGoreSeam ? pal.feltShadow(px, y, pz) : pal.feltCream(px, y, pz), 'fabric');
          }
        } else {
          // Solid underside felt backing
          g.set(px, y, pz, pal.feltWarm(px, y, pz), 'fabric');
        }
      }
      // Hanging vertical eave valance skirt lip (y = 33..35)
      if (r >= 49.0 && r <= 50.6 && !isFrontOver) {
        const drop = Math.sin(angle * 24) > 0.1 ? 33 : 34;
        for (let y = drop; y <= 35; y += 1) {
          g.set(px, y, pz, y === drop ? pal.ochreGold(px, y, pz) : pal.crimsonFelt(px, y, pz), y === drop ? 'silk' : 'fabric');
        }
      }
    }
  }

  // Heavy braided diagonal roof cross-straps (ooch) tying crown to wall base
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    drawBeam(
      g,
      [CX + Math.cos(a) * 14.0, 68.5, CZ + Math.sin(a) * 14.0],
      [CX + Math.cos(a) * 48.0, 35.8, CZ + Math.sin(a) * 48.0],
      0.7,
      0.7,
      pal.horsehairRope,
      'thatch'
    );
    drawBeam(
      g,
      [CX + Math.cos(a) * 48.0, 35.8, CZ + Math.sin(a) * 48.0],
      [CX + Math.cos(a) * 47.6, 24.0, CZ + Math.sin(a) * 47.6],
      0.6,
      0.6,
      pal.horsehairRope,
      'thatch'
    );
  }

  // Folded-back quilted felt wind-flap (orkh) draped cleanly on north (-Z) shoulder
  for (let dz = -32; dz <= -14; dz += 1) {
    const t = (-dz - 14) / 18;
    const hw = Math.round(7 + t * 11);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const r = Math.hypot(dx, dz);
      const ry = Math.round(roofCurve(r)) + 1;
      const isOuter = Math.abs(dx) >= hw - 1 || dz === -32 || dz === -14;
      const isInnerBorder = Math.abs(dx) === hw - 2 || dz === -31 || dz === -15;
      const col = isOuter ? pal.crimsonFelt : isInnerBorder ? pal.ochreGold : pal.feltCream;
      const mat = isOuter ? 'fabric' : isInnerBorder ? 'silk' : 'fabric';
      g.set(CX + dx, ry, CZ + dz, col(CX + dx, ry, CZ + dz), mat);
      g.set(CX + dx, ry + 1, CZ + dz, col(CX + dx, ry + 1, CZ + dz), mat);
    }
  }
  // Braided tie-ropes securing folded orkh flap corners down to rear wall girth
  for (const s of [-1, 1]) {
    const fx = CX + s * 17;
    const fz = CZ - 31;
    const fy = Math.round(roofCurve(Math.hypot(17, 31))) + 1;
    drawBeam(g, [fx, fy, fz], [CX + s * 24, 34, CZ - 42], 0.55, 0.55, pal.horsehairRope, 'thatch');
    drawBeam(g, [CX + s * 24, 34, CZ - 42], [CX + s * 23, 24, CZ - 42], 0.55, 0.55, pal.horsehairRope, 'thatch');
  }

  // 5. Carved wooden toono smoke-crown wheel & brass khan flame finial (y = 65..82)
  for (let y = 65; y <= 71; y += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= 11.4 && r <= 14.2) {
          const isGold = y === 71 || y === 66;
          const mat = isGold ? 'brass' : 'timber';
          const col = isGold ? pal.brass : pal.vermilion;
          g.set(CX + dx, y, CZ + dz, col(CX + dx, y, CZ + dz), mat);
        }
      }
    }
  }
  // Inner concentric wheel hub ring at y = 73..74
  for (let y = 73; y <= 74; y += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= 4.4 && r <= 6.2) {
          g.set(CX + dx, y, CZ + dz, pal.ochreGold(CX + dx, y, CZ + dz), 'brass');
        }
      }
    }
  }
  // 4 thick arched bent-wood crossbars spanning over open smoke aperture
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2;
    const pts = 16;
    for (let s = 0; s <= pts; s += 1) {
      const t = s / pts;
      const rr = 13.0 * (1 - t);
      const ay = 70.0 + Math.sin(t * Math.PI * 0.5) * 6.0;
      const x0 = CX + Math.cos(a) * rr;
      const z0 = CZ + Math.sin(a) * rr;
      drawBeam(g, [x0, ay, z0], [x0, ay + 0.5, z0], 0.85, 0.85, pal.vermilion, 'timber');
    }
  }
  // Connect top cross center & erect gilded brass khan flame finial (y = 75..82)
  drawDisk(g, CX, 75, CZ, 2.2, pal.vermilionDark, 'timber');
  drawDisk(g, CX, 76, CZ, 2.0, pal.brass, 'brass');
  drawDisk(g, CX, 77, CZ, 1.5, pal.brass, 'brass');
  drawDisk(g, CX, 78, CZ, 1.1, pal.brass, 'brass');
  drawDisk(g, CX, 79, CZ, 1.4, pal.brass, 'brass');
  drawDisk(g, CX, 80, CZ, 0.9, pal.brass, 'brass');
  drawDisk(g, CX, 81, CZ, 0.6, pal.brass, 'brass');
  g.set(CX, 82, CZ, pal.brass(CX, 82, CZ), 'brass');

  // 6. Ornate arched wooden entrance door portico (haalga) facing +Z
  const dZ0 = CZ + 43;
  const dZ1 = CZ + 51;
  // Clear main portal recess before stamping crisp frame
  g.clearBox(CX - 9, 5, dZ0, CX + 9, 27, dZ1 + 2);
  // Heavy carved portico pilasters & threshold beam
  for (const s of [-1, 1]) {
    g.box(CX + s * 10, 5, dZ0, CX + s * 12, 29, dZ1, pal.vermilionDark, 'timber');
    g.box(CX + s * 12, 5, dZ0 + 2, CX + s * 13, 27, dZ1 - 1, pal.vermilion, 'timber');
    // Brass base shoes & capital bands
    g.box(CX + s * 10, 5, dZ0, CX + s * 13, 6, dZ1, pal.brassDark, 'brass');
    g.box(CX + s * 10, 26, dZ0, CX + s * 13, 27, dZ1, pal.brass, 'brass');
    // Carved upturned cloud-scroll bracket corbels
    g.box(CX + s * 13, 27, dZ1 - 3, CX + s * 15, 29, dZ1, pal.ochreGold, 'brass');
    g.box(CX + s * 14, 29, dZ1 - 2, CX + s * 16, 30, dZ1, pal.vermilion, 'timber');
  }
  // Ornate cusped arched lintel hood protruding out to dZ1 + 1
  for (let dx = -15; dx <= 15; dx += 1) {
    const ad = Math.abs(dx);
    const archPeak = Math.round(35 - (ad * ad) / 36);
    const archUnder = ad <= 9 ? Math.round(28 - (ad * ad) / 28) : 27;
    if (archPeak >= archUnder) {
      for (let y = Math.min(28, archUnder); y <= archPeak; y += 1) {
        const isTrim = y === archPeak || y === archUnder || ad === 15;
        const col = isTrim ? pal.brass : y >= archPeak - 2 ? pal.cobaltSilk : pal.vermilion;
        const mat = isTrim ? 'brass' : y >= archPeak - 2 ? 'silk' : 'timber';
        g.box(CX + dx, y, dZ0, CX + dx, y, dZ1 + (y === archPeak ? 1 : 0), col, mat);
      }
    }
  }
  // Carved threshold sill beam (y = 5..6)
  g.box(CX - 10, 5, dZ0, CX + 10, 6, dZ1 - 1, pal.oakDark, 'timber');

  // Deeply recessed double vermilion doors (z = dZ0 + 1 .. dZ0 + 2)
  g.box(CX - 9, 7, dZ0 + 1, CX + 9, 22, dZ0 + 2, pal.vermilion, 'timber');
  // Center seam & recessed ochre panels + brass stud bosses + iron ring knockers
  for (let y = 7; y <= 22; y += 1) {
    g.set(CX, y, dZ0 + 2, pal.oakDark(CX, y, dZ0 + 2), 'timber');
    g.set(CX, y, dZ0 + 3, pal.oakDark(CX, y, dZ0 + 3), 'timber');
  }
  for (const s of [-1, 1]) {
    const pcx = CX + s * 5;
    g.box(pcx - 3, 9, dZ0 + 3, pcx + 3, 20, dZ0 + 3, pal.vermilionDark, 'timber');
    g.box(pcx - 2, 10, dZ0 + 3, pcx + 2, 19, dZ0 + 3, pal.ochreGold, 'brass');
    g.box(pcx - 1, 11, dZ0 + 3, pcx + 1, 18, dZ0 + 3, pal.vermilion, 'timber');
    // Brass boss studs seated solidly on door face dZ0 + 3
    for (const sy of [8, 14, 21]) {
      g.set(pcx - 3, sy, dZ0 + 3, pal.brass(pcx - 3, sy, dZ0 + 3), 'brass');
      g.set(pcx + 3, sy, dZ0 + 3, pal.brass(pcx + 3, sy, dZ0 + 3), 'brass');
    }
    // Iron ring knocker
    g.box(CX + s * 2, 13, dZ0 + 3, CX + s * 2, 15, dZ0 + 4, pal.iron, 'iron');
    g.set(CX + s * 3, 14, dZ0 + 4, pal.iron(CX + s * 3, 14, dZ0 + 4), 'iron');
  }

  // Carved glowing lattice transom fanlight above doors (y = 23..27)
  g.box(CX - 8, 23, dZ0 + 1, CX + 8, 27, dZ0 + 1, pal.lanternGlow, 'emissive_rune');
  for (let dx = -8; dx <= 8; dx += 4) {
    g.box(CX + dx, 23, dZ0 + 2, CX + dx, 27, dZ0 + 2, pal.oakDark, 'timber');
  }
  g.box(CX - 8, 25, dZ0 + 2, CX + 8, 25, dZ0 + 2, pal.oakDark, 'timber');

  // Stepped stone threshold stair & woven geometric crimson-cobalt threshold rug
  g.box(CX - 13, 0, CZ + 49, CX + 13, 3, CZ + 53, pal.stoneStep, 'ashlar');
  g.box(CX - 13, 0, CZ + 53, CX + 13, 1, CZ + 56, pal.stoneDark, 'ashlar');
  // Low flanking stone cheek blocks
  for (const s of [-1, 1]) {
    g.box(CX + s * 13, 0, CZ + 49, CX + s * 15, 6, CZ + 53, pal.stoneStep, 'ashlar');
    g.box(CX + s * 13, 6, CZ + 49, CX + s * 15, 7, CZ + 53, pal.brassDark, 'brass');
  }
  // Woven threshold rug extending across flat entry ground (z = CZ+56 .. CZ+63 -> total Z <= 7.25m)
  for (let dz = 54; dz <= 62; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const px = CX + dx;
      const pz = CZ + dz;
      const adx = Math.abs(dx);
      const ry = dz <= 56 ? 2 : 0;
      if (dz === 62) {
        if (adx % 2 === 0) g.set(px, ry, pz, pal.feltCream(px, ry, pz), 'fabric');
      } else {
        const manh = adx + Math.abs(dz - 58) * 1.6;
        let col = pal.crimsonFelt;
        let mat = 'fabric';
        if (adx >= 10 || dz === 54 || dz === 61) {
          col = (dx + dz) % 2 === 0 ? pal.ochreGold : pal.cobaltSilk;
          mat = 'silk';
        } else if (manh < 3.0) {
          col = pal.ochreGold;
          mat = 'silk';
        } else if (manh < 5.8) {
          col = pal.cobaltSilk;
          mat = 'silk';
        } else if (manh < 7.2) {
          col = pal.feltCream;
          mat = 'fabric';
        }
        g.set(px, ry, pz, col(px, ry, pz), mat);
      }
    }
  }

  // Twin hanging crimson-and-brass lantern charms flanking the portico arch brackets
  for (const s of [-1, 1]) {
    const lx = CX + s * 15;
    const lz = dZ1 - 1;
    g.box(lx, 26, lz, lx, 27, lz, pal.iron, 'iron');
    g.box(lx - 1, 24, lz - 1, lx + 1, 25, lz + 1, pal.brass, 'brass');
    g.box(lx, 21, lz, lx, 23, lz, pal.lanternGlow, 'emissive_rune');
    g.box(lx - 1, 20, lz - 1, lx + 1, 20, lz + 1, pal.brassDark, 'brass');
  }

  // 7. Flanking twin yak-tail horsehair tuk standards widened for ~7.25m heroic framing
  buildTukStandard(g, CX - 45, CZ + 36, pal, 1);
  buildTukStandard(g, CX + 45, CZ + 36, pal, 1);

  // 8. Grounded ceremonial tripod fire brazier & airag mare's milk cask
  buildCeremonialBrazier(g, CX + 24, CZ + 49, pal);
  buildAiragCask(g, CX - 24, CZ + 49, pal);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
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
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    facadePlan,
    frontageSpec,
    interactionSockets,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  frontageSpec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
