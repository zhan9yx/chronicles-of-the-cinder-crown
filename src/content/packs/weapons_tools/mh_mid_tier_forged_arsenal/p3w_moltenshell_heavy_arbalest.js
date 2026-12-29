/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_moltenshell_heavy_arbalest.js
 * Wave P3A21 - Monster-Forged Heavy Arbalest (AtomicSpec v1 `item`):
 * `c11_mhg_moltenshell_heavy_arbalest` - 熔壳重型劲弩
 * (Moltenshell Volcanic Carapace Heavy Arbalest).
 *
 * Sculpted at 8mm voxel resolution (<= 0.010m, ~0.95m x 0.76m heavy windlass arbalest resting
 * naturally on Y = 0 via its front iron stirrup, trigger guard, and stock heel — NO welded base):
 *  - Curved volcanic lava-tortoise-shell composite prod inlaid with glowing ember-fissure veins
 *    (`emissive_rune`) and bound with forged-iron clamp bands (`forged_metal`).
 *  - Glossy obsidian bolt-flight track (`scale`) with recessed heat-storing rune
 *    channel, seated ember-tipped siege quarrel, and continuous 2x2 braided steel bowstring.
 *  - Forged-iron windlass gear drum & twin winding cranks, riveted trigger lockbox, stitched
 *    leather shoulder stock & cheek guard (`fur`), charred-oak tiller (`timber`), and brass trim (`brass`).
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_moltenshell_heavy_arbalest';
export const entryId = id;

const VS = 0.008; // 8mm heavy monster-forged siege arbalest craft (<= 0.010m)
const DIM_X = 126; // 1.008m grid span
const DIM_Y = 38;  // 0.304m grid span
const DIM_Z = 104; // 0.832m grid span
const CZ = 52;

const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SCALE = 'scale';
const MAT_TIMBER = 'timber';
const MAT_FUR = 'fur';
const MAT_GLOW = 'emissive_rune';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.92, 0.248, 0.776]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'arbalest',
      'crossbow',
      'mh_forged',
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

function buildMoltenshellArbalest(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Volcanic basalt shell, charred wood, saddle leather & molten rune palette (>= 12 colors)
  const stockWood = coarse(paint('timber', 0x3b2c25), 2);
  const stockDark = 0x241a16;
  const leatherMid = 0x633a26;
  const leatherDark = 0x422518;
  const leatherStitch = 0x996542;

  const shellBasalt = 0x2b2729;
  const shellChar = 0x453d3d;
  const shellRidge = 0x615552;
  const obsidianBlack = 0x1a1c24;
  const obsidianSheen = 0x2e3242;

  const ironBlack = 0x252930;
  const ironForged = 0x424a54;
  const steelSatin = 0x8692a1;
  const steelBright = 0xd6dfe8;
  const bronzeRivet = 0xc7913e;

  const magmaRed = 0xff3f0d;
  const magmaOrange = 0xff751a;
  const magmaGold = 0xffb833;

  // ---------------------------------------------------------------------------
  // 1. Charred-oak shoulder stock, stitched leather guard & trigger housing
  // ---------------------------------------------------------------------------
  // Rear shoulder stock & cheek rest (x = 4..38) sloping gently down to heel at y = 0..2
  for (let x = 4; x <= 38; x++) {
    const t = (x - 4) / 34; // 0 at buttpad -> 1 at wrist/trigger lock
    const yBot = Math.round(0 + 8 * Math.pow(t, 1.35));
    const yTop = Math.round(16 + 2 * Math.sin(t * Math.PI * 0.7));
    const hw = t < 0.7 ? 3 : 3;
    for (let y = yBot; y <= yTop; y++) {
      for (let dz = -hw; dz <= hw; dz++) {
        if (Math.abs(dz) === hw && (y === yBot || y === yTop)) continue;
        // Stitched saddle-leather buttpad (x = 4..7) & upper cheek-guard pad (x = 12..28, y >= yTop-3)
        const isButtPad = x <= 7;
        const isCheekPad = x >= 12 && x <= 28 && y >= yTop - 3;
        if (isButtPad) {
          g.set(x, y, CZ + dz, (y % 3 === 0) ? leatherDark : leatherMid, MAT_FUR);
        } else if (isCheekPad) {
          const isStitch = lodLevel === 0 && y === yTop - 3 && x % 3 === 0;
          g.set(x, y, CZ + dz, isStitch ? leatherStitch : ((x % 4 === 0) ? leatherDark : leatherMid), MAT_FUR);
        } else {
          g.set(x, y, CZ + dz, (Math.abs(dz) === hw) ? stockDark : stockWood, MAT_TIMBER);
        }
      }
    }
  }
  // Brass butt-plate heel cap resting flush on Y = 0
  g.box(4, 0, CZ - 2, 6, 3, CZ + 2, bronzeRivet, MAT_BRASS);

  // Forged-iron trigger lockbox, roller nut & trigger guard resting on Y = 0 (x = 36..58)
  g.box(36, 9, CZ - 4, 56, 18, CZ + 4, ironBlack, MAT_METAL);
  g.box(38, 10, CZ - 5, 54, 17, CZ - 5, ironForged, MAT_METAL);
  g.box(38, 10, CZ + 5, 54, 17, CZ + 5, ironForged, MAT_METAL);
  // Glowing magma heat-vent slits on lockbox cheeks
  g.box(42, 13, CZ - 5, 50, 14, CZ - 5, magmaOrange, MAT_GLOW);
  g.box(42, 13, CZ + 5, 50, 14, CZ + 5, magmaOrange, MAT_GLOW);
  // Revolving steel string-catch nut (x = 46..48, y = 18..20)
  g.box(46, 18, CZ - 2, 48, 20, CZ + 2, steelBright, MAT_METAL);
  // Arched forged-iron trigger guard touching Y = 0 & curved trigger lever inside
  g.box(38, 0, CZ - 2, 54, 2, CZ + 2, ironForged, MAT_METAL);
  g.box(38, 2, CZ - 2, 40, 9, CZ + 2, ironForged, MAT_METAL);
  g.box(52, 2, CZ - 2, 54, 9, CZ + 2, ironForged, MAT_METAL);
  strand(g, [[46, 9, CZ], [45, 5, CZ], [42, 3, CZ]], steelSatin, 0.9, MAT_METAL);

  // ---------------------------------------------------------------------------
  // 2. Forged-iron windlass gear drum & twin winding cranks (x = 24..40, y=18..31)
  // ---------------------------------------------------------------------------
  // Windlass housing & spoked gear drums on both sides of rear stock
  g.box(28, 17, CZ - 5, 38, 24, CZ + 5, ironBlack, MAT_METAL);
  g.box(30, 19, CZ - 6, 36, 23, CZ + 6, ironForged, MAT_METAL);
  // Central winding axle & spoked bronze-rimmed ratchet gears
  g.box(32, 20, CZ - 9, 34, 22, CZ + 9, steelSatin, MAT_METAL);
  for (const sgn of [-1, 1]) {
    // Ratchet gear disk
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        if (dx * dx + dy * dy <= 10) {
          g.set(33 + dx, 21 + dy, CZ + sgn * 7, (dx === 0 || dy === 0) ? bronzeRivet : steelSatin, (dx === 0 || dy === 0) ? MAT_BRASS : MAT_METAL);
        }
      }
    }
    // Crank arm rising to leather-wrapped winding handle (y = 21..30)
    strand(
      g,
      [
        [33, 21, CZ + sgn * 9],
        [29, 25, CZ + sgn * 10],
        [27, 29, CZ + sgn * 10],
      ],
      steelBright,
      1.05,
      MAT_METAL
    );
    g.box(26, 28, CZ + sgn * 10, 28, 30, CZ + sgn * 14, leatherMid, MAT_FUR);
    g.box(26, 28, CZ + sgn * 14, 28, 30, CZ + sgn * 14, bronzeRivet, MAT_BRASS);
  }

  // ---------------------------------------------------------------------------
  // 3. Obsidian bolt-flight track, heat-storing rune groove & siege quarrel
  // ---------------------------------------------------------------------------
  // Tiller body & glossy obsidian upper flight deck (x = 56..106)
  for (let x = 56; x <= 106; x++) {
    // Lower iron-strapped charred-oak tiller belly (y = 10..15)
    g.box(x, 10, CZ - 4, x, 15, CZ + 4, (x % 8 === 0) ? ironForged : stockWood, (x % 8 === 0) ? MAT_METAL : MAT_TIMBER);
    // Gleaming beveled obsidian flight deck (y = 16..19, z = CZ-5..CZ+5)
    g.box(x, 16, CZ - 5, x, 19, CZ + 5, (x % 4 === 0) ? obsidianSheen : obsidianBlack, MAT_SCALE);
    // Brass side studs along obsidian rail
    if (lodLevel === 0 && x % 10 === 0) {
      g.set(x, 17, CZ - 5, bronzeRivet, MAT_BRASS);
      g.set(x, 17, CZ + 5, bronzeRivet, MAT_BRASS);
    }
  }
  // Carve recessed central bolt-flight channel (y = 18..19, z = CZ-2..CZ+2)
  g.clearBox(49, 18, CZ - 2, 106, 19, CZ + 2);
  // Heat-storing glowing magma rune channels inlaid along both walls of the bolt groove!
  for (let x = 51; x <= 103; x++) {
    const runeCol = (x % 4 === 0) ? magmaGold : magmaOrange;
    g.set(x, 18, CZ - 2, runeCol, MAT_GLOW);
    g.set(x, 18, CZ + 2, runeCol, MAT_GLOW);
  }

  // Heavy siege quarrel (bolt) seated in the rune groove (x = 49..112, y = 19..20)
  g.box(49, 19, CZ, 106, 20, CZ, ironForged, MAT_METAL);
  // Crimson-bronze fletching fins at rear of bolt (x = 50..57)
  g.box(50, 20, CZ - 1, 56, 22, CZ + 1, bronzeRivet, MAT_BRASS);
  // Glowing molten-core siege broadhead at bolt tip (x = 106..113)
  g.box(106, 18, CZ - 2, 109, 21, CZ + 2, steelBright, MAT_METAL);
  g.box(108, 19, CZ - 1, 112, 20, CZ + 1, magmaGold, MAT_GLOW);
  g.set(113, 19, CZ, steelBright, MAT_METAL);

  // ---------------------------------------------------------------------------
  // 4. Volcanic lava-tortoise-shell composite prod (`z = 4..100`, `x = 76..105`)
  // ---------------------------------------------------------------------------
  // Heavy forged-iron front prod-mount housing (x = 96..105, y = 11..22, z = CZ-8..CZ+8)
  g.box(96, 11, CZ - 8, 105, 22, CZ + 8, ironBlack, MAT_METAL);
  g.box(98, 13, CZ - 8, 103, 20, CZ + 8, ironForged, MAT_METAL);
  g.clearBox(96, 18, CZ - 2, 105, 22, CZ + 2); // keep bolt flight channel unobstructed!

  // Sweeping left & right volcanic carapace prod limbs (48 voxels each side)
  for (const sgn of [-1, 1]) {
    for (let s = 5; s <= 47; s++) {
      const t = (s - 5) / 42; // 0 at center mount -> 1 at prod tip
      const z = CZ + sgn * s;
      // Deep recurve sweep backward from x = 100 to x = 76
      const cx = Math.round(100 - 24 * Math.pow(t, 1.35));
      const halfX = Math.max(1.4, 4.2 * (1 - 0.62 * t));
      const halfY = Math.max(1.4, 3.6 * (1 - 0.55 * t));
      const x0 = Math.round(cx - halfX);
      const x1 = Math.round(cx + halfX);
      const y0 = Math.round(17 - halfY);
      const y1 = Math.round(17 + halfY);

      const isIronClamp = (s === 12 || s === 13 || s === 26 || s === 27 || s === 44 || s === 45);
      const isLavaFissure = (s % 7 === 0) || (s % 7 === 1 && t < 0.85);

      for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
          if ((x === x0 || x === x1) && (y === y0 || y === y1)) continue;
          if (isIronClamp) {
            g.set(x, y, z, (x === x1 || y === y1) ? bronzeRivet : ironForged, (x === x1 || y === y1) ? MAT_BRASS : MAT_METAL);
          } else if (isLavaFissure && (x === x1 || y === y1 || y === y0)) {
            g.set(x, y, z, (s % 14 === 0) ? magmaGold : magmaRed, MAT_GLOW);
          } else {
            // Layered volcanic basalt tortoise-shell carapace plates
            const isRidge = y === y1 || x === x1;
            const col = isRidge ? shellRidge : ((x + y + s) % 3 === 0 ? shellChar : shellBasalt);
            g.set(x, y, z, col, MAT_SCALE);
          }
        }
      }

      // Sculpted volcanic carapace dorsal spurs along front face of prod
      if (lodLevel < 2 && (s === 18 || s === 33)) {
        g.box(x1, 16, z - 1, x1 + 3, 19, z + 1, shellRidge, MAT_SCALE);
        g.set(x1 + 2, 18, z, magmaOrange, MAT_GLOW);
      }
    }

    // Forged-steel prod-tip nock cap (z = CZ + sgn * 48)
    const tipZ = CZ + sgn * 47;
    g.box(74, 15, tipZ - 1, 78, 19, tipZ + 1, steelBright, MAT_METAL);
    g.set(73, 17, tipZ, bronzeRivet, MAT_BRASS);
  }

  // Continuous taut braided steel bowstring (2x2 thick so LOD1 `lodStep: 2` NEVER breaks!)
  for (const sgn of [-1, 1]) {
    const tipZ = CZ + sgn * 47;
    strand(
      g,
      [
        [75, 19, tipZ],
        [47, 19, CZ + sgn * 2],
      ],
      steelBright,
      lodLevel === 0 ? 0.95 : 1.15,
      MAT_METAL
    );
  }

  // ---------------------------------------------------------------------------
  // 5. Front forged-iron foot stirrup resting flush on Y = 0 (x = 104..119)
  // ---------------------------------------------------------------------------
  // Drops smoothly from nose of tiller (x = 105, y = 13) down to flat bottom bar at y = 0..2
  strand(
    g,
    [
      [105, 13, CZ - 5],
      [113, 8, CZ - 8],
      [117, 2, CZ - 7],
      [117, 1, CZ + 7],
      [113, 8, CZ + 8],
      [105, 13, CZ + 5],
    ],
    ironForged,
    1.25,
    MAT_METAL
  );
  // Flat ground-contact bar on stirrup base at y = 0..2
  g.box(116, 0, CZ - 7, 118, 2, CZ + 7, ironBlack, MAT_METAL);
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  buildMoltenshellArbalest(g, lod);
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
