/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_sandstone_boa_bow.js
 * Phase 4 Part B Craft - c6_mhg_wep_sandstone_boa_bow (砂岩巨蟒反曲弓 / Sandstone Boa Recurve Bow).
 * High-precision portable monster-forged hunting recurve bow sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~1.44m tall): coiling S-curved sandstone-scaled upper and lower
 * boa limbs with dorsal bone-vertebrae ridges, sculpted fanged serpent-head arrow rest with
 * glowing amber eyes (`emissive_rune`), stitched leather riser grip, dual-curved serpent-tail
 * bone nock tips, hammered bronze limb collars (`metallic_forged`), and a taut braided sinew
 * bowstring with center serving (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_sandstone_boa_bow';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 38;
const DIM_Y = 96;
const DIM_Z = 20;

const CZ = 10;
const STRING_X = 9;

const SIZE_M = Object.freeze([0.4062, 1.4375, 0.1094]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'bow', 'ranged', 'monster_forged', 'portable']),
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
  category: 'bow',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '砂岩巨蟒反曲弓',
  nameEn: 'Sandstone Boa Recurve Bow',
  category: 'weapon',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Sandstone boa scales (ochre / sandy brown / terracotta diamond pattern)
  sandDeep: 0x5c3c22,
  sandBrown: 0x8a5b32,
  sandOchre: 0xc28a46,
  sandGold: 0xdeb166,
  terracotta: 0xa64e2e,

  // Dorsal vertebrae ridge, belly scutes & ivory fangs
  boneShadow: 0x8f816c,
  boneMid: 0xbdb099,
  bonePale: 0xdfd5c1,
  fangWhite: 0xf5f0e4,

  // Stitched leather grip
  leatherDark: 0x301b12,
  leatherMid: 0x54301f,
  leatherTan: 0x7a482c,

  // Forged bronze collars & rivets (metallic_forged)
  bronzeDark: 0x5e3d1a,
  bronzeMid: 0xa16c2c,
  bronzeBright: 0xdca54c,

  // Glowing amber boa eyes (emissive_rune)
  eyeAmber: 0xff8c1a,
  eyeGold: 0xffe066,

  // Taut braided sinew bowstring & serving
  stringPale: 0xe6dcc8,
  stringMid: 0xb8aa90,
  stringServing: 0x422618,
});

function drawConnectedLine(g, x0, y0, z0, x1, y1, z1, col, mat = 'wood', thick = false) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  let prevX = Math.round(x0);
  let prevY = Math.round(y0);
  let prevZ = Math.round(z0);
  const stamp = (x, y, z) => {
    g.set(x, y, z, col, mat);
    if (thick) {
      g.set(x + 1, y, z, col, mat);
      g.set(x, y, z + 1, col, mat);
    }
  };
  stamp(prevX, prevY, prevZ);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== prevX) {
      stamp(nx, prevY, prevZ);
      prevX = nx;
    }
    if (ny !== prevY) {
      stamp(prevX, ny, prevZ);
      prevY = ny;
    }
    if (nz !== prevZ) {
      stamp(prevX, prevY, nz);
      prevZ = nz;
    }
  }
}

function limbCenterX(y) {
  // Symmetrical recurve S-profile centered at y = 45.5 (height 0..91 => 1.4375m)
  const u = Math.abs(y - 45.5) / 45.5; // 0 at riser, 1 at tips
  if (u < 0.14) {
    // Straight ergonomic riser
    return 24;
  }
  if (u < 0.78) {
    // Muscular serpent shoulder sweeping forward slightly then curving powerfully back
    const t = (u - 0.14) / 0.64;
    const shoulder = Math.sin(t * Math.PI) * 3.2;
    const sweepBack = Math.pow(t, 1.45) * 14.5;
    return Math.round(24 + shoulder - sweepBack);
  }
  // Dual-curved recurve snake-tail tip flicking forward (+X) again
  const t = (u - 0.78) / 0.22;
  const base = 9.5;
  const recurve = Math.pow(t, 1.25) * 6.5;
  return Math.round(base + recurve);
}

function limbCenterZ(y) {
  const u = Math.abs(y - 45.5) / 45.5;
  if (u < 0.16 || u > 0.86) return CZ;
  // Subtle coiled serpent undulation along mid-limbs
  const sign = y >= 45.5 ? 1 : -1;
  return CZ + Math.round(Math.sin(((u - 0.16) / 0.7) * Math.PI * 2) * 0.9 * sign);
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. COILING S-CURVED SANDSTONE BOA UPPER & LOWER LIMBS (y = 0..91)
  // =========================================================================
  let prevCx = limbCenterX(0);
  let prevCz = limbCenterZ(0);

  for (let y = 0; y <= 91; y += 1) {
    const u = Math.abs(y - 45.5) / 45.5;
    const cx = limbCenterX(y);
    const cz = limbCenterZ(y);

    // Ensure 6-connectivity whenever cx or cz steps across consecutive y rows
    if (y > 0 && (Math.abs(cx - prevCx) > 1 || Math.abs(cz - prevCz) > 1)) {
      drawConnectedLine(g, prevCx, y - 1, prevCz, cx, y, cz, PAL.sandBrown, 'wood', true);
    }

    const isGrip = y >= 39 && y <= 49;
    const isBoneTip = u >= 0.83;

    // Cross-section half-thickness tapers from muscular mid-limb toward bone nock tips
    const rx = isGrip ? 2 : (isBoneTip ? (u > 0.94 ? 1 : 2) : (u < 0.45 ? 3 : 2));
    const rz = isGrip ? 2 : (isBoneTip ? (u > 0.93 ? 1 : 1) : (u < 0.55 ? 2 : 2));

    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        if (rx >= 2 && rz >= 2 && Math.abs(dx) === rx && Math.abs(dz) === rz) continue;

        if (isGrip) {
          // Stitched leather grip wrap
          const stitch = (y + dx + dz) % 4;
          const col = stitch === 0 ? PAL.leatherTan : (stitch === 2 ? PAL.leatherDark : PAL.leatherMid);
          g.set(cx + dx, y, cz + dz, col, 'wood');
        } else if (isBoneTip) {
          // Rattled serpent-tail ivory bone tips
          const seg = y % 3 === 0;
          const col = u > 0.95
            ? PAL.fangWhite
            : (seg ? PAL.boneShadow : (dx >= 0 ? PAL.bonePale : PAL.boneMid));
          g.set(cx + dx, y, cz + dz, col, 'wood');
        } else {
          // Sandstone boa scaled limb with diamond saddle blotches & belly scutes
          if (dx === -rx) {
            // Inner pale ribbed belly scutes
            g.set(cx + dx, y, cz + dz, (y % 2 === 0 ? PAL.bonePale : PAL.boneMid), 'wood');
          } else if (dx === rx && dz === 0) {
            // Dorsal bone vertebrae ridge along the outer crest
            const isSpine = y % 4 === 0 || y % 4 === 1;
            g.set(cx + dx, y, cz + dz, isSpine ? PAL.bonePale : PAL.boneShadow, 'wood');
            if (y % 4 === 0 && u < 0.72) {
              g.set(cx + dx + 1, y, cz, PAL.fangWhite, 'wood');
            }
          } else {
            // Diamond sandstone scale mosaic
            const diamond = Math.abs(((y % 8) - 4)) + Math.abs(dz * 2);
            let col = PAL.sandOchre;
            if (diamond <= 1) col = PAL.terracotta;
            else if (diamond === 2) col = PAL.sandDeep;
            else if ((y + dx + dz) % 3 === 0) col = PAL.sandGold;
            else if (Math.abs(dz) === rz) col = PAL.sandBrown;
            g.set(cx + dx, y, cz + dz, col, 'wood');
          }
        }
      }
    }

    prevCx = cx;
    prevCz = cz;
  }

  // =========================================================================
  // 2. FORGED BRONZE LIMB COLLARS & GRIP GUARDS (metallic_forged)
  // =========================================================================
  for (const cy of [8, 9, 21, 22, 37, 38, 50, 51, 69, 70, 82, 83]) {
    const cx = limbCenterX(cy);
    const cz = limbCenterZ(cy);
    const isGripGuard = cy === 37 || cy === 38 || cy === 50 || cy === 51;
    const rx = isGripGuard ? 3 : 2;
    const rz = isGripGuard ? 3 : 2;
    for (let dx = -rx; dx <= rx; dx += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rx + rz - 1) continue;
        const isRim = Math.abs(dx) === rx || Math.abs(dz) === rz;
        g.set(cx + dx, cy, cz + dz, isRim ? PAL.bronzeBright : (cy % 2 === 0 ? PAL.bronzeMid : PAL.bronzeDark), 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 3. SCULPTED FANGED SERPENT-HEAD ARROW REST (y = 49..58, +X of upper riser)
  // =========================================================================
  const hx = 24;
  // Armored sandstone boa snout & brow plates jutting forward (+X) above the grip
  for (let y = 50; y <= 57; y += 1) {
    const t = (y - 50) / 7;
    const reachX = Math.round(4 + Math.sin(t * Math.PI) * 5.2); // protrudes out to x = 33
    const halfZ = y >= 52 && y <= 55 ? 3 : 2;
    for (let dx = 1; dx <= reachX; dx += 1) {
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        if (dx > reachX - 2 && Math.abs(dz) === halfZ) continue;
        // Jaw opening recess under the snout (arrow rest channel at y = 50..51, dx >= 4)
        if (y <= 51 && dx >= 4 && Math.abs(dz) <= 1) continue;
        const isCrest = dx === reachX || y === 57;
        const col = isCrest
          ? PAL.sandGold
          : ((dx + y + Math.abs(dz)) % 3 === 0 ? PAL.terracotta : (Math.abs(dz) === halfZ ? PAL.sandDeep : PAL.sandOchre));
        g.set(hx + dx, y, CZ + dz, col, 'wood');
      }
    }
  }
  // Twin glowing amber serpent eyes on the sides of the brow (emissive_rune)
  g.set(hx + 5, 55, CZ + 3, PAL.eyeAmber, 'emissive_rune');
  g.set(hx + 6, 55, CZ + 3, PAL.eyeGold, 'emissive_rune');
  g.set(hx + 5, 55, CZ - 3, PAL.eyeAmber, 'emissive_rune');
  g.set(hx + 6, 55, CZ - 3, PAL.eyeGold, 'emissive_rune');

  // Swept brow horn ridges behind the serpent eyes
  drawConnectedLine(g, hx + 2, 56, CZ + 2, hx - 1, 59, CZ + 3, PAL.bonePale, 'wood', false);
  drawConnectedLine(g, hx + 2, 56, CZ - 2, hx - 1, 59, CZ - 3, PAL.bonePale, 'wood', false);

  // Twin curved ivory serpent fangs framing the arrow-rest shelf
  drawConnectedLine(g, hx + 7, 52, CZ + 2, hx + 7, 49, CZ + 2, PAL.fangWhite, 'wood', false);
  drawConnectedLine(g, hx + 7, 52, CZ - 2, hx + 7, 49, CZ - 2, PAL.fangWhite, 'wood', false);
  // Lower jaw bone chin shelf directly under the arrow rest (connects cleanly back to riser)
  drawConnectedLine(g, hx + 2, 49, CZ, hx + 6, 48, CZ, PAL.boneMid, 'wood', true);

  // Lower riser counterbalance bone spur (y = 33..37)
  drawConnectedLine(g, hx + 2, 37, CZ, hx + 6, 34, CZ, PAL.bonePale, 'wood', true);
  g.set(hx + 6, 33, CZ, PAL.fangWhite, 'wood');

  // =========================================================================
  // 4. TAUT BRAIDED SINEW BOWSTRING & NOCK ANCHORS (x = STRING_X = 9, y = 4..87)
  // =========================================================================
  const lowerNockX = limbCenterX(5);
  const upperNockX = limbCenterX(86);
  // Solid nock bridge loops tying the taut string directly into both bone nock grooves
  drawConnectedLine(g, lowerNockX, 5, CZ, STRING_X, 5, CZ, PAL.bronzeMid, 'metallic_forged', false);
  drawConnectedLine(g, upperNockX, 86, CZ, STRING_X, 86, CZ, PAL.bronzeMid, 'metallic_forged', false);

  // Continuous vertical taut bowstring from lower nock (y = 5) to upper nock (y = 86)
  for (let y = 5; y <= 86; y += 1) {
    const isServing = y >= 42 && y <= 49;
    const col = isServing
      ? PAL.stringServing
      : (y % 2 === 0 ? PAL.stringPale : PAL.stringMid);
    g.set(STRING_X, y, CZ, col, 'wood');
    if (isServing) {
      g.set(STRING_X - 1, y, CZ, PAL.bronzeBright, 'metallic_forged');
    }
  }

  // =========================================================================
  // 5. STRUCTURAL INTEGRITY PRUNE & FINISH
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default spec;

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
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
