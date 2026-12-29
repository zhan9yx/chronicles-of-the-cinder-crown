/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_pearwood_bentneck_pipa.js
 * Wave P3A26 - Portable Musical Collectible (AtomicSpec v1 `item`):
 * `c11_col_pearwood_bentneck_pipa` - 梨木曲项琵琶
 * (Pearwood Bent-Neck Phoenix-Head Pipa).
 *
 * Sculpted at 6mm voxel resolution (<= 0.008m, ~0.88m handheld Tang/Song bent-neck pipa
 * resting naturally on its rounded rosewood half-pear back at Y = 0 — NO welded base):
 *  - Warm reddish-amber huali/pearwood half-pear soundbox with pale paulownia soundboard,
 *    mother-of-pearl (`glaze`) pick-guard floral band, and carved ebony ruyi-cloud
 *    tailpiece bridge (`fushou`).
 *  - Six ox-horn neck ledges (`xiang`) and graduated pale-bamboo soundboard frets (`pin`).
 *  - Gracefully bent-back hollowed pegbox (`g.clear`) crowned with a carved rosewood-and-gold
 *    phoenix head (`brass`), four turned ivory tuning pegs, and four taut silk strings.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_pearwood_bentneck_pipa';
export const entryId = id;

const VS = 0.006; // 6mm fine court luthier craft (<= 0.008m)
const DIM_X = 160; // 0.960m grid span
const DIM_Y = 34;  // 0.204m grid span
const DIM_Z = 56;  // 0.336m grid span
const CZ = 28;

const MAT_METAL = 'brass';
const MAT_PEARL = 'glaze';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.882, 0.144, 0.294]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'pipa',
      'string',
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

function pipaHalfWidth(x) {
  if (x < 12 || x > 100) return 0;
  if (x <= 38) {
    // Full rounded lower half-pear bout (peaking at halfW = 24)
    const u = (38 - x) / 26;
    return Math.max(4, Math.round(24 * Math.sqrt(Math.max(0, 1 - u * u))));
  }
  // Long graceful convex-to-concave pear taper into slender neck (halfW = 5 at x = 100)
  const t = (x - 38) / 62;
  const profile = Math.pow(1 - t, 1.55);
  return Math.max(5, Math.round(5 + 19 * profile));
}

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

function buildPearwoodPipa(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Warm Tang/Song court luthier palette (>= 12 distinct colors)
  const pearMid = coarse(paint('timber', 0x853924), 2);
  const pearDeep = coarse(paint('timber', 0x5c2314), 2);
  const pearAmber = 0xa85232;
  const ebony = 0x201a18;

  const paulowniaLight = coarse(paint('timber', 0xe8d3a7), 2);
  const paulowniaGrain = 0xd4b783;
  const pickGuardRed = 0x6e251c;

  const bambooLight = 0xdcc588;
  const bambooShade = 0xb59b5c;
  const ivoryBright = 0xf5efe0;
  const ivoryWarm = 0xdccfba;
  const silkString = 0xf7f3e6;
  const silkGold = 0xe8d7ab;

  const pearlWhite = 0xdcebf2;
  const pearlAqua = 0x9ed6db;
  const goldBright = 0xe6bc4e;
  const goldAged = 0xb58632;

  const TOP_Y = 19;

  // ---------------------------------------------------------------------------
  // 1. Warm huali/pearwood half-pear soundbox & pale paulownia soundboard (x=12..100)
  // ---------------------------------------------------------------------------
  for (let x = 12; x <= 100; x++) {
    const hw = pipaHalfWidth(x);
    if (hw <= 0) continue;

    // Smooth curved half-pear bowl depth: touches Y = 0 at lower belly (x ~ 38)
    const depthScale = Math.min(1, hw / 24);
    const maxDepth = Math.max(5, Math.round(19 * Math.pow(depthScale, 0.72)));

    for (let dz = -hw; dz <= hw; dz++) {
      const nz = dz / Math.max(1, hw);
      const localDepth = Math.max(2, Math.round(maxDepth * Math.sqrt(Math.max(0, 1 - nz * nz))));
      const yBot = Math.max(0, TOP_Y - localDepth);

      // Curved pearwood back shell (solid 2-voxel wall for clean greedy meshing)
      const shellThick = Math.abs(dz) >= hw - 1 ? localDepth : 2;
      const isBackRib = Math.abs(dz) === 0 && x >= 22 && x <= 88;
      const backCol = isBackRib ? pearAmber : (yBot <= 2 ? pearDeep : pearMid);
      g.box(x, yBot, CZ + dz, x, Math.min(TOP_Y - 1, yBot + shellThick - 1), CZ + dz, backCol);

      // Pale paulownia soundboard deck (y = TOP_Y..TOP_Y+1) with rosewood/ivory binding
      const isOuterRim = Math.abs(dz) === hw || x === 12 || x === 100;
      const isPurf = Math.abs(dz) === hw - 1 || x === 13;
      const isPickGuard = x >= 35 && x <= 46 && Math.abs(dz) <= hw - 2;

      if (isOuterRim) {
        g.box(x, TOP_Y, CZ + dz, x, TOP_Y + 1, CZ + dz, pearDeep);
      } else if (isPurf) {
        g.box(x, TOP_Y, CZ + dz, x, TOP_Y + 1, CZ + dz, ivoryWarm);
      } else if (isPickGuard) {
        // Decorative lacquer pick-guard band (`hanbo`) with mother-of-pearl cloud floral inlay
        const isFloral =
          (Math.abs(x - 40) + Math.abs(dz) <= 4) ||
          (Math.abs(x - 41) <= 2 && (Math.abs(dz - 11) <= 2 || Math.abs(dz + 11) <= 2));
        if (isFloral) {
          g.box(x, TOP_Y, CZ + dz, x, TOP_Y + 1, CZ + dz, (Math.abs(dz) <= 2) ? pearlWhite : pearlAqua, MAT_PEARL);
        } else {
          g.box(x, TOP_Y, CZ + dz, x, TOP_Y + 1, CZ + dz, pickGuardRed);
        }
      } else {
        const grain = (dz % 4 === 0) ? paulowniaGrain : paulowniaLight;
        g.box(x, TOP_Y, CZ + dz, x, TOP_Y + 1, CZ + dz, grain);
      }
    }
  }
  // Mother-of-pearl tail-button inlay at bottom edge of pearwood body (x = 11..12)
  g.box(11, 16, CZ - 2, 12, 20, CZ + 2, ebony);
  g.set(11, 18, CZ, pearlWhite, MAT_PEARL);

  // ---------------------------------------------------------------------------
  // 2. Carved ruyi-cloud tailpiece bridge (`fushou`, x = 22..30, y = TOP_Y+2..TOP_Y+4)
  // ---------------------------------------------------------------------------
  g.box(23, TOP_Y + 2, CZ - 10, 29, TOP_Y + 3, CZ + 10, ebony);
  g.box(25, TOP_Y + 3, CZ - 9, 28, TOP_Y + 4, CZ + 9, pearDeep);
  // Ivory string saddle bar along front edge of ruyi bridge
  g.box(28, TOP_Y + 4, CZ - 7, 29, TOP_Y + 4, CZ + 7, ivoryBright, 'plaster');
  // Curled ruyi-cloud scroll volutes & mother-of-pearl inlay at both bridge flanks
  for (const sgn of [-1, 1]) {
    g.box(22, TOP_Y + 2, CZ + sgn * 10, 28, TOP_Y + 3, CZ + sgn * 13, ebony);
    g.box(24, TOP_Y + 3, CZ + sgn * 11, 26, TOP_Y + 3, CZ + sgn * 12, pearlWhite, MAT_PEARL);
  }
  // Central mother-of-pearl ruyi-head emblem on bridge face
  g.box(24, TOP_Y + 4, CZ - 2, 26, TOP_Y + 4, CZ + 2, pearlAqua, MAT_PEARL);

  // ---------------------------------------------------------------------------
  // 3. Slender pearwood neck, ox-horn `xiang` ledges & bamboo `pin` frets
  // ---------------------------------------------------------------------------
  for (let x = 100; x <= 130; x++) {
    const t = (x - 100) / 30;
    const hw = Math.max(4, Math.round(5 - 1 * t));
    for (let dz = -hw; dz <= hw; dz++) {
      const nz = dz / Math.max(1, hw);
      const d = Math.max(2, Math.round(5 * Math.sqrt(Math.max(0, 1 - nz * nz))));
      g.box(x, TOP_Y - d, CZ + dz, x, TOP_Y, CZ + dz, (Math.abs(dz) === hw) ? pearDeep : pearMid);
    }
    // Smooth dark rosewood fingerboard face on neck
    g.box(x, TOP_Y, CZ - hw + 1, x, TOP_Y + 1, CZ + hw - 1, pearDeep);
  }

  // 6 tall carved ivory/ox-horn neck ledges (`xiang`, x = 104..125)
  const xiangXs = lodLevel >= 2 ? [106, 115, 124] : [104, 108, 112, 116, 120, 125];
  for (const xx of xiangXs) {
    g.box(xx, TOP_Y + 2, CZ - 4, xx + 1, TOP_Y + 3, CZ + 4, ivoryBright, 'plaster');
    if (lodLevel === 0) {
      g.box(xx, TOP_Y + 2, CZ - 4, xx, TOP_Y + 2, CZ + 4, ivoryWarm, 'plaster');
    }
  }

  // Graduated pale-bamboo soundboard frets (`pin`, x = 49..99)
  const pinXs = lodLevel >= 2
    ? [54, 66, 78, 90, 98]
    : [50, 53, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 99];
  for (let pi = 0; pi < pinXs.length; pi++) {
    const px = pinXs[pi];
    const fretHW = Math.round(5 + (1 - (px - 50) / 50) * 3.5);
    g.box(px, TOP_Y + 2, CZ - fretHW, px, TOP_Y + 2, CZ + fretHW, (pi % 2 === 0) ? bambooLight : bambooShade);
  }

  // Carved ivory string nut (`shankou`) at neck-to-pegbox bend (x = 129..130)
  g.box(129, TOP_Y + 1, CZ - 4, 130, TOP_Y + 3, CZ + 4, ivoryBright, 'plaster');

  // ---------------------------------------------------------------------------
  // 4. Bent-neck hollowed pegbox, carved phoenix-head finial & 4 ivory pegs
  // ---------------------------------------------------------------------------
  // Bent-back pegbox (`quxiang`) curving gracefully downward from (130, 19) to (146, 8)
  for (let step = 0; step <= 16; step++) {
    const px = 130 + step;
    const py = Math.round(19 - step * 0.68);
    const pw = 4;
    // Left & right rosewood pegbox cheek walls
    g.box(px, py - 2, CZ - pw, px + 1, py + 2, CZ - pw + 1, pearDeep);
    g.box(px, py - 2, CZ + pw - 1, px + 1, py + 2, CZ + pw, pearDeep);
    // Curved pearwood spine backing
    g.box(px, py - 2, CZ - pw + 1, px + 1, py - 1, CZ + pw - 1, pearMid);
    // Hollow pegbox string channel (`g.clear`)
    g.clearBox(px, py, CZ - pw + 2, px, py + 1, CZ + pw - 2);
    // Mother-of-pearl cheek trim strip at LOD0
    if (lodLevel === 0 && step % 3 === 0) {
      g.set(px, py + 2, CZ - pw, pearlWhite, MAT_PEARL);
      g.set(px, py + 2, CZ + pw, pearlWhite, MAT_PEARL);
    }
  }

  // Sculpted curved phoenix-head finial (`fengshou`, x = 145..156, y = 4..18)
  strand(
    g,
    [
      [146, 8, CZ],
      [151, 9, CZ],
      [155, 13, CZ],
      [153, 17, CZ],
      [149, 16, CZ],
    ],
    pearAmber,
    2.2
  );
  // Swept phoenix crest plumes & gilded brass beak/crown ornament
  strand(
    g,
    [
      [154, 15, CZ],
      [151, 19, CZ],
      [146, 20, CZ],
    ],
    goldBright,
    1.1,
    MAT_METAL
  );
  g.box(154, 11, CZ - 1, 156, 13, CZ + 1, goldAged, MAT_METAL); // curved phoenix beak
  // Shimmering mother-of-pearl phoenix eyes on both cheeks
  g.set(152, 14, CZ - 2, pearlWhite, MAT_PEARL);
  g.set(152, 14, CZ + 2, pearlWhite, MAT_PEARL);

  // Four (4) turned carved ivory tuning pegs (`zhen`, 2 left -Z, 2 right +Z)
  const pegSteps = [4, 11];
  for (const s of pegSteps) {
    const px = 130 + s;
    const py = Math.round(19 - s * 0.68);
    // Left (-Z) tapered ivory peg with brass collar & dark rosewood ring
    g.box(px, py, CZ - 10, px + 1, py + 1, CZ - 3, ivoryBright, 'plaster');
    g.box(px, py, CZ - 12, px + 1, py + 1, CZ - 10, ivoryWarm, 'plaster');
    g.box(px, py, CZ - 4, px + 1, py + 1, CZ - 4, goldBright, MAT_METAL);
    g.set(px, py, CZ - 12, pearlWhite, MAT_PEARL);

    // Right (+Z) tapered ivory peg
    g.box(px, py, CZ + 3, px + 1, py + 1, CZ + 10, ivoryBright, 'plaster');
    g.box(px, py, CZ + 10, px + 1, py + 1, CZ + 12, ivoryWarm, 'plaster');
    g.box(px, py, CZ + 4, px + 1, py + 1, CZ + 4, goldBright, MAT_METAL);
    g.set(px, py, CZ + 12, pearlWhite, MAT_PEARL);
  }

  // ---------------------------------------------------------------------------
  // 5. Four taut twisted silk strings (x = 28..142)
  // ---------------------------------------------------------------------------
  const stringOffsets = [-3, -1, 1, 3];
  for (let si = 0; si < stringOffsets.length; si++) {
    const dz = stringOffsets[si];
    const zBridge = CZ + Math.round(dz * 1.8);
    const zNut = CZ + dz;
    const strCol = (si < 2) ? silkGold : silkString;
    strand(
      g,
      [
        [28, TOP_Y + 4, zBridge],
        [100, TOP_Y + 3, Math.round((zBridge + zNut) * 0.5)],
        [129, TOP_Y + 3, zNut],
      ],
      strCol,
      lodLevel === 0 ? 0.35 : 0.5,
      'silk'
    );
    // Strings dive cleanly into the bent pegbox to meet the 4 ivory tuning pegs
    if (lodLevel === 0) {
      const targetS = si < 2 ? 4 : 11;
      strand(
        g,
        [
          [130, TOP_Y + 3, zNut],
          [130 + targetS, Math.round(19 - targetS * 0.68), CZ + Math.round(dz * 0.4)],
        ],
        strCol,
        0.3,
        'silk'
      );
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  buildPearwoodPipa(g, lod);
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
