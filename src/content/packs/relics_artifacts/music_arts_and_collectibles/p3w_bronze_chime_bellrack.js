/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_bronze_chime_bellrack.js
 * Wave P3A24 - Portable Musical Collectible (AtomicSpec v1 `item`):
 * `c11_col_bronze_chime_bellrack` - 青铜编钟手架
 * (Portable Two-Tier Arched Bronze Chime Bellrack with Pair of Mallets).
 *
 * Sculpted at 6mm voxel resolution (<= 0.010m, ~0.58m x 0.42m portable two-tier chime frame
 * resting directly on its sculpted black-walnut trestle feet at Y = 0 — NO welded base):
 *  - Carved black-walnut portable two-tier arched suspension frame with upturned scroll eaves,
 *    open arched trestle legs, and chased gilt-bronze corner brackets (`brass`).
 *  - Seven (7) graduated hollow-cavity bronze chime bells (3 upper treble, 4 lower alto/bass),
 *    each carved hollow via `g.clear`, fitted with a suspended gilt-bronze clapper, gilt-bronze
 *    hanging loop, acoustic relief studs, and verdigris patina veining.
 *  - Pair of turned walnut chime mallets with cream felt-padded soft heads resting on Y = 0.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_bronze_chime_bellrack';
export const entryId = id;

const VS = 0.006; // 6mm fine musical antique craft (<= 0.010m)
const DIM_X = 104; // 0.624m grid span
const DIM_Y = 76;  // 0.456m grid span
const DIM_Z = 38;  // 0.228m grid span
const CX = 52;
const CZ = 17;

const MAT_METAL = 'brass';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.558, 0.432, 0.168]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'chime',
      'percussion',
      'collectible',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function addHollowBronzeBell(g, bx, topY, height, baseR, lodLevel, P) {
  const bottomY = topY - height;
  // Gilt-bronze hanging loop & hook clasping the walnut beam above topY
  g.box(bx - 1, topY + 1, CZ - 1, bx + 1, topY + 4, CZ + 1, P.goldBright, MAT_METAL);
  if (lodLevel === 0) {
    g.clear(bx, topY + 2, CZ);
  }
  // Bell crown / suspension cannon neck
  g.box(bx - 2, topY - 1, CZ - 2, bx + 2, topY, CZ + 2, P.bronzeMid, MAT_METAL);

  // Tapered flared bronze bell body (topY - 2 down to bottomY)
  for (let y = bottomY; y <= topY - 2; y++) {
    const t = (topY - 2 - y) / Math.max(1, height - 2); // 0 at shoulder -> 1 at flared mouth
    const r = baseR * (0.58 + 0.42 * Math.pow(t, 0.82));
    const innerR = Math.max(0, r - 1.65);
    const ri = Math.ceil(r);
    const isReliefBand = y === bottomY + 1 || y === Math.round(bottomY + height * 0.48);
    const isBossRow = lodLevel === 0 && (y === Math.round(bottomY + height * 0.68) || y === Math.round(bottomY + height * 0.30));

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // Genuine hollow interior cavity carved via `g.clear`
        if (y < topY - 3 && d < innerR) {
          g.clear(bx + dx, y, CZ + dz);
          continue;
        }
        const ang = Math.atan2(dz, dx);
        const patinaVein = Math.sin(ang * 4 + y * 0.55) > 0.52;
        const bossStud = isBossRow && d >= r - 1.1 && Math.cos(ang * 6) > 0.65;
        let col;
        if (bossStud) col = P.goldBright;
        else if (isReliefBand) col = P.goldAged;
        else if (patinaVein) col = (y % 2 === 0) ? P.verdigrisDark : P.verdigrisLight;
        else col = (y <= bottomY + 2) ? P.bronzeBright : P.bronzeMid;
        g.set(bx + dx, y, CZ + dz, col, MAT_METAL);
      }
    }
  }

  // Suspended bronze bell clapper hanging inside the hollowed cavity
  g.box(bx, bottomY, CZ, bx, topY - 4, CZ, P.bronzeDark, MAT_METAL);
  g.box(bx - 1, bottomY - 1, CZ - 1, bx + 1, bottomY + 1, CZ + 1, P.goldBright, MAT_METAL);
}

function buildBronzeChimeBellrack(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Black walnut, ancient patina bronze, gilt brass & soft felt palette (>= 12 colors)
  const walnutDark = coarse(paint('timber', 0x2b1b13), 2);
  const walnutMid = coarse(paint('timber', 0x452b1d), 2);
  const walnutWarm = 0x63402c;
  const feltCream = 0xede3cc;
  const feltShade = 0xd1c2a3;
  const silkCrimson = 0x992622;

  const P = {
    bronzeDark: 0x5c421e,
    bronzeMid: 0x8f682f,
    bronzeBright: 0xb88b42,
    goldAged: 0xc99c3e,
    goldBright: 0xebbf54,
    verdigrisDark: 0x3b6e5e,
    verdigrisLight: 0x56947f,
  };

  const LEFT_X = 14;
  const RIGHT_X = 90;

  // ---------------------------------------------------------------------------
  // 1. Carved black-walnut portable two-tier arched trestle frame (no base slab!)
  // ---------------------------------------------------------------------------
  // Two open arched trestle legs resting directly on 4 sculpted scroll feet at Y = 0
  for (const lx of [LEFT_X, RIGHT_X]) {
    // Splayed front & rear walnut trestle feet (z = CZ - 10 .. CZ + 10)
    g.box(lx - 2, 0, CZ - 10, lx + 2, 3, CZ - 5, walnutDark);
    g.box(lx - 2, 0, CZ + 5, lx + 2, 3, CZ + 10, walnutDark);
    // Brass foot-tip shoes on all 4 ground contact points
    g.box(lx - 2, 0, CZ - 11, lx + 2, 2, CZ - 10, P.goldAged, MAT_METAL);
    g.box(lx - 2, 0, CZ + 10, lx + 2, 2, CZ + 11, P.goldAged, MAT_METAL);
    // Arched bridge connecting front & rear foot into upright post (open arch underneath!)
    g.box(lx - 2, 3, CZ - 8, lx + 2, 6, CZ + 8, walnutMid);
    g.clearBox(lx - 2, 0, CZ - 4, lx + 2, 3, CZ + 4);
    // Sculpted scroll knee brackets flanking upright post base
    g.box(lx - 2, 6, CZ - 5, lx + 2, 10, CZ + 5, walnutWarm);

    // Tapered octagonal walnut upright columns (y = 7..62)
    for (let y = 7; y <= 62; y++) {
      g.box(lx - 2, y, CZ - 2, lx + 2, y, CZ + 2, (y % 5 === 0) ? walnutWarm : walnutMid);
      if (lodLevel === 0) {
        g.clear(lx - 2, y, CZ - 2);
        g.clear(lx + 2, y, CZ - 2);
        g.clear(lx - 2, y, CZ + 2);
        g.clear(lx + 2, y, CZ + 2);
      }
    }
    // Chased gilt-bronze collar sleeves at lower beam & upper arch joints
    g.box(lx - 2, 33, CZ - 2, lx + 2, 37, CZ + 2, P.goldAged, MAT_METAL);
    g.box(lx - 2, 58, CZ - 2, lx + 2, 62, CZ + 2, P.goldBright, MAT_METAL);
  }

  // Slender rear stretcher tie-bar stabilizing the back trestle feet (y = 4..6, z = CZ - 8)
  g.box(LEFT_X + 2, 4, CZ - 9, RIGHT_X - 2, 6, CZ - 7, walnutDark);

  // Lower tier horizontal suspension beam (y = 33..36, x = 12..92)
  g.box(LEFT_X - 2, 33, CZ - 2, RIGHT_X + 2, 36, CZ + 2, walnutMid);
  g.box(LEFT_X + 2, 36, CZ - 1, RIGHT_X - 2, 36, CZ + 1, walnutWarm);
  // Decorative gilt-bronze L-brackets beneath lower beam corners
  g.box(LEFT_X + 2, 30, CZ - 1, LEFT_X + 6, 33, CZ + 1, P.goldAged, MAT_METAL);
  g.box(RIGHT_X - 6, 30, CZ - 1, RIGHT_X - 2, 33, CZ + 1, P.goldAged, MAT_METAL);

  // Gracefully arched upper suspension beam with upturned cloud-scroll eaves (x = 6..98)
  for (let x = 6; x <= 98; x++) {
    let archY;
    if (x < LEFT_X) {
      // Upturned left cloud-scroll eave
      const u = (LEFT_X - x) / 8;
      archY = Math.round(61 + 4 * u * u);
    } else if (x > RIGHT_X) {
      // Upturned right cloud-scroll eave
      const u = (x - RIGHT_X) / 8;
      archY = Math.round(61 + 4 * u * u);
    } else {
      const t = (x - LEFT_X) / (RIGHT_X - LEFT_X);
      archY = Math.round(61 + 5.5 * Math.sin(t * Math.PI));
    }
    g.box(x, archY, CZ - 2, x, archY + 3, CZ + 2, walnutDark);
    g.box(x, archY + 3, CZ - 1, x, archY + 3, CZ + 1, walnutWarm);
    // Gilt-bronze ridge inlay along the crest of the upper arch
    if (x >= LEFT_X + 4 && x <= RIGHT_X - 4 && x % 2 === 0) {
      g.set(x, archY + 4, CZ, P.goldBright, MAT_METAL);
    }
  }
  // Upturned gilt-bronze eave scroll caps & central crown finial ring (portable carry loop)
  g.box(6, 64, CZ - 2, 8, 68, CZ + 2, P.goldBright, MAT_METAL);
  g.box(96, 64, CZ - 2, 98, 68, CZ + 2, P.goldBright, MAT_METAL);
  g.box(CX - 4, 67, CZ - 1, CX + 4, 70, CZ + 1, P.goldBright, MAT_METAL);
  g.clearBox(CX - 2, 68, CZ - 1, CX + 2, 69, CZ + 1);

  // ---------------------------------------------------------------------------
  // 2. Seven (7) graduated hollow bronze chime bells (3 upper + 4 lower)
  // ---------------------------------------------------------------------------
  // Upper tier: 3 treble bells suspended beneath the arched upper beam
  const upperBells = [
    { x: 31, topY: 60, h: 13, r: 4.5 },
    { x: 52, topY: 62, h: 15, r: 5.2 },
    { x: 73, topY: 60, h: 16, r: 5.7 },
  ];
  for (const b of upperBells) {
    addHollowBronzeBell(g, b.x, b.topY, b.h, b.r, lodLevel, P);
  }

  // Lower tier: 4 alto/bass bells suspended beneath the lower crossbar
  const lowerBells = [
    { x: 25, topY: 30, h: 15, r: 5.2 },
    { x: 42, topY: 30, h: 17, r: 5.9 },
    { x: 61, topY: 30, h: 18, r: 6.5 },
    { x: 79, topY: 30, h: 20, r: 7.2 },
  ];
  for (const b of lowerBells) {
    addHollowBronzeBell(g, b.x, b.topY, b.h, b.r, lodLevel, P);
  }

  // ---------------------------------------------------------------------------
  // 3. Pair of soft-headed wooden chime mallets resting directly on Y = 0
  // ---------------------------------------------------------------------------
  // Mallet 1: angled gently on front-left (x = 24..54, z = CZ+10..CZ+13)
  strand(g, [[26, 1, CZ + 11], [52, 1, CZ + 14]], walnutWarm, 0.85, 'timber');
  g.box(50, 0, CZ + 13, 52, 2, CZ + 15, silkCrimson, 'silk');
  // Plump cream felt-padded mallet head resting on Y = 0..4
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = 0; dy <= 4; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (dx * dx + (dy - 2) * (dy - 2) + dz * dz <= 5.2) {
          g.set(54 + dx, dy, CZ + 14 + dz, dy >= 3 ? feltCream : feltShade, 'fabric');
        }
      }
    }
  }
  // Brass handle end-cap
  g.box(24, 0, CZ + 10, 26, 2, CZ + 12, P.goldBright, MAT_METAL);

  // Mallet 2: paired counter-angled on front-right (x = 50..80, z = CZ+12..CZ+9)
  strand(g, [[78, 1, CZ + 10], [52, 1, CZ + 8]], walnutWarm, 0.85, 'timber');
  g.box(52, 0, CZ + 7, 54, 2, CZ + 9, silkCrimson, 'silk');
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = 0; dy <= 4; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (dx * dx + (dy - 2) * (dy - 2) + dz * dz <= 5.2) {
          g.set(50 + dx, dy, CZ + 8 + dz, dy >= 3 ? feltCream : feltShade, 'fabric');
        }
      }
    }
  }
  g.box(78, 0, CZ + 9, 80, 2, CZ + 11, P.goldBright, MAT_METAL);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  buildBronzeChimeBellrack(g, lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
export const kineticParts = Object.freeze([]);
