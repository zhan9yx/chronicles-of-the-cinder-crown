/**
 * @file src/content/packs/weapons_tools/p3w_inst_pearwood_twelve_string_lute.js
 * Wave P3A13 - Portable Musical Instrument (AtomicSpec v1 `item`):
 * `c2_wep_inst_pearwood_twelve_string_lute` - 梨木十二弦鲁特琴
 * (Morningstar Pearwood Twelve-String Court Lute).
 *
 * Sculpted at 6mm voxel resolution (human 1.75m scale, resting naturally on Y = 0 without a base):
 *  - Multi-stave roasted red-pearwood & honey-pearwood ribbed teardrop bowl with cream maple
 *    spacer purfling and hollowed acoustic chamber.
 *  - Aged spruce soundboard with carved Gothic/Renaissance pierced rose soundhole and ebony
 *    moustache bridge.
 *  - Ebony fingerboard with 9 inlaid brass frets and carved ivory nut.
 *  - Signature angled-back lute pegbox fitted with 12 turned ebony & ivory-tipped tuning pegs
 *    and 6 paired courses of shimmering gold-brass & silver-wound strings (`metallic_forged`).
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_wep_inst_pearwood_twelve_string_lute';

const VS = 0.006; // 6mm fine luthier voxel grain (<= 0.010m)
const DIM_X = 140; // 0.840m grid span
const DIM_Y = 38;  // 0.228m grid span
const DIM_Z = 56;  // 0.336m grid span
const CZ = 28;

const MAT_WOOD = 'timber';
const MAT_IVORY = 'plaster';
const MAT_BRASS = 'brass';
const MAT_METAL = 'forged_metal';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.714, 0.156, 0.294]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'musical_instrument',
      'instrument',
      'lute',
      'small_prop',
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

function luteHalfWidth(x) {
  if (x < 14 || x > 78) return 0;
  if (x <= 38) {
    // Rounded lower pear bout (semicircular swell to halfW = 24)
    const u = (38 - x) / 24;
    return Math.round(24 * Math.sqrt(Math.max(0, 1 - u * u)));
  }
  // Smooth tapering upper pear shoulder to neck joint (halfW = 6 at x = 78)
  const t = (x - 38) / 40;
  const smooth = 1 - Math.pow(t, 1.45);
  return Math.max(6, Math.round(6 + 18 * smooth));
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

function buildPearwoodLute(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Warm Renaissance luthier palette (>= 12 distinct tones)
  const pearRed = coarse(paint('timber', 0x7c3a22), 2);
  const pearRoasted = coarse(paint('timber', 0x572616), 2);
  const pearHoney = coarse(paint('timber', 0xa65c32), 2);
  const maplePurf = 0xe8d7b2;
  const spruceTop = coarse(paint('timber', 0xd8b47c), 2);
  const spruceGrain = coarse(paint('timber', 0xc79e65), 2);
  const spruceShadow = 0x9e7744;
  const ebony = 0x1e1b1a;
  const ebonyHighlight = 0x332e2c;
  const ivory = 0xf4ecd8;
  const ivoryWarm = 0xe0d2b4;
  const interiorDark = 0x1a110c;

  const goldString = 0xecc45a;
  const bronzeString = 0xc99642;
  const brassFret = 0xdeb04a;
  const silverString = 0xdce2e8;

  const TOP_Y = 21;

  // ---------------------------------------------------------------------------
  // 1. Multi-stave pearwood ribbed bowl resting naturally on Y = 0 (x = 14..78)
  // ---------------------------------------------------------------------------
  for (let x = 14; x <= 78; x++) {
    const hw = luteHalfWidth(x);
    if (hw <= 0) continue;

    // Longitudinal bowl depth profile: deepest at lower bout (x=38 -> depth=21, touching y=0)
    // tapering smoothly up to neck block (x=78 -> depth=7, y=14..21)
    const depthScale = Math.min(1, hw / 24);
    const maxDepth = Math.max(6, Math.round(21 * Math.pow(depthScale, 0.78)));

    for (let dz = -hw; dz <= hw; dz++) {
      const nz = dz / Math.max(1, hw);
      const localDepth = Math.max(2, Math.round(maxDepth * Math.sqrt(Math.max(0, 1 - nz * nz))));
      const yBot = Math.max(0, TOP_Y - localDepth);

      // Alternating roasted red-pearwood & warm honey-pearwood staves with maple spacer lines
      const staveAngle = Math.asin(Math.max(-1, Math.min(1, nz))); // -pi/2..pi/2
      const staveF = (staveAngle + Math.PI * 0.5) * (9 / Math.PI); // 9 curved staves
      const staveIdx = Math.floor(staveF);
      const frac = staveF - staveIdx;
      const isPurfLine = lodLevel === 0 && (frac < 0.08 || frac > 0.92);
      const bowlMat = isPurfLine
        ? maplePurf
        : (staveIdx % 2 === 0 ? pearRed : pearHoney);

      // Outer pearwood shell (2 voxels thick along bottom & edges)
      const shellThick = Math.abs(dz) >= hw - 1 ? localDepth : 2;
      g.box(x, yBot, CZ + dz, x, Math.min(TOP_Y - 1, yBot + shellThick - 1), CZ + dz,
        yBot <= 2 ? pearRoasted : bowlMat, MAT_WOOD);

      // Dark acoustic interior liner right above shell floor so soundhole shows depth
      if (Math.abs(dz) < hw - 2 && x > 18 && x < 74 && yBot + 2 < TOP_Y - 1) {
        g.set(x, yBot + 2, CZ + dz, interiorDark, MAT_WOOD);
      }

      // Spruce soundboard deck at y = TOP_Y..TOP_Y+1 with ebony/ivory edge binding
      const isOuterRim = Math.abs(dz) === hw || x === 14 || x === 78;
      const isInnerBind = Math.abs(dz) === hw - 1 || x === 15;
      if (isOuterRim) {
        g.box(x, TOP_Y, CZ + dz, x, TOP_Y + 1, CZ + dz, ebony, MAT_WOOD);
      } else if (isInnerBind) {
        g.box(x, TOP_Y, CZ + dz, x, TOP_Y + 1, CZ + dz, ivoryWarm, MAT_IVORY);
      } else {
        const topCol = (dz % 3 === 0) ? spruceGrain : spruceTop;
        g.box(x, TOP_Y, CZ + dz, x, TOP_Y + 1, CZ + dz, topCol, MAT_WOOD);
      }
    }
  }
  // Decorative ebony tail-clasp cap at bottom end of pearwood bowl (x = 13..15)
  g.box(13, 15, CZ - 4, 15, 22, CZ + 4, ebony, MAT_WOOD);
  g.box(13, 18, CZ - 2, 14, 21, CZ + 2, ivory, MAT_IVORY);

  // ---------------------------------------------------------------------------
  // 2. Carved Gothic/Renaissance pierced rose soundhole (x = 46, z = CZ, r = 9)
  // ---------------------------------------------------------------------------
  const roseX = 46;
  const roseR = 9;
  for (let dx = -roseR - 2; dx <= roseR + 2; dx++) {
    for (let dz = -roseR - 2; dz <= roseR + 2; dz++) {
      const dist = Math.hypot(dx, dz);
      if (dist <= roseR - 0.5) {
        // Carve through soundboard into hollow body
        g.clear(roseX + dx, TOP_Y, CZ + dz);
        g.clear(roseX + dx, TOP_Y + 1, CZ + dz);

        // Delicate pierced geometric rose tracery
        const ang = Math.atan2(dz, dx);
        const sixFold = Math.abs(Math.sin(ang * 3));
        const innerRing = Math.abs(dist - 4.5) < 0.7;
        const spoke = sixFold < 0.18 && dist >= 1.5;
        const centerStar = dist <= 1.8;
        if (centerStar) {
          g.set(roseX + dx, TOP_Y + 1, CZ + dz, brassFret, MAT_BRASS);
        } else if (innerRing || (lodLevel === 0 && spoke)) {
          g.set(roseX + dx, TOP_Y + 1, CZ + dz, spruceShadow, MAT_WOOD);
        }
      } else if (dist <= roseR + 0.8) {
        // Outer inlaid ebony & ivory rosette border ring
        g.set(roseX + dx, TOP_Y + 1, CZ + dz, ebony, MAT_WOOD);
      } else if (dist <= roseR + 1.8) {
        const isIvory = ((dx + dz) & 1) === 0;
        g.set(roseX + dx, TOP_Y + 1, CZ + dz, isIvory ? ivory : spruceShadow, isIvory ? MAT_IVORY : MAT_WOOD);
      }
    }
  }

  // Carved ebony & ivory moustache bridge (x = 24..27, y = TOP_Y+2..TOP_Y+4)
  g.box(24, TOP_Y + 2, CZ - 10, 27, TOP_Y + 3, CZ + 10, ebony, MAT_WOOD);
  g.box(25, TOP_Y + 4, CZ - 9, 26, TOP_Y + 4, CZ + 9, ivory, MAT_IVORY);
  // Curling bridge moustache finials
  if (lodLevel < 2) {
    g.box(25, TOP_Y + 2, CZ - 13, 27, TOP_Y + 2, CZ - 11, ebonyHighlight, MAT_WOOD);
    g.box(25, TOP_Y + 2, CZ + 11, 27, TOP_Y + 2, CZ + 13, ebonyHighlight, MAT_WOOD);
    g.set(27, TOP_Y + 2, CZ - 14, ivoryWarm, MAT_IVORY);
    g.set(27, TOP_Y + 2, CZ + 14, ivoryWarm, MAT_IVORY);
  }

  // ---------------------------------------------------------------------------
  // 3. Laminated pearwood neck, fretted ebony fingerboard & ivory nut (x = 78..112)
  // ---------------------------------------------------------------------------
  for (let x = 78; x <= 112; x++) {
    const t = (x - 78) / 34;
    const hw = Math.round(6 - 1.2 * t);
    // Rounded laminated pearwood neck back
    for (let dz = -hw; dz <= hw; dz++) {
      const nz = dz / Math.max(1, hw);
      const neckDepth = Math.max(2, Math.round(6 * Math.sqrt(Math.max(0, 1 - nz * nz))));
      const stripe = Math.abs(dz) === 2 ? maplePurf : (Math.abs(dz) % 2 === 0 ? pearRed : pearRoasted);
      g.box(x, TOP_Y - neckDepth, CZ + dz, x, TOP_Y - 1, CZ + dz, stripe, MAT_WOOD);
    }
    // Smooth ebony fingerboard flush with soundboard (y = TOP_Y..TOP_Y+1)
    g.box(x, TOP_Y, CZ - hw, x, TOP_Y + 1, CZ + hw, ebony, MAT_WOOD);
    if (lodLevel === 0) {
      g.set(x, TOP_Y + 1, CZ - hw, ivoryWarm, MAT_IVORY);
      g.set(x, TOP_Y + 1, CZ + hw, ivoryWarm, MAT_IVORY);
    }
  }
  // 9 inlaid brass frets across ebony fingerboard
  const frets = lodLevel >= 2 ? [82, 90, 98, 106] : [81, 84, 87, 90, 94, 98, 102, 106, 110];
  for (const fx of frets) {
    g.box(fx, TOP_Y + 2, CZ - 5, fx, TOP_Y + 2, CZ + 5, brassFret, MAT_BRASS);
  }
  // Carved ivory nut at x = 112
  g.box(112, TOP_Y + 1, CZ - 5, 113, TOP_Y + 3, CZ + 5, ivory, MAT_IVORY);

  // ---------------------------------------------------------------------------
  // 4. Angled-back lute pegbox & 12 turned ebony/ivory tuning pegs (x = 112..130)
  // ---------------------------------------------------------------------------
  // Pegbox angles downward ~62 deg from (112, 21) to (128, 6), safely above y = 0
  for (let step = 0; step <= 18; step++) {
    const px = 112 + Math.round(step * 0.9);
    const py = 21 - Math.round(step * 0.85);
    const pw = step > 14 ? 3 : 4;
    // Left & right pearwood/ebony pegbox cheeks
    g.box(px, py - 2, CZ - pw, px + 1, py + 2, CZ - pw + 1, pearRoasted, MAT_WOOD);
    g.box(px, py - 2, CZ + pw - 1, px + 1, py + 2, CZ + pw, pearRoasted, MAT_WOOD);
    // Back spine of pegbox
    g.box(px, py - 2, CZ - pw + 1, px + 1, py - 1, CZ + pw - 1, pearRed, MAT_WOOD);
    // Ivory/maple cheek trim
    if (lodLevel === 0) {
      g.set(px, py + 2, CZ - pw, maplePurf, MAT_WOOD);
      g.set(px, py + 2, CZ + pw, maplePurf, MAT_WOOD);
    }
    // Keep inner peg trough hollow
    g.clearBox(px, py, CZ - pw + 2, px, py + 1, CZ + pw - 2);
  }
  // Carved pegbox finial endcap
  g.box(128, 4, CZ - 3, 130, 8, CZ + 3, ebony, MAT_WOOD);
  g.box(130, 5, CZ - 1, 131, 7, CZ + 1, ivory, MAT_IVORY);

  // 12 turned ebony & ivory-tipped tuning pegs (6 on -Z side, 6 on +Z side)
  for (let i = 0; i < 6; i++) {
    const s = 2.5 + i * 2.5;
    const px = Math.round(112 + s * 0.9);
    const py = Math.round(21 - s * 0.85);
    // Left (-Z) tuning peg
    g.box(px, py, CZ - 9, px + 1, py + 1, CZ - 3, ebony, MAT_WOOD);
    g.box(px, py, CZ - 10, px + 1, py + 1, CZ - 9, (i % 2 === 0) ? ivory : brassFret, (i % 2 === 0) ? MAT_IVORY : MAT_BRASS);
    // Right (+Z) tuning peg
    g.box(px, py, CZ + 3, px + 1, py + 1, CZ + 9, ebony, MAT_WOOD);
    g.box(px, py, CZ + 9, px + 1, py + 1, CZ + 10, (i % 2 === 0) ? ivory : brassFret, (i % 2 === 0) ? MAT_IVORY : MAT_BRASS);
  }

  // ---------------------------------------------------------------------------
  // 5. Six paired courses (12 strings) of shimmering gold & silver-wound metal
  // ---------------------------------------------------------------------------
  const courses = lodLevel >= 2
    ? [-4, -1, 1, 4]
    : [-5, -3, -1, 1, 3, 5];
  for (let ci = 0; ci < courses.length; ci++) {
    const dz = courses[ci];
    const stringCol = ci < 2 ? bronzeString : ci < 4 ? goldString : silverString;
    const stringMat = ci < 4 ? MAT_BRASS : MAT_METAL;
    // Slight fan from bridge (wider) to nut (narrower)
    const zBridge = CZ + Math.round(dz * 1.5);
    const zNut = CZ + dz;
    strand(
      g,
      [
        [26, TOP_Y + 4, zBridge],
        [78, TOP_Y + 3, Math.round((zBridge + zNut) * 0.5)],
        [112, TOP_Y + 3, zNut],
      ],
      stringCol,
      0.35,
      stringMat
    );
    // Strings dive cleanly into angled pegbox
    if (lodLevel === 0) {
      const sTarget = 3 + ci * 2.2;
      strand(
        g,
        [
          [113, TOP_Y + 3, zNut],
          [Math.round(112 + sTarget * 0.9), Math.round(21 - sTarget * 0.85), CZ + Math.round(dz * 0.4)],
        ],
        stringCol,
        0.3,
        stringMat
      );
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  buildPearwoodLute(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel, lodStep: lodLevel >= 1 ? 2 : 1 }, {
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
  id: entryId,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
