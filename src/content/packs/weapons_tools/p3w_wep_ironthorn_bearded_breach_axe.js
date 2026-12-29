/**
 * @file src/content/packs/weapons_tools/p3w_wep_ironthorn_bearded_breach_axe.js
 * Wave P3A18 - Portable Two-Handed Weapon (AtomicSpec v1 `item`):
 * `c5_wt_wep_ironthorn_bearded_breach_axe` - 铁棘胡须破门战斧
 * (Ironthorn Bearded Siege Breach Axe).
 *
 * Sculpted at 8mm voxel resolution (<= 0.010m, realistic ~1.38m two-handed breach axe resting
 * directly on its forged iron butt-spike at Y = 0 without any welded base):
 *  - Heavy downward-drooping bearded forged-steel breach blade (`metallic_forged`) with hollowed
 *    shield-hook beard notch, hammered fuller, honed bright cutting bevel, and bronze briar inlay.
 *  - Rear armor-piercing curved raven-beak fluke and top diamond thrusting spike.
 *  - Barbed Ironthorn throat-guard collars, riveted steel anti-chop langets, weathered ash-grey
 *    oak haft with dual leather/crimson-cord grip wraps, and four-sided iron butt-spike.
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_wt_wep_ironthorn_bearded_breach_axe';

const VS = 0.008; // 8mm heavy siege weapon craft (<= 0.010m)
const DIM_X = 64; // 0.512m grid span
const DIM_Y = 176; // 1.408m grid span
const DIM_Z = 16; // 0.128m grid span
const CX = 28;
const CZ = 8;

const MAT_WOOD = 'timber';
const MAT_LEATHER = 'fur';
const MAT_CORD = 'fabric';
const MAT_IRON = 'iron';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.392, 1.384, 0.088]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'battleaxe',
      'axe',
      'two_handed_weapon',
      'ironthorn_weapon',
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

function buildIronthornBreachAxe(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Grim Ironthorn Marches siege-craft palette (>= 12 distinct colors)
  const oakAsh = coarse(paint('timber', 0x524e49), 2);
  const oakDark = coarse(paint('timber', 0x383532), 2);
  const oakGrain = 0x69645d;
  const leatherDark = 0x2b1d17;
  const leatherMid = 0x4a3126;
  const crimsonCord = 0x8a241e;
  const crimsonDark = 0x5c1613;

  const ironBlack = 0x23272e;
  const ironForged = 0x3a404a;
  const steelFuller = 0x565f6b;
  const steelSatin = 0x8b96a3;
  const steelBright = 0xc9d3de;
  const steelEdge = 0xe8eff5;
  const bronzeInlay = 0xa87d3c;
  const brassRivet = 0xd1a34b;

  // ---------------------------------------------------------------------------
  // 1. Four-sided forged iron butt-spike resting on Y = 0 (y = 0..17)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 17; y++) {
    let r;
    if (y <= 11) r = 0.8 + (y / 11) * 1.9;
    else if (y <= 15) r = 2.7;
    else r = 3.2; // flared socket lip
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        // Diamond cross-section on lower spike, octagonal socket above
        const metric = y <= 11 ? (Math.abs(dx) + Math.abs(dz)) : Math.hypot(dx, dz);
        if (metric > r) continue;
        const isRidge = y <= 11 && (dx === 0 || dz === 0);
        const col = (y === 16)
          ? bronzeInlay
          : isRidge
            ? steelBright
            : y <= 11 ? ironForged : ironBlack;
        const mat = (y === 16) ? MAT_BRASS : (isRidge ? MAT_METAL : MAT_IRON);
        g.set(CX + dx, y, CZ + dz, col, mat);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Ash-grey weathered oak haft & dual leather/crimson-cord grip wraps
  // ---------------------------------------------------------------------------
  for (let y = 18; y <= 148; y++) {
    const isLowerGrip = y >= 26 && y <= 49;
    const isUpperGrip = y >= 76 && y <= 101;
    const isGrip = isLowerGrip || isUpperGrip;
    const isGripRing = y === 25 || y === 50 || y === 75 || y === 102;

    const r = isGripRing ? 3.2 : isGrip ? 2.9 : 2.55;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (isGripRing) {
          const isBrass = dx === 0 || dz === 0;
          g.set(CX + dx, y, CZ + dz, isBrass ? brassRivet : ironForged, isBrass ? MAT_BRASS : MAT_IRON);
        } else if (isGrip) {
          // Ribbed dark leather wrap with crimson binding bands near ends
          const isCrimsonBand =
            (isLowerGrip && (y <= 28 || y >= 47)) ||
            (isUpperGrip && (y <= 78 || y >= 99));
          const col = isCrimsonBand
            ? ((y % 2 === 0) ? crimsonCord : crimsonDark)
            : ((y % 3 === 0) ? leatherDark : leatherMid);
          g.set(CX + dx, y, CZ + dz, col, isCrimsonBand ? MAT_CORD : MAT_LEATHER);
        } else {
          const col = (lodLevel === 0 && (dx + y) % 5 === 0) ? oakGrain : (Math.abs(dx) >= 2 ? oakDark : oakAsh);
          g.set(CX + dx, y, CZ + dz, col, MAT_WOOD);
        }
      }
    }
  }

  // Steel anti-chop langet cheek straps flanking upper oak haft (y = 103..148)
  for (const sgn of [-1, 1]) {
    g.box(CX + sgn * 3, 103, CZ - 1, CX + sgn * 3, 148, CZ + 1, ironForged, MAT_IRON);
    for (let ry = 106; ry <= 130; ry += 6) {
      g.set(CX + sgn * 3, ry, CZ, brassRivet, MAT_BRASS);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Thorn-patterned iron throat-guard collars (y = 117..125 & y = 148..152)
  // ---------------------------------------------------------------------------
  for (const cy of [121, 150]) {
    for (let dy = -3; dy <= 3; dy++) {
      const y = cy + dy;
      const r = Math.abs(dy) <= 1 ? 3.8 : 3.2;
      const ri = Math.ceil(r);
      for (let dx = -ri; dx <= ri; dx++) {
        for (let dz = -ri; dz <= ri; dz++) {
          const d = Math.hypot(dx, dz);
          if (d > r || d < 2.1) continue;
          const isBronze = Math.abs(dy) === 3;
          const col = isBronze ? bronzeInlay : Math.abs(dy) === 0 ? steelSatin : ironBlack;
          g.set(CX + dx, y, CZ + dz, col, isBronze ? MAT_BRASS : MAT_IRON);
        }
      }
    }
    // Four outward-curving Ironthorn briar barbs around the throat-guard collar
    for (const [bx, bz] of [[0, 4], [0, -4], [-4, 0], [4, 0]]) {
      g.box(CX + bx, cy - 1, CZ + bz, CX + bx, cy + 1, CZ + bz, ironForged, MAT_IRON);
      g.set(CX + bx + Math.sign(bx), cy + 1, CZ + bz + Math.sign(bz), steelBright, MAT_METAL);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Forged axe socket & heavy downward-drooping bearded breach blade (`+X`)
  // ---------------------------------------------------------------------------
  // Heavy eye-socket clamping the haft (y = 132..149)
  for (let y = 132; y <= 149; y++) {
    for (let dx = -4; dx <= 5; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.abs(dx) === 4 && Math.abs(dz) === 4) continue;
        const isRib = y === 133 || y === 148 || y === 141;
        const col = isRib ? steelSatin : (Math.abs(dz) === 4 ? ironBlack : ironForged);
        g.set(CX + dx, y, CZ + dz, col, MAT_IRON);
      }
    }
  }

  // Bearded breach blade: x = CX + 5 (33) .. 56, y = 114..157
  for (let x = CX + 5; x <= 56; x++) {
    const t = (x - (CX + 5)) / 23; // 0 at socket cheek -> 1 at honed edge

    // Top edge sweeps upward to an aggressive breach horn at (55, 157)
    const yTop = Math.round(148 + 9 * Math.pow(t, 1.15) - 3 * Math.pow(Math.max(0, t - 0.85) / 0.15, 2));

    // Bottom edge: carved beard shield-hook notch near neck (x = 33..43), then drops sharply
    // into a deep downward-hanging bearded axe hook reaching y = 115 near the cutting edge!
    let yBot;
    if (t < 0.35) {
      // Curved inner throat notch under socket
      yBot = Math.round(133 - 2 * Math.sin((t / 0.35) * Math.PI));
    } else if (t < 0.62) {
      // Steep plunge down into the bearded hook
      const u = (t - 0.35) / 0.27;
      yBot = Math.round(133 - 18 * Math.pow(u, 1.25));
    } else {
      // Sweeping lower beard curve lifting slightly toward lower tip
      const u = (t - 0.62) / 0.38;
      yBot = Math.round(115 + 4 * u * u);
    }

    for (let y = yBot; y <= yTop; y++) {
      // Convex outer cutting edge profile
      const ny = (y - 137) / 21;
      const edgeX = Math.round(56.5 - 3.6 * ny * ny);
      if (x > edgeX) continue;

      const distFromEdge = edgeX - x;
      // Wedge taper in Z: thick socket cheek -> hammered fuller -> razor-thin edge (2 voxels at edge for LOD1)
      let halfZ;
      if (distFromEdge <= 2) halfZ = 1;
      else if (distFromEdge <= 7) halfZ = 2;
      else halfZ = 3;

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        let col;
        let mat = MAT_METAL;
        if (distFromEdge <= 1) {
          col = steelEdge;
        } else if (distFromEdge <= 3) {
          col = steelBright;
        } else if (distFromEdge <= 6) {
          col = steelSatin;
        } else if (Math.abs(dz) === halfZ && x >= 38 && x <= 46 && y >= 136 && y <= 145) {
          // Hammered recessed fuller + bronze Ironthorn diamond rune sigil
          const isSigil = lodLevel === 0 && (Math.abs(x - 42) + Math.abs(y - 141) === 3);
          col = isSigil ? bronzeInlay : steelFuller;
          if (isSigil) mat = MAT_BRASS;
        } else {
          col = (y === yTop || y === yBot) ? steelSatin : ironForged;
        }
        g.set(x, y, CZ + dz, col, mat);
      }
    }
  }
  // ---------------------------------------------------------------------------
  // 5. Rear armor-piercing curved raven-beak pick (`-X` side, x = 8..CX-5)
  // ---------------------------------------------------------------------------
  for (let x = 8; x <= CX - 5; x++) {
    const t = (CX - 5 - x) / 15; // 0 at socket -> 1 at needle tip (x = 8)
    // Curves gently downward into a vicious armor-piercing crow's beak
    const yc = 143.5 - 7.5 * Math.pow(t, 1.55);
    const halfY = Math.max(0.7, 3.6 * (1 - 0.82 * Math.pow(t, 0.9)));
    const halfZ = t < 0.45 ? 2 : 1;
    const y0 = Math.round(yc - halfY);
    const y1 = Math.round(yc + halfY);
    for (let y = y0; y <= y1; y++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (halfZ === 2 && Math.abs(dz) === 2 && (y === y0 || y === y1)) continue;
        const isEdge = y === y0 || y === y1 || t > 0.78;
        const col = t > 0.86 ? steelEdge : isEdge ? steelBright : (dz === 0 ? steelSatin : ironForged);
        g.set(x, y, CZ + dz, col, MAT_METAL);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Top diamond thrusting spear-spike (y = 153..172)
  // ---------------------------------------------------------------------------
  for (let y = 153; y <= 172; y++) {
    const t = (y - 153) / 19;
    const r = Math.max(0.8, 2.8 * (1 - 0.78 * t));
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > r + 0.3) continue;
        const isRidge = dx === 0 || dz === 0;
        const col = t > 0.75 ? steelEdge : isRidge ? steelBright : steelFuller;
        g.set(CX + dx, y, CZ + dz, col, MAT_METAL);
      }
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
  buildIronthornBreachAxe(g, lodLevel);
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
