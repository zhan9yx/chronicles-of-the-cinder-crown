/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_copperanvil_runic_blockhammer.js
 * Pack: pack_c9_signature_provenance_weapons
 * Copperanvil Runic Blockhammer (赤铜符砧方锤):
 * - Portable two-handed dwarven-forged runic blockhammer at VS = 1/64 m/voxel (~1.25 m length
 *   x 0.52 m head width, zero display stand/pedestal, single 6-connected solid structure grounded
 *   cleanly at gy = 0 on its faceted red-copper counterweight pommel).
 * - Heavy 45-degree chamfered dwarven steel anvil blockhead framed along all edges in hammered
 *   red-copper ribs (metallic_forged), dual 3x3 waffle-milled hardened steel striking faces,
 *   recessed copper-bezelled golden forge runes on both broad cheeks (emissive_rune), top
 *   copper-collared pyramidal steel armor-piercing spike, seasoned ashwood haft with riveted
 *   wrought-iron langets and copper collars, and an oiled cowhide wrapped grip.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_copperanvil_runic_blockhammer';

const VS = 1 / 64;
const DIM_X = 44;
const DIM_Y = 84;
const DIM_Z = 24;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'warhammer', 'blockhammer', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.5156, 1.25, 0.2344]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.5156, 1.25, 0.2344]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '赤铜符砧方锤',
  category: 'weapon_portable',
  subCategory: 'runic_blockhammer',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_STEEL = paint('metal', 0x4b5361);
const P_COPPER = paint('metal', 0xd47a42);
const P_ASH = paint('timber', 0xb59162);
const P_HIDE = paint('fur', 0x5c3824);

const PAL = Object.freeze({
  // Forged steel blockhead, waffle faces & wrought-iron langets (metallic_forged)
  steelAbyss: 0x262b33,
  steelDark: P_STEEL(2, 6, 2),
  steelMid: 0x6c778a,
  steelBright: 0xb8c4d4,
  steelHoned: 0xe2e8f0,

  // Hammered red-copper ribs, pommel & collars (metallic_forged)
  copperAbyss: 0x6b3416,
  copperDark: 0x944c22,
  copperMid: P_COPPER(2, 6, 2),
  copperBright: 0xf2a86b,

  // Seasoned ashwood haft (timber)
  ashDark: 0x967448,
  ashMid: P_ASH(4, 10, 4),
  ashLight: 0xd4b180,

  // Oiled cowhide leather grip (fur)
  hideDark: 0x382014,
  hideMid: P_HIDE(2, 6, 2),
  hideLight: 0x7a4d32,

  // Recessed golden dwarven forge runes (emissive_rune)
  runeDeep: 0xd97706,
  runeGold: 0xfbbf24,
  runeCore: 0xfef08a,
});

const MAT_TIMBER = 'timber';
const MAT_LEATHER = 'fur';
const MAT_STEEL = 'forged_metal';
const MAT_COPPER = 'brass';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Faceted red-copper counterweight pommel grounded cleanly at y = 0 (y = 0..6).
 */
function buildCopperPommel(g, cx, cz) {
  for (let y = 0; y <= 6; y++) {
    const r = y === 0 ? 2.1 : (y <= 3 ? 3.2 : 2.5);
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        if (Math.abs(dx) + Math.abs(dz) > r * 1.38) continue;
        const isIronBand = y === 3 && d >= r - 0.85;
        const col = isIronBand
          ? PAL.steelAbyss
          : (y === 0 || y === 6 ? PAL.copperBright : (d > r - 0.9 ? PAL.copperMid : PAL.copperDark));
        g.set(cx + dx, y, cz + dz, col, isIronBand ? MAT_STEEL : MAT_COPPER);
      }
    }
  }
}

/**
 * 2. Seasoned ashwood haft, oiled cowhide grip wrap, copper collars & wrought-iron langets (y = 7..56).
 */
function buildAshHaftAndLangets(g, cx, cz) {
  for (let y = 7; y <= 56; y++) {
    const isGrip = y >= 8 && y <= 27;
    const isCopperCollar =
      y === 7 || y === 28 || y === 29 ||
      y === 41 || y === 42 ||
      y === 53 || y === 54 || y === 55;

    const half = isCopperCollar ? 3 : 2;
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        if (Math.abs(dx) === half && Math.abs(dz) === half) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isCopperCollar) {
          const col = (y % 2 === 0)
            ? ((dx + dz) % 2 === 0 ? PAL.copperBright : PAL.copperMid)
            : PAL.copperDark;
          g.set(x, y, z, col, MAT_COPPER);
          continue;
        }

        if (isGrip) {
          const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
          let col = spiral === 0 ? PAL.hideDark : (spiral === 3 ? PAL.hideLight : PAL.hideMid);
          if ((Math.abs(dx) === half || Math.abs(dz) === half) && spiral === 2) {
            col = PAL.copperMid;
            g.set(x, y, z, col, MAT_COPPER);
          } else {
            g.set(x, y, z, col, MAT_LEATHER);
          }
          continue;
        }

        // Exposed seasoned ashwood shaft
        const grain = ((y >> 1) + dx * 3 + dz) % 4;
        const col = grain === 0 ? PAL.ashDark : (grain === 2 ? PAL.ashLight : PAL.ashMid);
        g.set(x, y, z, col, MAT_TIMBER);
      }
    }

    // Twin wrought-iron reinforcing langets riveted along ±X of upper haft (y = 39..55)
    if (y >= 39 && y <= 55 && !isCopperCollar) {
      const isRivet = y === 45 || y === 50;
      for (const side of [-2, 2]) {
        g.set(cx + side, y, cz, isRivet ? PAL.copperBright : PAL.steelAbyss, isRivet ? MAT_COPPER : MAT_STEEL);
        g.set(cx + side, y, cz - 1, PAL.steelDark, MAT_STEEL);
        g.set(cx + side, y, cz + 1, PAL.steelDark, MAT_STEEL);
      }
    }
  }
}

/**
 * 3. Heavy 45-degree chamfered dwarven steel block hammerhead framed in red-copper ribs,
 *    dual 3x3 waffle-milled striking studs, recessed golden forge runes, and pyramidal top spike.
 */
function buildRunicAnvilHead(g, cx, cz) {
  const x0 = cx - 15;
  const x1 = cx + 15;
  const y0 = 56;
  const y1 = 71;
  const z0 = cz - 7;
  const z1 = cz + 7;

  // 3a. Chamfered dwarven steel anvil block with red-copper edge framing
  for (let y = y0; y <= y1; y++) {
    const ey = Math.min(y - y0, y1 - y);
    for (let z = z0; z <= z1; z++) {
      const ez = Math.min(z - z0, z1 - z);
      for (let x = x0; x <= x1; x++) {
        const ex = Math.min(x - x0, x1 - x);
        // Crisp 45-degree dwarven chamfers along all 12 block edges
        if (ey + ez < 2 || ey + ex < 2 || ex + ez < 2) continue;

        const isStrikeFace = ex <= 1;
        const isCopperFrame = (ey <= 1 && ez <= 2) || (ey <= 1 && ex <= 2) || (ex <= 2 && ez <= 2);
        const isCenterStrap = Math.abs(x - cx) <= 1 && (ey === 0 || ez === 0);

        if (isStrikeFace) {
          const col = ex === 0 ? PAL.steelHoned : PAL.steelBright;
          g.set(x, y, z, col, MAT_STEEL);
        } else if (isCopperFrame || isCenterStrap) {
          const isHighlight = (ey + ez === 2) || (ey + ex === 2) || (ex + ez === 2);
          const col = isHighlight
            ? PAL.copperBright
            : (((x + y + z) % 3 === 0) ? PAL.copperDark : PAL.copperMid);
          g.set(x, y, z, col, MAT_COPPER);
        } else {
          // Dark forged dwarven steel block faces with subtle hammered-steel texture
          const hammer = ((x * 3 + y * 5 + z * 2) % 6 + 6) % 6;
          const col = hammer === 0 ? PAL.steelAbyss : (hammer === 3 ? PAL.steelMid : PAL.steelDark);
          g.set(x, y, z, col, MAT_STEEL);
        }
      }
    }
  }

  // 3b. Dual 3x3 waffle-milled hardened steel striking studs on left (x0-1) & right (x1+1) faces
  const studYs = [60, 64, 68];
  const studZs = [cz - 4, cz, cz + 4];
  for (const sx of [x0 - 1, x1 + 1]) {
    for (const sy of studYs) {
      for (const sz of studZs) {
        g.box(sx, sy - 1, sz - 1, sx, sy + 1, sz + 1, PAL.steelBright, MAT_STEEL);
        g.set(sx, sy, sz, PAL.steelHoned, MAT_STEEL);
      }
    }
  }

  // 3c. Recessed copper-bezelled golden dwarven forge runes on North (z0) & South (z1) cheeks
  const yMid = 64;
  for (const rz of [z0, z1]) {
    // Deep-copper architectural rune bezel
    g.box(cx - 8, yMid - 4, rz, cx + 8, yMid + 4, rz, PAL.copperAbyss, MAT_COPPER);
    g.box(cx - 7, yMid - 3, rz, cx + 7, yMid + 3, rz, PAL.steelAbyss, MAT_STEEL);

    // Carved geometric dwarven anvil-rune sigil glowing warm gold (emissive_rune)
    // Outer horizontal rune bars & central diamond anvil motif
    g.box(cx - 6, yMid + 2, rz, cx + 6, yMid + 2, rz, PAL.runeGold, MAT_RUNE);
    g.box(cx - 6, yMid - 2, rz, cx + 6, yMid - 2, rz, PAL.runeGold, MAT_RUNE);
    g.box(cx - 5, yMid - 1, rz, cx - 5, yMid + 1, rz, PAL.runeDeep, MAT_RUNE);
    g.box(cx + 5, yMid - 1, rz, cx + 5, yMid + 1, rz, PAL.runeDeep, MAT_RUNE);
    // Central glowing anvil diamond
    g.box(cx - 2, yMid, rz, cx + 2, yMid, rz, PAL.runeCore, MAT_RUNE);
    g.box(cx - 1, yMid - 1, rz, cx + 1, yMid + 1, rz, PAL.runeGold, MAT_RUNE);
    g.set(cx, yMid, rz, PAL.runeCore, MAT_RUNE);
    // Corner copper rivets on the bezel
    g.set(cx - 8, yMid - 4, rz, PAL.copperBright, MAT_COPPER);
    g.set(cx + 8, yMid - 4, rz, PAL.copperBright, MAT_COPPER);
    g.set(cx - 8, yMid + 4, rz, PAL.copperBright, MAT_COPPER);
    g.set(cx + 8, yMid + 4, rz, PAL.copperBright, MAT_COPPER);
  }

  // 3d. Top copper-collared pyramidal steel armor-piercing spike (y = 72..79)
  for (let y = 72; y <= 79; y++) {
    const step = y - 72;
    const isCollar = step <= 1;
    const half = isCollar ? 4 - step : Math.max(0, 3 - Math.floor((step - 1) * 0.55));
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        if (half >= 2 && Math.abs(dx) === half && Math.abs(dz) === half) continue;
        if (isCollar) {
          const col = (dx === 0 || dz === 0) ? PAL.copperBright : PAL.copperMid;
          g.set(cx + dx, y, cz + dz, col, MAT_COPPER);
        } else {
          const isRidge = dx === 0 || dz === 0 || step >= 6;
          const col = isRidge ? PAL.steelHoned : PAL.steelBright;
          g.set(cx + dx, y, cz + dz, col, MAT_STEEL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = [MAT_STEEL];
  g._matIndexByKey = new Map([[MAT_STEEL, 1]]);
  const cx = Math.floor(DIM_X / 2);
  const cz = Math.floor(DIM_Z / 2);

  buildCopperPommel(g, cx, cz);
  buildAshHaftAndLangets(g, cx, cz);
  buildRunicAnvilHead(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
