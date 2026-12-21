/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_magmacrown_tyrant.js
 * Phase 5 Wave P5A10 Craft - c7_apex_part_magmacrown_tyrant (熔冠暴君火山棘冠骨角素材 / Magmacrown Tyrant Part).
 * High-precision hard-surface micro-voxel apex volcanic tyrant brow-crown specimen sculpted at 1/80m
 * (0.0125m) grain: heavy arched obsidian-basalt frontal crest resting stably on y = 0 with a vaulted
 * inner cranial bone cavity (`g.clear()`), five sweeping jagged volcanic horn spires fanning upward
 * like a sovereign crown, incandescent crimson-orange-gold magma veins pulsing through tectonic
 * carapace fissures (`emissive_rune` + `translucent_crystal`), and a scorched forged-bronze riveted
 * clamping band with twin hollow anchor rings (`metallic_forged`), zero pedestal, groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_apex_part_magmacrown_tyrant';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 62;
const DIM_Y = 54;
const DIM_Z = 52;

const CX = 31;
const CZ = 26;

const SIZE_M = Object.freeze([0.775, 0.625, 0.4625]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'apex_trophy', 'magmacrown_tyrant', 'volcanic_crown', 'portable']),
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
  category: 'monster_part',
  style: 'mh_apex_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Obsidian & fractured volcanic basalt armor
  obsBlack: 0x16141a,
  basaltDeep: 0x26232b,
  basaltMid: 0x3b3642,
  ashSlate: 0x57505e,
  obsidianGlint: 0x6e6878,

  // Charred inner cranial bone & horn ridge highlights
  boneChar: 0x4a3c35,
  boneAsh: 0x7a6558,
  bonePale: 0xa89282,

  // Incandescent molten magma veins & fissures (emissive_rune / translucent_crystal)
  magmaDeep: 0x8f180b,
  magmaRed: 0xd92616,
  magmaOrange: 0xf97316,
  magmaAmber: 0xfbbf24,
  magmaWhite: 0xfef08a,

  // Volcanic slag & heat-blistered crust
  slagRust: 0x69261a,
  slagUmber: 0x4a221b,

  // Scorched forged bronze clamping band, rivets & clasps (metallic_forged)
  bronzeChar: 0x452d19,
  bronzeDark: 0x6e4723,
  bronzeMid: 0xa66e33,
  brassBright: 0xdfb259,
  ironScorch: 0x3a404a,
  copperGlow: 0xc45e2c,
});

function paintSphere(g, cx, cy, cz, rad, colorFn, mat = 1) {
  const r = Math.ceil(rad);
  const r2 = rad * rad;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > r2) continue;
        const x = Math.round(cx) + dx;
        const y = Math.round(cy) + dy;
        const z = Math.round(cz) + dz;
        if (y >= 0 && g.inBounds(x, y, z)) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z, dx, dy, dz, Math.sqrt(d2) / Math.max(0.01, rad)) : colorFn;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

function sweepVolcanicHorn(g, pts, rStart, rEnd, steps = 42, serrateDir = [0, 0, -1]) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;

    // Stepped volcanic growth rings along the horn shaft
    const ringPulse = (u > 0.1 && u < 0.85 && (s % 5 === 0)) ? 0.55 : 0;
    const rad = Math.max(0.85, rStart * Math.pow(1 - u, 0.82) + rEnd * u + ringPulse);
    const r = Math.ceil(rad);

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist > rad) continue;
          const px = Math.round(x) + dx;
          const py = Math.round(y) + dy;
          const pz = Math.round(z) + dz;
          if (py < 0 || !g.inBounds(px, py, pz)) continue;

          const isSurface = dist >= rad - 1.1;
          const isMagmaVein = isSurface && u < 0.82 && Math.abs(Math.sin(u * 14 + dx * 0.45 - dz * 0.35)) > 0.92;
          const isTipGlow = u > 0.84 && isSurface;

          if (isMagmaVein) {
            const isCore = ((s + px + py) % 3 === 0);
            g.set(
              px,
              py,
              pz,
              isCore ? PAL.magmaAmber : (u < 0.45 ? PAL.magmaRed : PAL.magmaOrange),
              isCore ? 'emissive_rune' : 'translucent_crystal'
            );
          } else if (isTipGlow) {
            g.set(px, py, pz, u > 0.93 ? PAL.magmaWhite : PAL.magmaOrange, 'emissive_rune');
          } else if (ringPulse > 0 && isSurface) {
            g.set(px, py, pz, ((px + pz) & 1) === 0 ? PAL.obsidianGlint : PAL.ashSlate, 1);
          } else if (isSurface) {
            const col = ((px + py + pz) & 2) === 0
              ? PAL.basaltMid
              : (((py + pz) & 1) === 0 ? PAL.basaltDeep : PAL.slagUmber);
            g.set(px, py, pz, col, 1);
          } else {
            g.set(px, py, pz, PAL.obsBlack, 1);
          }
        }
      }
    }

    // Jagged volcanic sawtooth barbs jutting along the horn's outer spine
    if (u > 0.16 && u < 0.78 && (s % 8 === 0)) {
      const barbLen = 2.6 * (1 - u * 0.55);
      for (let b = 1; b <= Math.ceil(barbLen); b += 1) {
        const bx = x + serrateDir[0] * (rad * 0.65 + b);
        const by = y + serrateDir[1] * (rad * 0.65 + b) + b * 0.45;
        const bz = z + serrateDir[2] * (rad * 0.65 + b);
        const bRad = Math.max(0.75, 1.4 - b * 0.3);
        paintSphere(
          g,
          bx,
          by,
          bz,
          bRad,
          () => (b >= Math.ceil(barbLen) ? PAL.magmaOrange : PAL.boneAsh),
          b >= Math.ceil(barbLen) ? 'emissive_rune' : 1
        );
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. ARCHED OBSIDIAN-BASALT TYRANT BROW CROWN BASE (Grounded y = 0..17)
  // =========================================================================
  // Horseshoe volcanic frontal crest curving from left temple through brow center to right temple
  const archSteps = 96;
  for (let i = 0; i <= archSteps; i += 1) {
    const t = i / archSteps; // 0 = left temple, 0.5 = front center brow, 1 = right temple
    const ang = -Math.PI * 0.62 + t * Math.PI * 1.24; // wide crown horseshoe
    const ax = CX + Math.sin(ang) * 21.5;
    const az = CZ + Math.cos(ang) * 16.5 - 2.0;

    // Thicker and taller at front center brow, tapering toward temples
    const centerFactor = Math.cos(ang * 0.8);
    const thickR = 5.2 + Math.max(0, centerFactor) * 3.2;
    const crownH = Math.round(11.0 + Math.max(0, centerFactor) * 6.5);

    const r = Math.ceil(thickR);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const horiz = Math.hypot(dx, dz) / thickR;
        if (horiz > 1.0) continue;

        const px = Math.round(ax) + dx;
        const pz = Math.round(az) + dz;
        const topY = Math.round(crownH - horiz * horiz * 4.5 + Math.sin(ang * 10) * 0.8);

        for (let y = 0; y <= topY; y += 1) {
          if (!g.inBounds(px, y, pz)) continue;

          const isOuter = horiz > 0.72 || y >= topY - 1;
          const isFissure = isOuter && y >= 2 && y <= topY - 1 && (
            Math.abs(Math.sin(ang * 6.5 + y * 0.32)) > 0.91 ||
            (y === 6 && Math.abs(Math.cos(ang * 4)) > 0.5)
          );

          if (isFissure) {
            const isHot = ((px + y + pz) % 3 === 0);
            g.set(
              px,
              y,
              pz,
              isHot ? PAL.magmaAmber : (y < 7 ? PAL.magmaRed : PAL.magmaOrange),
              isHot ? 'emissive_rune' : 'translucent_crystal'
            );
          } else if (y === topY) {
            const col = ((px + pz) & 2) === 0 ? PAL.ashSlate : PAL.basaltMid;
            g.set(px, y, pz, col, 1);
          } else if (y <= 1) {
            // Heavy charred basalt base rim flush with y = 0
            g.set(px, y, pz, ((px + pz) & 1) === 0 ? PAL.obsBlack : PAL.slagUmber, 1);
          } else if (isOuter) {
            const col = ((px + y + pz) & 3) === 0
              ? PAL.slagRust
              : (((y + px) & 1) === 0 ? PAL.basaltDeep : PAL.basaltMid);
            g.set(px, y, pz, col, 1);
          } else {
            g.set(px, y, pz, PAL.obsBlack, 1);
          }
        }
      }
    }
  }

  // Hollow out the underside cranial vault cleanly via g.clear() and line the inner edge with charred bone
  for (let dz = -14; dz <= 10; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const ell = Math.hypot(dx / 15.0, (dz + 2) / 11.5);
      if (ell > 1.0) continue;
      const px = CX + dx;
      const pz = CZ + dz;
      const vaultH = Math.round((1 - ell * ell) * 6.0);
      for (let y = 0; y <= vaultH; y += 1) {
        if (!g.inBounds(px, y, pz)) continue;
        if (ell > 0.84 && y === vaultH) {
          g.set(px, y, pz, ((dx + dz) & 1) === 0 ? PAL.bonePale : PAL.boneAsh, 1);
        } else if (ell > 0.78 && y <= vaultH) {
          g.set(px, y, pz, PAL.boneChar, 1);
        } else if (ell <= 0.78) {
          g.clear(px, y, pz);
        }
      }
    }
  }

  // Prominent center nasal-brow obsidian keel ridge & magma core jewel at front center
  for (let y = 2; y <= 18; y += 1) {
    const t = (y - 2) / 16;
    const zPos = Math.round(CZ + 19.5 - t * 2.5);
    const halfW = Math.round(3.5 - t * 1.6);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const px = CX + dx;
      if (!g.inBounds(px, y, zPos)) continue;
      const isCore = Math.abs(dx) <= 1 && y >= 7 && y <= 13;
      if (isCore) {
        const col = (dx === 0 && y >= 9 && y <= 11) ? PAL.magmaWhite : PAL.magmaOrange;
        g.set(px, y, zPos, col, 'emissive_rune');
        if (g.inBounds(px, y, zPos + 1)) {
          g.set(px, y, zPos + 1, PAL.magmaAmber, 'translucent_crystal');
        }
      } else {
        g.set(px, y, zPos, Math.abs(dx) === halfW ? PAL.obsidianGlint : PAL.basaltDeep, 1);
      }
    }
  }

  // =========================================================================
  // 2. FIVE SWEEPING JAGGED VOLCANIC CROWN HORN SPIRES (y = 12..50)
  // =========================================================================
  // Horn 1 (Center Sovereign Spire): towering central crown horn arching up to y = 50
  sweepVolcanicHorn(
    g,
    [
      [CX, 14, CZ + 15],
      [CX, 25, CZ + 16],
      [CX, 38, CZ + 12],
      [CX, 49, CZ + 6],
    ],
    4.6,
    0.9,
    46,
    [0, 0, -1]
  );

  // Horns 2 & 3 (Inner Left & Right Royal Crown Spires): fanning upward & outward to y = 42
  for (const side of [-1, 1]) {
    sweepVolcanicHorn(
      g,
      [
        [CX + side * 12, 13, CZ + 11],
        [CX + side * 16, 23, CZ + 11],
        [CX + side * 20, 34, CZ + 7],
        [CX + side * 22, 42, CZ + 2],
      ],
      3.8,
      0.85,
      40,
      [side * 0.7, 0, -0.7]
    );
  }

  // Horns 4 & 5 (Outer Left & Right Flanking Temple Horns): sweeping wide & upward to y = 32
  for (const side of [-1, 1]) {
    sweepVolcanicHorn(
      g,
      [
        [CX + side * 20, 10, CZ + 1],
        [CX + side * 25, 18, CZ + 0],
        [CX + side * 28, 26, CZ - 2],
        [CX + side * 27, 32, CZ + 1],
      ],
      3.2,
      0.8,
      34,
      [side, 0, -0.4]
    );
  }

  // =========================================================================
  // 3. SCORCHED FORGED-BRONZE RIVETED CLAMPING BAND & TWIN HOLLOW ANCHOR RINGS
  // =========================================================================
  // Forged scorched-bronze trophy collar riveted around the lower exterior perimeter of the brow arch
  for (let i = 4; i <= archSteps - 4; i += 1) {
    const t = i / archSteps;
    const ang = -Math.PI * 0.62 + t * Math.PI * 1.24;
    const centerFactor = Math.cos(ang * 0.8);
    const thickR = 5.2 + Math.max(0, centerFactor) * 3.2;
    const bx = CX + Math.sin(ang) * (21.5 + thickR * 0.96);
    const bz = CZ + Math.cos(ang) * (16.5 + thickR * 0.96) - 2.0;

    for (let y = 2; y <= 5; y += 1) {
      const px = Math.round(bx);
      const pz = Math.round(bz);
      if (!g.inBounds(px, y, pz)) continue;
      const isEdge = y === 2 || y === 5;
      const isRivet = (y === 3 || y === 4) && (i % 10 === 0);
      const isClasp = (i % 24 === 0);
      const col = isRivet
        ? PAL.brassBright
        : (isClasp ? PAL.ironScorch : (isEdge ? PAL.bronzeChar : ((i & 2) === 0 ? PAL.bronzeMid : PAL.copperGlow)));
      g.set(px, y, pz, col, 'metallic_forged');
      // Reinforce 1 voxel inward so band bonds solidly with basalt wall
      const ix = Math.round(CX + Math.sin(ang) * (21.5 + thickR * 0.82));
      const iz = Math.round(CZ + Math.cos(ang) * (16.5 + thickR * 0.82) - 2.0);
      if (g.inBounds(ix, y, iz)) {
        g.set(ix, y, iz, PAL.bronzeDark, 'metallic_forged');
      }
    }
  }

  // Twin hollow forged-bronze anchor rings bolted to the rear left & right temple ends (g.clear() centers)
  for (const side of [-1, 1]) {
    const ringX = CX + side * 23;
    const ringY = 5;
    const ringZ = CZ - 11;
    // Solid bronze mounting lug bridging temple wall to anchor ring
    g.box(CX + side * 19, 4, CZ - 9, ringX, 6, ringZ + 1, PAL.bronzeDark, 'metallic_forged');
    // Circular bronze anchor ring (XY plane)
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const r = Math.hypot(dx, dy);
        const px = ringX + dx;
        const py = ringY + dy;
        if (py < 0 || !g.inBounds(px, py, ringZ)) continue;
        if (r >= 1.8 && r <= 3.3) {
          const col = r > 2.7 ? PAL.brassBright : ((dx + dy) & 1) === 0 ? PAL.bronzeMid : PAL.bronzeChar;
          g.set(px, py, ringZ, col, 'metallic_forged');
        } else if (r < 1.8) {
          g.clear(px, py, ringZ);
        }
      }
    }
  }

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
  name: '熔冠暴君火山棘冠骨角素材',
  nameEn: 'Magmacrown Tyrant Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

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
