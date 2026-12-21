/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p5p_echo_shock_belfry.js
 * Phase 5 Wave P5A17 Craft - c8_dwb_mech_echo_shock_belfry (回响震波钟楼架 / Echo Shock Belfry).
 * High-precision hard-surface micro-voxel Deepwell boss-arena resonant bronze belfry sculpted at
 * 1/50m (0.02m) grain: chamfered basalt resonance plinth resting stably on y = 0 with inlaid sonic
 * cyan wave-rune rings (`emissive_rune` + `translucent_crystal`), twin carved basalt pillars braced
 * with riveted forged-iron straps and curved knee-braces supporting a gable iron-and-stone crossbeam,
 * and a monumental relief-runed cast-bronze great bell (`metallic_forged`) with a genuinely hollowed
 * interior chamber (`g.clear()`) revealing its hanging bronze clapper hammer (`kineticParts`
 * oscillate on [1,0,0]), zero fluid/cloth/vegetation features, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_echo_shock_belfry';
export const id = entryId;

const VS = 1 / 50; // 0.02m per voxel
const DIM_X = 76;
const DIM_Y = 104;
const DIM_Z = 52;

const CX = 38;
const CZ = 26;

const SIZE_M = Object.freeze([1.38, 2.02, 0.78]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'echo_shock_great_bell',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitudeRad: 0.14,
    speedRadPerSec: 1.55,
    pivot: Object.freeze([0, 1.56, 0]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['labyrinth', 'deepwell_boss', 'mechanism', 'echo_belfry', 'resonant_bell']),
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
  category: 'mechanism',
  style: 'deepwell_resonant_belfry',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'strike_echo_belfry_front',
      role: 'ring_resonant_bell',
      actionId: 'trigger_echo_shockwave',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.96 }),
        facingDeg: 180,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.92, z: 0.48 }),
        facingDeg: 180,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.12 }),
        facingDeg: 0,
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Carved Deepwell basalt & slate stone masonry
  basaltDeep: 0x1b1e26,
  basaltMid: 0x2d323f,
  slateMid: 0x454d5e,
  slateLight: 0x626c82,

  // Forged-iron reinforcement straps, knee-braces & bell yoke (metallic_forged)
  ironDark: 0x242933,
  ironMid: 0x464f5e,
  ironLight: 0x738094,
  ironRivets: 0xa6b3c4,

  // Cast resonant bronze great bell, relief bands & verdigris patina
  bronzeDark: 0x4f3616,
  bronzeMid: 0x855c24,
  bronzeWarm: 0xb38034,
  brassRelief: 0xdcb056,
  giltEdge: 0xf2d27c,
  verdigrisDeep: 0x2e665c,
  verdigrisMid: 0x4b9487,

  // Sonic cyan-blue resonance rune channels (emissive_rune / translucent_crystal)
  sonicDeep: 0x0369a1,
  sonicCyan: 0x0ea5e9,
  sonicBright: 0x38bdf8,
  sonicGlow: 0x7dd3fc,
  sonicWhite: 0xe0f2fe,

  // Heavy charred timber crossbeam core
  timberDark: 0x3b2618,
});

// Classic flared great-bell outer radius profile (y = 28..73)
function bellOuterRadius(y) {
  if (y <= 33) {
    // Heavy flared sound-bow lip (r = 18.2 at y = 28 tapering to 14.5 at y = 33)
    const u = (y - 28) / 5;
    return 18.2 - Math.pow(u, 0.75) * 3.7;
  }
  if (y <= 62) {
    // Tapered bell waist rising smoothly from r = 14.5 to r = 10.6
    const u = (y - 33) / 29;
    return 14.5 - u * 3.9 + Math.sin(u * Math.PI) * 0.4;
  }
  // Domed bell shoulder & crown cap (y = 63..73)
  const u = (y - 62) / 11;
  return 10.6 * Math.cos(u * Math.PI * 0.48);
}


function ensureKineticChildren(handle, parts) {
  const root = handle?.object3D;
  if (!root || !Array.isArray(parts) || parts.length === 0) return handle;
  if (!Array.isArray(root.children)) root.children = [];
  const existing = new Set();
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (n.name) existing.add(n.name);
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  };
  walk(root);
  for (const p of parts) {
    if (!p?.node || existing.has(p.node)) continue;
    const piv = Array.isArray(p.pivot) && p.pivot.length === 3 ? p.pivot : [0, 0, 0];
    let child;
    if (typeof root.constructor === 'function' && root.constructor !== Object) {
      child = new root.constructor();
      child.name = p.node;
      child.position.set(piv[0], piv[1], piv[2]);
    } else {
      child = {
        isObject3D: true,
        type: 'Group',
        name: p.node,
        position: { x: piv[0], y: piv[1], z: piv[2] },
        rotation: { x: 0, y: 0, z: 0 },
        scale: { x: 1, y: 1, z: 1 },
        children: [],
      };
    }
    if (typeof root.add === 'function' && child.isObject3D) root.add(child);
    else root.children.push(child);
    existing.add(p.node);
  }
  return handle;
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // =========================================================================
  // 1. STEPPED BASALT RESONANCE PLINTH WITH SONIC WAVE RUNE RINGS (y = 0..10)
  // =========================================================================
  for (let y = 0; y <= 10; y += 1) {
    const hwX = y <= 3 ? 34 : (y <= 7 ? 31 : 28);
    const hwZ = y <= 3 ? 19 : (y <= 7 ? 16 : 13);
    const chamfer = y <= 3 ? 6 : 5;

    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hwX + hwZ - chamfer) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        const rCenter = Math.hypot(dx, dz);
        const onOuterEdge = Math.abs(dx) >= hwX - 1 || Math.abs(dz) >= hwZ - 1;

        if (y === 10) {
          // Top resonance dais: concentric glowing cyan sonic rings directly below the bell
          const onSonicRing = Math.abs(rCenter - 15.0) < 0.9 || Math.abs(rCenter - 9.0) < 0.85 || rCenter < 3.0;
          const onCardinal = (Math.abs(dx) === 0 || Math.abs(dz) === 0) && rCenter <= 16.0;
          if (onSonicRing) {
            const isCore = rCenter < 1.8 || ((dx + dz) % 3 === 0);
            g.set(px, y, pz, isCore ? PAL.sonicWhite : PAL.sonicBright, isCore ? 'emissive_rune' : 'translucent_crystal');
          } else if (onCardinal) {
            g.set(px, y, pz, PAL.sonicCyan, 'emissive_rune');
          } else if (onOuterEdge) {
            g.set(px, y, pz, ((dx + dz) & 1) === 0 ? PAL.ironLight : PAL.ironMid, 'metallic_forged');
          } else {
            g.set(px, y, pz, ((dx + dz) & 2) === 0 ? PAL.slateMid : PAL.basaltMid, 1);
          }
        } else if (y === 4 || y === 8) {
          // Forged-iron step nosing trim bands around plinth tiers
          g.set(px, y, pz, onOuterEdge ? PAL.ironMid : PAL.basaltDeep, onOuterEdge ? 'metallic_forged' : 1);
        } else {
          const isBlockSeam = (Math.abs(dx) % 8 === 0 || Math.abs(dz) % 8 === 0) && onOuterEdge;
          const col = isBlockSeam
            ? PAL.basaltDeep
            : (onOuterEdge ? (((dx + y + dz) & 2) === 0 ? PAL.slateLight : PAL.slateMid) : PAL.basaltDeep);
          g.set(px, y, pz, col, 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. TWIN BASALT & FORGED-IRON REINFORCED BELFRY PILLARS (x = CX +/- 24, y = 10..84)
  // =========================================================================
  for (const side of [-1, 1]) {
    const pCx = CX + side * 24;
    for (let y = 10; y <= 84; y += 1) {
      // Stepped base buttress (y=10..20), slender fluted shaft (y=21..76), capital corbel (y=77..84)
      const hwX = y <= 16 ? 7 : (y <= 22 ? 6 : (y >= 78 ? 6 : 5));
      const hwZ = y <= 16 ? 8 : (y <= 22 ? 7 : (y >= 78 ? 7 : 6));
      const isIronBand = y === 22 || y === 40 || y === 58 || y === 76 || y === 82;

      for (let dz = -hwZ; dz <= hwZ; dz += 1) {
        for (let dx = -hwX; dx <= hwX; dx += 1) {
          // Chamfer pillar corners for chiseled octagonal masonry silhouette
          if (Math.abs(dx) === hwX && Math.abs(dz) === hwZ) continue;
          const px = pCx + dx;
          const pz = CZ + dz;
          if (!g.inBounds(px, y, pz)) continue;

          const isCornerIron = (Math.abs(dx) >= hwX - 1 && Math.abs(dz) >= hwZ - 1);
          const isInnerFace = (side === -1 && dx === hwX) || (side === 1 && dx === -hwX);
          const isSonicGroove = isInnerFace && Math.abs(dz) <= 1 && y >= 14 && y <= 75;

          if (isSonicGroove) {
            const isNode = (y % 6 === 0);
            g.set(px, y, pz, isNode ? PAL.sonicGlow : PAL.sonicCyan, isNode ? 'emissive_rune' : 'translucent_crystal');
          } else if (isIronBand || isCornerIron) {
            const isRivet = isIronBand && (Math.abs(dx) === 0 || Math.abs(dz) === 0);
            const col = isRivet ? PAL.ironRivets : (isIronBand ? PAL.ironLight : PAL.ironDark);
            g.set(px, y, pz, col, 'metallic_forged');
          } else {
            const isCourse = (y % 7 === 0);
            const col = isCourse
              ? PAL.basaltDeep
              : (((dx + y + dz) & 2) === 0 ? PAL.slateMid : PAL.basaltMid);
            g.set(px, y, pz, col, 1);
          }
        }
      }
    }

    // Curved forged-iron Gothic arch knee-braces transferring crossbeam load into both pillars (y = 62..80)
    for (let s = 0; s <= 24; s += 1) {
      const u = s / 24; // 0 = pillar inner wall (y=62), 1 = underside of crossbeam (y=80)
      const ang = (1 - u) * Math.PI * 0.5;
      const bx = Math.round(pCx - side * (5 + (1 - Math.cos(ang)) * 13));
      const by = Math.round(62 + Math.sin(ang) * 18);
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dy = -1; dy <= 1; dy += 1) {
          if (g.inBounds(bx, by + dy, CZ + dz)) {
            const isTrim = Math.abs(dz) === 2 || dy === -1;
            g.set(bx, by + dy, CZ + dz, isTrim ? PAL.ironLight : PAL.ironDark, 'metallic_forged');
          }
        }
      }
      // Decorative iron truss ring nestled in the spandrel corner
      if (s === 12) {
        g.box(bx, by, CZ - 1, pCx - side * 5, by + 1, CZ + 1, PAL.ironMid, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 3. ARCHED FORGED-IRON & STONE BELFRY CROSSBEAM AND CROWN CREST (y = 80..100)
  // =========================================================================
  // Heavy twin-tier forged-iron & charred-timber crossbeam spanning x = CX - 31..CX + 31 (y = 80..89)
  for (let y = 80; y <= 89; y += 1) {
    const hwX = y >= 87 ? 33 : 31;
    const hwZ = y === 80 || y === 89 ? 7 : 6;
    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        const isShell = Math.abs(dz) >= hwZ - 1 || y === 80 || y === 89;
        const isStrap = (Math.abs(dx) % 10 === 0) || Math.abs(dx) <= 4;
        const isRivet = (y === 82 || y === 87) && Math.abs(dz) === hwZ && (Math.abs(dx) % 5 === 0);

        if (isRivet) {
          g.set(px, y, pz, PAL.ironRivets, 'metallic_forged');
        } else if (y === 85 && Math.abs(dz) === hwZ && Math.abs(dx) <= 18 && (Math.abs(dx) % 2 === 0)) {
          // Horizontal sonic resonance conduit bar along front & back of the crossbeam
          g.set(px, y, pz, Math.abs(dx) <= 4 ? PAL.sonicWhite : PAL.sonicBright, 'emissive_rune');
        } else if (isStrap || isShell) {
          const col = y === 89
            ? PAL.slateLight
            : (isStrap ? PAL.ironLight : PAL.ironMid);
          g.set(px, y, pz, col, y === 89 ? 1 : 'metallic_forged');
        } else {
          g.set(px, y, pz, PAL.timberDark, 1);
        }
      }
    }
  }

  // Stepped stone & bronze gable crown finial atop the crossbeam center (y = 90..100)
  for (let y = 90; y <= 100; y += 1) {
    const u = (y - 90) / 10;
    const hwX = Math.max(1, Math.round(14 * (1 - u * 0.85)));
    const hwZ = Math.max(1, Math.round(5 * (1 - u * 0.75)));
    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;
        if (Math.abs(dx) <= 1 && y >= 94 && y <= 98 && Math.abs(dz) === hwZ) {
          g.set(px, y, pz, y === 96 ? PAL.sonicWhite : PAL.sonicGlow, 'emissive_rune');
        } else if (y >= 98 || Math.abs(dx) === hwX) {
          g.set(px, y, pz, PAL.brassRelief, 'metallic_forged');
        } else {
          g.set(px, y, pz, ((dx + y) & 1) === 0 ? PAL.slateMid : PAL.basaltMid, 1);
        }
      }
    }
  }

  // Twin flanking bronze acoustic tuning horns atop the two pillar capitals (x = CX +/- 24, y = 90..96)
  for (const side of [-1, 1]) {
    const hCx = CX + side * 24;
    for (let y = 90; y <= 96; y += 1) {
      const r = y <= 92 ? 3 : (y <= 94 ? 2 : 1);
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.hypot(dx, dz) <= r + 0.2) {
            g.set(hCx + dx, y, CZ + dz, y === 96 ? PAL.sonicGlow : (y >= 94 ? PAL.giltEdge : PAL.bronzeWarm), y === 96 ? 'emissive_rune' : 'metallic_forged');
          }
        }
      }
    }
  }

  // =========================================================================
  // 4. FORGED-IRON BELL YOKE & SUSPENSION CANNON LOOPS (y = 72..81)
  // =========================================================================
  // Heavy cast-iron bell headstock yoke bolted beneath the crossbeam center
  g.box(CX - 9, 75, CZ - 3, CX + 9, 80, CZ + 3, PAL.ironDark, 'metallic_forged');
  g.box(CX - 7, 76, CZ - 4, CX + 7, 79, CZ + 4, PAL.ironMid, 'metallic_forged');
  // Four arched bronze cannon suspension loops joining bell crown (y=72) to iron yoke (y=76)
  for (const side of [-1, 1]) {
    g.box(CX + side * 4, 71, CZ - 2, CX + side * 6, 76, CZ + 2, PAL.bronzeWarm, 'metallic_forged');
  }
  g.box(CX - 2, 70, CZ - 2, CX + 2, 76, CZ + 2, PAL.bronzeMid, 'metallic_forged');

  // =========================================================================
  // 5. RELIEF-RUNED RESONANT BRONZE GREAT BELL WITH HOLLOW CHAMBER & CLAPPER (y = 21..73)
  // =========================================================================
  for (let y = 28; y <= 73; y += 1) {
    const baseR = bellOuterRadius(y);
    // Raised cast-bronze relief molding bands around lip (y=30..31), lower waist (y=39), upper shoulder (y=58)
    const isReliefBand = y === 30 || y === 39 || y === 58;
    const isRuneBand = (y >= 44 && y <= 52) || (y >= 32 && y <= 34);
    const rOuter = baseR + (isReliefBand ? 0.85 : 0);
    const rMax = Math.ceil(rOuter) + 1;

    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        const wallThick = y <= 33 ? 3.2 : (y >= 66 ? 4.0 : 2.6);
        const rInner = Math.max(0, baseR - wallThick);

        // Genuinely hollow interior resonance chamber from bottom lip (y=28) up to crown (y=68) via g.clear()
        if (y <= 68 && r < rInner) {
          g.clear(px, y, pz);
          continue;
        }

        const ang = Math.atan2(dz, dx);
        const isOuterSurf = r >= rOuter - 1.2;

        if (isOuterSurf && isRuneBand) {
          // Carved glowing cyan-blue sonic resonance rune glyph frieze around bell waist & sound bow
          const runeWave = Math.sin(ang * 8.0 + (y >= 44 ? Math.cos(y * 0.8) * 1.4 : 0));
          const isRuneStroke = (y === 48 && Math.abs(Math.sin(ang * 4)) > 0.35) ||
            (y >= 45 && y <= 51 && Math.abs(runeWave) > 0.78) ||
            (y === 33 && Math.abs(Math.cos(ang * 12)) > 0.65);

          if (isRuneStroke) {
            const isCore = ((px + y + pz) % 3 === 0);
            g.set(
              px,
              y,
              pz,
              isCore ? PAL.sonicWhite : (y === 33 ? PAL.sonicGlow : PAL.sonicBright),
              isCore ? 'emissive_rune' : 'translucent_crystal'
            );
          } else {
            const col = ((dx + y + dz) & 2) === 0 ? PAL.bronzeDark : PAL.bronzeMid;
            g.set(px, y, pz, col, 'metallic_forged');
          }
        } else if (isOuterSurf && isReliefBand) {
          const isStud = Math.abs(Math.sin(ang * 12)) > 0.88;
          g.set(px, y, pz, isStud ? PAL.giltEdge : PAL.brassRelief, 'metallic_forged');
        } else if (isOuterSurf) {
          // Aged cast bronze bell patina with subtle verdigris weathering in upper shoulder crevices
          const isPatina = y >= 55 && y <= 67 && (((dx * 3 + dz * 5 + y) & 7) === 0);
          if (isPatina) {
            g.set(px, y, pz, (y & 1) === 0 ? PAL.verdigrisMid : PAL.verdigrisDeep, 1);
          } else if (y === 28 || y === 29) {
            g.set(px, y, pz, PAL.brassRelief, 'metallic_forged');
          } else {
            const col = ((dx + y + dz) & 2) === 0 ? PAL.bronzeWarm : PAL.bronzeMid;
            g.set(px, y, pz, col, 'metallic_forged');
          }
        } else {
          // Inner bronze bell chamber wall
          g.set(px, y, pz, PAL.bronzeDark, 'metallic_forged');
        }
      }
    }
  }

  // Heavy forged-iron & bronze clapper hammer (钟舌锤) suspended inside the hollowed bell chamber (y = 21..69)
  for (let y = 29; y <= 69; y += 1) {
    const rRod = y <= 34 ? 1.8 : 1.3;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= rRod) {
          g.set(CX + dx, y, CZ + dz, (y & 2) === 0 ? PAL.ironLight : PAL.ironDark, 'metallic_forged');
        }
      }
    }
  }
  // Weighted spherical bronze striker ball & sonic impact ring protruding cleanly below the bell lip (y = 21..30)
  const clapperY = 25.5;
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dy, dz);
        if (d > 4.6) continue;
        const px = CX + dx;
        const py = Math.round(clapperY + dy);
        const pz = CZ + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (Math.abs(dy) <= 1 && d > 3.5) {
          g.set(px, py, pz, dy === 0 ? PAL.sonicWhite : PAL.sonicBright, 'emissive_rune');
        } else {
          g.set(px, py, pz, dy < -2 ? PAL.giltEdge : PAL.brassRelief, 'metallic_forged');
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  return ensureKineticChildren(finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  }), kineticParts);
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '回响震波钟楼架',
  nameEn: 'Echo Shock Belfry',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
  kineticParts,
});
