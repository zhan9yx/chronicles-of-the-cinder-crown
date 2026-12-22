/**
 * c11_mhg_burrower_amethyst_staff — 掘地紫晶法杖 (Burrower Amethyst Staff)
 * Phase 3 Wave P3A18 (neon04) Part B monster-forged magic staff (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m character scale (VS = 0.010m, ~1.78m total length) with zero welded stand/base
 * - Organic S-curved staff shaft wrapped in segmented burrower carapace plates, pale bone-knuckle
 *   joints, copper bindings, and an armored conical butt-spike ferrule grounded at Y = 0
 * - Forged bronze four-talon claw cradle (metallic_forged) clutching a multi-spire faceted
 *   translucent amethyst crystal cluster (translucent_crystal)
 * - Luminous deep-violet arcane core & rune veins (emissive_rune, even-aligned for LOD0 & LOD1)
 * - Top-level static AtomicSpec v1 item (tags + display/surface/cargo mounts) validated by readAtomicSpec
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.01;
const W = 32;
const H = 182;
const D = 32;

const CX = 16;
const CZ = 16;

export const entryId = 'c11_mhg_burrower_amethyst_staff';

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.19, 1.79, 0.19]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'staff',
      'magic_staff',
      'two_handed_weapon',
      'monster_forged',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
    ]),
  }),
});

const PALETTE = Object.freeze({
  chitinDeep: 0x241d29,
  chitinDark: 0x362b3e,
  chitinMid: 0x4c3e57,
  chitinRim: 0x655573,
  boneDark: 0x7c7065,
  boneMid: 0xa29586,
  boneLight: 0xc4b7a6,
  bronzeDeep: 0x5c3618,
  bronzeAged: 0x8c5526,
  bronzeMid: 0xc27a3a,
  bronzeBright: 0xe6a85c,
  amethystDeep: 0x581f8c,
  amethystMid: 0x833bc4,
  amethystLight: 0xb16be8,
  amethystEdge: 0xd9a8ff,
  runeDeep: 0x8e24e0,
  runeMid: 0xc94cff,
  runeBright: 0xf2a6ff,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.set(ix, iy, iz, color, mat);
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.set(x, y, z, color, mat);
      }
    }
  }
}

function drawCrystalSpire(g, bx, by, bz, dxDir, dyDir, dzDir, length, baseR) {
  const steps = Math.ceil(length * 2.2);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = bx + dxDir * length * t;
    const cy = by + dyDir * length * t;
    const cz = bz + dzDir * length * t;
    // Hexagonal prism body tapering steeply into an acute pyramidal tip in top 28%
    const r = t < 0.72
      ? baseR * (1 - t * 0.14)
      : Math.max(0.55, baseR * 0.9 * (1 - (t - 0.72) / 0.28));
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.max(
            Math.hypot(dx, dz),
            (Math.abs(dx) + Math.abs(dz)) * 0.76
          );
          if (dist <= r && Math.abs(dy) <= Math.max(1, r * 0.65)) {
            const isFacetEdge = dist >= r - 0.9 || t > 0.76;
            const col = t > 0.84
              ? PALETTE.amethystEdge
              : isFacetEdge
                ? PALETTE.amethystLight
                : t < 0.28
                  ? PALETTE.amethystDeep
                  : PALETTE.amethystMid;
            setSafe(g, cx + dx, cy + dy, cz + dz, col, 'translucent_crystal');
          }
        }
      }
    }
  }
}

function buildBurrowerStaffVoxels(lod) {
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // 1. Armored Carapace Conical Butt-Spike Ferrule (Y: 0..14, grounded flush at Y = 0)
  for (let y = 0; y <= 14; y++) {
    const t = y / 14;
    const r = 0.7 + t * 2.1;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isCollar = y >= 11;
          const isRib = y === 5 || y === 8;
          if (isCollar || isRib) {
            setSafe(g, CX + dx, y, CZ + dz, y === 13 ? PALETTE.bronzeBright : PALETTE.bronzeMid, 'metallic_forged');
          } else {
            const col = y <= 3 ? PALETTE.chitinRim : (dx < 0 ? PALETTE.chitinDeep : PALETTE.chitinDark);
            setSafe(g, CX + dx, y, CZ + dz, col, 'chitin_shell');
          }
        }
      }
    }
  }

  // 2. Twisted Burrower Carapace & Bone-Jointed Staff Shaft (Y: 14..134)
  for (let y = 14; y <= 134; y++) {
    const t = (y - 14) / 120;
    // Subtle organic burrower-tail S-curve returning cleanly to (CX, CZ) at both ends
    const envelope = Math.sin(t * Math.PI);
    const sx = CX + Math.sin(t * Math.PI * 2.0) * 1.7 * envelope;
    const sz = CZ + Math.sin(t * Math.PI * 1.5 + 0.6) * 1.2 * envelope;

    // Periodic flared bone-knuckle joints every 15 voxels
    const jointPhase = (y - 18) % 15;
    const isBoneJoint = jointPhase >= 0 && jointPhase <= 3 && y >= 20 && y <= 126;
    const isCopperBand = jointPhase === 4 && y >= 20 && y <= 126;
    const baseR = isBoneJoint ? 2.55 : isCopperBand ? 2.35 : 2.05;

    const ri = Math.ceil(baseR);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= baseR) {
          if (isCopperBand) {
            setSafe(g, sx + dx, y, sz + dz, dx >= 0 ? PALETTE.bronzeBright : PALETTE.bronzeAged, 'metallic_forged');
          } else if (isBoneJoint) {
            const isRidge = d >= baseR - 0.85;
            const col = isRidge ? PALETTE.boneLight : dx < 0 ? PALETTE.boneDark : PALETTE.boneMid;
            setSafe(g, sx + dx, y, sz + dz, col, 'bone_antler');
          } else {
            // Overlapping diagonal chitinous carapace plates
            const plate = ((y + Math.round(dx * 1.5)) % 6 + 6) % 6;
            const col = plate === 0
              ? PALETTE.chitinRim
              : plate <= 2
                ? PALETTE.chitinMid
                : dx < 0
                  ? PALETTE.chitinDeep
                  : PALETTE.chitinDark;
            setSafe(g, sx + dx, y, sz + dz, col, 'chitin_shell');
          }
        }
      }
    }

    // Small glowing violet rune veins tucked into upper bone joints (Y: 96, 111)
    if (y === 96 || y === 111) {
      setBox(g, Math.round(sx) - 1, y, Math.round(sz) + 2, Math.round(sx), y + 1, Math.round(sz) + 3, PALETTE.runeMid, 'emissive_rune');
    }
  }

  // 3. Flared Armored Chitin Calyx & Forged Bronze Four-Talon Claw Cradle (Y: 130..160)
  // Upper chitinous shoulder flare (Y: 130..138)
  for (let y = 130; y <= 138; y++) {
    const t = (y - 130) / 8;
    const r = 2.4 + t * 3.2;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isRim = d >= r - 1.1;
          const col = y >= 135
            ? (isRim ? PALETTE.bronzeBright : PALETTE.bronzeMid)
            : (isRim ? PALETTE.boneLight : PALETTE.chitinMid);
          const mat = y >= 135 ? 'metallic_forged' : (isRim ? 'bone_antler' : 'chitin_shell');
          setSafe(g, CX + dx, y, CZ + dz, col, mat);
        }
      }
    }
  }

  // Forged bronze socket ring (Y: 137..142)
  for (let y = 137; y <= 142; y++) {
    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= 5.8 && (y <= 139 || d >= 3.4)) {
          const col = y === 140 ? PALETTE.bronzeBright : d >= 4.8 ? PALETTE.bronzeMid : PALETTE.bronzeAged;
          setSafe(g, CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // Four Heavy Curved Forged-Bronze Talons clutching the amethyst cluster (NE, NW, SE, SW)
  // Each talon is >= 2x2 thick so LOD1 keeps all four claws intact and sculptural
  const clawAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  for (const ang of clawAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let i = 0; i <= 26; i++) {
      const t = i / 26; // 0 at bronze cup (Y=139), 1 at inward-hooked talon tip (Y=160)
      const y = 139 + t * 21.0;
      // Flare wide around mid-crystal (r=8.2), hook inward sharply over crystal flanks (r=4.6)
      const rad = 5.0 + Math.sin(t * Math.PI * 0.92) * 3.6 - Math.pow(t, 2.4) * 1.8;
      const cx = CX + ca * rad;
      const cz = CZ + sa * rad;
      const col = t > 0.78
        ? PALETTE.bronzeBright
        : t < 0.25
          ? PALETTE.bronzeAged
          : PALETTE.bronzeMid;
      setBox(g, Math.round(cx) - 1, Math.round(y), Math.round(cz) - 1, Math.round(cx), Math.round(y) + 1, Math.round(cz), col, 'metallic_forged');
    }
  }

  // 4. Multi-Spire Faceted Translucent Amethyst Crystal Cluster (Y: 140..177)
  // 4a. Four angled flanking secondary amethyst shards (N, S, E, W)
  const shardDirs = [
    [0.36, 0.93, 0],
    [-0.36, 0.93, 0],
    [0, 0.93, 0.36],
    [0, 0.93, -0.36],
  ];
  for (const [dx, dy, dz] of shardDirs) {
    drawCrystalSpire(g, CX + dx * 4.5, 141, CZ + dz * 4.5, dx, dy, dz, 21, 2.3);
  }

  // 4b. Tall Central Faceted Hexagonal Amethyst Crystal Spire (Y: 140..177)
  drawCrystalSpire(g, CX, 140, CZ, 0, 1, 0, 37, 4.4);

  // 5. Inner Luminous Arcane Violet Heart Core (emissive_rune, even-aligned >= 4x8x4 for LOD0 & LOD1)
  // Embedded at center of the amethyst cluster with glowing rune facets peeking cleanly outward
  setBox(g, CX - 2, 148, CZ - 2, CX + 1, 157, CZ + 1, PALETTE.runeMid, 'emissive_rune');
  setBox(g, CX - 1, 150, CZ - 1, CX, 155, CZ, PALETTE.runeBright, 'emissive_rune');
  // Four cardinal glowing purple crystal-heart veins breaking the outer facets (even-aligned 2x2)
  setBox(g, CX - 1, 150, CZ + 3, CX, 153, CZ + 4, PALETTE.runeBright, 'emissive_rune');
  setBox(g, CX - 1, 150, CZ - 4, CX, 153, CZ - 3, PALETTE.runeBright, 'emissive_rune');
  setBox(g, CX + 3, 150, CZ - 1, CX + 4, 153, CZ, PALETTE.runeMid, 'emissive_rune');
  setBox(g, CX - 4, 150, CZ - 1, CX - 3, 153, CZ, PALETTE.runeMid, 'emissive_rune');

  return g;
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildBurrowerStaffVoxels(lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    atomicSpec,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);

  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id: 'c11_mhg_burrower_amethyst_staff',
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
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
