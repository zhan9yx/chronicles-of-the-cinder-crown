/**
 * @file src/content/packs/weapons_tools/p3w_tool_joiner_tension_frame_saw.js
 * Wave P3A17 - Portable Carpentry Tool (AtomicSpec v1 `item`):
 * `c5_wt_tool_joiner_tension_frame_saw` - 细木工张紧框锯
 * (Joiner's Beechwood Tension Frame Saw).
 *
 * Sculpted at 6mm voxel resolution (<= 0.008m, realistic ~64cm x 35cm joiner's bow/frame saw
 * resting flush on Y = 0 without any welded base):
 *  - Contoured steamed-beechwood H-frame cheeks with mortised central stretcher bar, through-
 *    tenons, and dark walnut locking wedges.
 *  - Multi-strand twisted hemp tension cord looping over carved upper cheek horns, tensioned by
 *    a central carved hardwood windlass toggle stick resting against the stretcher.
 *  - Taut serrated blued-steel saw blade (`forged_metal`) with honed bright saw teeth, brass
 *    split-pin tangs, and turned brass-ferruled swivel handle knobs on both lower cheeks.
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_wt_tool_joiner_tension_frame_saw';

const VS = 0.006; // 6mm crisp joinery tool craft (<= 0.008m)
const DIM_X = 114; // 0.684m grid span
const DIM_Y = 62;  // 0.372m grid span
const DIM_Z = 14;  // 0.084m grid span
const CZ = 7;

const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_THATCH = 'fabric';
const MAT_FUR = 'fur';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.648, 0.348, 0.042]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'carpentry_tool',
      'frame_saw',
      'crafting_tool',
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

function buildTensionFrameSaw(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // European joiner's workshop palette (>= 12 distinct colors)
  const beechLight = coarse(paint('timber', 0xd9b07a), 2);
  const beechMid = coarse(paint('timber', 0xc29259), 2);
  const beechDark = 0x996d3c;
  const walnutWedge = 0x4f2f1c;
  const handleWood = 0x7d4926;
  const handleDark = 0x593118;
  const leatherGrip = 0x3b2316;

  const hempLight = 0xded0ab;
  const hempMid = 0xbda87b;
  const hempDark = 0x8f7952;

  const steelBlued = 0x394c63;
  const steelMid = 0x546a82;
  const steelTooth = 0xdde6ee;
  const ironPin = 0x2c323b;
  const brassBright = 0xe6bc4e;
  const brassAged = 0xb58632;
  const bronzeDark = 0x75521d;

  const LEFT_X = 18;
  const RIGHT_X = 95;
  const MID_X = 56;

  // ---------------------------------------------------------------------------
  // 1. Contoured steamed-beechwood H-frame cheeks (y = 0..56)
  // ---------------------------------------------------------------------------
  for (const cx of [LEFT_X, RIGHT_X]) {
    const dir = cx === LEFT_X ? -1 : 1;
    for (let y = 0; y <= 56; y++) {
      // Traditional shaped cheek profile:
      //  - Broad lower foot/boss (y = 0..12) resting flush on Y = 0
      //  - Graceful waisted lower neck (y = 13..23)
      //  - Swelled mortise hub at stretcher (y = 24..34)
      //  - Tapered upper horn (y = 35..56) with rope notch at y = 50..53
      let hw;
      if (y <= 11) hw = 3.6;
      else if (y <= 23) hw = 2.7 + 0.9 * Math.abs((y - 17) / 6);
      else if (y <= 34) hw = 3.8;
      else if (y <= 49) hw = 3.4 - ((y - 34) / 15) * 0.9;
      else if (y <= 53) hw = 2.2; // recessed cord groove
      else hw = 2.9; // flared horn cap keeping cord seated

      const x0 = Math.round(cx - hw);
      const x1 = Math.round(cx + hw);
      const hz = (y >= 24 && y <= 34) || y <= 11 ? 2 : 2;
      for (let x = x0; x <= x1; x++) {
        for (let dz = -hz; dz <= hz; dz++) {
          // Chamfer corners on outer Z faces for refined hand-planed feel
          if (Math.abs(dz) === hz && (x === x0 || x === x1) && y > 2 && y < 54) continue;
          const col = (Math.abs(dz) === hz) ? beechLight : (x === x0 || x === x1) ? beechDark : beechMid;
          g.set(x, y, CZ + dz, col, 'timber');
        }
      }
    }

    // Protruding stretcher through-tenon & walnut locking wedge on outer cheek face
    const tx = cx + dir * 4;
    g.box(tx, 27, CZ - 1, tx, 31, CZ + 1, beechDark, 'timber');
    g.box(tx, 29, CZ - 1, tx + dir, 30, CZ + 1, walnutWedge, 'timber');

    // Brass reinforcement escutcheon plate around lower swivel-pin bore (y = 4..8)
    g.box(cx - 2, 4, CZ - 3, cx + 2, 8, CZ - 3, brassAged, MAT_BRASS);
    g.box(cx - 2, 4, CZ + 3, cx + 2, 8, CZ + 3, brassAged, MAT_BRASS);
  }

  // ---------------------------------------------------------------------------
  // 2. Central beechwood stretcher bar (x = 21..92, y = 26..32)
  // ---------------------------------------------------------------------------
  for (let x = LEFT_X + 3; x <= RIGHT_X - 3; x++) {
    // Gentle arched swell toward center toggle saddle
    const distMid = Math.abs(x - MID_X) / 36;
    const yBot = distMid < 0.18 ? 26 : 27;
    const yTop = distMid < 0.18 ? 32 : 31;
    for (let y = yBot; y <= yTop; y++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dz) === 2 && (y === yBot || y === yTop)) continue;
        const col = (y === yTop) ? beechLight : (y === yBot) ? beechDark : beechMid;
        g.set(x, y, CZ + dz, col, 'timber');
      }
    }
  }
  // Walnut wear-pad inlaid at center of stretcher where windlass toggle rests
  g.box(MID_X - 3, 32, CZ - 1, MID_X + 3, 32, CZ + 1, walnutWedge, 'timber');

  // ---------------------------------------------------------------------------
  // 3. Top twisted hemp tension cord & carved wooden windlass toggle stick
  // ---------------------------------------------------------------------------
  // Multi-strand twisted hemp cord looping around both cheek horn notches (x = 15..98, y = 50..53)
  for (let x = LEFT_X - 3; x <= RIGHT_X + 3; x++) {
    const twist = Math.sin(x * 0.65);
    const zOff = Math.round(twist * 0.8);
    const cordCol = (x % 3 === 0) ? hempDark : (x % 3 === 1) ? hempLight : hempMid;
    // Upper and lower twisted rope strands (kept 2x2 thick for unbroken LOD1)
    g.box(x, 51, CZ - 1 + zOff, x, 52, CZ + zOff, cordCol, MAT_THATCH);
    g.box(x, 52, CZ - zOff, x, 53, CZ + 1 - zOff, (x % 2 === 0) ? hempLight : hempMid, MAT_THATCH);
  }
  // Hemp cord horn-wrap collars around upper cheeks
  for (const cx of [LEFT_X, RIGHT_X]) {
    g.box(cx - 3, 50, CZ - 2, cx + 3, 53, CZ + 2, hempDark, MAT_THATCH);
    g.box(cx - 3, 51, CZ - 2, cx + 3, 52, CZ + 2, hempLight, MAT_THATCH);
  }

  // Carved walnut & beech windlass toggle stick threaded through cord (y = 33..57)
  // Positioned slightly forward on +Z so it presses visibly against the stretcher
  for (let y = 33; y <= 57; y++) {
    const isTopKnob = y >= 54;
    const xw = isTopKnob ? 2 : 1;
    const col = isTopKnob ? walnutWedge : (y % 4 === 0 ? handleDark : handleWood);
    g.box(MID_X - xw, y, CZ + 1, MID_X + xw, y, CZ + 3, col, 'timber');
  }
  // Brass cap ferrule on windlass toggle tip & brass binding ring at cord pass-through
  g.box(MID_X - 2, 56, CZ + 1, MID_X + 2, 57, CZ + 3, brassBright, MAT_BRASS);
  g.box(MID_X - 2, 51, CZ, MID_X + 2, 53, CZ + 3, brassAged, MAT_BRASS);

  // ---------------------------------------------------------------------------
  // 4. Taut serrated blued-steel saw blade (`forged_metal`, y = 3..8)
  // ---------------------------------------------------------------------------
  // Blade back & body kept 2 voxels thick in Z (CZ..CZ+1) so LOD1 `lodStep: 2` never breaks it
  for (let x = LEFT_X + 2; x <= RIGHT_X - 2; x++) {
    g.box(x, 5, CZ, x, 7, CZ + 1, (x % 6 === 0) ? steelMid : steelBlued, MAT_METAL);
    g.box(x, 8, CZ, x, 8, CZ + 1, steelMid, MAT_METAL); // crisp blued spine
    // Alternating filed saw teeth along bottom edge (y = 3..4)
    const toothPhase = x % 3;
    if (toothPhase === 0) {
      g.box(x, 3, CZ, x, 4, CZ + 1, steelTooth, MAT_METAL);
    } else if (toothPhase === 1) {
      g.box(x, 4, CZ, x, 4, CZ + 1, steelTooth, MAT_METAL);
    }
  }
  // Forged brass split-pin blade-holder tangs & locking pins at both blade ends
  for (const bx of [LEFT_X + 2, RIGHT_X - 4]) {
    g.box(bx, 4, CZ - 1, bx + 2, 8, CZ + 2, brassBright, MAT_BRASS);
    g.box(bx + 1, 5, CZ - 2, bx + 1, 7, CZ + 3, ironPin, MAT_METAL);
  }

  // ---------------------------------------------------------------------------
  // 5. Turned beech/hardwood & brass swivel saw handle knobs (left & right ends)
  // ---------------------------------------------------------------------------
  for (const [cx, dir, hasLeather] of [[LEFT_X, -1, false], [RIGHT_X, 1, true]]) {
    // Brass thrust washer & knurled tension ferrule flush against outer cheek
    const f0 = cx + dir * 4;
    const f1 = cx + dir * 5;
    g.box(Math.min(f0, f1), 3, CZ - 2, Math.max(f0, f1), 9, CZ + 2, brassBright, MAT_BRASS);

    // Turned pear-shaped swivel handle shaft extending outward (length = 9 voxels)
    for (let s = 6; s <= 13; s++) {
      const hx = cx + dir * s;
      const t = (s - 6) / 7;
      const r = 2.0 + Math.sin(t * Math.PI) * 1.4;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dz = -ri; dz <= ri; dz++) {
          if (dy * dy + dz * dz > r * r) continue;
          const isWrap = hasLeather && s >= 7 && s <= 11;
          const col = isWrap
            ? ((s % 2 === 0) ? leatherGrip : handleDark)
            : ((s % 2 === 0) ? handleWood : handleDark);
          g.set(hx, 6 + dy, CZ + dz, col, isWrap ? MAT_FUR : 'timber');
        }
      }
    }
    // Turned brass end-pommel knob cap
    const px0 = cx + dir * 14;
    const px1 = cx + dir * 15;
    g.box(Math.min(px0, px1), 4, CZ - 2, Math.max(px0, px1), 8, CZ + 2, brassBright, MAT_BRASS);
    g.set(cx + dir * 15, 6, CZ, bronzeDark, MAT_BRASS);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  buildTensionFrameSaw(g, lodLevel);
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
