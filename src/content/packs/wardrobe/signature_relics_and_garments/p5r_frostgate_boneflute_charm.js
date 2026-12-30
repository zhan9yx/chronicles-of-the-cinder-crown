/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_frostgate_boneflute_charm.js
 * Phase 5 Wave P5A28 Craft - c9_sig_relic_frostgate_boneflute_charm (霜门骨笛挂坠 / Frostgate Boneflute Charm).
 * High-precision hard-surface micro-voxel signature relic sculpted at 1/160m (0.00625m) grain:
 * twin-forked obsidian and cold-iron miniature display stand with hollowed arch pillars (`g.clear()`)
 * and frost-rune base inlay, cradling a horizontal snow-white carved beast-bone short flute with a
 * genuinely hollowed internal bore and pierced finger tone-holes (`g.clear()`), clasped by four
 * cold-silver rune ferrules (`metallic_forged` + `emissive_rune`), tipped with a faceted
 * translucent ice-blue frost-crystal cluster (`translucent_crystal`), and dressed with a sculpted
 * hard-surface frost-blue hanging cord knot draping onto the plinth, grounded stably at y = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_sig_relic_frostgate_boneflute_charm';
export const id = entryId;

const VS = 1 / 160; // 0.00625m per voxel
const DIM_X = 68;
const DIM_Y = 38;
const DIM_Z = 34;

const CZ = 17;
const FLUTE_Y = 20;

const SIZE_M = Object.freeze([0.3624, 0.1625, 0.1062]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['signature_relic', 'boneflute_charm', 'frostgate', 'instrument_charm', 'portable']),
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

export const furnishingMeta = Object.freeze({
  category: 'signature_relic',
  style: 'frostgate_boneflute',
  portable: true,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_frostgate_boneflute_charm_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'equip_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.36 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.0813, z: 0.1031 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Obsidian plinth & stand pillars (stone_obsidian)
  obsidianVoid: 0x12151f,
  obsidianDark: 0x1e2436,
  obsidianMid: 0x2e3750,
  obsidianEdge: 0x475473,

  // Cold-iron cradles, cold-silver ferrules & suspension eyelet (metallic_forged)
  coldIronDark: 0x3b4454,
  coldSilverMid: 0x7d8ea6,
  coldSilverBright: 0xbdcee0,
  coldSilverGleam: 0xeaf4fc,

  // Carved snow-white beast-bone flute tube (bone_antler)
  boneShadow: 0x9fa8b5,
  boneWarm: 0xc9d0d9,
  boneIvory: 0xe6ebf0,
  boneSnow: 0xf7fafc,

  // Faceted translucent ice-blue frost crystal tail cluster (translucent_crystal)
  frostDeep: 0x0284c7,
  frostIce: 0x38bdf8,
  frostGleam: 0xbae6fd,

  // Frost-cyan rune inlays & crystal heart (emissive_rune)
  runeCyan: 0x22d3ee,
  runeCore: 0xe0f7ff,

  // Sculpted hard-surface frost-blue hanging cord knot & tassel (silk_cord)
  cordDeep: 0x1e3a6e,
  cordBlue: 0x2d5fa8,
  cordLight: 0x5c96db,
});

function setMat(g, x, y, z, color, mat = 'basalt') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

/**
 * Twin-forked obsidian & cold-iron miniature display stand (y = 0..22)
 * with inlaid frost-rune front bevel and hollowed pillar arches (g.clear()).
 */
function buildObsidianForkStand(g) {
  // Stepped chamfered obsidian base slab (x = 12..54, z = 9..25, y = 0..4)
  for (let y = 0; y <= 4; y++) {
    const inset = y >= 3 ? 2 : y === 2 ? 1 : 0;
    const x0 = 12 + inset;
    const x1 = 54 - inset;
    const z0 = 9 + inset;
    const z1 = 25 - inset;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        // Chamfered corners
        const cx = Math.min(x - x0, x1 - x);
        const cz = Math.min(z - z0, z1 - z);
        if (cx + cz < 2) continue;

        const isFrontRune = y === 3 && z === z1 && x >= 22 && x <= 44 && x % 2 === 0;
        const isCornerClamp = y <= 2 && cx <= 2 && cz <= 2;

        if (isFrontRune) {
          setMat(g, x, y, z, x === 33 ? PAL.runeCore : PAL.runeCyan, 'emissive_rune');
        } else if (isCornerClamp) {
          setMat(g, x, y, z, y === 2 ? PAL.coldSilverBright : PAL.coldIronDark, 'metallic_forged');
        } else {
          const isEdge = cx === 0 || cz === 0 || y === 4;
          const col = y === 0
            ? PAL.obsidianVoid
            : isEdge
              ? PAL.obsidianEdge
              : (x + z) % 4 === 0
                ? PAL.obsidianDark
                : PAL.obsidianMid;
          setMat(g, x, y, z, col, 'basalt');
        }
      }
    }
  }

  // Twin obsidian & cold-iron forked pillars at x = 21 and x = 45
  for (const px of [21, 45]) {
    // Pillar stem (y = 4..16, z = CZ - 4 .. CZ + 4)
    for (let y = 4; y <= 16; y++) {
      const t = (y - 4) / 12;
      const hz = Math.round(4.2 - t * 1.4);
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -hz; dz <= hz; dz++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === hz) continue;
          const isIronRib = Math.abs(dz) === hz || y === 5 || y === 15;
          const col = isIronRib
            ? (y === 15 ? PAL.coldSilverBright : PAL.coldIronDark)
            : Math.abs(dx) === 2
              ? PAL.obsidianEdge
              : PAL.obsidianDark;
          const mat = isIronRib ? 'metallic_forged' : 'basalt';
          setMat(g, px + dx, y, CZ + dz, col, mat);
        }
      }
    }

    // Carve gothic hollowed arch window through each pillar stem via g.clear()
    for (let y = 7; y <= 13; y++) {
      const hw = y <= 11 ? 1 : 0;
      for (let dz = -hw; dz <= hw; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          clearAt(g, px + dx, y, CZ + dz);
        }
      }
    }

    // U-shaped cold-iron & silver crescent fork cradling the boneflute (y = 16..22)
    for (let a = -5; a <= 5; a++) {
      const ang = (a / 5) * (Math.PI * 0.46); // crescent arc cradling bottom half of flute
      const r = 4.2;
      const fy = FLUTE_Y - Math.cos(ang) * r;
      const fz = CZ + Math.sin(ang) * r;
      const isTip = Math.abs(a) >= 4;
      for (let dx = -1; dx <= 1; dx++) {
        const col = isTip ? PAL.coldSilverGleam : Math.abs(a) >= 2 ? PAL.coldSilverBright : PAL.coldIronDark;
        setMat(g, px + dx, fy, fz, col, 'metallic_forged');
        setMat(g, px + dx, fy - 0.8, fz, PAL.coldIronDark, 'metallic_forged');
      }
    }
  }
}

/**
 * Horizontal carved snow-white beast-bone short flute (x = 7..55, centered at y = FLUTE_Y, z = CZ):
 * - Genuinely hollowed internal bore (g.clear())
 * - Pierced embouchure blow-hole and 6 finger tone-holes (g.clear())
 * - Four cold-silver rune ferrule rings (metallic_forged + emissive_rune)
 */
function buildCarvedBoneflute(g) {
  const xStart = 7;
  const xEnd = 55;

  for (let x = xStart; x <= xEnd; x++) {
    const t = (x - xStart) / (xEnd - xStart); // 0 = mouthpiece left, 1 = crystal tail right
    // Subtle organic bone taper & slight flare at both ends
    const endFlare = t < 0.08 ? (0.08 - t) * 5.0 : t > 0.9 ? (t - 0.9) * 6.0 : 0;
    const rOut = 3.25 + t * 0.45 + endFlare;
    const rIn = 1.65;

    // Four cold-silver rune ferrule collars
    const isFerrule =
      (x >= 8 && x <= 11) ||
      (x >= 18 && x <= 20) ||
      (x >= 44 && x <= 46) ||
      (x >= 52 && x <= 55);

    const effROut = isFerrule ? rOut + 0.55 : rOut;
    const rb = Math.ceil(effROut + 0.2);

    for (let dy = -rb; dy <= rb; dy++) {
      for (let dz = -rb; dz <= rb; dz++) {
        const d = Math.hypot(dy, dz);
        if (d > effROut) continue;

        if (d <= rIn) {
          // Hollow interior flute bore via g.clear()
          clearAt(g, x, FLUTE_Y + dy, CZ + dz);
          continue;
        }

        if (isFerrule) {
          const isMidBand = x === 9 || x === 10 || x === 19 || x === 45 || x === 53 || x === 54;
          const isRuneDot = isMidBand && ((dy === 0 && Math.abs(dz) >= 3) || (dz === 0 && dy >= 3));
          if (isRuneDot) {
            setMat(g, x, FLUTE_Y + dy, CZ + dz, PAL.runeCyan, 'emissive_rune');
          } else {
            const col = dy > 1.5
              ? PAL.coldSilverGleam
              : dy > -1.0
                ? PAL.coldSilverBright
                : PAL.coldSilverMid;
            setMat(g, x, FLUTE_Y + dy, CZ + dz, col, 'metallic_forged');
          }
        } else {
          // Snow-white carved beast-bone tube with natural upper highlight & subtle ivory striation
          const col = dy > 1.8
            ? PAL.boneSnow
            : dy > 0
              ? PAL.boneIvory
              : dy > -1.8
                ? PAL.boneWarm
                : PAL.boneShadow;
          setMat(g, x, FLUTE_Y + dy, CZ + dz, col, 'plaster');
        }
      }
    }
  }

  // Embouchure blow-hole (x = 14) and 6 finger tone-holes (x = 24, 28, 32, 36, 40, 48)
  // Pierced cleanly through the top wall into the hollow bore via g.clear()!
  const holes = [14, 24, 28, 32, 36, 40, 48];
  for (const hx of holes) {
    // Dark beveled rim ring around each tone-hole on top surface
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (dx === 0 && dz === 0) continue;
        setMat(g, hx + dx, FLUTE_Y + 3, CZ + dz, PAL.boneShadow, 'plaster');
      }
    }
    // Pierce through top bone wall into hollow bore via g.clear()
    for (let y = FLUTE_Y + 1; y <= FLUTE_Y + 4; y++) {
      clearAt(g, hx, y, CZ);
    }
  }
}

/**
 * Builds a faceted translucent ice-blue frost crystal prism along a direction vector.
 */
function buildFrostCrystalPrism(g, origin, dir, len, baseR) {
  const d = normalize(dir);
  const ref = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const s1 = normalize(cross(d, ref));
  const s2 = normalize(cross(s1, d));
  const steps = Math.ceil(len * 2.4);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = t < 0.68 ? baseR * (1 - t * 0.2) : Math.max(0.45, baseR * 0.85 * (1 - (t - 0.68) / 0.32));
    const cx = origin[0] + d[0] * (t * len);
    const cy = origin[1] + d[1] * (t * len);
    const cz = origin[2] + d[2] * (t * len);
    const rb = Math.ceil(r);

    for (let a = -rb; a <= rb; a++) {
      for (let b = -rb; b <= rb; b++) {
        if (Math.abs(a) + Math.abs(b) > r * 1.3) continue;
        const px = cx + s1[0] * a + s2[0] * b;
        const py = cy + s1[1] * a + s2[1] * b;
        const pz = cz + s1[2] * a + s2[2] * b;
        const isHeart = t < 0.35 && Math.hypot(a, b) < r * 0.4;
        const isTip = t > 0.86;
        if (isHeart || isTip) {
          setMat(g, px, py, pz, isTip ? PAL.runeCore : PAL.runeCyan, 'emissive_rune');
        } else {
          const col = b > 0 ? PAL.frostGleam : a > 0 ? PAL.frostIce : PAL.frostDeep;
          setMat(g, px, py, pz, col, 'translucent_crystal');
        }
      }
    }
  }
}

/**
 * Faceted translucent ice-blue frost-crystal cluster socketed into the flute's right tail ferrule.
 */
function buildTailFrostCrystal(g) {
  // Primary central horizontal frost crystal spire
  buildFrostCrystalPrism(g, [55, FLUTE_Y, CZ], [1.0, 0.08, 0.0], 9.5, 2.35);
  // Upper-back secondary crystal prism
  buildFrostCrystalPrism(g, [55, FLUTE_Y + 1, CZ - 1], [0.82, 0.55, -0.22], 6.5, 1.5);
  // Lower-front secondary crystal prism
  buildFrostCrystalPrism(g, [55, FLUTE_Y - 1, CZ + 1], [0.82, -0.48, 0.32], 6.2, 1.45);
}

/**
 * Forged-silver suspension eyelet ring (g.clear() hollow center) under the left ferrule,
 * suspending a sculpted hard-surface frost-blue decorative charm knot and draped cord loop
 * resting cleanly onto the left wing of the obsidian plinth.
 */
function buildFrostCordKnot(g) {
  // Small forged-silver eyelet ring under left ferrule (x = 10, y = FLUTE_Y - 5)
  const ex = 10;
  const ey = FLUTE_Y - 5;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 2.3) continue;
      if (d < 1.05) {
        clearAt(g, ex + dx, ey + dy, CZ);
      } else {
        setMat(g, ex + dx, ey + dy, CZ, dy > 0 ? PAL.coldSilverGleam : PAL.coldSilverMid, 'metallic_forged');
      }
    }
  }

  // Sculpted hard-surface braided frost-blue charm knot (diamond-weave medallion, y = 9..14, x = 8..13)
  const kx = 10;
  const ky = 11;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      const m = Math.abs(dx) + Math.abs(dy);
      if (m > 3) continue;
      const isCenter = dx === 0 && dy === 0;
      const isWeave = (dx + dy) % 2 === 0;
      const col = isCenter ? PAL.coldSilverGleam : isWeave ? PAL.cordLight : PAL.cordBlue;
      const mat = isCenter ? 'metallic_forged' : 'cloth';
      setMat(g, kx + dx, ky + dy, CZ, col, mat);
      if (m <= 2) {
        setMat(g, kx + dx, ky + dy, CZ + 1, isWeave ? PAL.cordBlue : PAL.cordDeep, 'cloth');
        setMat(g, kx + dx, ky + dy, CZ - 1, isWeave ? PAL.cordBlue : PAL.cordDeep, 'cloth');
      }
    }
  }
  // Short cord neck joining eyelet to knot
  setMat(g, ex, 13, CZ, PAL.cordLight, 'cloth');
  setMat(g, ex, 14, CZ, PAL.cordBlue, 'cloth');

  // Draped hard-surface frost-blue cord loop curving down onto the left obsidian plinth ledge (y = 5..9)
  const cordPath = [
    [10, 9, CZ],
    [10, 7, CZ + 1],
    [11, 5, CZ + 2],
    [13, 5, CZ + 3],
    [15, 5, CZ + 2],
    [16, 5, CZ],
    [15, 5, CZ - 2],
    [13, 5, CZ - 2],
    [11, 6, CZ - 1],
    [10, 8, CZ - 1],
  ];
  for (let i = 0; i < cordPath.length - 1; i++) {
    const p0 = cordPath[i];
    const p1 = cordPath[i + 1];
    for (let s = 0; s <= 4; s++) {
      const t = s / 4;
      const cx = p0[0] + (p1[0] - p0[0]) * t;
      const cy = p0[1] + (p1[1] - p0[1]) * t;
      const cz = p0[2] + (p1[2] - p0[2]) * t;
      const col = (i + s) % 2 === 0 ? PAL.cordLight : PAL.cordBlue;
      setMat(g, cx, cy, cz, col, 'cloth');
      setMat(g, cx, cy - 0.8, cz, PAL.cordDeep, 'cloth');
    }
  }
  // Tiny frost-crystal bead accent resting on the cord tail (x = 16, y = 5, z = CZ + 1)
  setMat(g, 16, 6, CZ + 1, PAL.frostGleam, 'translucent_crystal');
  setMat(g, 17, 5, CZ + 1, PAL.coldSilverBright, 'metallic_forged');
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildObsidianForkStand(g);
  buildCarvedBoneflute(g);
  buildTailFrostCrystal(g);
  buildFrostCordKnot(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '霜门骨笛挂坠',
  nameEn: 'Frostgate Boneflute Charm',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
