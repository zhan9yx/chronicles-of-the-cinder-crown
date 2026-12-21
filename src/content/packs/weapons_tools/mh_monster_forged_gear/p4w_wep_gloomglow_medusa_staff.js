/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_gloomglow_medusa_staff.js
 * Phase 4 Part B Craft - c6_mhg_wep_gloomglow_medusa_staff (幽光水母法杖 / Gloomglow Medusa Staff).
 * High-precision portable monster-forged two-handed abyssal staff sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~1.67m tall): translucent violet-and-cyan medusa bell canopy
 * (`translucent_crystal`) housing a radiant bioluminescent core (`emissive_rune`), eight curled
 * trailing tentacles anchored solidly back to the forged mithril cradle collar (zero floating
 * voxels), knotted deep-sea coral-bone shaft with subtle bioluminescent veins, forged mithril
 * binding rings (`metallic_forged`), deep-purple stitched leather grip, and grounded mithril
 * butt-spike ferrule (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_gloomglow_medusa_staff';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 36;
const DIM_Y = 110;
const DIM_Z = 36;

const CX = 18;
const CZ = 18;

const SIZE_M = Object.freeze([0.3594, 1.6719, 0.3594]);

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
  name: '幽光水母法杖',
  nameEn: 'Gloomglow Medusa Staff',
  category: 'weapon',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Deep-sea coral-bone shaft
  coralDeep: 0x3b3545,
  coralMid: 0x5d5669,
  coralPale: 0x8e869c,
  boneIvory: 0xd6cfe0,

  // Forged mithril hoops, cradle claws & butt ferrule
  mithrilDark: 0x515b6e,
  mithrilMid: 0x8a99b3,
  mithrilBright: 0xc5d6eb,

  // Deep-purple stitched monster-hide grip
  gripDeep: 0x2a1436,
  gripMid: 0x472159,
  gripViolet: 0x6b3282,

  // Translucent abyssal medusa umbrella bell (translucent_crystal)
  bellDeep: 0x452275,
  bellViolet: 0x6e38b5,
  bellMagenta: 0x994fd4,
  bellCyan: 0x2fb3bd,
  bellAqua: 0x6ee3e8,

  // Bioluminescent inner core & tentacle accents (emissive_rune)
  coreBright: 0xb8fffc,
  coreCyan: 0x4cf0e8,
  coreViolet: 0xc77dff,
  tentacleTip: 0x73f7ff,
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

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. GROUNDED MITHRIL BUTT-SPIKE FERRULE (y = 0..10, minY = 0, no pedestal)
  // =========================================================================
  g.box(CX, 0, CZ, CX, 2, CZ, PAL.mithrilBright, 'metallic_forged');
  g.box(CX - 1, 2, CZ - 1, CX + 1, 5, CZ + 1, PAL.mithrilMid, 'metallic_forged');
  g.box(CX - 2, 6, CZ - 2, CX + 2, 8, CZ + 2, PAL.mithrilDark, 'metallic_forged');
  g.box(CX - 2, 9, CZ - 2, CX + 2, 10, CZ + 2, PAL.mithrilBright, 'metallic_forged');
  // Four small coral-bone tail fins gripping the lower ferrule
  for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
    g.box(CX + dx, 6, CZ + dz, CX + dx, 11, CZ + dz, PAL.coralPale, 'wood');
  }

  // =========================================================================
  // 2. KNOTTED DEEP-SEA CORAL-BONE SHAFT, MITHRIL HOOPS & PURPLE GRIP (y = 11..78)
  // =========================================================================
  for (let y = 11; y <= 78; y += 1) {
    // Subtle organic sway in the middle shaft while keeping grip & top centered
    const swayX = (y >= 16 && y <= 30) ? Math.round(Math.sin(((y - 16) / 14) * Math.PI) * 1.1) :
      ((y >= 58 && y <= 72) ? -Math.round(Math.sin(((y - 58) / 14) * Math.PI) * 1.1) : 0);
    const sx = CX + swayX;
    const isGrip = y >= 33 && y <= 55;
    const isNode = !isGrip && (y === 20 || y === 28 || y === 62 || y === 70);
    const r = isNode ? 2 : 1;

    if (isGrip) {
      // Spiral-wrapped deep-purple monster-hide two-handed grip
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.abs(dx) + Math.abs(dz) > 3) continue;
          const spiral = (y + dx + dz) % 4;
          const col = spiral === 0 ? PAL.gripViolet : (spiral === 2 ? PAL.gripDeep : PAL.gripMid);
          g.set(sx + dx, y, CZ + dz, col, 'wood');
        }
      }
    } else {
      // Knotted abyssal coral-bone shaft with recessed bioluminescent flecks
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dz = -r; dz <= r; dz += 1) {
          if (r === 2 && Math.abs(dx) + Math.abs(dz) > 3) continue;
          const ridge = (Math.abs(dx) === r || Math.abs(dz) === r);
          const col = isNode
            ? (ridge ? PAL.boneIvory : PAL.coralPale)
            : (((y + dx * 3 + dz) % 5 === 0) ? PAL.coralDeep : (ridge ? PAL.coralPale : PAL.coralMid));
          g.set(sx + dx, y, CZ + dz, col, 'wood');
        }
      }
      // Delicate glowing cyan vein flecks along coral joints
      if (y % 7 === 0) {
        g.set(sx + 1, y, CZ + 1, PAL.coreCyan, 'emissive_rune');
        g.set(sx - 1, y, CZ - 1, PAL.coreViolet, 'emissive_rune');
      }
    }
  }

  // Forged mithril binding hoops & flared grip guard rings (metallic_forged)
  for (const [hy, rad] of [[14, 2], [31, 3], [32, 2], [56, 2], [57, 3], [74, 3], [76, 3]]) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
        const isRim = Math.abs(dx) === rad || Math.abs(dz) === rad;
        g.set(CX + dx, hy, CZ + dz, isRim ? PAL.mithrilBright : PAL.mithrilMid, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 3. CENTRAL CORAL-MITHRIL CORE SPIRE & FOUR CRADLE PRONGS (y = 75..92)
  // =========================================================================
  // Central vertical spire rising into the medusa bell to anchor the glowing nucleus
  g.box(CX - 2, 75, CZ - 2, CX + 2, 81, CZ + 2, PAL.mithrilDark, 'metallic_forged');
  g.box(CX - 1, 82, CZ - 1, CX + 1, 88, CZ + 1, PAL.coralPale, 'wood');

  // Four ornate curved mithril-and-coral cradle prongs embracing the lower bell
  for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawConnectedLine(g, CX + ux * 2, 76, CZ + uz * 2, CX + ux * 7, 82, CZ + uz * 7, PAL.mithrilMid, 'metallic_forged', true);
    drawConnectedLine(g, CX + ux * 7, 82, CZ + uz * 7, CX + ux * 9, 89, CZ + uz * 9, PAL.mithrilBright, 'metallic_forged', false);
    g.set(CX + ux * 7, 82, CZ + uz * 7, PAL.boneIvory, 'wood');
  }

  // =========================================================================
  // 4. RADIANT BIOLUMINESCENT INNER NUCLEUS CORE (y = 87..98, emissive_rune)
  // =========================================================================
  for (let dy = -5; dy <= 5; dy += 1) {
    const rCore = Math.max(1, Math.round(4.4 * Math.cos((dy / 5.5) * Math.PI * 0.5)));
    const y = 92 + dy;
    for (let dx = -rCore; dx <= rCore; dx += 1) {
      for (let dz = -rCore; dz <= rCore; dz += 1) {
        if (dx * dx + dz * dz > rCore * rCore + 1) continue;
        const dist = Math.abs(dx) + Math.abs(dz) + Math.abs(dy);
        const col = dist <= 3 ? PAL.coreBright : (dist <= 6 ? PAL.coreCyan : PAL.coreViolet);
        g.set(CX + dx, y, CZ + dz, col, 'emissive_rune');
      }
    }
  }
  // Vertical luminous conduit linking the inner nucleus to the top bell apex (100% solid anchor)
  g.box(CX - 1, 97, CZ - 1, CX + 1, 102, CZ + 1, PAL.coreCyan, 'emissive_rune');

  // =========================================================================
  // 5. TRANSLUCENT VIOLET & CYAN MEDUSA BELL CANOPY (y = 85..106, translucent_crystal)
  // =========================================================================
  const bellBaseY = 87;
  const bellTopY = 106;
  const bellH = bellTopY - bellBaseY; // 19
  const maxR = 11;

  for (let dy = 0; dy <= bellH; dy += 1) {
    const t = dy / bellH;
    // Authentic rounded jellyfish umbrella dome profile
    const outerR = Math.max(2, Math.round(maxR * Math.pow(Math.cos(t * Math.PI * 0.49), 0.72)));
    const innerR = dy >= bellH - 3 ? 0 : Math.max(0, outerR - 2);
    const y = bellBaseY + dy;

    for (let dx = -outerR; dx <= outerR; dx += 1) {
      for (let dz = -outerR; dz <= outerR; dz += 1) {
        const r2 = dx * dx + dz * dz;
        if (r2 > outerR * outerR + 1) continue;
        if (innerR > 0 && r2 < innerR * innerR) continue;

        const onCardinalRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        const onDiagRib = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        const isRib = onCardinalRib || onDiagRib;

        let col;
        if (dy <= 2) {
          col = isRib ? PAL.bellAqua : PAL.bellCyan;
        } else if (dy <= 8) {
          col = isRib ? PAL.bellMagenta : PAL.bellViolet;
        } else if (dy <= 14) {
          col = isRib ? PAL.bellCyan : PAL.bellDeep;
        } else {
          col = isRib ? PAL.bellAqua : PAL.bellViolet;
        }
        g.set(CX + dx, y, CZ + dz, col, 'translucent_crystal');
      }
    }
  }
  // Scalloped translucent skirt lobes hanging along the bell rim (y = 85..87)
  for (let a = 0; a < 16; a += 1) {
    const ang = (a / 16) * Math.PI * 2;
    const lx = CX + Math.round(Math.cos(ang) * maxR);
    const lz = CZ + Math.round(Math.sin(ang) * maxR);
    const lobeCol = a % 2 === 0 ? PAL.bellAqua : PAL.bellMagenta;
    g.box(lx, 86, lz, lx, 87, lz, lobeCol, 'translucent_crystal');
    if (a % 2 === 0) {
      g.set(lx, 85, lz, PAL.tentacleTip, 'emissive_rune');
    }
  }
  // Glowing crown finial bud at top of bell (y = 106)
  g.box(CX - 1, 106, CZ - 1, CX + 1, 106, CZ + 1, PAL.coreBright, 'emissive_rune');

  // =========================================================================
  // 6. EIGHT CURLED TRAILING TENTACLES (anchored from bell rim back to neck!)
  // =========================================================================
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const isCardinal = i % 2 === 0;
    const startR = isCardinal ? 9 : 10;
    const midR = isCardinal ? 8 : 7;
    const endY = isCardinal ? 74 : 76;
    const dropY = isCardinal ? 68 : 71;

    const x0 = CX + Math.round(cosA * startR);
    const z0 = CZ + Math.round(sinA * startR);
    const xMid = CX + Math.round(cosA * midR + (isCardinal ? -sinA * 1.5 : sinA * 1.5));
    const zMid = CZ + Math.round(sinA * midR + (isCardinal ? cosA * 1.5 : -cosA * 1.5));
    const xLow = CX + Math.round(cosA * 4);
    const zLow = CZ + Math.round(sinA * 4);
    const xAnchor = CX + Math.round(cosA * 2);
    const zAnchor = CZ + Math.round(sinA * 2);

    const upperCol = isCardinal ? PAL.bellMagenta : PAL.bellCyan;
    const lowerCol = isCardinal ? PAL.coreViolet : PAL.tentacleTip;
    // Descending translucent tentacle arc from bell rim (y=87) -> outward curl (y=77) -> inward loop (dropY) -> mithril collar (endY)
    drawConnectedLine(g, x0, 87, z0, xMid, 78, zMid, upperCol, 'translucent_crystal', false);
    drawConnectedLine(g, xMid, 78, zMid, xLow, dropY, zLow, lowerCol, 'emissive_rune', false);
    drawConnectedLine(g, xLow, dropY, zLow, xAnchor, endY, zAnchor, PAL.mithrilMid, 'metallic_forged', false);
  }

  // Prune any floating voxels (should be 0) and run inspection hook
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default spec;

function _w7CraftPaint(g, defaultPreset = 'timber') {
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
