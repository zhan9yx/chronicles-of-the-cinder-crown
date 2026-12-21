/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_shd_mossback_bear_greatshield.js
 * Phase 4 Part B Craft - c6_mhg_shd_mossback_bear_greatshield (苔背巨熊骨甲巨盾 / Mossback Bear Greatshield).
 * High-precision portable monster-forged tower greatshield sculpted at 1/64m (0.015625m) grain for
 * 1.75m human scale (~1.22m tall): curved ancient heartwood plank core wrapped in shaggy bear pelt
 * and living forest moss/lichen, twin bolted giant bear scapula bone armor plates with raised ridges,
 * central iron-bound boss, triple curved bear-claw bottom guard blades grounded directly at y = 0
 * (minY = 0, groundOffsetY = 0, zero display pedestal), heavy forged-iron rim binding with corner
 * plates and rivets, and rear stitched leather forearm pad, arched arm-straps with buckles, and
 * heavy wrapped oak grip handle.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_shd_mossback_bear_greatshield';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 56;
const DIM_Y = 82;
const DIM_Z = 28;

const CX = 28;
const CZ = 13;

const SIZE_M = Object.freeze([0.7344, 1.2188, 0.2344]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'shield', 'greatshield', 'monster_forged', 'portable']),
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
  category: 'greatshield',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '苔背巨熊骨甲巨盾',
  nameEn: 'Mossback Bear Bone-Plate Greatshield',
  category: 'weapon',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Ancient bog-oak / heartwood core
  oakDeep: 0x332216,
  oakMid: 0x4d3422,
  oakWarm: 0x694830,

  // Shaggy mossback bear pelt & living forest moss / lichen
  furDeep: 0x2b1f18,
  furMid: 0x453226,
  furLight: 0x614837,
  mossDeep: 0x244a27,
  mossMid: 0x3b6e35,
  mossBright: 0x5c9142,
  lichenPale: 0x8ea86b,

  // Monster bear scapula bone plates & bottom claw blades
  boneIvory: 0xede4cf,
  boneWarm: 0xd9cbb0,
  boneAged: 0xbda98a,
  boneDeep: 0x8c795d,
  clawDark: 0x3d332c,
  clawTip: 0x6b5c4f,

  // Forged iron rim, corner plates, rivets & brass studs
  ironDark: 0x292d33,
  ironMid: 0x434a54,
  ironBright: 0x6c7582,
  brassMid: 0x9c7b38,

  // Rear thick leather arm straps & forearm pad
  leatherDark: 0x3d2417,
  leatherWarm: 0x6b3e24,
  leatherStitch: 0x8f5936,
});

function shieldHalfWidth(y) {
  if (y < 8) return 0;
  if (y < 24) {
    // Tapered defensive lower kite profile: halfW 6 -> 19
    return Math.round(6 + ((y - 8) / 16) * 13);
  }
  if (y < 52) {
    // Broad tower mid-body flaring slightly toward shoulders: halfW 19 -> 23
    return Math.round(19 + ((y - 24) / 28) * 4);
  }
  if (y <= 68) {
    // Full-width upper bear-shoulder bulwark
    return 23;
  }
  if (y <= 76) {
    // Arched crowned crest tapering gently from 23 -> 11
    const t = (y - 68) / 8;
    return Math.round(23 - t * t * 12);
  }
  return 0;
}

function shieldZOffset(dx) {
  // Subtle cylindrical wrap-around curve (0 at center, -3 at outer edges)
  return -Math.round((dx * dx) / 170);
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. CURVED ANCIENT HEARTWOOD TOWER-SHIELD CORE & FORGED-IRON RIM (y = 8..76)
  // =========================================================================
  for (let y = 8; y <= 76; y += 1) {
    const hw = shieldHalfWidth(y);
    if (hw <= 0) continue;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const x = CX + dx;
      const zMid = CZ + shieldZOffset(dx);
      const isEdge = Math.abs(dx) >= hw - 1 || y <= 9 || y >= 75;
      const isCornerPlate = (y >= 62 && y <= 73 && Math.abs(dx) >= hw - 5) ||
        (y >= 8 && y <= 15 && Math.abs(dx) >= hw - 4);

      if (isEdge) {
        // Thick forged-iron perimeter rim binding
        const rimCol = ((x + y) % 5 === 0) ? PAL.ironBright : ((y % 2 === 0) ? PAL.ironMid : PAL.ironDark);
        g.box(x, y, zMid - 2, x, y, zMid + 2, rimCol, 'metallic_forged');
      } else {
        // Layered ancient heartwood vertical planks (3 voxels thick)
        const plankCol = (Math.abs(dx) % 5 === 0)
          ? PAL.oakDeep
          : (((dx + (y >> 3)) % 3 === 0) ? PAL.oakWarm : PAL.oakMid);
        g.box(x, y, zMid - 1, x, y, zMid + 1, plankCol, 'wood');

        // Heavy riveted forged-iron corner reinforcement plates on front & rear
        if (isCornerPlate) {
          g.set(x, y, zMid + 2, PAL.ironDark, 'metallic_forged');
          g.set(x, y, zMid - 2, PAL.ironDark, 'metallic_forged');
          if ((Math.abs(dx) === hw - 3) && (y % 4 === 0)) {
            g.set(x, y, zMid + 3, PAL.ironBright, 'metallic_forged');
          }
        }
      }
    }
  }

  // Heavy perimeter rivets spaced around the forged-iron binding
  for (let y = 12; y <= 72; y += 6) {
    const hw = shieldHalfWidth(y);
    for (const s of [-1, 1]) {
      const dx = s * (hw - 1);
      const zMid = CZ + shieldZOffset(dx);
      g.set(CX + dx, y, zMid + 3, PAL.ironBright, 'metallic_forged');
      g.set(CX + dx, y, zMid - 3, PAL.ironMid, 'metallic_forged');
    }
  }

  // =========================================================================
  // 2. SHAGGY MOSSBACK BEAR PELT MANTLE & LIVING FOREST MOSS (front & crest)
  // =========================================================================
  // Thick shaggy bear fur mantle draped across upper shoulders & outer flanks
  for (let y = 26; y <= 75; y += 1) {
    const hw = shieldHalfWidth(y);
    for (let dx = -hw + 1; dx <= hw - 1; dx += 1) {
      const adx = Math.abs(dx);
      const inUpperMantle = y >= 54;
      const inFlankPelt = adx >= hw - 6 && y >= 28;
      if (!inUpperMantle && !inFlankPelt) continue;
      const x = CX + dx;
      const zMid = CZ + shieldZOffset(dx);
      const hash = (x * 13 + y * 7) & 7;
      const furCol = hash < 3 ? PAL.furDeep : (hash < 6 ? PAL.furMid : PAL.furLight);
      const furThick = (inUpperMantle && y >= 66) ? 3 : 2;
      g.box(x, y, zMid + 2, x, y, zMid + furThick, furCol, 'wood');
    }
  }

  // Living moss & pale forest lichen pads growing over the bear-pelt crown & shoulder crevices
  for (let y = 46; y <= 77; y += 1) {
    const hw = y <= 76 ? shieldHalfWidth(y) : 9;
    for (let dx = -hw + 2; dx <= hw - 2; dx += 1) {
      const x = CX + dx;
      const zMid = CZ + shieldZOffset(dx);
      const crestBand = y >= 68;
      const leftPatch = dx <= -9 && dx >= -20 && y >= 52 && y <= 67 && ((dx * 3 + y * 5) & 7) < 5;
      const rightPatch = dx >= 8 && dx <= 19 && y >= 48 && y <= 65 && ((dx * 5 + y * 3) & 7) < 5;
      const crownTuft = crestBand && (((dx * 7 + y * 11) & 3) !== 0);
      if (!crownTuft && !leftPatch && !rightPatch) continue;

      const mHash = (x * 11 + y * 17) & 7;
      const mossCol = mHash === 0
        ? PAL.lichenPale
        : (mHash < 3 ? PAL.mossBright : (mHash < 6 ? PAL.mossMid : PAL.mossDeep));
      const zTop = crestBand ? zMid + 4 : zMid + 3;
      g.box(x, y, zMid + 2, x, y, zTop, mossCol, 'wood');
      if (y === 76 && Math.abs(dx) <= 9 && (dx % 2 === 0)) {
        g.set(x, 77, zMid + 1, mossCol, 'wood');
      }
    }
  }

  // =========================================================================
  // 3. TWIN GIANT BEAR SCAPULA BONE ARMOR PLATES & CENTRAL IRON-BOUND BOSS
  // =========================================================================
  // Twin overlapping sculpted bear shoulder-blade (scapula) bone plates on front face
  for (const side of [-1, 1]) {
    for (let y = 18; y <= 63; y += 1) {
      const t = (y - 18) / 45;
      // Scapula flares broad at top-outer shoulder, narrows toward lower center
      const uMin = Math.round(2 + (1 - t) * 2);
      const uMax = Math.round(11 + Math.sin(t * Math.PI * 0.85) * 8);
      for (let u = uMin; u <= uMax; u += 1) {
        // Subtle battle notch on outer-upper margin
        if (side === 1 && y >= 50 && y <= 53 && u >= uMax - 2) continue;
        const dx = side * u;
        const hw = shieldHalfWidth(y);
        if (Math.abs(dx) >= hw - 2) continue;
        const x = CX + dx;
        const zMid = CZ + shieldZOffset(dx);

        // Raised anatomical scapula spine ridge running diagonally up-outward
        const ridgeU = 4 + t * 11;
        const distRidge = Math.abs(u - ridgeU);
        const isRidge = distRidge <= 1.8;
        const isBevel = u === uMin || u === uMax || y === 18 || y === 63;

        const boneCol = isRidge
          ? PAL.boneIvory
          : (isBevel ? PAL.boneDeep : (((x + y) % 5 === 0) ? PAL.boneAged : PAL.boneWarm));
        const plateZ = isRidge ? zMid + 5 : (isBevel ? zMid + 3 : zMid + 4);
        g.box(x, y, zMid + 2, x, y, plateZ, boneCol, 'wood');
      }
    }
  }

  // Heavy forged-iron cross-straps clamping the scapula bone plates to the shield core
  for (const strapY of [28, 43, 57]) {
    const hw = shieldHalfWidth(strapY);
    for (let dx = -hw + 1; dx <= hw - 1; dx += 1) {
      const x = CX + dx;
      const zMid = CZ + shieldZOffset(dx);
      const isRivet = Math.abs(dx) === 6 || Math.abs(dx) === 14 || Math.abs(dx) === hw - 3;
      g.box(x, strapY, zMid + 4, x, strapY + 1, zMid + 5, PAL.ironDark, 'metallic_forged');
      if (isRivet) {
        g.set(x, strapY, zMid + 6, PAL.brassMid, 'metallic_forged');
      }
    }
  }

  // Central sculpted bone-and-iron umbo boss (y = 36..50, x = CX-6..CX+6)
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 > 46) continue;
      const x = CX + dx;
      const y = 43 + dy;
      const zMid = CZ + shieldZOffset(dx);
      const dome = r2 <= 10 ? 7 : (r2 <= 25 ? 6 : 5);
      const isCross = Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
      const bossCol = r2 <= 6
        ? PAL.boneIvory
        : (isCross ? PAL.ironBright : (r2 <= 25 ? PAL.ironMid : PAL.ironDark));
      const mat = r2 <= 6 ? 'wood' : 'metallic_forged';
      g.box(x, y, zMid + 2, x, y, zMid + dome, bossCol, mat);
    }
  }

  // =========================================================================
  // 4. TRIPLE CURVED BEAR-CLAW GUARD BLADES AT BOTTOM TIP (grounded at y = 0)
  // =========================================================================
  // Heavy forged-iron heel boot uniting the lower shield tip & claw roots (y = 6..14)
  for (let y = 6; y <= 14; y += 1) {
    const hw = Math.max(5, shieldHalfWidth(y) + 1);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const zMid = CZ + shieldZOffset(dx);
      g.box(CX + dx, y, zMid - 2, CX + dx, y, zMid + 3, (y === 14) ? PAL.ironBright : PAL.ironDark, 'metallic_forged');
    }
  }

  // Central primary curved bear-claw guard blade reaching y = 0 (grounds the greatshield directly!)
  for (let y = 0; y <= 11; y += 1) {
    const t = y / 11;
    const halfW = Math.max(1, Math.round(1 + t * 2.5));
    // Gentle forward hook curve toward +Z near the bottom tip
    const zCurve = Math.round(Math.sin((1 - t) * Math.PI * 0.65) * 3);
    const col = y <= 2 ? PAL.clawTip : (y <= 6 ? PAL.clawDark : PAL.boneAged);
    g.box(CX - halfW, y, CZ - 1 + zCurve, CX + halfW, y, CZ + 2 + zCurve, col, 'wood');
    if (y >= 7) {
      g.box(CX - halfW, y, CZ + 2 + zCurve, CX + halfW, y, CZ + 3 + zCurve, PAL.ironMid, 'metallic_forged');
    }
  }

  // Twin flanking curved bear-claw guard blades (left & right, y = 2..13)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 10; s += 1) {
      const t = s / 10;
      const y = 2 + s;
      const cxClaw = CX + side * Math.round(6 + (1 - t) * 4);
      const halfW = Math.max(1, Math.round(1 + t * 1.4));
      const zCurve = Math.round(Math.sin((1 - t) * Math.PI * 0.6) * 2.5);
      const col = s <= 2 ? PAL.clawTip : (s <= 6 ? PAL.clawDark : PAL.boneAged);
      g.box(cxClaw - halfW, y, CZ - 1 + zCurve, cxClaw + halfW, y, CZ + 1 + zCurve, col, 'wood');
      // Connect claw roots cleanly to the iron heel boot at y = 7..12
      if (y >= 7) {
        g.box(
          Math.min(cxClaw, CX + side * 5),
          y,
          CZ - 1,
          Math.max(cxClaw, CX + side * 5),
          y,
          CZ + 2,
          PAL.ironMid,
          'metallic_forged'
        );
      }
    }
  }

  // =========================================================================
  // 5. REAR HORIZONTAL IRON BATTENS, PADDED LEATHER ARM-STRAPS & OAK GRIP BAR
  // =========================================================================
  // Three heavy forged-iron & oak horizontal reinforcement battens across the rear face
  for (const by of [24, 44, 62]) {
    const hw = shieldHalfWidth(by) - 2;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const zMid = CZ + shieldZOffset(dx);
      g.box(CX + dx, by, zMid - 2, CX + dx, by + 2, zMid - 2, PAL.oakDeep, 'wood');
      g.set(CX + dx, by + 1, zMid - 3, PAL.ironDark, 'metallic_forged');
    }
  }

  // Padded stitched leather forearm cushion on left-center rear (x = CX-10..CX-3, y = 30..54)
  for (let y = 30; y <= 54; y += 1) {
    for (let dx = -10; dx <= -3; dx += 1) {
      const zMid = CZ + shieldZOffset(dx);
      const isStitch = dx === -10 || dx === -3 || y === 30 || y === 54;
      g.box(CX + dx, y, zMid - 3, CX + dx, y, zMid - 2, isStitch ? PAL.leatherStitch : PAL.leatherWarm, 'wood');
    }
  }

  // Twin arched thick leather forearm-straps with forged-iron buckles (y = 34..37 and y = 47..50)
  for (const sy of [34, 47]) {
    // Anchor posts into shield rear
    g.box(CX - 12, sy, CZ - 5, CX - 10, sy + 3, CZ - 1, PAL.leatherDark, 'wood');
    g.box(CX - 3, sy, CZ - 5, CX - 1, sy + 3, CZ - 1, PAL.leatherDark, 'wood');
    // Arched leather loop bridging behind the forearm cushion (z = CZ - 6..CZ - 5)
    g.box(CX - 11, sy, CZ - 6, CX - 2, sy + 3, CZ - 5, PAL.leatherWarm, 'wood');
    g.box(CX - 11, sy + 1, CZ - 6, CX - 2, sy + 2, CZ - 6, PAL.leatherDark, 'wood');
    // Forged-iron cinch buckle on the outer strap
    g.box(CX - 8, sy, CZ - 7, CX - 5, sy + 3, CZ - 6, PAL.ironBright, 'metallic_forged');
    g.set(CX - 7, sy + 1, CZ - 7, PAL.brassMid, 'metallic_forged');
  }

  // Sturdy vertical carved oak grip handle wrapped in leather cord on right-center rear (x = CX+7..CX+10, y = 34..50)
  // Upper & lower iron-banded handle brackets anchored solidly to the rear face
  g.box(CX + 6, 33, CZ - 6, CX + 11, 36, CZ - 1, PAL.ironDark, 'metallic_forged');
  g.box(CX + 6, 48, CZ - 6, CX + 11, 51, CZ - 1, PAL.ironDark, 'metallic_forged');
  g.set(CX + 8, 34, CZ - 6, PAL.ironBright, 'metallic_forged');
  g.set(CX + 8, 49, CZ - 6, PAL.ironBright, 'metallic_forged');
  // Thick ergonomic wooden grip bar with spiral leather cord wrapping
  for (let y = 36; y <= 48; y += 1) {
    const wrapCol = (y % 2 === 0) ? PAL.leatherWarm : PAL.oakWarm;
    g.box(CX + 7, y, CZ - 7, CX + 10, y, CZ - 5, wrapCol, 'wood');
  }

  // Prune any isolated voxels and run inspection hook
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default spec;

function _w7CraftPaint(g, defaultPreset = 'fur') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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
