/**
 * @file src/content/packs/weapons_tools/p3w_tool_mistfen_jade_pestle_alembic.js
 * Wave P3A15 - Portable Alchemical Tool (AtomicSpec v1 `item`):
 * `c2_wep_tool_mistfen_jade_pestle_alembic` - 雾沼翠玉研杵蒸馏瓶
 * (Mistfen Celadon-Jade Mortar-Pestle & Copper-Banded Alembic).
 *
 * Sculpted at 5mm voxel resolution (<= 0.008m, human 1.75m tabletop scale, NO welded base):
 *  - Celadon-jade mortar resting directly on Y = 0 with hammered bronze foot collar, copper
 *    waist band, hollowed bowl cavity, translucent crushed emerald elixir (`translucent_crystal`)
 *    with soft bioluminescent spore glow (`emissive_rune`), and angled leather-wrapped jade pestle.
 *  - Side-by-side copper-banded slim-neck glass alembic flask resting on a flush copper foot ring
 *    at Y = 0, filled with glowing emerald distillate, topped with a hammered-copper domed retort
 *    helm and curving swan-neck condenser spout (`metallic_forged`) with a glowing condensate drop.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_wep_tool_mistfen_jade_pestle_alembic';

const VS = 0.005; // 5mm fine alchemical tabletop craft (<= 0.008m)
const DIM_X = 76; // 0.380m grid span
const DIM_Y = 60; // 0.300m grid span
const DIM_Z = 38; // 0.190m grid span
const CZ = 19;

const MAT_METAL = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_GLOW = 'emissive_rune';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.315, 0.275, 0.145]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'tool',
      'alchemical_tool',
      'mortar_pestle',
      'potion_vial',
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

function buildJadePestleAndAlembic(g, lodLevel) {
  const coarse = (fn, step = 2) => (x, y, z) => fn(
    Math.floor(x / step) * step,
    Math.floor(y / step) * step,
    Math.floor(z / step) * step
  );

  // Mistfen celadon-jade, hammered copper & bioluminescent alchemy palette (>= 12 tones)
  const jadeLight = coarse(paint('ashlar', 0x9cd1b2), 2);
  const jadeMid = coarse(paint('ashlar', 0x67a885), 2);
  const jadeDeep = 0x3b7358;
  const jadeVein = 0xbde6cc;
  const leatherDark = 0x3d281c;
  const leatherMid = 0x63412c;
  const corkTan = 0xb58d59;
  const herbLeaf = 0x2f6b47;

  const copperBright = 0xd47a46;
  const copperMid = 0xa8582e;
  const copperPatina = 0x4e8a77;
  const brassBright = 0xe0b34c;
  const bronzeDark = 0x6e4724;

  const glassClear = 0xc9ede6;
  const glassTint = 0x8ad9c5;
  const elixirMid = 0x32c996;
  const elixirDeep = 0x1e8f6d;

  const glowCore = 0x6bffcc;
  const glowSoft = 0x3be0a4;

  // ---------------------------------------------------------------------------
  // 1. Celadon-Jade Mortar resting directly on Y = 0 (cx = 20, z = CZ)
  // ---------------------------------------------------------------------------
  const mx = 20;
  for (let y = 0; y <= 23; y++) {
    let outerR;
    if (y <= 2) outerR = 9.2;
    else if (y <= 5) outerR = 8.4 + (y - 2) * 0.5;
    else if (y <= 15) outerR = 9.9 + Math.sin(((y - 5) / 10) * Math.PI * 0.65) * 3.1;
    else if (y <= 20) outerR = 12.6 - (y - 15) * 0.15;
    else outerR = 12.1 + (y - 20) * 0.45; // flared rim lip

    const innerR = y <= 5 ? 0 : Math.max(0, outerR - 2.6);
    const ri = Math.ceil(outerR);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > outerR) continue;
        if (innerR > 0 && d < innerR) continue;

        // Hammered bronze foot ring (y=0..2), copper waist band (y=12..13), brass lip inlay (y=22)
        if (y <= 1 && d >= outerR - 1.6) {
          g.set(mx + dx, y, CZ + dz, bronzeDark, MAT_METAL);
        } else if ((y === 12 || y === 13) && d >= outerR - 1.2) {
          g.set(mx + dx, y, CZ + dz, y === 12 ? copperMid : brassBright, MAT_METAL);
        } else if (y === 22 && d >= outerR - 1.1 && lodLevel === 0) {
          g.set(mx + dx, y, CZ + dz, copperBright, MAT_METAL);
        } else {
          // Layered celadon jade with subtle swirling nephrite veins
          const vein = Math.sin(dx * 0.45 + y * 0.35 + dz * 0.3) > 0.72;
          const col = vein ? jadeVein : (y >= 18 || d >= outerR - 1.5) ? jadeLight : y <= 4 ? jadeDeep : jadeMid;
          g.set(mx + dx, y, CZ + dz, col);
        }
      }
    }
  }
  // Twin ornamental copper ring lugs on mortar sides (-Z and +Z at y = 13..16)
  for (const sgn of [-1, 1]) {
    g.box(mx - 2, 13, CZ + sgn * 13, mx + 2, 16, CZ + sgn * 14, brassBright, MAT_METAL);
    if (lodLevel === 0) {
      g.clear(mx, 14, CZ + sgn * 14);
    }
  }

  // Hollow interior elixir pool & luminescent mistfen spore crystals (y = 6..11)
  for (let y = 6; y <= 10; y++) {
    const poolR = y <= 8 ? 7.5 : 8.2;
    const ri = Math.ceil(poolR);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > poolR) continue;
        if (y === 10 && d <= 3.2) {
          // Glowing bioluminescent essence center
          g.set(mx + dx, y, CZ + dz, d <= 1.8 ? glowCore : glowSoft, MAT_GLOW);
        } else if (y === 10 && ((dx * 3 + dz * 5) % 7 === 0)) {
          g.set(mx + dx, y, CZ + dz, herbLeaf);
        } else {
          g.set(mx + dx, y, CZ + dz, y <= 7 ? elixirDeep : elixirMid, MAT_CRYSTAL);
        }
      }
    }
  }
  // Faceted glowing crystal shard resting on rim edge inside mortar
  g.box(mx - 6, 10, CZ - 3, mx - 4, 14, CZ - 1, elixirMid, MAT_CRYSTAL);
  g.box(mx - 5, 13, CZ - 2, mx - 5, 15, CZ - 2, glowCore, MAT_GLOW);

  // ---------------------------------------------------------------------------
  // 2. Angled Celadon-Jade Pestle resting inside mortar
  // ---------------------------------------------------------------------------
  // Sweeps diagonally from grinding head at (18, 9, CZ) up to pommel at (29, 36, CZ+2)
  const pestleSteps = 28;
  for (let s = 0; s <= pestleSteps; s++) {
    const t = s / pestleSteps;
    const px = Math.round(18 + 11 * t);
    const py = Math.round(9 + 27 * t);
    const pz = Math.round(CZ + 2 * t);
    // Bulbous grinding head -> slender leather grip -> flared jade pommel
    const r = t < 0.25 ? 2.8 : t < 0.65 ? 1.8 : 2.3;
    const ri = Math.ceil(r);
    const isGrip = t >= 0.42 && t <= 0.68;
    const isCollar = (t >= 0.37 && t < 0.42) || (t > 0.68 && t <= 0.73);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (dx * dx + dz * dz > r * r) continue;
        if (isCollar) {
          g.set(px + dx, py, pz + dz, brassBright, MAT_METAL);
        } else if (isGrip) {
          g.set(px + dx, py, pz + dz, (s % 2 === 0) ? leatherDark : leatherMid);
        } else {
          const col = t < 0.16 ? elixirMid : t > 0.85 ? jadeVein : jadeLight;
          g.set(px + dx, py, pz + dz, col, t < 0.16 ? MAT_CRYSTAL : undefined);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Copper-Banded Slim-Neck Glass Alembic Flask resting directly on Y = 0
  // ---------------------------------------------------------------------------
  const ax = 53;
  // Flush hammered-copper foot ring on Y = 0..2
  for (let y = 0; y <= 2; y++) {
    for (let dz = -9; dz <= 9; dz++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= 9.2 && d >= 6.4) {
          g.set(ax + dx, y, CZ + dz, y === 0 ? bronzeDark : copperMid, MAT_METAL);
        }
      }
    }
  }

  // Bulbous translucent blown-glass alembic vessel (y = 2..25, center y = 13.5, r = 11.5)
  for (let y = 2; y <= 25; y++) {
    const dy = y - 13.5;
    const r = Math.sqrt(Math.max(0, 11.5 * 11.5 - dy * dy * 0.92));
    if (r < 2.5) continue;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;

        const isShell = d >= r - 1.6 || y <= 3 || y >= 24;
        const isEquatorialBand = y === 12 || y === 13 || y === 14;
        const isMeridianStrap = d >= r - 1.3 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);

        if ((isEquatorialBand && d >= r - 1.5) || isMeridianStrap) {
          const metalCol = y === 13 ? brassBright : ((dx + dz + y) % 5 === 0 ? copperPatina : copperBright);
          g.set(ax + dx, y, CZ + dz, metalCol, MAT_METAL);
        } else if (y <= 14) {
          // Lower half filled with glowing emerald-teal alchemical distillate
          if (y >= 6 && y <= 11 && d <= 4.2) {
            g.set(ax + dx, y, CZ + dz, d <= 2.4 ? glowCore : glowSoft, MAT_GLOW);
          } else {
            g.set(ax + dx, y, CZ + dz, y <= 7 ? elixirDeep : elixirMid, MAT_CRYSTAL);
          }
        } else if (isShell) {
          // Upper translucent blown-glass vapor dome
          g.set(ax + dx, y, CZ + dz, y >= 20 ? glassClear : glassTint, MAT_CRYSTAL);
        }
      }
    }
  }

  // Brass neck clamp collar (y = 24..26) & slim blown-glass neck (y = 26..37)
  for (let y = 24; y <= 37; y++) {
    const isCollar = y <= 26 || y === 36 || y === 37;
    const r = isCollar ? 4.8 : 3.6;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (isCollar) {
          g.set(ax + dx, y, CZ + dz, y === 25 || y === 37 ? brassBright : copperMid, MAT_METAL);
        } else if (d >= r - 1.4) {
          g.set(ax + dx, y, CZ + dz, glassClear, MAT_CRYSTAL);
        } else if (y <= 32 && d <= 1.2) {
          // Faint rising luminous vapor wisp inside slim neck
          g.set(ax + dx, y, CZ + dz, glowSoft, MAT_GLOW);
        }
      }
    }
  }

  // Hammered-copper domed retort helm (y = 38..54)
  for (let y = 38; y <= 54; y++) {
    let r;
    if (y <= 44) r = 4.5 + Math.sin(((y - 38) / 6) * Math.PI * 0.6) * 2.5;
    else if (y <= 50) r = Math.max(1.2, 6.8 * (1 - (y - 44) / 6.5));
    else r = Math.max(0.8, 1.5 - (y - 50) * 0.2);
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = y >= 51 ? brassBright : (y === 41 || y === 45) ? copperBright : copperMid;
        g.set(ax + dx, y, CZ + dz, col, MAT_METAL);
      }
    }
  }

  // Curving copper swan-neck condenser spout arching toward mortar (x = 47 -> 34, y = 44 -> 26)
  strand(
    g,
    [
      [ax - 5, 44, CZ],
      [ax - 11, 45, CZ - 1],
      [ax - 16, 39, CZ - 2],
      [ax - 19, 30, CZ - 2],
      [ax - 21, 25, CZ - 2],
    ],
    copperBright,
    1.35,
    MAT_METAL
  );
  // Brass nozzle collar & luminous emerald condensate drop poised at spout tip
  g.box(ax - 22, 24, CZ - 3, ax - 20, 26, CZ - 1, brassBright, MAT_METAL);
  g.box(ax - 22, 21, CZ - 3, ax - 21, 23, CZ - 2, glowCore, MAT_GLOW);

  // Small corked sample reagent phial nestled beside alembic base (flush on Y = 0)
  if (lodLevel < 2) {
    const vx = 66;
    const vz = CZ + 7;
    for (let y = 0; y <= 11; y++) {
      const r = y <= 7 ? 3.2 : 1.8;
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dz * dz > r * r) continue;
          if (y >= 10) {
            g.set(vx + dx, y, vz + dz, corkTan);
          } else if (y === 8) {
            g.set(vx + dx, y, vz + dz, brassBright, MAT_METAL);
          } else {
            g.set(vx + dx, y, vz + dz, y <= 5 ? elixirMid : glassClear, MAT_CRYSTAL);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildJadePestleAndAlembic(g, lodLevel);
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
