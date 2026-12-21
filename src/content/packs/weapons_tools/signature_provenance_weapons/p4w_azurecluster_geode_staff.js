/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_azurecluster_geode_staff.js
 * Phase 4 Part B Craft - c9_wpn_azurecluster_geode_staff (幽蓝晶簇杖 / Azure-Cluster Geode Staff).
 * High-precision portable provenance two-handed arcane staff sculpted at 1/64m (0.015625m)
 * grain for 1.75m human scale (~1.59m tall): cutaway basalt geode cradle clasped by four
 * gnarled bogroot vine claws housing seven uncut translucent azure-fluorite crystal spires
 * (`translucent_crystal`) with bioluminescent inner crystal cores (`emissive_rune`), densely
 * coiled red-copper wire neck (`metallic_forged`) with a solidly mounted apothecary bone tally
 * plaque, sinuous bogroot wood shaft with moss-green wrapped grip, and grounded bone-and-copper
 * butt ferrule (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_azurecluster_geode_staff';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 36;
const DIM_Y = 106;
const DIM_Z = 32;

const CX = 18;
const CZ = 16;

const SIZE_M = Object.freeze([0.2968, 1.5938, 0.2344]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'staff', 'magic', 'provenance', 'portable']),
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
  style: 'provenance_apothecary',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '幽蓝晶簇杖',
  nameEn: 'Azure-Cluster Geode Staff',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Gnarled bogroot vine wood
  barkDeep: 0x2e1e14,
  bogRootMid: 0x543826,
  bogRootWarm: 0x734e35,

  // Moss-green apothecary linen grip
  mossDark: 0x263622,
  mossMid: 0x3d5436,
  mossBright: 0x56734b,

  // Hammered red-copper wire coils & fittings (metallic_forged)
  copperDark: 0x7d4222,
  copperMid: 0xb86535,
  copperBright: 0xe3925d,

  // Apothecary bone tally plaque & butt ferrule
  boneShadow: 0xb5aa94,
  bonePale: 0xe0d6c0,
  boneIvory: 0xf2ebd9,

  // Cutaway basalt geode stone shell
  basaltDeep: 0x1e232e,
  basaltMid: 0x333b4a,
  basaltRim: 0x4f5a6e,

  // Translucent azure-fluorite crystal spires & druzy quartz bed (translucent_crystal)
  fluoriteDeep: 0x1d4ed8,
  fluoriteBlue: 0x2563eb,
  fluoriteAzure: 0x38bdf8,
  fluoriteAqua: 0x67e8f9,
  quartzDruzy: 0xa5f3fc,

  // Bioluminescent inner crystal core (emissive_rune)
  runeCyan: 0x5ef7ff,
  runeWhite: 0xe6ffff,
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

function drawCrystalSpire(g, bx, by, bz, tx, ty, tz, baseR, faceCol, edgeCol) {
  const steps = Math.max(Math.abs(tx - bx), Math.abs(ty - by), Math.abs(tz - bz), 1) * 2;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = bx + (tx - bx) * t;
    const cy = by + (ty - by) * t;
    const cz = bz + (tz - bz) * t;
    const r = Math.max(0.5, baseR * Math.pow(1 - t * 0.88, 0.85));
    const ri = Math.ceil(r);
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const iz = Math.round(cz);

    if (t > 0.92) {
      g.set(ix, iy, iz, PAL.quartzDruzy, 'translucent_crystal');
      continue;
    }

    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        // Hexagonal prism cross-section
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        if (d <= r * 0.38 && t < 0.78) {
          g.set(ix + dx, iy, iz + dz, t > 0.45 ? PAL.runeWhite : PAL.runeCyan, 'emissive_rune');
        } else {
          const isFacetEdge = d >= r - 0.75;
          g.set(ix + dx, iy, iz + dz, isFacetEdge ? edgeCol : faceCol, 'translucent_crystal');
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
  // 1. GROUNDED BONE & RED-COPPER BUTT FERRULE (y = 0..8, minY = 0, no pedestal)
  // =========================================================================
  g.box(CX, 0, CZ, CX, 1, CZ, PAL.boneIvory, 'wood');
  g.box(CX - 1, 2, CZ - 1, CX + 1, 5, CZ + 1, PAL.bonePale, 'wood');
  g.box(CX - 2, 6, CZ - 2, CX + 2, 8, CZ + 2, PAL.copperMid, 'metallic_forged');
  for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
    g.set(CX + dx, 7, CZ + dz, PAL.copperBright, 'metallic_forged');
  }

  // =========================================================================
  // 2. GNARLED BOGROOT VINE SHAFT & MOSS-GREEN GRIP (y = 9..72)
  // =========================================================================
  for (let y = 9; y <= 72; y += 1) {
    // Organic bogroot vine twist
    const swayX = (y >= 12 && y <= 27)
      ? Math.round(Math.sin(((y - 12) / 15) * Math.PI) * 1.3)
      : ((y >= 51 && y <= 65) ? -Math.round(Math.sin(((y - 51) / 14) * Math.PI) * 1.1) : 0);
    const swayZ = (y >= 16 && y <= 32)
      ? Math.round(Math.sin(((y - 16) / 16) * Math.PI) * 0.9)
      : 0;
    const sx = CX + swayX;
    const sz = CZ + swayZ;

    const isGrip = y >= 28 && y <= 49;
    const isCopperNeck = y >= 61 && y <= 71;
    const isNode = !isGrip && !isCopperNeck && (y === 18 || y === 55);
    const rad = isGrip || isCopperNeck || isNode ? 2 : 1;

    for (let dx = -rad; dx <= rad; dx += 1) {
      for (let dz = -rad; dz <= rad; dz += 1) {
        if (rad === 2 && Math.abs(dx) + Math.abs(dz) > 3) continue;
        if (isCopperNeck) {
          // Dense red-copper wire coils binding the upper neck
          const isCoil = y % 2 === 0;
          const isRim = Math.abs(dx) === 2 || Math.abs(dz) === 2;
          const col = isCoil
            ? (isRim ? PAL.copperBright : PAL.copperMid)
            : (isRim ? PAL.copperDark : PAL.barkDeep);
          g.set(sx + dx, y, sz + dz, col, isCoil ? 'metallic_forged' : 'wood');
        } else if (isGrip) {
          // Spiral moss-green apothecary wrap with thin copper wire rings
          const spiral = (y + dx + dz) % 4;
          if ((y === 28 || y === 49) && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) {
            g.set(sx + dx, y, sz + dz, PAL.copperBright, 'metallic_forged');
          } else {
            const col = spiral === 0 ? PAL.mossBright : (spiral === 2 ? PAL.mossDark : PAL.mossMid);
            g.set(sx + dx, y, sz + dz, col, 'wood');
          }
        } else {
          // Gnarled bogroot bark with warm woodgrain ridges
          const grain = (y * 3 + dx * 5 + dz * 7) % 6;
          const col = grain === 0 ? PAL.barkDeep : (grain === 3 ? PAL.bogRootWarm : PAL.bogRootMid);
          g.set(sx + dx, y, sz + dz, col, 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 3. HANGING APOTHECARY BONE TALLY PLAQUE (solidly copper-mounted, y = 60..69)
  // =========================================================================
  // Twin solid red-copper mounting arms welding the bone tally plaque to the copper neck
  drawConnectedLine(g, CX + 2, 68, CZ, CX + 6, 68, CZ, PAL.copperBright, 'metallic_forged', false);
  drawConnectedLine(g, CX + 2, 61, CZ, CX + 6, 61, CZ, PAL.copperMid, 'metallic_forged', false);
  // Carved apothecary bone tally plaque with coven sigil mark
  for (let y = 60; y <= 69; y += 1) {
    for (let dx = 5; dx <= 7; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const isSigil = dx === 7 && dz === 0 && (y === 63 || y === 65 || y === 67);
        const isGem = dx === 7 && dz === 0 && y === 64;
        if (isGem) {
          g.set(CX + dx, y, CZ + dz, PAL.runeCyan, 'emissive_rune');
        } else if (isSigil) {
          g.set(CX + dx, y, CZ + dz, PAL.copperDark, 'metallic_forged');
        } else {
          g.set(CX + dx, y, CZ + dz, (y === 60 || y === 69) ? PAL.boneShadow : (dz === 0 ? PAL.boneIvory : PAL.bonePale), 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 4. CUTAWAY BASALT GEODE CRADLE & FOUR GNARLED BOGROOT CLAWS (y = 70..94)
  // =========================================================================
  const geodeCy = 82;
  for (let y = 71; y <= 93; y += 1) {
    const wy = (y - geodeCy) / 11.5;
    for (let dx = -9; dx <= 9; dx += 1) {
      for (let dz = -8; dz <= 7; dz += 1) {
        const ell = Math.hypot(dx / 8.8, wy, dz / 7.8);
        if (ell > 1.04 || ell < 0.7) continue;
        // Cutaway front window (+Z) exposing the sparkling fluorite crystal interior
        if (dz > 1 && Math.abs(dx) < 6 && y > 75) continue;
        if (ell < 0.83) {
          // Sparkling pale quartz druzy inner cavity wall
          g.set(CX + dx, y, CZ + dz, (y + dx + dz) % 2 === 0 ? PAL.quartzDruzy : PAL.fluoriteAqua, 'translucent_crystal');
        } else {
          // Rough dark basalt stone exterior
          const tex = (y * 3 + dx * 5 + dz * 7) % 5;
          const col = tex === 0 ? PAL.basaltDeep : (tex === 3 ? PAL.basaltRim : PAL.basaltMid);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        }
      }
    }
  }

  // Solid druzy quartz-fluorite crystal bed flooring the geode cavity (y = 72..78)
  for (let y = 72; y <= 78; y += 1) {
    const r = y <= 74 ? 5 : 6;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (dx * dx + dz * dz > r * r + 1) continue;
        g.set(CX + dx, y, CZ + dz, (y === 78 ? PAL.quartzDruzy : PAL.fluoriteBlue), 'translucent_crystal');
      }
    }
  }

  // Four gnarled bogroot vine claws coiling upward around the basalt geode shell (y = 70..92)
  const clawAnchors = [
    [-8, -2, -7, -2],
    [8, -2, 7, -2],
    [-6, 5, -5, 4],
    [6, 5, 5, 4],
  ];
  for (const [mx, mz, tx, tz] of clawAnchors) {
    drawConnectedLine(g, CX, 70, CZ, CX + mx, 80, CZ + mz, PAL.bogRootMid, 'wood', true);
    drawConnectedLine(g, CX + mx, 80, CZ + mz, CX + tx, 91, CZ + tz, PAL.barkDeep, 'wood', false);
    g.set(CX + tx, 92, CZ + tz, PAL.bogRootWarm, 'wood');
  }

  // =========================================================================
  // 5. SEVEN UNCUT TRANSLUCENT AZURE-FLUORITE CRYSTAL SPIRES (y = 76..101)
  // =========================================================================
  // Central main azure-fluorite spire reaching y = 101 (102 voxels => 1.5938m)
  drawCrystalSpire(g, CX, 76, CZ, CX, 101, CZ + 1, 3.1, PAL.fluoriteAzure, PAL.fluoriteAqua);
  // Six radiating secondary fluorite prisms rooted in the geode bed
  drawCrystalSpire(g, CX - 2, 77, CZ, CX - 6, 95, CZ + 2, 2.2, PAL.fluoriteBlue, PAL.fluoriteAzure);
  drawCrystalSpire(g, CX + 2, 77, CZ, CX + 6, 96, CZ + 1, 2.2, PAL.fluoriteAzure, PAL.quartzDruzy);
  drawCrystalSpire(g, CX - 2, 77, CZ + 2, CX - 4, 91, CZ + 6, 1.8, PAL.fluoriteAqua, PAL.quartzDruzy);
  drawCrystalSpire(g, CX + 2, 77, CZ + 2, CX + 4, 90, CZ + 6, 1.8, PAL.fluoriteBlue, PAL.fluoriteAqua);
  drawCrystalSpire(g, CX - 3, 77, CZ - 1, CX - 8, 88, CZ - 3, 1.7, PAL.fluoriteDeep, PAL.fluoriteBlue);
  drawCrystalSpire(g, CX + 3, 77, CZ - 1, CX + 8, 89, CZ - 2, 1.7, PAL.fluoriteDeep, PAL.fluoriteAzure);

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
