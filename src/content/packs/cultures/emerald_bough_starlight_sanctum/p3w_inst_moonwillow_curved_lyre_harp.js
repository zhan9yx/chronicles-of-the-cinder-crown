/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/p3w_inst_moonwillow_curved_lyre_harp.js
 * Phase 3 Wave P3A33 Part B portable instrument module:
 * `c4_eb_inst_moonwillow_curved_lyre_harp` (月柳弧臂里拉琴 / Moonwillow Curved Lyre Harp).
 *
 * High-detail 5mm voxel sculpt proportional to a 1.75m musician (~0.32m wide x ~0.48m tall):
 * - Sweeping crescent-shaped pale moonwillow whitewood arms enclosing a completely open,
 *   airy hollow harp frame, intertwined with delicate silver-filigree vines (`metallic_forged`)
 *   and carved emerald willow leaves.
 * - Bottom emerald-leaf inlaid resonance soundbox with a genuinely hollowed crescent soundhole
 *   opening into the dark acoustic cavity, grounded cleanly at y = 0 (no stand or base).
 * - Seven taut starlight-silver strings (`metallic_forged`) anchored to 7 carved celadon-jade
 *   tuning pins (`translucent_crystal`) along the arched upper crossbar.
 * - Crowned with a faceted moonlight-crystal gem (`translucent_crystal`) nestled inside
 *   silver willow twigs and twin crescent finial crystals.
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_eb_inst_moonwillow_curved_lyre_harp';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.005; // 5mm high-detail elven luthiery standard (<= 0.006m)
const DIM_X = 76; // 0.380m
const DIM_Y = 98; // 0.490m
const DIM_Z = 20; // 0.100m

const CX = 38;
const CZ = 10;

const SIZE_M = Object.freeze([0.365, 0.475, 0.065]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'lyre',
      'harp',
      'emerald_bough',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 3) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function armOffsetX(y) {
  // Sweeping moonwillow crescent profile from soundbox shoulder (y=22, dx=18)
  // bowing out gracefully to dx=30 at mid-height (y=54), then curling inward to dx=19 at y=84
  const u = Math.max(0, Math.min(1, (y - 22) / 62));
  return Math.round(18 + Math.sin(u * Math.PI) * 12.0 + (u > 0.78 ? Math.pow((u - 0.78) / 0.22, 1.4) * 3.5 : 0));
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const P = {
    // Pale moonwillow whitewood (`timber`)
    willowDeep: coarsePaint('timber', 0x9c988c, 3),
    willowMid: coarsePaint('timber', 0xc9c6ba, 3),
    willowPale: coarsePaint('timber', 0xe8e6dc, 3),
    willowWhite: 0xf5f4ed,
    // Carved emerald-leaf scrollwork & willow foliage (`foliage`)
    leafDeep: 0x175232,
    leafEmerald: coarsePaint('thatch', 0x26824d, 3),
    leafBright: 0x4db874,
    cavityBlack: 0x101412,
    // Starlight-silver strings, filigree vines & crown twigs (`forged_metal` / `brass`)
    silverDark: 0x7b8d9c,
    silverMid: coarsePaint('metal', 0xbdcedb, 3),
    silverBright: 0xeef7fc,
    goldHint: 0xe8d084,
    // Celadon-jade tuning pegs & moonlight crystal crown (`glass`)
    jadeDeep: 0x228c68,
    jadeCore: 0x52d6a6,
    jadePale: 0xaefae0,
    crystalCore: 0x8ae0ff,
    crystalMoon: 0xdbf6ff,
  };

  // =========================================================================
  // 1. BOTTOM EMERALD-LEAF RESONANCE SOUNDBOX (y = 0..25, hollow acoustic cavity)
  // =========================================================================
  for (let y = 0; y <= 25; y += 1) {
    const u = y / 25; // 0..1
    // Graceful rounded-keel moonwillow soundbox widening from flat bottom (hw=13) to hw=21 at y=16
    const hw = Math.round(13 + Math.sin(u * Math.PI * 0.85) * 8.0);
    const hz = Math.round(4.0 + Math.sin(u * Math.PI * 0.9) * 2.2);

    for (let dx = -hw; dx <= hw; dx += 1) {
      const px = CX + dx;
      const nx = Math.abs(dx) / Math.max(1, hw);
      const localHz = Math.max(2, Math.round(hz * (1 - nx * nx * 0.38)));

      for (let dz = -localHz; dz <= localHz; dz += 1) {
        const pz = CZ + dz;
        const isShell =
          Math.abs(dz) >= localHz - 1 ||
          Math.abs(dx) >= hw - 2 ||
          y <= 2 ||
          y >= 23;
        if (!isShell) {
          // Hollow interior acoustic chamber darkened along the back wall
          if (dz === -localHz + 2) g.set(px, y, pz, P.cavityBlack, 'timber');
          continue;
        }

        const isFace = Math.abs(dz) === localHz;
        const isRim = Math.abs(dx) >= hw - 1 || y === 0 || y === 25;

        if (isRim && y > 0) {
          g.set(px, y, pz, y % 4 === 0 ? P.silverBright : P.willowDeep, y % 4 === 0 ? 'forged_metal' : 'timber');
        } else if (isFace && y >= 4 && y <= 21) {
          // Carved emerald-green willow-leaf scrollwork across both front & back soundbox faces
          const scroll = Math.sin(dx * 0.36) * 3.0 + (y - 12);
          const isLeafVein = Math.abs(scroll) < 1.25 && Math.abs(dx) > 4;
          const isBorderLeaf = Math.abs(dx) >= hw - 3 || y === 4 || y === 21;
          const col = isLeafVein
            ? ((px + y) % 2 === 0 ? P.leafBright : P.leafEmerald)
            : isBorderLeaf
              ? P.leafDeep
              : ((px + y) % 5 === 0 ? P.willowWhite : P.willowPale);
          g.set(px, y, pz, col, (isLeafVein || isBorderLeaf) ? 'foliage' : 'timber');
        } else {
          g.set(px, y, pz, y % 3 === 0 ? P.willowMid : P.willowPale, 'timber');
        }
      }
    }
  }

  // Genuinely hollowed crescent-moon soundhole on the front face (`y = 11..18`)
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      const dOuter = Math.hypot(dx, dy);
      const dInner = Math.hypot(dx - 2.0, dy - 0.5);
      const px = CX + dx;
      const py = 14 + dy;
      if (dOuter <= 3.6 && dInner > 2.3) {
        // Hollow opening into the dark acoustic chamber
        g.clear(px, py, CZ + 6);
        g.clear(px, py, CZ + 5);
        g.clear(px, py, CZ + 4);
      } else if (dOuter <= 4.4 && dOuter > 3.6) {
        g.set(px, py, CZ + 6, P.silverBright, 'forged_metal');
      }
    }
  }

  // Silver-bound moonwillow bridge & tailpiece bar across the upper soundbox (`y = 22..25`)
  clampBox(g, CX - 17, 23, CZ - 2, CX + 17, 25, CZ + 2, P.willowWhite, 'timber');
  clampBox(g, CX - 16, 25, CZ - 1, CX + 16, 25, CZ + 1, P.silverBright, 'forged_metal');

  // =========================================================================
  // 2. SWEEPING CRESCENT MOONWILLOW ARMS (y = 22..88, OPEN HOLLOW FRAME)
  // =========================================================================
  for (const side of [-1, 1]) {
    for (let y = 22; y <= 88; y += 1) {
      const u = (y - 22) / 66;
      const ax = CX + side * armOffsetX(y);
      const halfW = u < 0.25 ? 3 : u < 0.78 ? 2 : 2;
      const halfZ = u < 0.3 ? 3 : 2;

      const armCol = y % 4 === 0 ? P.willowWhite : y % 3 === 0 ? P.willowMid : P.willowPale;
      clampBox(g, ax - halfW, y, CZ - halfZ, ax + halfW, y, CZ + halfZ, armCol, 'timber');

      // Spiraling silver filigree willow vine hugging both curved arms (`forged_metal`)
      const vineZ = CZ + Math.round(Math.sin(y * 0.28) * (halfZ + 0.5));
      clampBox(g, ax + side * halfW, y, vineZ, ax + side * (halfW + 1), y, vineZ, P.silverBright, 'forged_metal');

      // Sculpted emerald willow leaves sprouting gracefully along the outer crescent curve
      if (y >= 30 && y <= 76 && y % 9 === 0) {
        const lx = ax + side * (halfW + 1);
        clampBox(g, lx, y - 1, CZ - 1, lx + side * 2, y + 1, CZ + 1, P.leafEmerald, 'foliage');
        clampBox(g, lx + side * 2, y + 1, CZ, lx + side * 3, y + 2, CZ, P.leafBright, 'foliage');
      }
    }

    // Twin sculpted crescent-scroll arm finials tipped with moonlight crystals (`y = 85..92`)
    const tipX = CX + side * armOffsetX(88);
    clampBox(g, tipX - side * 2, 87, CZ - 2, tipX + side * 2, 90, CZ + 2, P.silverMid, 'forged_metal');
    clampBox(g, tipX - side * 1, 90, CZ - 1, tipX + side * 1, 92, CZ + 1, P.crystalMoon, 'glass');
  }

  // =========================================================================
  // 3. ARCHED CROSSBAR, SEVEN STARLIGHT-SILVER STRINGS & CELADON-JADE PEGS
  // =========================================================================
  // Gently arched pale moonwillow & silver crossbar spanning the upper arms (`y = 75..79`)
  for (let dx = -20; dx <= 20; dx += 1) {
    const px = CX + dx;
    const archY = 76 + Math.round(Math.cos((dx / 21) * Math.PI * 0.5) * 3.0);
    clampBox(g, px, archY, CZ - 2, px, archY + 3, CZ + 2, P.willowPale, 'timber');
    clampBox(g, px, archY, CZ - 2, px, archY, CZ + 2, P.silverMid, 'forged_metal');
    clampBox(g, px, archY + 3, CZ - 2, px, archY + 3, CZ + 2, P.silverBright, 'forged_metal');
  }

  // Seven finely spaced starlight-silver strings (`x = CX - 15 .. CX + 15`, step 5)
  for (let s = -3; s <= 3; s += 1) {
    const sx = CX + s * 5;
    const topY = 76 + Math.round(Math.cos(((s * 5) / 21) * Math.PI * 0.5) * 3.0);

    // Taut vertical starlight-silver string spanning open frame (`y = 25..topY`)
    clampBox(g, sx, 25, CZ, sx, topY, CZ, s % 2 === 0 ? P.silverBright : P.silverMid, 'forged_metal');

    // Gold tuning-pin bushing + carved translucent celadon-jade tuning peg (`y = topY+3..topY+7`)
    clampBox(g, sx, topY + 3, CZ - 1, sx, topY + 4, CZ + 1, P.goldHint, 'brass');
    clampBox(g, sx, topY + 5, CZ - 1, sx, topY + 7, CZ + 1, s % 2 === 0 ? P.jadePale : P.jadeCore, 'glass');
    g.set(sx, topY + 8, CZ, P.jadePale, 'glass');
  }

  // =========================================================================
  // 4. MOONLIGHT-CRYSTAL LEAF & BRANCH CROWN (`y = 80..95`, zenith ornament)
  // =========================================================================
  // Intertwined silver willow branch cradle arching around the zenith crystal
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 7; i += 1) {
      const t = i / 7;
      const bx = CX + side * Math.round(2 + Math.sin(t * Math.PI * 0.85) * 5.5);
      const by = Math.round(82 + t * 10.5);
      clampBox(g, bx, by, CZ - 1, bx, by + 1, CZ + 1, P.silverBright, 'forged_metal');
      if (i === 3 || i === 6) {
        clampBox(g, bx + side, by, CZ, bx + side * 2, by + 1, CZ, P.leafBright, 'foliage');
      }
    }
  }
  // Central faceted translucent moonlight-crystal prism (`y = 85..95`)
  clampBox(g, CX - 2, 87, CZ - 2, CX + 2, 91, CZ + 2, P.crystalCore, 'glass');
  clampBox(g, CX - 1, 86, CZ - 1, CX + 1, 93, CZ + 1, P.crystalMoon, 'glass');
  g.set(CX, 94, CZ, P.crystalMoon, 'glass');
  // Twin flanking miniature jade dew-buds on the crown branches
  g.set(CX - 6, 89, CZ, P.jadePale, 'glass');
  g.set(CX + 6, 89, CZ, P.jadePale, 'glass');

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '月柳弧臂里拉琴',
      nameZh: '月柳弧臂里拉琴',
      nameEn: 'Moonwillow Curved Lyre Harp',
      category: 'instrument',
      polityId: 'emerald_bough_starlight_sanctum',
      voxelSize: VOXEL_SIZE,
      voxelSizeMeters: VOXEL_SIZE,
      gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
    },
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
