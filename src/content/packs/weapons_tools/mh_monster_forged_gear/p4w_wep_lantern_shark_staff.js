/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_lantern_shark_staff.js
 * Phase 4 Part B Craft - c6_mhg_wep_lantern_shark_staff (提灯鲨骨法杖 / Lantern Shark Staff).
 * High-precision portable monster-forged two-handed abyssal staff sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~1.70m tall): curved deep-sea shark jawbone and serrated dorsal-fin
 * crook with jagged ivory teeth, a solid forged-bronze suspension linkage holding an octagonal
 * abyssal sea-lantern (`metallic_forged` bronze cage, `translucent_crystal` sea-glass housing, and
 * warm sea-light `emissive_rune` bioluminescent core), sharkskin-wrapped deep-blue driftwood shaft,
 * and grounded fin-spine butt ferrule (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_lantern_shark_staff';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 44;
const DIM_Y = 112;
const DIM_Z = 28;

const SX = 15; // Main shaft X axis
const CZ = 14; // Center Z axis
const LX = 30; // Suspended lantern X axis

const SIZE_M = Object.freeze([0.4844, 1.7031, 0.1719]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'staff', 'magic', 'monster_forged', 'portable']),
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
  category: 'staff',
  style: 'monster_forged',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '提灯鲨骨法杖',
  nameEn: 'Lantern Shark Staff',
  category: 'weapon',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Deep-blue abyssal driftwood shaft
  woodDeep: 0x162238,
  woodBlue: 0x223859,
  woodTeal: 0x2e4e6e,
  woodGrain: 0x3f6482,

  // Sharkskin wrap & dorsal fin cartilage
  sharkDark: 0x1d2b3a,
  sharkMid: 0x32475c,
  sharkSlate: 0x4f6880,
  finEdge: 0x6b8aa3,

  // Weathered shark jawbone & serrated teeth
  boneShadow: 0x8c8273,
  boneMid: 0xb8ae9c,
  bonePale: 0xd9d1c1,
  toothWhite: 0xf2ede4,

  // Forged nautical bronze cage, hoops & ferrule (metallic_forged)
  bronzeDark: 0x5c3c1e,
  bronzeMid: 0x996832,
  bronzeBright: 0xd4a055,

  // Translucent sea-glass lantern housing (translucent_crystal)
  crystalDeep: 0x1e7d8a,
  crystalTeal: 0x3cb8bd,
  crystalAqua: 0x87e8e6,

  // Warm sea-light glowing lure core (emissive_rune)
  lureCyan: 0x52f2d8,
  lureGold: 0xffd166,
  lureWhite: 0xfff5d6,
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
      g.set(x, y + 1, z, col, mat);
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

function stampSphere(g, cx, cy, cz, r, col, mat) {
  const ri = Math.ceil(r);
  for (let dx = -ri; dx <= ri; dx += 1) {
    for (let dy = -ri; dy <= ri; dy += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        if (dx * dx + dy * dy + dz * dz <= r * r + 0.35) {
          g.set(cx + dx, cy + dy, cz + dz, col, mat);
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
  // 1. GROUNDED FIN-SPINE BUTT FERRULE (y = 0..12, minY = 0, no pedestal)
  // =========================================================================
  g.box(SX, 0, CZ, SX, 2, CZ, PAL.bronzeBright, 'metallic_forged');
  g.box(SX - 1, 2, CZ - 1, SX + 1, 6, CZ + 1, PAL.bronzeMid, 'metallic_forged');
  g.box(SX - 2, 7, CZ - 2, SX + 2, 9, CZ + 2, PAL.bronzeDark, 'metallic_forged');
  g.box(SX - 2, 10, CZ - 2, SX + 2, 11, CZ + 2, PAL.bronzeBright, 'metallic_forged');

  // Swept shark-fin bone spurs flanking the butt ferrule
  drawConnectedLine(g, SX - 2, 8, CZ, SX - 5, 4, CZ, PAL.sharkMid, 'wood', false);
  drawConnectedLine(g, SX - 2, 10, CZ, SX - 4, 6, CZ, PAL.bonePale, 'wood', false);
  drawConnectedLine(g, SX + 2, 8, CZ, SX + 5, 5, CZ, PAL.sharkMid, 'wood', false);
  drawConnectedLine(g, SX + 2, 10, CZ, SX + 4, 7, CZ, PAL.bonePale, 'wood', false);
  g.set(SX - 5, 4, CZ, PAL.toothWhite, 'wood');
  g.set(SX + 5, 5, CZ, PAL.toothWhite, 'wood');

  // =========================================================================
  // 2. DEEP-BLUE DRIFTWOOD SHAFT & SHARKSKIN-WRAPPED GRIP (y = 12..78)
  // =========================================================================
  for (let y = 12; y <= 78; y += 1) {
    const swayX = (y >= 16 && y <= 30)
      ? Math.round(Math.sin(((y - 16) / 14) * Math.PI) * 1.1)
      : ((y >= 58 && y <= 73) ? -Math.round(Math.sin(((y - 58) / 15) * Math.PI) * 1.3) : 0);
    const sx = SX + swayX;
    const isGrip = y >= 33 && y <= 55;

    if (isGrip) {
      // Pebbled sharkskin grip with diagonal leather & bone ridge wraps
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.abs(dx) + Math.abs(dz) > 3) continue;
          const wrap = (y + dx * 2 + dz) % 5;
          const col = wrap === 0
            ? PAL.sharkSlate
            : (wrap === 2 ? PAL.sharkDark : (((y + dx + dz) % 3 === 0) ? PAL.finEdge : PAL.sharkMid));
          g.set(sx + dx, y, CZ + dz, col, 'wood');
        }
      }
    } else {
      // Fluted deep-blue abyssal driftwood shaft
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const isEdge = Math.abs(dx) === 1 || Math.abs(dz) === 1;
          const grain = (y * 3 + dx * 5 + dz * 7) % 7;
          const col = grain === 0
            ? PAL.woodDeep
            : (grain === 3 ? PAL.woodGrain : (isEdge ? PAL.woodTeal : PAL.woodBlue));
          g.set(sx + dx, y, CZ + dz, col, 'wood');
        }
      }
      // Periodic bone cartilage rib rings along the driftwood shaft
      if (y === 21 || y === 27 || y === 64 || y === 71) {
        for (let dx = -2; dx <= 2; dx += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            if (Math.abs(dx) + Math.abs(dz) > 3) continue;
            const rim = Math.abs(dx) === 2 || Math.abs(dz) === 2;
            g.set(sx + dx, y, CZ + dz, rim ? PAL.bonePale : PAL.boneMid, 'wood');
          }
        }
      }
    }
  }

  // Hammered bronze grip collars & neck binding bands (metallic_forged)
  for (const [hy, rad] of [[14, 2], [31, 3], [32, 2], [56, 2], [57, 3], [75, 3], [77, 3]]) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isRim = Math.abs(dx) === rad || Math.abs(dz) === rad;
        g.set(SX + dx, hy, CZ + dz, isRim ? PAL.bronzeBright : PAL.bronzeMid, 'metallic_forged');
      }
    }
  }

  // Swept dorsal shark-fin stabilizer along the upper-back (-X) shaft (y = 60..76)
  for (let y = 60; y <= 76; y += 1) {
    const t = (y - 60) / 16;
    const finSpan = Math.max(1, Math.round(5.2 * Math.sin(t * Math.PI * 0.85)));
    for (let k = 1; k <= finSpan; k += 1) {
      const col = k === finSpan ? PAL.finEdge : (k === finSpan - 1 ? PAL.sharkSlate : PAL.sharkDark);
      g.set(SX - 1 - k, y, CZ, col, 'wood');
      if (k <= finSpan - 2) {
        g.set(SX - 1 - k, y, CZ - 1, PAL.sharkMid, 'wood');
        g.set(SX - 1 - k, y, CZ + 1, PAL.sharkMid, 'wood');
      }
    }
    if (y === 65 || y === 70 || y === 74) {
      g.set(SX - 1 - finSpan, y, CZ, PAL.bonePale, 'wood');
    }
  }

  // =========================================================================
  // 3. CURVED DEEP-SEA SHARK JAWBONE & DORSAL-FIN CROOK (y = 76..106)
  // =========================================================================
  // Control points sweeping upward from shaft neck and arching over the lantern
  const archPts = [
    [SX, 77],
    [SX - 2, 83],
    [SX - 3, 90],
    [SX - 1, 96],
    [SX + 3, 101],
    [SX + 9, 104],
    [SX + 15, 104],
    [SX + 20, 101],
    [SX + 22, 96],
    [SX + 19, 92],
  ];

  for (let i = 0; i < archPts.length - 1; i += 1) {
    const [x0, y0] = archPts[i];
    const [x1, y1] = archPts[i + 1];
    const segSteps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let s = 0; s <= segSteps; s += 1) {
      const t = s / segSteps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      const isTip = i >= archPts.length - 2;
      const rad = isTip ? 1.15 : (i <= 2 ? 2.1 : 1.85);
      stampSphere(g, px, py, CZ, rad, PAL.boneMid, 'wood');
      // Pale ridge along the outer crest and shadowed underside
      g.set(px, py + 1, CZ, PAL.bonePale, 'wood');
      g.set(px, py - 1, CZ, PAL.boneShadow, 'wood');
      if (!isTip) {
        g.set(px, py, CZ - 2, PAL.boneShadow, 'wood');
        g.set(px, py, CZ + 2, PAL.boneShadow, 'wood');
      }
    }
  }

  // Sharp hooked jawbone tip spur
  drawConnectedLine(g, SX + 19, 92, CZ, SX + 17, 90, CZ, PAL.toothWhite, 'wood', false);

  // Forged bronze clasp strapping the jawbone root onto the staff neck
  for (let y = 78; y <= 83; y += 1) {
    for (let dx = -3; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 4) continue;
        if (y === 78 || y === 81 || y === 83) {
          g.set(SX + dx, y, CZ + dz, (dz === 0 ? PAL.bronzeBright : PAL.bronzeMid), 'metallic_forged');
        }
      }
    }
  }

  // Serrated shark teeth lining the inner curve of the jawbone arch
  const teeth = [
    [SX + 1, 86, 2, -1],
    [SX + 2, 91, 2, -1],
    [SX + 5, 96, 2, -2],
    [SX + 9, 100, 1, -3],
    [SX + 14, 101, 0, -3],
    [SX + 18, 99, -1, -2],
  ];
  for (const [tx, ty, dx, dy] of teeth) {
    drawConnectedLine(g, tx, ty, CZ, tx + dx, ty + dy, CZ, PAL.toothWhite, 'wood', false);
    g.set(tx, ty, CZ - 1, PAL.bonePale, 'wood');
    g.set(tx, ty, CZ + 1, PAL.bonePale, 'wood');
  }

  // Swept abyssal dorsal-fin crest riding along the upper-back outer curve of the jawbone
  const finBase = [
    [SX - 3, 91, -4, 1],
    [SX - 1, 97, -4, 2],
    [SX + 3, 102, -3, 3],
    [SX + 8, 105, -2, 3],
    [SX + 13, 105, -1, 2],
  ];
  for (let i = 0; i < finBase.length; i += 1) {
    const [fx, fy, dx, dy] = finBase[i];
    drawConnectedLine(g, fx, fy, CZ, fx + dx, fy + dy, CZ, PAL.sharkMid, 'wood', false);
    g.set(fx + dx, fy + dy, CZ, PAL.finEdge, 'wood');
    if (i < finBase.length - 1) {
      const [nx, ny, ndx, ndy] = finBase[i + 1];
      drawConnectedLine(g, fx + dx, fy + dy, CZ, nx + ndx, ny + ndy, CZ, PAL.sharkDark, 'wood', false);
    }
  }

  // =========================================================================
  // 4. SOLID FORGED-BRONZE SUSPENSION LINKAGE (x = LX = 30, y = 93..103)
  // =========================================================================
  // Solidly anchored into the underside of the jawbone arch at (LX, 103, CZ) down to lantern cap (LX, 93, CZ)
  drawConnectedLine(g, LX, 103, CZ, LX, 93, CZ, PAL.bronzeMid, 'metallic_forged', true);
  // Decorative forged bronze chain-link swells along the solid suspension rod
  for (const ry of [100, 96]) {
    g.box(LX - 1, ry - 1, CZ - 1, LX + 1, ry + 1, CZ + 1, PAL.bronzeBright, 'metallic_forged');
    g.set(LX, ry, CZ, PAL.bronzeDark, 'metallic_forged');
  }

  // =========================================================================
  // 5. ABYSSAL SEA-LANTERN (LX = 30, y = 72..94, CZ = 14)
  //    Forged Bronze Cage + Translucent Sea-Glass Crystal + Emissive Sea-Light Core
  // =========================================================================
  // Lantern top bronze hood & pagoda cap (y = 90..94)
  g.box(LX - 1, 93, CZ - 1, LX + 1, 94, CZ + 1, PAL.bronzeBright, 'metallic_forged');
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 4) continue;
      g.set(LX + dx, 92, CZ + dz, (Math.abs(dx) === 3 || Math.abs(dz) === 3) ? PAL.bronzeBright : PAL.bronzeMid, 'metallic_forged');
    }
  }
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 7) continue;
      const isEdge = Math.abs(dx) === 5 || Math.abs(dz) === 5 || Math.abs(dx) + Math.abs(dz) === 7;
      g.set(LX + dx, 90, CZ + dz, isEdge ? PAL.bronzeBright : PAL.bronzeDark, 'metallic_forged');
      if (Math.abs(dx) + Math.abs(dz) <= 6) {
        g.set(LX + dx, 91, CZ + dz, PAL.bronzeMid, 'metallic_forged');
      }
    }
  }

  // Translucent sea-glass crystal housing (y = 77..89, translucent_crystal)
  for (let y = 77; y <= 89; y += 1) {
    const t = (y - 77) / 12;
    const rOuter = (y === 77 || y === 89) ? 3 : 4;
    for (let dx = -rOuter; dx <= rOuter; dx += 1) {
      for (let dz = -rOuter; dz <= rOuter; dz += 1) {
        const man = Math.abs(dx) + Math.abs(dz);
        if (man > rOuter + 1) continue;
        // Hollow shell around inner core
        if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2 && y >= 79 && y <= 87) continue;
        const col = (t < 0.25 || t > 0.75)
          ? PAL.crystalDeep
          : (man >= rOuter ? PAL.crystalTeal : PAL.crystalAqua);
        g.set(LX + dx, y, CZ + dz, col, 'translucent_crystal');
      }
    }
  }

  // Warm sea-light bioluminescent angler-lure core (y = 78..89, emissive_rune)
  // Solidly anchored at top (y = 89) and bottom (y = 77) to the bronze sockets
  g.box(LX, 77, CZ, LX, 89, CZ, PAL.lureGold, 'emissive_rune');
  for (let dy = -3; dy <= 3; dy += 1) {
    const rCore = Math.abs(dy) <= 1 ? 2 : 1;
    const y = 83 + dy;
    for (let dx = -rCore; dx <= rCore; dx += 1) {
      for (let dz = -rCore; dz <= rCore; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rCore + 1) continue;
        const d = Math.abs(dx) + Math.abs(dz) + Math.abs(dy);
        const col = d <= 1 ? PAL.lureWhite : (d <= 3 ? PAL.lureGold : PAL.lureCyan);
        g.set(LX + dx, y, CZ + dz, col, 'emissive_rune');
      }
    }
  }

  // Four vertical forged-bronze cage ribs & equatorial band enclosing the crystal
  for (const [rx, rz] of [[4, 1], [4, -1], [-4, 1], [-4, -1], [1, 4], [-1, 4], [1, -4], [-1, -4]]) {
    for (let y = 76; y <= 90; y += 1) {
      const col = (y === 83 || y === 76 || y === 90) ? PAL.bronzeBright : PAL.bronzeDark;
      g.set(LX + rx, y, CZ + rz, col, 'metallic_forged');
    }
  }
  // Equatorial bronze ring at y = 83
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const man = Math.abs(dx) + Math.abs(dz);
      if (man === 5 || (Math.abs(dx) === 4 && Math.abs(dz) <= 1) || (Math.abs(dz) === 4 && Math.abs(dx) <= 1)) {
        g.set(LX + dx, 83, CZ + dz, PAL.bronzeBright, 'metallic_forged');
      }
    }
  }

  // Heavy forged-bronze lantern base cup & plumb-bob finial (y = 72..76)
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 6) continue;
      const isRim = Math.abs(dx) === 4 || Math.abs(dz) === 4 || Math.abs(dx) + Math.abs(dz) === 6;
      g.set(LX + dx, 76, CZ + dz, isRim ? PAL.bronzeBright : PAL.bronzeMid, 'metallic_forged');
    }
  }
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 4) continue;
      g.set(LX + dx, 75, CZ + dz, PAL.bronzeDark, 'metallic_forged');
    }
  }
  g.box(LX - 1, 73, CZ - 1, LX + 1, 74, CZ + 1, PAL.bronzeMid, 'metallic_forged');
  g.set(LX, 72, CZ, PAL.bronzeBright, 'metallic_forged');
  // Four tiny ivory shark-tooth barbs under the lantern base rim
  for (const [bx, bz] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
    g.set(LX + bx, 75, CZ + bz, PAL.toothWhite, 'wood');
  }

  // =========================================================================
  // 6. STRUCTURAL INTEGRITY PRUNE & FINISH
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

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
export const kineticParts = Object.freeze([]);
