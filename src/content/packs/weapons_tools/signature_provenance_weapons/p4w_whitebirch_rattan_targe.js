/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_whitebirch_rattan_targe.js
 * Phase 4 Part B Craft - c9_wpn_whitebirch_rattan_targe (白桦藤编盾 / Whitebirch Rattan Targe).
 * High-precision portable provenance woodland hunter's octagonal targe sculpted at 1/80m (0.0125m)
 * grain for 1.75m human scale (~0.58m diameter): domed white-birch plank core overlaid with
 * concentric basket-woven oiled mountain rattan and radial braided bindings, riveted hammered
 * bronze octagonal rim (`forged_metal`) with veinsilver studs, raised four-leaf veinsilver
 * central umbo boss housing an emerald-forest cabochon (`glass` + `emissive_rune`),
 * and rear padded moss-leather forearm cushion with dual arched leather arm straps and bronze
 * buckles (resting on its own bottom rim: minY = 0, groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_whitebirch_rattan_targe';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 50;
const DIM_Y = 50;
const DIM_Z = 20;

const CX = 25;
const CY = 23;
const CZ = 10;

const SIZE_M = Object.freeze([0.5876, 0.5875, 0.1625]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'shield', 'targe', 'veinsilver', 'provenance', 'portable']),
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
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'shield',
  style: 'provenance_woodland',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '白桦藤编盾',
  nameEn: 'Whitebirch Rattan Targe',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Veinsilver leaf-pattern umbo boss & rim rivets (forged_metal)
  silverWhite: 0xf4faf7,
  silverBright: 0xd2ebe1,
  silverMid: 0x9bc2b5,

  // Hammered bronze octagonal rim, corner clasps & buckles (forged_metal)
  bronzeBright: 0xd9ae55,
  bronzeMid: 0xb88c3e,
  bronzeDeep: 0x73541e,

  // Seasoned white-birch core planks & inlaid strips
  birchLight: 0xf2ecdc,
  birchMid: 0xdcd3bd,
  birchBark: 0xb5a891,

  // Concentric basket-woven oiled mountain rattan
  rattanLight: 0xc49c62,
  rattanMid: 0xa17c46,
  rattanDark: 0x6b4f28,

  // Woodland-green cured leather straps, cushion & dark binding cord
  leatherLight: 0x557546,
  leatherMid: 0x3d5732,
  cordDark: 0x24331c,

  // Emerald-forest boss cabochon (glass + emissive_rune)
  emeraldDeep: 0x1c7a48,
  emeraldMid: 0x34b870,
  emeraldGlow: 0x8ef5ba,
});

function paintStrapArc(g, xCenter, yMin, yMax, zBack, zAttach) {
  for (let y = yMin; y <= yMax; y += 1) {
    const t = (y - yMin) / Math.max(1, yMax - yMin);
    const arch = Math.sin(t * Math.PI);
    const zPos = Math.round(zAttach - arch * (zAttach - zBack));
    const zNext = Math.round(zAttach - Math.sin(Math.min(1, t + 0.08) * Math.PI) * (zAttach - zBack));
    const zLo = Math.min(zPos, zNext);
    const zHi = Math.max(zPos, zNext);

    const isBuckle = y === yMin + 1 || y === yMax - 1;
    const isEnd = y === yMin || y === yMax;
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let z = zLo; z <= zHi + 1; z += 1) {
        if (isEnd) {
          g.set(xCenter + dx, y, z, PAL.cordDark, 'fabric');
        } else if (isBuckle) {
          g.set(xCenter + dx, y, z, dx === 0 ? PAL.bronzeBright : PAL.bronzeMid, 'brass');
        } else {
          const isEdge = Math.abs(dx) === 1;
          g.set(xCenter + dx, y, z, isEdge ? PAL.leatherMid : PAL.leatherLight, 'fur');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. DOMED OCTAGONAL WHITE-BIRCH & OILED-RATTAN SHIELD BODY (y = 0..46, minY = 0)
  // =========================================================================
  for (let dy = -23; dy <= 23; dy += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      const octR = Math.max(
        Math.hypot(dx, dy),
        (Math.abs(dx) + Math.abs(dy)) * 0.755
      );
      if (octR > 23.2) continue;

      const px = CX + dx;
      const py = CY + dy;
      if (py < 0) continue;

      // Gentle convex hunter-targe dome
      const domeZ = CZ + Math.round((1 - (octR * octR) / (23.6 * 23.6)) * 3.5);

      if (octR >= 20.6) {
        // Hammered bronze octagonal rim with periodic veinsilver rivets
        const isCornerClasp = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1 || Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
        const isRivet = ((dx + dy) % 6 === 0) && octR >= 21.1 && octR <= 22.3;
        const rimCol = isCornerClasp
          ? PAL.bronzeBright
          : (octR >= 22.4 ? PAL.bronzeDeep : PAL.bronzeMid);
        g.box(px, py, domeZ - 2, px, py, domeZ + 1, rimCol, 'brass');
        if (isRivet) {
          g.set(px, py, domeZ + 2, PAL.silverBright, 'forged_metal');
        }
      } else {
        // Rear white-birch plank backing with subtle horizontal bark streaks
        const barkStreak = ((py * 3 + Math.floor(px / 4)) % 7 === 0);
        const backCol = barkStreak ? PAL.birchBark : ((py & 1) === 0 ? PAL.birchLight : PAL.birchMid);
        g.box(px, py, domeZ - 2, px, py, domeZ - 1, backCol, 'timber');

        // Front concentric alternating bands of basket-woven oiled rattan & white-birch strips
        const band = Math.floor(octR / 3.4);
        const weaveCell = (((dx >> 1) + (dy >> 1)) & 1) === 0;
        const isRadialBinding = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0 && octR >= 7.5 && octR <= 20.4;

        let frontCol;
        let frontMat = 'thatch';
        if (isRadialBinding) {
          const isRattanBand = ((dx + dy) & 1) === 0;
          frontCol = isRattanBand ? PAL.rattanDark : PAL.cordDark;
          frontMat = isRattanBand ? 'thatch' : 'fabric';
        } else if ((band & 1) === 0) {
          // Oiled mountain rattan basketweave band
          frontCol = weaveCell
            ? (((dx + dy) & 1) === 0 ? PAL.rattanLight : PAL.rattanMid)
            : PAL.rattanDark;
          frontMat = 'thatch';
        } else {
          // Smooth white-birch inlay ring
          frontCol = weaveCell ? PAL.birchLight : PAL.birchMid;
          frontMat = 'timber';
        }
        g.box(px, py, domeZ, px, py, domeZ + 1, frontCol, frontMat);
      }
    }
  }

  // =========================================================================
  // 2. RAISED VEINSILVER FOUR-LEAF UMBO BOSS & EMERALD CABOCHON (z = CZ + 3..8)
  // =========================================================================
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const r = Math.hypot(dx, dy);
      // Four sculpted birch-leaf petals extending along cardinal axes (r = 5.5..9.2)
      const isCardinalLeaf = r > 5.4 && r <= 9.2 && (
        (Math.abs(dx) <= 2 && Math.abs(dy) >= 5) ||
        (Math.abs(dy) <= 2 && Math.abs(dx) >= 5)
      );
      if (isCardinalLeaf) {
        const isVein = dx === 0 || dy === 0;
        const isLeafEdge = Math.abs(dx) === 2 || Math.abs(dy) === 2 || r > 8.2;
        const col = isVein ? PAL.silverWhite : (isLeafEdge ? PAL.bronzeMid : PAL.silverBright);
        g.box(CX + dx, CY + dy, CZ + 3, CX + dx, CY + dy, CZ + 5, col, (!isVein && isLeafEdge) ? 'brass' : 'forged_metal');
        continue;
      }

      if (r <= 6.2) {
        const zTop = r < 2.8 ? CZ + 7 : (r < 4.8 ? CZ + 6 : CZ + 5);
        const isBronzeRim = r >= 5.3;
        const bossCol = isBronzeRim
          ? PAL.bronzeBright
          : (r < 3.4 ? PAL.silverWhite : ((dx + dy) >= 0 ? PAL.silverBright : PAL.silverMid));
        g.box(CX + dx, CY + dy, CZ + 3, CX + dx, CY + dy, zTop, bossCol, isBronzeRim ? 'brass' : 'forged_metal');
      }
    }
  }

  // Faceted emerald-forest cabochon nestled at center of veinsilver boss
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 2.3) continue;
      if (r <= 1.1) {
        g.box(CX + dx, CY + dy, CZ + 7, CX + dx, CY + dy, CZ + 8, PAL.emeraldGlow, 'emissive_rune');
      } else {
        g.set(CX + dx, CY + dy, CZ + 7, r < 1.8 ? PAL.emeraldMid : PAL.emeraldDeep, 'glass');
      }
    }
  }

  // =========================================================================
  // 3. REAR BRONZE CROSS-BATTENS, PADDED LEATHER CUSHION & DUAL ARM STRAPS
  // =========================================================================
  // Two horizontal dark-bronze reinforcing battens across rear birch core
  for (const by of [CY - 10, CY + 10]) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const octR = Math.max(Math.hypot(dx, by - CY), (Math.abs(dx) + Math.abs(by - CY)) * 0.755);
      if (octR > 20.2) continue;
      const domeZ = CZ + Math.round((1 - (octR * octR) / (23.6 * 23.6)) * 3.5);
      const col = (Math.abs(dx) % 5 === 0) ? PAL.bronzeBright : PAL.bronzeDeep;
      g.set(CX + dx, by, domeZ - 3, col, 'brass');
    }
  }

  // Padded moss-green leather forearm cushion centered on the back
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.abs(dx) === 4 && Math.abs(dy) === 6) continue;
      const isStitch = Math.abs(dx) === 4 || Math.abs(dy) === 6;
      const col = isStitch ? PAL.cordDark : (((dx + dy) & 1) === 0 ? PAL.leatherLight : PAL.leatherMid);
      g.box(CX + dx, CY + dy, CZ, CX + dx, CY + dy, CZ + 1, col, isStitch ? 'fabric' : 'fur');
    }
  }

  // Twin arched woodland-green leather arm strap (left) & grip handle (right)
  paintStrapArc(g, CX - 6, CY - 9, CY + 9, CZ - 4, CZ + 1);
  paintStrapArc(g, CX + 6, CY - 7, CY + 7, CZ - 4, CZ + 1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  return finish(resolvedId, g, ctx, { atomicSpec, furnishingMeta, groundOffsetY: 0 });
}

export default spec;

function _w7CraftPaint(g, defaultPreset = 'thatch') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
